"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BackgroundCubesGrid } from "@/components/ui/background-cubes-grid";
import {
  HERO_MEDIA,
  MARQUEE_ITEMS,
  PROJECTS,
  PROOF_STATS,
  STACK_CATEGORIES,
} from "@/data/portfolio";

function lerpColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * t),
    Math.round(c1[1] + (c2[1] - c1[1]) * t),
    Math.round(c1[2] + (c2[2] - c1[2]) * t),
  ];
}

export default function HomeClient() {
  const [heroReady, setHeroReady] = useState(false);
  const [proofRevealed, setProofRevealed] = useState(false);
  const [overviewVisible, setOverviewVisible] = useState(false);
  const [panelsShown, setPanelsShown] = useState<[boolean, boolean, boolean]>([
    true,
    false,
    false,
  ]);

  const heroStageRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const heroWordFirstRef = useRef<HTMLSpanElement>(null);
  const heroWordLastRef = useRef<HTMLSpanElement>(null);
  const heroProgressRef = useRef<HTMLDivElement>(null);
  const marqueeInnerRef = useRef<HTMLDivElement>(null);
  const overviewRef = useRef<HTMLDivElement>(null);
  const proofWrapperRef = useRef<HTMLDivElement>(null);
  const proofStickyRef = useRef<HTMLDivElement>(null);
  const dispatchWrapperRef = useRef<HTMLDivElement>(null);
  const cubesPaletteRef = useRef<
    ((top: string, left: string, right: string) => void) | null
  >(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    setHeroReady(true);

    // IntersectionObservers for one-shot text reveals
    const overviewEl = overviewRef.current;
    const overviewIO = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOverviewVisible(true);
          overviewIO.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (overviewEl) overviewIO.observe(overviewEl);

    const proofEl = proofStickyRef.current;
    const proofIO = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setProofRevealed(true);
          proofIO.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    if (proofEl) proofIO.observe(proofEl);

    // Cache Proof DOM children once (no querySelector during 60fps scroll)
    const proofQuoteEl = proofEl?.querySelector<HTMLElement>(".proof-quote-2");
    const proofAttribEl = proofEl?.querySelector<HTMLElement>(
      ".proof-attribution-2"
    );
    const proofLabelEl = proofEl?.querySelector<HTMLElement>(
      ".proof-section-label"
    );
    const proofStatLabels = proofEl
      ? Array.from(proofEl.querySelectorAll<HTMLElement>(".proof-stat-label"))
      : [];

    // Pre-measure section geometry outside the scroll loop to eliminate layout thrashing
    const metrics = {
      vh: window.innerHeight,
      heroRunway: 1,
      proofTop: 0,
      proofSpan: 1,
      dispatchTop: 0,
      dispatchSpan: 1,
      marqueeHalf: 0,
    };

    const measureLayout = () => {
      const vh = window.innerHeight;
      const scrollY = window.scrollY;
      metrics.vh = vh;
      if (heroStageRef.current) {
        metrics.heroRunway = Math.max(1, heroStageRef.current.offsetHeight - vh);
      }
      if (proofWrapperRef.current) {
        const r = proofWrapperRef.current.getBoundingClientRect();
        metrics.proofTop = r.top + scrollY;
        metrics.proofSpan = Math.max(1, proofWrapperRef.current.offsetHeight - vh);
      }
      if (dispatchWrapperRef.current) {
        const r = dispatchWrapperRef.current.getBoundingClientRect();
        metrics.dispatchTop = r.top + scrollY;
        metrics.dispatchSpan = Math.max(
          1,
          dispatchWrapperRef.current.offsetHeight - vh
        );
      }
      if (marqueeInnerRef.current) {
        metrics.marqueeHalf = marqueeInnerRef.current.scrollWidth / 2;
      }
    };

    measureLayout();
    const ro = new ResizeObserver(measureLayout);
    ro.observe(document.body);
    window.addEventListener("resize", measureLayout, { passive: true });

    // Hero Video Setup
    const video = heroVideoRef.current;
    let videoDuration = 0;
    let targetVideoTime = 0;
    let currentVideoTime = 0;

    const onMeta = () => {
      if (video && video.duration && isFinite(video.duration)) {
        videoDuration = video.duration;
        video.pause();
      }
    };
    if (video) {
      video.pause();
      video.addEventListener("loadedmetadata", onMeta);
      if (video.readyState >= 1) onMeta();
    }

    // Color constants for theme-inversion scroll
    const darkBg: [number, number, number] = [13, 27, 20];
    const lightBg: [number, number, number] = [237, 229, 211];
    const darkLeft: [number, number, number] = [23, 44, 32];
    const lightLeft: [number, number, number] = [223, 213, 191];
    const darkRight: [number, number, number] = [35, 65, 48];
    const lightRight: [number, number, number] = [207, 195, 168];
    const darkText: [number, number, number] = [237, 229, 211];
    const lightText: [number, number, number] = [13, 27, 20];
    const darkMuted: [number, number, number] = [122, 154, 132];
    const lightMuted: [number, number, number] = [13, 27, 20];

    let lastScrollY = -1;
    let lastProofT = -1;
    let panel1Shown = false;
    let panel2Shown = false;

    // Marquee state
    const BASE_DURATION = 48;
    let marqueeX = 0;
    let lastTime = performance.now();
    let rafId = 0;

    // Single unified 60fps requestAnimationFrame loop
    const frame = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      // 1. Marquee GPU translate3d
      if (marqueeInnerRef.current && metrics.marqueeHalf > 0) {
        const pxPerSec = metrics.marqueeHalf / BASE_DURATION;
        marqueeX -= (pxPerSec * dt) / 1000;
        if (marqueeX <= -metrics.marqueeHalf) marqueeX += metrics.marqueeHalf;
        marqueeInnerRef.current.style.transform = `translate3d(${marqueeX.toFixed(
          2
        )}px, 0, 0)`;
      }

      // 2. Scroll-driven transforms (only recompute when scrollY changes)
      const scrollY = window.scrollY;
      if (scrollY !== lastScrollY) {
        lastScrollY = scrollY;

        // Hero video target + GPU parallax
        if (video) {
          const heroP = Math.max(0, Math.min(1, scrollY / metrics.heroRunway));
          if (videoDuration > 0) {
            targetVideoTime = heroP * (videoDuration - 0.05);
          }
          video.style.opacity = (1 - heroP * 0.18).toFixed(3);
          const s = (1 + heroP * 0.06).toFixed(4);
          video.style.transform = `translate3d(0, 0, 0) scale3d(${s}, ${s}, 1)`;

          if (heroProgressRef.current) {
            heroProgressRef.current.style.transform = `scaleX(${heroP.toFixed(
              4
            )})`;
          }
          if (heroContentRef.current) {
            heroContentRef.current.style.transform = `translate3d(0, ${(
              -heroP * 24
            ).toFixed(2)}px, 0)`;
            heroContentRef.current.style.opacity = Math.max(
              0.38,
              1 - heroP * 0.45
            ).toFixed(3);
          }
          if (heroWordFirstRef.current && heroWordLastRef.current) {
            heroWordFirstRef.current.style.transform = `translate3d(${(
              -heroP * 18
            ).toFixed(2)}px, ${(-heroP * 14).toFixed(2)}px, 0)`;
            heroWordLastRef.current.style.transform = `translate3d(${(
              heroP * 22
            ).toFixed(2)}px, ${(-heroP * 6).toFixed(2)}px, 0)`;
          }
        }

        // Proof theme inversion (only update DOM when t actually shifts)
        if (proofEl) {
          const progress = Math.max(
            0,
            Math.min(1, (scrollY - metrics.proofTop) / metrics.proofSpan)
          );
          const t = Math.max(0, Math.min(1, (progress - 0.25) / 0.4));
          if (Math.abs(t - lastProofT) > 0.002 || lastProofT === -1) {
            lastProofT = t;
            const bg = lerpColor(darkBg, lightBg, t);
            const leftC = lerpColor(darkLeft, lightLeft, t);
            const rightC = lerpColor(darkRight, lightRight, t);
            const textC = lerpColor(darkText, lightText, t);
            const muted = lerpColor(darkMuted, lightMuted, t);
            const mutedA = (0.55 + 0.45 * (1 - t)).toFixed(2);
            const mutedCss = `rgba(${muted[0]},${muted[1]},${muted[2]},${mutedA})`;

            if (cubesPaletteRef.current) {
              cubesPaletteRef.current(
                `rgb(${bg[0]},${bg[1]},${bg[2]})`,
                `rgb(${leftC[0]},${leftC[1]},${leftC[2]})`,
                `rgb(${rightC[0]},${rightC[1]},${rightC[2]})`
              );
            }
            if (proofQuoteEl) {
              proofQuoteEl.style.color = `rgb(${textC[0]},${textC[1]},${textC[2]})`;
            }
            if (proofAttribEl) proofAttribEl.style.color = mutedCss;
            if (proofLabelEl) proofLabelEl.style.color = mutedCss;
            for (let i = 0; i < proofStatLabels.length; i++) {
              proofStatLabels[i].style.color = mutedCss;
            }
          }
        }

        // Sticky panels GPU scale3d
        if (panelRefs.current.length >= 3) {
          const progress = Math.max(
            0,
            Math.min(1, (scrollY - metrics.dispatchTop) / metrics.dispatchSpan)
          );
          const p1 = panelRefs.current[0];
          const p2 = panelRefs.current[1];
          const p3 = panelRefs.current[2];
          if (p1) {
            const s1 = (
              1 -
              Math.max(0, Math.min(1, (progress - 0.3) / 0.12)) * 0.04
            ).toFixed(4);
            p1.style.transform = `translate3d(0, 0, 0) scale3d(${s1}, ${s1}, 1)`;
          }
          if (p2) {
            const s2 = (
              1 -
              Math.max(0, Math.min(1, (progress - 0.63) / 0.12)) * 0.04
            ).toFixed(4);
            p2.style.transform = `translate3d(0, 0, 0) scale3d(${s2}, ${s2}, 1)`;
          }
          if (p3) {
            p3.style.transform = "translate3d(0, 0, 0) scale3d(1, 1, 1)";
          }

          if (!panel1Shown && progress >= 0.3) {
            panel1Shown = true;
            setPanelsShown((prev) => [prev[0], true, prev[2]]);
          }
          if (!panel2Shown && progress >= 0.62) {
            panel2Shown = true;
            setPanelsShown((prev) => [prev[0], prev[1], true]);
          }
        }
      }

      // 3. Non-blocking smooth video scrub (never seek while decoder is busy!)
      if (
        video &&
        videoDuration > 0 &&
        video.readyState >= 2 &&
        !video.seeking
      ) {
        const diff = targetVideoTime - currentVideoTime;
        if (Math.abs(diff) > 0.004) {
          currentVideoTime += diff * 0.2;
          if (Math.abs(video.currentTime - currentVideoTime) > 0.03) {
            try {
              video.currentTime = Math.max(
                0,
                Math.min(videoDuration - 0.05, currentVideoTime)
              );
            } catch {
              // ignore seek if unbuffered
            }
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      overviewIO.disconnect();
      proofIO.disconnect();
      ro.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measureLayout);
      if (video) video.removeEventListener("loadedmetadata", onMeta);
    };
  }, []);

  const flagshipPanels = PROJECTS.slice(0, 3);

  return (
    <>
      {/* HERO — SCROLL-DRIVEN VIDEO PLAYBACK + MINIMAL EDITORIAL HEADLINE */}
      <div className="hero-scroll-stage" id="hero-stage" ref={heroStageRef}>
        <header className="hero" role="banner">
          <video
            id="hero-video"
            ref={heroVideoRef}
            className="hero-video"
            muted
            playsInline
            preload="auto"
            poster={HERO_MEDIA.posterUrl}
            aria-hidden="true"
          >
            <source src={HERO_MEDIA.videoUrl} type="video/mp4" />
          </video>
          <div className="hero-overlay" aria-hidden="true" />

          <div
            className="hero-content"
            id="hero-content"
            ref={heroContentRef}
          >
            <div className={`hero-eyebrow-row ${heroReady ? "is-in" : ""}`}>
              <div className="hero-cinema-rule" aria-hidden="true" />
              <span className="hero-kicker">
                Cyber Security · Full-Stack · AI
              </span>
            </div>

            <h1
              className="hero-headline"
              aria-label="Abheet Seth. Security, Systems and AI."
            >
              <span className="hero-line-mask">
                <span
                  className={`hero-line-primary ${heroReady ? "is-in" : ""}`}
                >
                  <span className="hero-name-word" ref={heroWordFirstRef}>
                    {"Abheet".split("").map((ch, i) => (
                      <span
                        key={i}
                        className="hero-name-char-wrap"
                        style={{ "--char-i": i } as React.CSSProperties}
                      >
                        <span className="hero-name-char">{ch}</span>
                      </span>
                    ))}
                  </span>
                  <span className="hero-name-space">&nbsp;</span>
                  <span className="hero-name-word" ref={heroWordLastRef}>
                    {"Seth.".split("").map((ch, i) => (
                      <span
                        key={i}
                        className="hero-name-char-wrap"
                        style={{ "--char-i": i + 7 } as React.CSSProperties}
                      >
                        <span className="hero-name-char">{ch}</span>
                      </span>
                    ))}
                  </span>
                </span>
              </span>
              <span className="hero-line-mask">
                <span
                  className={`hero-line-secondary ${heroReady ? "is-in" : ""}`}
                >
                  Security, Systems &amp; AI.
                </span>
              </span>
            </h1>

            <p className={`hero-subhead ${heroReady ? "is-in" : ""}`}>
              B.Tech CSE &apos;26 (8.94 CGPA, VIT Bhopal) — crafting resilient
              MERN platforms, digital forensics pipelines, and deep learning
              models.
            </p>

            <div className={`hero-cta-row ${heroReady ? "is-in" : ""}`}>
              <a href="#works" className="hero-cta">
                Explore Works →
              </a>
              <Link href="/about" className="hero-secondary-cta">
                About Me &amp; Archive →
              </Link>
            </div>
          </div>

          <div
            className={`hero-scroll-cue ${heroReady ? "is-in" : ""}`}
            aria-hidden="true"
          >
            <span className="hero-scroll-cue-label">Scroll to play</span>
            <span className="hero-chevron">›</span>
          </div>
          <div
            className="hero-video-progress"
            ref={heroProgressRef}
            aria-hidden="true"
          />
        </header>
      </div>

      {/* CONTINUOUS CUBES BAND: OVERVIEW (#works) + PROOF (#proof) */}
      <div className="cubes-band">
        <div className="cubes-sticky-backdrop" aria-hidden="true">
          <BackgroundCubesGrid
            className="overview-cubes-bg"
            paletteSetterRef={cubesPaletteRef}
            cellSize={108}
            gap={0.035}
            topColor="#0D1B14"
            leftColor="#172C20"
            rightColor="#234130"
            glowColor="#DE7B25"
            glow={0.95}
            amplitude={0.8}
            idleRipples
            idleDelay={0.5}
          />
        </div>

        <div className="cubes-band-foreground">
          {/* SECTION 1 — SCROLL-VELOCITY MARQUEE + OVERVIEW */}
          <section
            className="section-overview"
            id="works"
            aria-labelledby="overview-heading"
          >
            <div className="cubes-grid-scrim" aria-hidden="true" />
            <div className="marquee-track" aria-hidden="true">
              <div className="marquee-inner" ref={marqueeInnerRef}>
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
                  <span
                    key={i}
                    style={{ display: "inline-flex", alignItems: "center" }}
                  >
                    <span className="marquee-item">{item}</span>
                    <span className="marquee-sep">×</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="dest-copy" ref={overviewRef}>
              <div className="dest-copy-left">
                <p className="dest-copy-eyebrow">// 01 — Engineering Overview</p>
                <h2
                  className={`dest-copy-head ${overviewVisible ? "is-in" : ""}`}
                  id="overview-heading"
                >
                  Where computer science
                  <br />
                  meets resilient craft.
                </h2>
                <p className={`dest-copy-body ${overviewVisible ? "is-in" : ""}`}>
                  Graduated on 3 October 2026 from VIT Bhopal University with a
                  B.Tech. in Computer Science and Engineering (Cyber Security &amp;
                  Digital Forensics) and an 8.94 CGPA. I bridge foundational CS—DSA,
                  Operating Systems, Networks, DBMS, and Theory of Computation—with
                  full-stack product delivery and forensic AI.
                </p>
                <Link href="/about" className="dest-copy-link">
                  About me &amp; convocation archive →
                </Link>
              </div>
              <div className="dest-copy-right">
                <p className="dest-copy-tagline">
                  Full-Stack MERN.
                  <br />
                  Digital Forensics.
                  <br />
                  Deep Learning.
                </p>
                <p className="dest-meta-inline">
                  VIT BHOPAL &apos;26 · REG NO: 22BCY10162 · GSSOC &apos;24 TOP 950 ·
                  NPTEL IIT KHARAGPUR
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 2 — THEME-INVERSION-SCROLL (THE PROOF) */}
          <div className="section-proof-wrapper" id="proof" ref={proofWrapperRef}>
            <div
              className="section-proof-sticky"
              ref={proofStickyRef}
              aria-labelledby="proof-quote-text"
            >
              <span className="proof-section-label" aria-hidden="true">
                // The Proof
              </span>
              <div className="section-proof-inner">
                <div className="proof-left-2">
                  <div className="proof-quotemark-2" aria-hidden="true">
                    &ldquo;
                  </div>
                  <blockquote className="proof-quote-2" id="proof-quote-text">
                    <span
                      className={`proof-quote-line ${proofRevealed ? "is-in" : ""}`}
                    >
                      Bridging foundational theory,
                    </span>
                    <span
                      className={`proof-quote-line ${proofRevealed ? "is-in" : ""}`}
                    >
                      secure full-stack systems,
                    </span>
                    <span
                      className={`proof-quote-line ${proofRevealed ? "is-in" : ""}`}
                    >
                      and deep learning forensics.
                    </span>
                  </blockquote>
                  <p
                    className={`proof-attribution-2 ${proofRevealed ? "is-in" : ""}`}
                  >
                    — Abheet Seth · B.Tech CSE (Cyber Security &amp; Digital
                    Forensics), VIT Bhopal &apos;26
                  </p>
                </div>
                <div
                  className="proof-right-2"
                  aria-label="Academic and engineering statistics"
                >
                  {PROOF_STATS.map((stat) => (
                    <div className="proof-stat-row" key={stat.number}>
                      <span className="proof-stat-num">{stat.number}</span>
                      <span className="proof-stat-label">{stat.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3 — STICKY-STACKED-PANELS (FLAGSHIP DISPATCHES) */}
      <div
        className="section-dispatches-wrapper"
        id="dispatches"
        ref={dispatchWrapperRef}
        aria-label="Featured engineered works"
      >
        {flagshipPanels.map((proj, idx) => (
          <div
            className="dispatch-panel"
            key={proj.id}
            ref={(el) => {
              panelRefs.current[idx] = el;
            }}
          >
            <div
              className="dispatch-panel-bg"
              style={{
                backgroundImage: proj.panelImage
                  ? `url('${proj.panelImage}')`
                  : undefined,
                backgroundColor:
                  idx === 1 ? "#1C3A2A" : idx === 2 ? "#2A1F0E" : "#3E8A70",
              }}
              aria-hidden="true"
            />
            <div className="dispatch-panel-overlay" aria-hidden="true" />
            <div className="dispatch-panel-content">
              <p
                className={`dispatch-panel-eyebrow ${
                  panelsShown[idx] ? "is-in" : ""
                }`}
              >
                {proj.sysCode}
              </p>
              <h2
                className={`dispatch-panel-headline ${
                  panelsShown[idx] ? "is-in" : ""
                }`}
              >
                {proj.title}.
              </h2>
              <p
                className={`dispatch-panel-excerpt ${
                  panelsShown[idx] ? "is-in" : ""
                }`}
              >
                {proj.description}
              </p>
              <div className="dispatch-panel-meta">
                <span>{proj.stack}</span>
                <a
                  href={proj.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dispatch-panel-link"
                >
                  View Source →
                </a>
              </div>
            </div>
            <span className="dispatch-panel-counter" aria-hidden="true">
              {proj.id}
            </span>
          </div>
        ))}
      </div>

      {/* SECTION 4 — COMPLETE WORKS LEDGER & TECHNICAL PROFICIENCY */}
      <section
        className="section-archive-stack"
        id="stack"
        aria-labelledby="archive-heading"
      >
        <div className="section-kicker-row">
          <div>
            <p className="dest-copy-eyebrow" style={{ marginBottom: "10px" }}>
              // 02 — Complete Index
            </p>
            <h2 className="section-editorial-h2" id="archive-heading">
              All Engineered Works
            </h2>
          </div>
          <Link href="/about" className="dest-copy-link">
            View About Me &amp; Convocation Photos →
          </Link>
        </div>

        <div className="works-ledger">
          {PROJECTS.map((proj) => (
            <article className="work-ledger-row" key={proj.id}>
              <span className="work-ledger-idx">{proj.id}</span>
              <div>
                <h3 className="work-ledger-title">{proj.title}</h3>
                <span className="work-ledger-cat">{proj.category}</span>
              </div>
              <div>
                <p className="work-ledger-desc">{proj.description}</p>
                <p className="work-ledger-stack">{proj.stack}</p>
              </div>
              <div className="work-ledger-action">
                <a
                  href={proj.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="work-ledger-link"
                >
                  Source ↗
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="section-kicker-row">
          <div>
            <p className="dest-copy-eyebrow" style={{ marginBottom: "10px" }}>
              // 03 — Technical Proficiency
            </p>
            <h2 className="section-editorial-h2">Core Stack &amp; Theory</h2>
          </div>
          <span className="dest-copy-eyebrow" style={{ marginBottom: 0 }}>
            06 DOMAINS
          </span>
        </div>

        <div className="stack-editorial-grid">
          {STACK_CATEGORIES.map((cat) => (
            <div className="stack-card" key={cat.eyebrow}>
              <div>
                <span className="stack-eyebrow">{cat.eyebrow}</span>
                <h3 className="stack-title">{cat.title}</h3>
                <p className="stack-desc">{cat.desc}</p>
              </div>
              <div className="stack-tags">
                {cat.tags.map((tag) => (
                  <span className="stack-pill" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
