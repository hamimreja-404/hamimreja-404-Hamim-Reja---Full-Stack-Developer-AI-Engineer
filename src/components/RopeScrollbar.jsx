import { useEffect, useRef } from 'react';
import './RopeScrollbar.css';

const TOP_ANCHOR_Y = 44;
const BOTTOM_PADDING = 46;
const RAIL_CENTER_X = 22;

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

    // Slight bow curve when swinging horizontally + helical strand weave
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

export default function RopeScrollbar() {
  const railRef = useRef(null);
  const svgRef = useRef(null);
  const shadowStrandRef = useRef(null);
  const strandARef = useRef(null);
  const strandBRef = useRef(null);
  const knotRef = useRef(null);
  const pendantRef = useRef(null);
  const draggingRef = useRef(false);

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
        // Trigger bounce immediately as soon as scroll decelerates to a stop (no idle timer delay)
        if (absDelta >= 0.45) {
          hasMoved = true;
          movingDir = scrollDelta >= 0 ? 1 : -1;
          peakVel = Math.max(peakVel, absDelta);
          vAngle += Math.max(-16, Math.min(16, -scrollDelta * 1.25));
        } else if (hasMoved) {
          hasMoved = false;
          const strength = Math.min(240, Math.max(95, peakVel * 18));
          vy += movingDir * strength;
          vAngle += movingDir * 12;
          peakVel = 0;
        }

        // Crisp underdamped spring so bounce happens right on stop and settles naturally
        const stiffness = 280;
        const damping = 8.6;
        const ay = stiffness * (targetY - y) - damping * vy;
        vy += ay * dt;
        y += vy * dt;

        // Clamp safely within viewport
        const minClamp = 20;
        const maxClamp = vh - 22;
        if (y < minClamp) {
          y = minClamp;
          vy = Math.abs(vy) * 0.45;
        } else if (y > maxClamp) {
          y = maxClamp;
          vy = -Math.abs(vy) * 0.45;
        }

        // Pendulum sway spring
        const angleStiffness = 110;
        const angleDamping = 6.2;
        const aAngle = -angleStiffness * angle - angleDamping * vAngle;
        vAngle += aAngle * dt;
        angle = Math.max(-14, Math.min(14, angle + vAngle * dt));
      }

      const swayX = Math.sin((angle * Math.PI) / 180) * 12;
      const ropeEndY = Math.max(8, y - 18);

      if (svgRef.current) {
        svgRef.current.setAttribute('viewBox', `0 0 44 ${Math.max(24, Math.ceil(ropeEndY + 4))}`);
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
        pendantRef.current.style.transform = `translate3d(${swayX.toFixed(2)}px, ${ropeEndY.toFixed(2)}px, 0) rotate(${angle.toFixed(2)}deg)`;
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
      {/* Subtle clickable right-edge track to jump scroll position */}
      <div className="rope-scroll__track" onPointerDown={handlePointerDown} />

      {/* Dynamic Twisted White Rope */}
      <svg ref={svgRef} className="rope-scroll__svg" preserveAspectRatio="none">
        <path ref={shadowStrandRef} className="rope-scroll__strand-shadow" />
        <path ref={strandARef} className="rope-scroll__strand rope-scroll__strand--a" />
        <path ref={strandBRef} className="rope-scroll__strand rope-scroll__strand--b" />
      </svg>

      {/* Knot at bottom tip of rope */}
      <span ref={knotRef} className="rope-scroll__knot" />

      {/* Hanging Logo Medallion (Draggable Scroll Handle) */}
      <button
        ref={pendantRef}
        type="button"
        tabIndex={-1}
        aria-label="Scroll handle"
        onPointerDown={handlePointerDown}
        className="rope-scroll__pendant"
      >
        <img src="/Logo.webp" alt="" width="28" height="28" draggable="false" />
      </button>
    </div>
  );
}
