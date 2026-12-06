"use client";

import { useEffect, useRef, useState } from "react";

interface Blade {
  x: number;
  baseY: number;
  h: number;
  w: number;
  lean: number;
  phase: number;
  color: string;
  layer: 0 | 1 | 2;
}

interface CanopySprite {
  canvas: HTMLCanvasElement;
  anchorX: number;
  anchorY: number;
  drawX: number;
  drawY: number;
  w: number;
  h: number;
  phase: number;
  freq: number;
  amp: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

// Seeded PRNG so grass & foliage look organic and consistent across renders
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createFoliageBough(
  w: number,
  h: number,
  clusters: { cx: number; cy: number; rx: number; ry: number }[],
  rand: () => number
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w * 2;
  c.height = h * 2;
  const g = c.getContext("2d");
  if (!g) return c;
  g.scale(2, 2);

  // Tonal layers from deep shadow underside -> warm golden-hour sunlit crown
  const tones = [
    { color: "#152619", yShift: 4, count: 55, size: 1.15 },
    { color: "#274126", yShift: 1.5, count: 65, size: 1.0 },
    { color: "#446231", yShift: -1, count: 65, size: 0.9 },
    { color: "#68823D", yShift: -3, count: 50, size: 0.78 },
    { color: "#90A452", yShift: -4.5, count: 28, size: 0.62 },
  ];

  for (const cl of clusters) {
    for (const tone of tones) {
      g.fillStyle = tone.color;
      for (let i = 0; i < tone.count; i++) {
        const angle = rand() * Math.PI * 2;
        const dist = Math.sqrt(rand());
        const px = cl.cx + Math.cos(angle) * cl.rx * dist;
        const py = cl.cy + Math.sin(angle) * cl.ry * dist + tone.yShift;
        const rx = (2.2 + rand() * 3.6) * tone.size;
        const ry = (1.1 + rand() * 1.9) * tone.size;
        const tilt = (rand() - 0.5) * 0.7;

        g.save();
        g.translate(px, py);
        g.rotate(tilt);
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }
  }

  return c;
}

export default function AnimatedTreeMeadow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const gustRef = useRef(0);
  const pointerXRef = useRef(-1);
  const [timeLabel, setTimeLabel] = useState("Evening breeze");

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const formatted = now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        setTimeLabel(`${formatted} · Gentle W breeze`);
      } catch {
        setTimeLabel("Gentle W breeze");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let bladesBack: Blade[] = [];
    let bladesMid: Blade[] = [];
    let bladesFore: Blade[] = [];
    let treeCanvas: HTMLCanvasElement | null = null;
    let canopySprites: CanopySprite[] = [];
    let motes: DustMote[] = [];
    let isVisible = true;
    let rafId = 0;

    // Gentle natural hillside profile
    const hillY = (nx: number, h: number) => {
      const leftSlope = Math.exp(-Math.pow(nx / 0.28, 2)) * 26;
      const rightRise = Math.pow(Math.max(0, (nx - 0.52) / 0.48), 1.45) * 38;
      const micro = Math.sin(nx * 14) * 2.2;
      return h - 38 - leftSlope - rightRise + micro;
    };

    const buildTreeSprites = (rand: () => number) => {
      // Static sculptural Cypress trunk & branches rendered onto an offscreen canvas (260x260)
      const tw = 260;
      const th = 260;
      const tc = document.createElement("canvas");
      tc.width = tw * 2;
      tc.height = th * 2;
      const tg = tc.getContext("2d");
      if (tg) {
        tg.scale(2, 2);

        const drawTaperedLimb = (
          pts: [number, number, number][], // x, y, halfWidth
          fillMain: string,
          fillRim: string
        ) => {
          const left: [number, number][] = [];
          const right: [number, number][] = [];
          for (let i = 0; i < pts.length; i++) {
            const [x, y, hw] = pts[i];
            const next = pts[Math.min(pts.length - 1, i + 1)];
            const prev = pts[Math.max(0, i - 1)];
            const dx = next[0] - prev[0];
            const dy = next[1] - prev[1];
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len;
            const ny = dx / len;
            left.push([x + nx * hw, y + ny * hw]);
            right.push([x - nx * hw, y - ny * hw]);
          }
          tg.beginPath();
          tg.moveTo(left[0][0], left[0][1]);
          for (let i = 1; i < left.length; i++) {
            tg.lineTo(left[i][0], left[i][1]);
          }
          for (let i = right.length - 1; i >= 0; i--) {
            tg.lineTo(right[i][0], right[i][1]);
          }
          tg.closePath();
          const grad = tg.createLinearGradient(
            pts[0][0] - 12,
            pts[0][1],
            pts[0][0] + 14,
            pts[pts.length - 1][1]
          );
          grad.addColorStop(0, fillMain);
          grad.addColorStop(1, fillRim);
          tg.fillStyle = grad;
          tg.fill();
        };

        // Main gnarled trunk with root flare
        drawTaperedLimb(
          [
            [126, 250, 12],
            [125, 224, 8.2],
            [123, 192, 6.8],
            [126, 156, 5.4],
            [130, 118, 4.0],
            [127, 82, 2.5],
            [122, 54, 1.1],
          ],
          "#2C231B",
          "#5A4A3A"
        );

        // Secondary fork trunk
        drawTaperedLimb(
          [
            [133, 248, 7.5],
            [132, 220, 5.2],
            [128, 188, 3.6],
            [124, 152, 2.4],
          ],
          "#221B15",
          "#473A2D"
        );

        // Organic spreading branches
        drawTaperedLimb(
          [
            [124, 180, 3.8],
            [102, 166, 2.6],
            [78, 158, 1.5],
            [56, 154, 0.6],
          ],
          "#2B221A",
          "#564637"
        );
        drawTaperedLimb(
          [
            [127, 152, 3.3],
            [150, 140, 2.2],
            [174, 134, 1.3],
            [196, 132, 0.5],
          ],
          "#2B221A",
          "#5C4B3B"
        );
        drawTaperedLimb(
          [
            [128, 130, 3.1],
            [98, 118, 2.1],
            [68, 112, 1.2],
            [44, 112, 0.5],
          ],
          "#2B221A",
          "#564637"
        );
        drawTaperedLimb(
          [
            [130, 108, 2.7],
            [156, 94, 1.9],
            [184, 88, 1.1],
            [206, 86, 0.45],
          ],
          "#2B221A",
          "#5C4B3B"
        );
        drawTaperedLimb(
          [
            [127, 88, 2.2],
            [104, 76, 1.5],
            [78, 70, 0.8],
          ],
          "#2B221A",
          "#564637"
        );

        // Subtle bark striations
        tg.strokeStyle = "rgba(18, 14, 10, 0.45)";
        tg.lineWidth = 0.9;
        for (let i = 0; i < 14; i++) {
          const bx = 120 + (rand() - 0.5) * 9;
          const by = 140 + rand() * 98;
          tg.beginPath();
          tg.moveTo(bx, by);
          tg.quadraticCurveTo(bx + (rand() - 0.5) * 3, by - 12, bx + 1, by - 24);
          tg.stroke();
        }
      }
      treeCanvas = tc;

      // 6 organic foliage bough sprites that sway independently around branch pivots
      canopySprites = [
        {
          canvas: createFoliageBough(
            110,
            46,
            [
              { cx: 52, cy: 24, rx: 32, ry: 11 },
              { cx: 28, cy: 26, rx: 18, ry: 8 },
              { cx: 78, cy: 22, rx: 20, ry: 8 },
            ],
            rand
          ),
          anchorX: 112,
          anchorY: 164,
          drawX: -90,
          drawY: -28,
          w: 110,
          h: 46,
          phase: 0.4,
          freq: 1.35,
          amp: 0.028,
        },
        {
          canvas: createFoliageBough(
            110,
            44,
            [
              { cx: 56, cy: 22, rx: 30, ry: 10 },
              { cx: 82, cy: 24, rx: 20, ry: 8 },
            ],
            rand
          ),
          anchorX: 138,
          anchorY: 142,
          drawX: -12,
          drawY: -26,
          w: 110,
          h: 44,
          phase: 1.5,
          freq: 1.5,
          amp: 0.03,
        },
        {
          canvas: createFoliageBough(
            124,
            50,
            [
              { cx: 58, cy: 25, rx: 38, ry: 12 },
              { cx: 28, cy: 27, rx: 22, ry: 9 },
              { cx: 92, cy: 24, rx: 22, ry: 9 },
            ],
            rand
          ),
          anchorX: 116,
          anchorY: 120,
          drawX: -102,
          drawY: -30,
          w: 124,
          h: 50,
          phase: 2.3,
          freq: 1.25,
          amp: 0.032,
        },
        {
          canvas: createFoliageBough(
            126,
            48,
            [
              { cx: 64, cy: 24, rx: 38, ry: 12 },
              { cx: 96, cy: 25, rx: 22, ry: 9 },
            ],
            rand
          ),
          anchorX: 138,
          anchorY: 100,
          drawX: -16,
          drawY: -30,
          w: 126,
          h: 48,
          phase: 0.9,
          freq: 1.4,
          amp: 0.035,
        },
        {
          canvas: createFoliageBough(
            156,
            60,
            [
              { cx: 74, cy: 30, rx: 50, ry: 15 },
              { cx: 42, cy: 32, rx: 28, ry: 10 },
              { cx: 112, cy: 28, rx: 28, ry: 11 },
            ],
            rand
          ),
          anchorX: 126,
          anchorY: 74,
          drawX: -80,
          drawY: -36,
          w: 156,
          h: 60,
          phase: 1.8,
          freq: 1.15,
          amp: 0.038,
        },
        {
          canvas: createFoliageBough(
            124,
            46,
            [
              { cx: 62, cy: 22, rx: 38, ry: 12 },
              { cx: 88, cy: 24, rx: 24, ry: 9 },
            ],
            rand
          ),
          anchorX: 128,
          anchorY: 50,
          drawX: -54,
          drawY: -30,
          w: 124,
          h: 46,
          phase: 2.9,
          freq: 1.6,
          amp: 0.042,
        },
      ];
    };

    const buildScene = () => {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(200, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rand = mulberry32(4278);
      buildTreeSprites(rand);

      const backColors = ["#1B301E", "#233C23", "#2D4A29", "#3B5930"];
      const midColors = ["#33512B", "#446331", "#577438", "#6C853F"];
      const foreColors = ["#192B1B", "#263F24", "#3E5B2D", "#5E793B"];

      const total = Math.min(720, Math.max(320, Math.floor(width * 0.52)));
      bladesBack = [];
      bladesMid = [];
      bladesFore = [];

      for (let i = 0; i < total; i++) {
        const nx = (i + rand() * 0.85) / total;
        const x = nx * width;
        const surfY = hillY(nx, height);
        const depth = rand();

        if (depth < 0.36) {
          bladesBack.push({
            x,
            baseY: surfY + 4 + rand() * 14,
            h: 10 + rand() * 11,
            w: 1.2 + rand() * 0.8,
            lean: (rand() - 0.3) * 2.5,
            phase: nx * 6.5 + rand() * 1.4,
            color: backColors[Math.floor(rand() * backColors.length)],
            layer: 0,
          });
        } else if (depth < 0.72) {
          bladesMid.push({
            x,
            baseY: surfY + 8 + rand() * 20,
            h: 14 + rand() * 15,
            w: 1.4 + rand() * 0.9,
            lean: (rand() - 0.25) * 3.5,
            phase: nx * 6.5 + rand() * 1.4,
            color: midColors[Math.floor(rand() * midColors.length)],
            layer: 1,
          });
        } else {
          bladesFore.push({
            x,
            baseY: surfY + 14 + rand() * 28,
            h: 18 + rand() * 19,
            w: 1.6 + rand() * 1.1,
            lean: (rand() - 0.2) * 4.5,
            phase: nx * 6.5 + rand() * 1.4,
            color: foreColors[Math.floor(rand() * foreColors.length)],
            layer: 2,
          });
        }
      }

      motes = Array.from({ length: 12 }, () => ({
        x: rand() * width,
        y: height * (0.2 + rand() * 0.55),
        vx: 0.22 + rand() * 0.3,
        vy: -0.05 + rand() * 0.12,
        r: 1.1 + rand() * 1.4,
        alpha: 0.2 + rand() * 0.35,
        phase: rand() * Math.PI * 2,
      }));
    };

    buildScene();
    const ro = new ResizeObserver(buildScene);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    // Draw tapered organic grass blade (pointed triangle curve, not blunt line!)
    const drawBlades = (list: Blade[], t: number, gust: number) => {
      const px = pointerXRef.current;
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        const wave =
          Math.sin(b.x * 0.009 - t * 1.55 + b.phase * 0.4) * (2.6 + gust * 5.2) +
          Math.sin(b.x * 0.023 - t * 2.6 + b.phase) * 1.1;

        let push = 0;
        if (px >= 0) {
          const dx = b.x - px;
          if (Math.abs(dx) < 60) {
            push = (1 - Math.abs(dx) / 60) * (dx >= 0 ? 7 : -7);
          }
        }

        const tipX = b.x + b.lean + wave + 2.4 + push;
        const tipY = b.baseY - b.h;
        const ctrlX = b.x + (tipX - b.x) * 0.42;
        const ctrlY = b.baseY - b.h * 0.58;

        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(b.x - b.w * 0.5, b.baseY);
        ctx.quadraticCurveTo(ctrlX - b.w * 0.18, ctrlY, tipX, tipY);
        ctx.quadraticCurveTo(ctrlX + b.w * 0.18, ctrlY, b.x + b.w * 0.5, b.baseY);
        ctx.closePath();
        ctx.fill();
      }
    };

    const render = (now: number) => {
      if (isVisible) {
        const t = prefersReduced ? 0 : now * 0.0012;
        gustRef.current *= 0.96;
        const gust = gustRef.current;

        ctx.clearRect(0, 0, width, height);

        // 1. Soft atmospheric dusk haze above the meadow
        const hazeGrad = ctx.createLinearGradient(0, 0, 0, height);
        hazeGrad.addColorStop(0, "rgba(13, 27, 20, 0)");
        hazeGrad.addColorStop(0.62, "rgba(25, 46, 34, 0.28)");
        hazeGrad.addColorStop(1, "rgba(13, 27, 20, 0)");
        ctx.fillStyle = hazeGrad;
        ctx.fillRect(0, 0, width, height);

        // 2. Soft rolling turf base (organic earthy moss-sage blending smoothly into #0D1B14)
        const hillGrad = ctx.createLinearGradient(0, height - 105, 0, height);
        hillGrad.addColorStop(0, "#354F2B");
        hillGrad.addColorStop(0.32, "#233A21");
        hillGrad.addColorStop(0.7, "#152619");
        hillGrad.addColorStop(1, "#0D1B14");

        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 10) {
          ctx.lineTo(x, hillY(x / width, height));
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = hillGrad;
        ctx.fill();

        // 3. Back grass layer (behind tree base & figure)
        drawBlades(bladesBack, t, gust);

        // 4. Sculpted Animated Cypress Tree on the right hillside
        const treeNx = width < 768 ? 0.8 : 0.84;
        const treeScale = width < 768 ? 0.72 : 0.96;
        const treeOriginX = width * treeNx;
        const treeGroundY = hillY(treeNx, height) + 12;
        const trunkTilt =
          prefersReduced
            ? 0
            : Math.sin(t * 0.95) * (0.015 + gust * 0.025) + 0.008;

        ctx.save();
        ctx.translate(treeOriginX, treeGroundY);
        ctx.scale(treeScale, treeScale);
        ctx.rotate(trunkTilt);

        // Soft cast shadow on grass
        ctx.fillStyle = "rgba(10, 20, 14, 0.42)";
        ctx.beginPath();
        ctx.ellipse(-10, -2, 46, 7, -0.08, 0, Math.PI * 2);
        ctx.fill();

        if (treeCanvas) {
          ctx.drawImage(treeCanvas, -130, -250, 260, 260);
        }

        // Independently swaying botanical foliage boughs
        for (let i = 0; i < canopySprites.length; i++) {
          const sp = canopySprites[i];
          const boughRot = prefersReduced
            ? 0
            : Math.sin(t * sp.freq + sp.phase) * (sp.amp + gust * 0.03) +
              Math.cos(t * 2.1 + sp.phase) * 0.008;
          ctx.save();
          ctx.translate(sp.anchorX - 130, sp.anchorY - 250);
          ctx.rotate(boughRot);
          ctx.drawImage(sp.canvas, sp.drawX, sp.drawY, sp.w, sp.h);
          ctx.restore();
        }
        ctx.restore();

        // 5. Small illustrated figure standing in the grassy valley
        const figNx = width < 768 ? 0.36 : 0.45;
        const figX = width * figNx;
        const figBaseY = hillY(figNx, height) + 10;
        const scarfWave = prefersReduced
          ? 0
          : Math.sin(t * 2.2) * (2.2 + gust * 4);

        ctx.save();
        ctx.translate(figX, figBaseY);
        // Legs
        ctx.strokeStyle = "#6F91A8";
        ctx.lineWidth = 2.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-1.8, -11);
        ctx.lineTo(-2.2, 0);
        ctx.moveTo(1.8, -11);
        ctx.lineTo(2.2, 0);
        ctx.stroke();
        // Jacket
        ctx.fillStyle = "#EDE5D3";
        ctx.beginPath();
        ctx.roundRect(-3.8, -23, 7.6, 13, 2);
        ctx.fill();
        // Subtle fluttering scarf
        ctx.strokeStyle = "#DE7B25";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-1.5, -22);
        ctx.quadraticCurveTo(-7 - scarfWave, -20.5, -10.5 - scarfWave * 1.2, -18);
        ctx.stroke();
        // Head & hair
        ctx.fillStyle = "#E6C7A8";
        ctx.beginPath();
        ctx.arc(0, -26.8, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#191815";
        ctx.beginPath();
        ctx.arc(-0.4, -27.8, 3.2, Math.PI * 0.9, Math.PI * 2.12);
        ctx.fill();
        ctx.restore();

        // 6. Mid & Foreground grass layers overlapping tree base & figure feet
        drawBlades(bladesMid, t, gust);
        drawBlades(bladesFore, t, gust);

        // 7. Drifting warm dusk motes
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          if (!prefersReduced) {
            m.x += m.vx + gust * 1.2;
            m.y += m.vy + Math.sin(t * 1.4 + m.phase) * 0.16;
            if (m.x > width + 10) {
              m.x = -8;
              m.y = height * (0.2 + Math.random() * 0.55);
            }
          }
          ctx.fillStyle = `rgba(222, 165, 90, ${m.alpha})`;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div
      className="meadow-stage"
      ref={wrapRef}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerXRef.current = e.clientX - rect.left;
        gustRef.current = Math.min(1.4, gustRef.current + 0.1);
      }}
      onMouseLeave={() => {
        pointerXRef.current = -1;
      }}
      onClick={() => {
        gustRef.current = 1.5;
      }}
    >
      <canvas ref={canvasRef} className="meadow-canvas" aria-hidden="true" />

      <div className="meadow-weather-note">
        <span>Gentle breeze across the ridge</span>
        <small>{timeLabel} · VIT Bhopal</small>
      </div>
    </div>
  );
}
