import { useEffect, useRef } from 'react';
import './RopeScrollbar.css';

const TOP_ANCHOR_Y = 30;
const BOTTOM_PADDING = 92;
const RAIL_CENTER_X = 34;

function buildTwistedRopePaths(endY, swayX) {
  const safeEnd = Math.max(8, endY);
  const twistStep = 14;
  const steps = Math.max(4, Math.ceil(safeEnd / twistStep));
  let strandA = `M ${RAIL_CENTER_X} 0`;
  let strandB = `M ${RAIL_CENTER_X} 0`;

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const y = t * safeEnd;
    const prevT = (i - 1) / steps;
    const midT = (prevT + t) / 2;
    const midY = midT * safeEnd;

    // Slight bow curve when swinging horizontally + helical braided strand weave
    const bend = Math.sin(t * Math.PI * 0.65) * swayX;
    const midBend = Math.sin(midT * Math.PI * 0.65) * swayX;
    const dir = i % 2 === 0 ? 1 : -1;
    const twistAmp = 2.6;

    const cxA = RAIL_CENTER_X + midBend + dir * twistAmp;
    const cxB = RAIL_CENTER_X + midBend - dir * twistAmp;
    const endX = RAIL_CENTER_X + bend;

    strandA += ` Q ${cxA.toFixed(2)} ${midY.toFixed(2)} ${endX.toFixed(2)} ${y.toFixed(2)}`;
    strandB += ` Q ${cxB.toFixed(2)} ${midY.toFixed(2)} ${endX.toFixed(2)} ${y.toFixed(2)}`;
  }

  return { strandA, strandB };
}

