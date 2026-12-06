"use client";

import { useEffect, useRef, useState } from "react";

interface FoxMascotProps {
  size?: number;
  className?: string;
}

export default function FoxMascot({
  size = 118,
  className = "",
}: FoxMascotProps) {
  const rootRef = useRef<HTMLButtonElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const earsBackRef = useRef<SVGGElement>(null);
  const faceRef = useRef<SVGGElement>(null);
  const pupilsRef = useRef<SVGGElement>(null);

  const [isBlinking, setIsBlinking] = useState(false);
  const [pokeReaction, setPokeReaction] = useState<"none" | "heart" | "sparkle">(
    "none"
  );
  const reactionCountRef = useRef(0);
  const pokeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 60fps cursor tracking via direct SVG attribute transforms (0 React re-renders)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.48;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const maxDist = Math.max(window.innerWidth * 0.45, 320);
      targetX = Math.max(-1, Math.min(1, dx / maxDist));
      targetY = Math.max(-1, Math.min(1, dy / maxDist));
    };

    const tick = () => {
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;

      if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
        if (headRef.current) {
          const hx = (curX * 3.5).toFixed(2);
          const hy = (curY * 2.5).toFixed(2);
          const rot = (curX * 4.5).toFixed(2);
          headRef.current.setAttribute(
            "transform",
            `translate(${hx} ${hy}) rotate(${rot} 70 74)`
          );
        }
        if (earsBackRef.current) {
          const ex = (-curX * 2.8).toFixed(2);
          const ey = (-curY * 1.8).toFixed(2);
          earsBackRef.current.setAttribute("transform", `translate(${ex} ${ey})`);
        }
        if (faceRef.current) {
          const fx = (curX * 7.5).toFixed(2);
          const fy = (curY * 5.2).toFixed(2);
          faceRef.current.setAttribute("transform", `translate(${fx} ${fy})`);
        }
        if (pupilsRef.current) {
          const px = (curX * 3.2).toFixed(2);
          const py = (curY * 2.4).toFixed(2);
          pupilsRef.current.setAttribute("transform", `translate(${px} ${py})`);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Natural idle blink loop
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let blinkEnd: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const delay = 3200 + Math.random() * 2400;
      timer = setTimeout(() => {
        setIsBlinking(true);
        blinkEnd = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 145);
      }, delay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(timer);
      clearTimeout(blinkEnd);
    };
  }, []);

  const handlePoke = () => {
    reactionCountRef.current += 1;
    const nextReaction =
      reactionCountRef.current % 2 === 1 ? "heart" : "sparkle";
    setPokeReaction(nextReaction);

    if (pokeTimeoutRef.current) clearTimeout(pokeTimeoutRef.current);
    pokeTimeoutRef.current = setTimeout(() => {
      setPokeReaction("none");
    }, 950);
  };

  const eyesClosed = isBlinking || pokeReaction !== "none";

  return (
    <button
      ref={rootRef}
      type="button"
      onClick={handlePoke}
      aria-label="Interactive fox mascot — move cursor to look around, click to poke"
      title="Poke me!"
      className={`fox-mascot-btn ${
        pokeReaction !== "none" ? "is-poked" : ""
      } ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Floating Poke Reactions (Heart / Sparkles) */}
      {pokeReaction === "heart" && (
        <span className="fox-reaction fox-reaction-heart" aria-hidden="true">
          ♥
        </span>
      )}
      {pokeReaction === "sparkle" && (
        <span className="fox-reaction fox-reaction-sparkle" aria-hidden="true">
          ✦ ✧ ✦
        </span>
      )}

      <svg
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="fox-svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="foxShoulderFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="72%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="foxBottomMask">
            <rect width="140" height="140" fill="url(#foxShoulderFade)" />
          </mask>
        </defs>

        <g mask="url(#foxBottomMask)">
          {/* Shoulders / Chest */}
          <path
            d="M42 132 C42 108, 52 98, 70 98 C88 98, 98 108, 98 132 Z"
            fill="#E5732A"
            stroke="#2A1E1B"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M54 132 C54 114, 60 105, 70 105 C80 105, 86 114, 86 132 Z"
            fill="#FBF0DF"
          />

          {/* Head Assembly */}
          <g ref={headRef}>
            {/* Ears (reverse parallax for 2.5D depth) */}
            <g ref={earsBackRef}>
              {/* Left Ear */}
              <path
                d="M36 56 L29 21 C28 17, 33 15, 36 18 L57 38 Z"
                fill="#E5732A"
                stroke="#2A1E1B"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M32 34 L29 21 C28 17, 33 15, 36 18 L45 27 Z"
                fill="#2A1E1B"
              />
              <path d="M38 50 L35 28 L52 41 Z" fill="#F7E3C6" />

              {/* Right Ear */}
              <path
                d="M104 56 L111 21 C112 17, 107 15, 104 18 L83 38 Z"
                fill="#E5732A"
                stroke="#2A1E1B"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <path
                d="M108 34 L111 21 C112 17, 107 15, 104 18 L95 27 Z"
                fill="#2A1E1B"
              />
              <path d="M102 50 L105 28 L88 41 Z" fill="#F7E3C6" />
            </g>

            {/* Head Silhouette with Fluffy Cheek Tufts */}
            <path
              d="M34 62
                 C33 44, 50 35, 70 35
                 C90 35, 107 44, 106 62
                 L112 68 L106 74 L110 81 L102 85
                 C97 97, 85 104, 70 104
                 C55 104, 43 97, 38 85
                 L30 81 L34 74 L28 68 Z"
              fill="#E5732A"
              stroke="#2A1E1B"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />

            {/* Cream Forehead Tuft */}
            <path
              d="M65 35 L70 29 L73 36 L77 32 L76 37 Z"
              fill="#E5732A"
            />

            {/* Cream Cheek & Muzzle Base */}
            <path
              d="M37 78
                 C41 72, 53 74, 62 79
                 C66 81, 74 81, 78 79
                 C87 74, 99 72, 103 78
                 C100 94, 87 103, 70 103
                 C53 103, 40 94, 37 78 Z"
              fill="#FBF0DF"
            />

            {/* Shifting Face Features (Eyes + Blush + Nose + Smile) */}
            <g ref={faceRef}>
              {/* Cheek Blushes */}
              <ellipse
                cx="47"
                cy="82"
                rx="5.5"
                ry="3.2"
                fill="#F29C85"
                opacity={pokeReaction !== "none" ? 0.9 : 0.6}
              />
              <ellipse
                cx="93"
                cy="82"
                rx="5.5"
                ry="3.2"
                fill="#F29C85"
                opacity={pokeReaction !== "none" ? 0.9 : 0.6}
              />

              {/* Eyes */}
              {eyesClosed ? (
                <g stroke="#2A1E1B" strokeWidth="2.6" strokeLinecap="round">
                  <path d="M47 70 Q53 63 59 70" fill="none" />
                  <path d="M81 70 Q87 63 93 70" fill="none" />
                </g>
              ) : (
                <g>
                  {/* Eye Whites */}
                  <ellipse cx="53" cy="68" rx="7" ry="8" fill="#FFFFFF" />
                  <ellipse cx="87" cy="68" rx="7" ry="8" fill="#FFFFFF" />

                  {/* Cursor-tracking Pupils */}
                  <g ref={pupilsRef}>
                    <ellipse cx="53" cy="68.5" rx="5.2" ry="6.2" fill="#2A1E1B" />
                    <ellipse cx="87" cy="68.5" rx="5.2" ry="6.2" fill="#2A1E1B" />
                    <circle cx="51" cy="65.8" r="2.1" fill="#FFFFFF" />
                    <circle cx="85" cy="65.8" r="2.1" fill="#FFFFFF" />
                    <circle cx="55.5" cy="70.5" r="0.9" fill="#FFFFFF" />
                    <circle cx="89.5" cy="70.5" r="0.9" fill="#FFFFFF" />
                  </g>

                  {/* Crisp Eye Rim */}
                  <ellipse
                    cx="53"
                    cy="68"
                    rx="7"
                    ry="8"
                    stroke="#2A1E1B"
                    strokeWidth="2"
                    fill="none"
                  />
                  <ellipse
                    cx="87"
                    cy="68"
                    rx="7"
                    ry="8"
                    stroke="#2A1E1B"
                    strokeWidth="2"
                    fill="none"
                  />
                </g>
              )}

              {/* Cute Nose & Smile */}
              <ellipse cx="70" cy="80" rx="4.2" ry="2.8" fill="#2A1E1B" />
              <ellipse cx="69" cy="79.2" rx="1.4" ry="0.7" fill="#FFFFFF" opacity="0.6" />
              <path
                d="M64 85 Q67 88 70 85 Q73 88 76 85"
                stroke="#2A1E1B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </g>
          </g>
        </g>
      </svg>
    </button>
  );
}
