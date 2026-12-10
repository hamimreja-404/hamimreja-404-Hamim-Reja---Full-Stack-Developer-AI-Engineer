import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

const TWO_PI = Math.PI * 2;
const BOUNCE_DURATION = 950;

export default function ContactWave({ href }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    const ink = getComputedStyle(stage).color;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0.5, y: 0.5, strength: 0 };
    const target = { ...pointer };
    let bounce = null;
    let width = 0;
    let height = 0;
    let frame = null;
    let previousTime = 0;
    let motionTime = 0;
    let isVisible = false;

    const draw = (now) => {
      frame = null;
      const elapsed = previousTime ? Math.min(now - previousTime, 40) : 16;
      previousTime = now;
      const shouldAnimate = isVisible && !reducedMotion.matches;
      if (shouldAnimate) motionTime += elapsed;
      const ease = 1 - Math.exp(-elapsed / 75);
      pointer.x += (target.x - pointer.x) * ease;
      pointer.y += (target.y - pointer.y) * ease;
      pointer.strength += (target.strength - pointer.strength) * ease;
      const isEasing = Math.abs(pointer.x - target.x) + Math.abs(pointer.y - target.y)
        + Math.abs(pointer.strength - target.strength) > 0.003;
      if (!isEasing) Object.assign(pointer, target);

      const bounceAge = bounce ? Math.max(0, now - bounce.start) : 0;
      if (bounceAge >= BOUNCE_DURATION) bounce = null;

      const spacing = Math.min(21, Math.max(6.5, width / 118));
      const band = spacing * 1.85;
      const cycles = width < 640 ? 3.25 : 5.8;
      const drift = (motionTime / 9500) % 1;
      const sizePhase = (motionTime / 6800) % 1;
      const phaseShift = (pointer.x - 0.5) * pointer.strength * 0.23;

      context.clearRect(0, 0, width, height);
      context.beginPath();

      for (let x = spacing * 1.5; x < width - spacing; x += spacing) {
        const position = x / width;
        const envelope = 0.22 + 0.78 * Math.sin(Math.PI * position) ** 0.68;
        const phase = (position * cycles + drift + phaseShift - 0.05) * TWO_PI;
        const influence = Math.max(0, 1 - Math.abs(position - pointer.x) * 4);
        const bend = (pointer.y - 0.5) * height * 0.36 * influence ** 2 * pointer.strength;
        let center = height * 0.5 - Math.sin(phase) * height * 0.31 * envelope + bend;

        if (bounce) {
          // Propagate a damped bounce out from the click across the dotted line.
          const travelTime = bounceAge - Math.abs(position - bounce.x) * 370;
          if (travelTime > 0) {
            const fade = Math.max(0, 1 - bounceAge / BOUNCE_DURATION);
            center -= Math.sin(travelTime / 46) * Math.exp(-travelTime / 230) * height * 0.19 * fade;
          }
        }

        const firstRow = Math.ceil((center - band) / spacing);
        const lastRow = Math.floor((center + band) / spacing);

        for (let row = firstRow; row <= lastRow; row++) {
          const y = row * spacing;
          const distance = Math.abs(y - center) / band;
          const pulse = 1 + 0.12 * Math.sin((position * 2.1 + row * 0.08 + sizePhase) * TWO_PI);
          const radius = spacing * 0.44 * pulse * Math.max(0, 1 - distance ** 1.55);
          context.moveTo(x + radius, y);
          context.arc(x, y, radius, 0, TWO_PI);
        }
      }

      context.fillStyle = ink;
      context.fill();

      if (shouldAnimate) scheduleDraw();
      else previousTime = 0;
    };

    function scheduleDraw() {
      if (frame === null) frame = window.requestAnimationFrame(draw);
    }

    const resize = () => {
      const bounds = stage.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      scheduleDraw();
    };

    const move = (event) => {
      if (reducedMotion.matches || event.pointerType === 'touch') return;
      const bounds = stage.getBoundingClientRect();
      target.x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
      target.y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
      target.strength = 1;
      scheduleDraw();
    };

    const leave = () => {
      target.strength = 0;
      scheduleDraw();
    };

    const click = (event) => {
      if (reducedMotion.matches) return;
      const bounds = stage.getBoundingClientRect();
      bounce = {
        x: event.detail ? (event.clientX - bounds.left) / bounds.width : 0.5,
        start: performance.now(),
      };
      scheduleDraw();
    };

    const resetMotion = () => {
      bounce = null;
      motionTime = 0;
      pointer.strength = target.strength = 0;
      scheduleDraw();
    };

    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(stage);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      if (isVisible) scheduleDraw();
    });
    visibilityObserver.observe(stage);
    resize();
    stage.addEventListener('pointermove', move, { passive: true });
    stage.addEventListener('pointerleave', leave);
    stage.addEventListener('click', click);
    reducedMotion.addEventListener('change', resetMotion);

    return () => {
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerleave', leave);
      stage.removeEventListener('click', click);
      reducedMotion.removeEventListener('change', resetMotion);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  const handleClick = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const link = event.currentTarget;
    link.getAnimations().forEach((animation) => animation.cancel());
    link.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(0.92)', offset: 0.2 },
      { transform: 'translateY(-5px) scale(1.055)', offset: 0.48 },
      { transform: 'translateY(1px) scale(0.985)', offset: 0.72 },
      { transform: 'scale(1)' },
    ], { duration: 390, easing: 'ease-out' });
  };

  return (
    <div ref={stageRef} className="contact-wave">
      <canvas ref={canvasRef} className="contact-wave__canvas" aria-hidden="true" />
      <a href={href} className="contact-wave__button" onClick={handleClick}>
        Say hello
        <span className="contact-wave__arrow" aria-hidden="true">
          <ArrowUpRight />
        </span>
      </a>
    </div>
  );
}