/** Crisp vector upside-down Spider-Man hanging from rope center x=42, y=6 */
function SpiderManSvg() {
  return (
    <svg
      className="rope-scroll__spidey-svg"
      viewBox="0 0 84 108"
      fill="none"
      aria-hidden="true"
    >
      {/* Left & Right Navy Thighs */}
      <path
        d="M 42 36 C 30 35 12 31 8 36 C 6 39 10 43 18 44 L 38 45 Z"
        fill="#1d3557"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M 42 36 C 54 35 72 31 76 36 C 78 39 74 43 66 44 L 46 45 Z"
        fill="#1d3557"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Left & Right Red Calves + Boots hooked up around the rope */}
      <path
        d="M 8 36 C 12 30 24 23 32 16 C 35 13 38 7 40 8 C 42 9 41 19 39 24 C 35 28 24 31 18 37 Z"
        fill="#d62828"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M 76 36 C 72 30 60 23 52 16 C 49 13 46 7 44 8 C 42 9 43 19 45 24 C 49 28 60 31 66 37 Z"
        fill="#d62828"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Boot webbing stripes */}
      <g stroke="#111111" strokeWidth="0.7" strokeOpacity="0.65" strokeLinecap="round">
        <path d="M 19 30 L 24 35" />
        <path d="M 25 25 L 30 30" />
        <path d="M 31 19 L 36 24" />
        <path d="M 36 13 L 40 16" />
        <path d="M 65 30 L 60 35" />
        <path d="M 59 25 L 54 30" />
        <path d="M 53 19 L 48 24" />
        <path d="M 48 13 L 44 16" />
      </g>

      {/* Tiny rope grip segment between heels and fists (no stray line sticking above feet) */}
      <line x1="42" y1="8" x2="42" y2="30" stroke="#111111" strokeOpacity="0.28" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="42" y1="8" x2="42" y2="30" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />

      {/* Torso (Navy waist/sides + Red chest V) */}
      <path
        d="M 35 42 L 49 42 L 54 67 C 54 74 49 79 42 79 C 35 79 30 74 30 67 Z"
        fill="#1d3557"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M 36 42 L 48 42 L 52 70 C 49 76 46 79 42 79 C 38 79 35 76 32 70 Z"
        fill="#d62828"
        stroke="#111111"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Chest webbing */}
      <g stroke="#111111" strokeWidth="0.65" strokeOpacity="0.58" fill="none">
        <path d="M 42 42 L 42 79" />
        <path d="M 38 42 L 35 75" />
        <path d="M 46 42 L 49 75" />
        <path d="M 35 49 Q 42 52 49 49" />
        <path d="M 34 57 Q 42 60 50 57" />
        <path d="M 33 66 Q 42 69 51 66" />
        <path d="M 35 73 Q 42 76 49 73" />
      </g>

      {/* Tiny Black Chest Spider Emblem */}
      <g fill="#111111" stroke="#111111" strokeWidth="0.9" strokeLinecap="round">
        <ellipse cx="42" cy="60.5" rx="2.1" ry="2.8" />
        <circle cx="42" cy="56.5" r="1.4" />
        <path d="M 40 58 L 36.5 54.5 M 40 60 L 36 59 M 40 62 L 36.5 64 M 40.5 63.5 L 38 67.5" fill="none" />
        <path d="M 44 58 L 47.5 54.5 M 44 60 L 48 59 M 44 62 L 47.5 64 M 43.5 63.5 L 46 67.5" fill="none" />
      </g>

      {/* Left & Right Shoulders + Arms reaching up to grip the rope */}
      <path
        d="M 31 66 C 24 63 23 52 28 45 L 38 28 C 39 26 42 26 42 29 L 41 33 L 34 48 C 31 54 32 61 36 67 Z"
        fill="#d62828"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M 53 66 C 60 63 61 52 56 45 L 46 28 C 45 26 42 26 42 29 L 43 33 L 50 48 C 53 54 52 61 48 67 Z"
        fill="#d62828"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Subtle arm navy stripe accents */}
      <path d="M 27 57 C 27 52 28 48 31 44" stroke="#1d3557" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M 57 57 C 57 52 56 48 53 44" stroke="#1d3557" strokeWidth="2.8" strokeLinecap="round" />

      {/* Stacked Gloves gripping the rope tightly */}
      <ellipse cx="42" cy="27.5" rx="4.2" ry="3.4" fill="#d62828" stroke="#111111" strokeWidth="1.5" />
      <ellipse cx="42" cy="32.5" rx="4.1" ry="3.2" fill="#b81f1f" stroke="#111111" strokeWidth="1.5" />

      {/* Upside-down Head / Mask */}
      <path
        d="M 42 75 C 48 75 51.5 81 51.5 89 C 51.5 97 47.5 103 42 103 C 36.5 103 32.5 97 32.5 89 C 32.5 81 36 75 42 75 Z"
        fill="#d62828"
        stroke="#111111"
        strokeWidth="1.7"
      />
      {/* Mask radial web lines */}
      <g stroke="#111111" strokeWidth="0.65" strokeOpacity="0.6" fill="none">
        <path d="M 42 75 L 42 103" />
        <path d="M 38 77 L 35 100" />
        <path d="M 46 77 L 49 100" />
        <path d="M 33.5 84 Q 42 87.5 50.5 84" />
        <path d="M 33 91 Q 42 94 51 91" />
        <path d="M 34.5 97.5 Q 42 99.5 49.5 97.5" />
      </g>

      {/* Expressive Upside-Down Spider-Man Eyes */}
      <path
        d="M 40.5 89.5 C 39.2 94 36.2 97.2 33.8 95.8 C 32.4 94.8 33.8 89.6 36.2 88.2 C 37.9 87.2 39.8 87.9 40.5 89.5 Z"
        fill="#ffffff"
        stroke="#111111"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M 43.5 89.5 C 44.8 94 47.8 97.2 50.2 95.8 C 51.6 94.8 50.2 89.6 47.8 88.2 C 46.1 87.2 44.2 87.9 43.5 89.5 Z"
        fill="#ffffff"
        stroke="#111111"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function RopeScrollbar() {
  const railRef = useRef(null);
  const svgRef = useRef(null);
  const shadowStrandRef = useRef(null);
  const strandARef = useRef(null);
  const strandBRef = useRef(null);
  const knotRef = useRef(null);
  const pendantRef = useRef(null);
  const draggingRef = useRef(false);
  const hoverKickRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frameId = null;
    let lastTime = 0;

    let vh = window.innerHeight || 800;
    let y = TOP_ANCHOR_Y;
    let vy = 0;
    let angle = 0;
    let vAngle = 0;
    let prevTargetY = TOP_ANCHOR_Y;
    let peakVel = 0;
    let movingDir = 0;
    let hasMoved = false;
    let hoverDir = 1;

    // Playful left-right swing kick when hovering/poking Spider-Man
    hoverKickRef.current = () => {
      if (reducedMotion) return;
      hoverDir *= -1;
      vAngle += hoverDir * 155;
      vy += 45;
    };

    const getScrollProgress = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const getTargetY = () => {
      const minY = TOP_ANCHOR_Y;
      const maxY = Math.max(minY + 40, vh - BOTTOM_PADDING);
      return minY + getScrollProgress() * (maxY - minY);
    };

    y = getTargetY();
    prevTargetY = y;

    const onResize = () => {
      vh = window.innerHeight || 800;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const tick = now => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.032) : 0.016;
      lastTime = now;

      const targetY = getTargetY();
      const scrollDelta = targetY - prevTargetY;
      const absDelta = Math.abs(scrollDelta);
      prevTargetY = targetY;

      if (reducedMotion || draggingRef.current) {
        y = targetY;
        vy = 0;
        angle = 0;
        vAngle = 0;
        peakVel = 0;
        hasMoved = false;
      } else {
        // Vertical bounce + lively left-right swing impulse on scroll & stop
        if (absDelta >= 0.4) {
          hasMoved = true;
          movingDir = scrollDelta >= 0 ? 1 : -1;
          peakVel = Math.max(peakVel, absDelta);
          vAngle += Math.max(-24, Math.min(24, -scrollDelta * 1.9));
        } else if (hasMoved) {
          hasMoved = false;
          const strength = Math.min(260, Math.max(100, peakVel * 19));
          vy += movingDir * strength;
          // Distinct left-right pendulum kick when stopping
          vAngle += movingDir * Math.min(175, Math.max(85, peakVel * 14));
          peakVel = 0;
        }

        // Crisp underdamped vertical spring bounce
        const stiffness = 270;
        const damping = 8.4;
        const ay = stiffness * (targetY - y) - damping * vy;
        vy += ay * dt;
        y += vy * dt;

        const minClamp = 12;
        const maxClamp = vh - 76;
        if (y < minClamp) {
          y = minClamp;
          vy = Math.abs(vy) * 0.42;
        } else if (y > maxClamp) {
          y = maxClamp;
          vy = -Math.abs(vy) * 0.42;
        }

        // Livelier left-right pendulum spring with bounded angular velocity
        const angleStiffness = 78;
        const angleDamping = 3.8;
        const aAngle = -angleStiffness * angle - angleDamping * vAngle;
        vAngle = Math.max(-260, Math.min(260, vAngle + aAngle * dt));
        angle += vAngle * dt;
        if (angle > 22) {
          angle = 22;
          vAngle = -Math.abs(vAngle) * 0.45;
        } else if (angle < -22) {
          angle = -22;
          vAngle = Math.abs(vAngle) * 0.45;
        }
      }

      const swayX = Math.sin((angle * Math.PI) / 180) * 19;
      const ropeEndY = Math.max(8, y + 6);

      if (svgRef.current) {
        svgRef.current.setAttribute('viewBox', `0 0 68 ${Math.max(24, Math.ceil(ropeEndY + 4))}`);
        svgRef.current.style.height = `${Math.max(24, ropeEndY + 4)}px`;
      }

      const { strandA, strandB } = buildTwistedRopePaths(ropeEndY, swayX);
      if (shadowStrandRef.current) shadowStrandRef.current.setAttribute('d', strandA);
      if (strandARef.current) strandARef.current.setAttribute('d', strandA);
      if (strandBRef.current) strandBRef.current.setAttribute('d', strandB);

      if (knotRef.current) {
        knotRef.current.style.transform = `translate3d(${swayX.toFixed(2)}px, ${ropeEndY.toFixed(2)}px, 0)`;
      }

      if (pendantRef.current) {
        // Negate rotation so swinging right (+swayX) swings his head right too (natural pendulum arc)
        pendantRef.current.style.transform = `translate3d(${swayX.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${(-angle).toFixed(2)}deg)`;
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', onResize);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const scrollToClientY = clientY => {
    const minY = TOP_ANCHOR_Y;
    const maxY = Math.max(minY + 40, window.innerHeight - BOTTOM_PADDING);
    const ratio = Math.min(1, Math.max(0, (clientY - minY) / (maxY - minY)));
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: ratio * maxScroll, behavior: 'instant' });
  };

  const handlePointerDown = e => {
    e.preventDefault();
    draggingRef.current = true;
    scrollToClientY(e.clientY);

    const onMove = moveEvent => {
      if (!draggingRef.current) return;
      scrollToClientY(moveEvent.clientY);
    };

    const onUp = () => {
      draggingRef.current = false;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  return (
    <div ref={railRef} className="rope-scroll" aria-hidden="true">
      {/* Clickable right-edge track to jump scroll position */}
      <div className="rope-scroll__track" onPointerDown={handlePointerDown} />

      {/* Dynamic Twisted Braided White Rope (restored previous style) */}
      <svg ref={svgRef} className="rope-scroll__svg" preserveAspectRatio="none">
        <path ref={shadowStrandRef} className="rope-scroll__strand-shadow" />
        <path ref={strandARef} className="rope-scroll__strand rope-scroll__strand--a" />
        <path ref={strandBRef} className="rope-scroll__strand rope-scroll__strand--b" />
      </svg>

      {/* Rope knot where Spider-Man hooks on */}
      <span ref={knotRef} className="rope-scroll__knot" />

      {/* Crisp Vector Upside-Down Spider-Man (Draggable Scroll Handle) */}
      <button
        ref={pendantRef}
        type="button"
        tabIndex={-1}
        aria-label="Scroll handle"
        onPointerEnter={() => hoverKickRef.current?.()}
        onPointerDown={handlePointerDown}
        className="rope-scroll__spidey"
      >
        <SpiderManSvg />
      </button>
    </div>
  );
}
