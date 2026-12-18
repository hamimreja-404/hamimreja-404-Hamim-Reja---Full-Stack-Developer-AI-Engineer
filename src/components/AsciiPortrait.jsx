import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './AsciiPortrait.css';

const ASCII_PORTRAIT_URL = '/ascii-portrait.txt';

// Below this the letters stop reading as letters, so we stop shrinking.
const MIN_FONT_PX = 5;
const LINE_HEIGHT = 1; // must match line-height in AsciiPortrait.css

// Density-matched ASCII scramble pools so hovered shading stays recognizable
const HEAVY_POOL = '#@BMWNQDKH08$%&*';
const MID_POOL = '=+*?ocxzltv17~^/\\';
const LIGHT_POOL = '.:;-_·`\'';

function normalizeAsciiArt(rawText) {
  const lines = rawText.replace(/\r\n?/g, '\n').split('\n');

  let first = 0;
  while (first < lines.length && !lines[first].trim()) first += 1;

  let last = lines.length - 1;
  while (last >= first && !lines[last].trim()) last -= 1;

  const sliced = lines.slice(first, last + 1).map((line) => line.replace(/\s+$/, ''));
  const indents = sliced.map((line) => line.search(/\S/)).filter((i) => i !== -1);
  const minIndent = indents.length ? Math.min(...indents) : 0;

  return sliced.map((line) => line.slice(minIndent)).join('\n');
}

// Width of one monospace character as a fraction of the font size.
function measureCharRatio(pre) {
  const style = window.getComputedStyle(pre);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = `${style.fontWeight} 100px ${style.fontFamily}`;
  return ctx.measureText('M'.repeat(50)).width / 50 / 100;
}

function getPoolForChar(ch) {
  if ('@#BMWNQDKH08$%&96g'.includes(ch)) return HEAVY_POOL;
  if ('.,·-_:;\'`"~^'.includes(ch)) return LIGHT_POOL;
  return MID_POOL;
}

export default function AsciiPortrait({ className = '' }) {
  const stageRef = useRef(null);
  const preRef = useRef(null);
  const ratioRef = useRef(0.6);
  const [asciiText, setAsciiText] = useState('');
  const [fontSize, setFontSize] = useState(6);

  useEffect(() => {
    let cancelled = false;

    fetch(ASCII_PORTRAIT_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load ${ASCII_PORTRAIT_URL}`);
        return res.text();
      })
      .then((text) => {
        if (!cancelled) setAsciiText(normalizeAsciiArt(text));
      })
      .catch(() => {
        if (!cancelled) setAsciiText('');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Size the real font to fit, instead of scaling a big block down.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const pre = preRef.current;
    if (!stage || !pre || !asciiText) return;

    const lines = asciiText.split('\n');
    const cols = Math.max(...lines.map((l) => l.length));
    const rows = lines.length;

    const fit = () => {
      const ratio = measureCharRatio(pre);
      ratioRef.current = ratio;
      const byWidth = stage.clientWidth / (cols * ratio);
      const byHeight = stage.clientHeight > 0 ? stage.clientHeight / (rows * LINE_HEIGHT) : byWidth;
      const size = Math.max(MIN_FONT_PX, Math.min(byWidth, byHeight));
      // Round down to a quarter pixel so glyphs land on clean pixel edges.
      setFontSize(Math.floor(size * 4) / 4);
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    document.fonts?.ready.then(fit);

    return () => observer.disconnect();
  }, [asciiText]);

  // Radial cursor hover + click wave animation directly on the ASCII character grid.
  useEffect(() => {
    const stage = stageRef.current;
    const pre = preRef.current;
    if (!stage || !pre || !asciiText) return;

    const rowsArr = asciiText.split('\n');
    const numRows = rowsArr.length;
    const numCols = Math.max(...rowsArr.map((l) => l.length));
    const grid = rowsArr.map((line) => line.split(''));

    // Visual radius measured in row-height units so the hover circle looks round.
    const HOVER_RADIUS = 8.5;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = null;
    let hovering = false;
    let targetCol = numCols * 0.5;
    let targetRow = numRows * 0.5;
    let curCol = targetCol;
    let curRow = targetRow;
    let curRadius = 0;
    let pulseWaves = [];
    let lastTime = 0;

    const toGridCoords = (clientX, clientY) => {
      const rect = pre.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      targetCol = nx * (numCols - 1);
      targetRow = ny * (numRows - 1);

      const stageRect = stage.getBoundingClientRect();
      stage.style.setProperty('--ascii-mx', `${((clientX - stageRect.left) / stageRect.width) * 100}%`);
      stage.style.setProperty('--ascii-my', `${((clientY - stageRect.top) / stageRect.height) * 100}%`);
    };

    const tick = (now) => {
      rafId = null;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const followEase = 1 - Math.exp(-dt * 18);
      curCol += (targetCol - curCol) * followEase;
      curRow += (targetRow - curRow) * followEase;

      const targetR = hovering ? HOVER_RADIUS : 0;
      const radiusEase = 1 - Math.exp(-dt * (hovering ? 14 : 9));
      curRadius += (targetR - curRadius) * radiusEase;

      pulseWaves = pulseWaves.filter((w) => now - w.start < 750);

      if (!hovering && curRadius < 0.15 && pulseWaves.length === 0) {
        curRadius = 0;
        pre.textContent = asciiText;
        stage.classList.remove('is-hovered');
        lastTime = 0;
        return;
      }

      const ratio = ratioRef.current || 0.6;
      const step = Math.floor(now / 52);
      const waveTime = now * 0.008;
      const nextLines = new Array(numRows);

      for (let r = 0; r < numRows; r++) {
        const srcRow = grid[r];
        const rowLen = srcRow.length;
        const outChars = new Array(rowLen);

        for (let c = 0; c < rowLen; c++) {
          const ch = srcRow[c];
          if (ch === ' ') {
            outChars[c] = ' ';
            continue;
          }

          // Aspect-corrected visual distance in row units -> true circular radius
          const dx = (c - curCol) * ratio;
          const dy = r - curRow;
          const dist = Math.hypot(dx, dy);

          let active = false;
          let rippleIntensity = 0;

          if (curRadius > 0.2 && dist < curRadius) {
            const norm = 1 - dist / curRadius;
            // Subtle breathing edge wave around the circle perimeter
            const shimmer = 0.5 + 0.5 * Math.sin(dist * 1.5 - waveTime + (c + r) * 0.25);
            if (norm > 0.32 || shimmer > 0.42) {
              active = true;
              rippleIntensity = norm;
            }
          }

          if (!active && pulseWaves.length > 0) {
            for (const w of pulseWaves) {
              const age = (now - w.start) / 750;
              const ringRadius = age * 26;
              const ringDist = Math.abs(Math.hypot((c - w.col) * ratio, r - w.row) - ringRadius);
              if (ringDist < 2.2) {
                active = true;
                rippleIntensity = 1 - age;
                break;
              }
            }
          }

          if (active) {
            const pool = getPoolForChar(ch);
            const hash = (c * 13 + r * 31 + step + Math.round(rippleIntensity * 7)) >>> 0;
            outChars[c] = pool[hash % pool.length];
          } else {
            outChars[c] = ch;
          }
        }

        nextLines[r] = outChars.join('');
      }

      pre.textContent = nextLines.join('\n');
      rafId = window.requestAnimationFrame(tick);
    };

    const kick = () => {
      if (reducedMotion || rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerEnter = (e) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      hovering = true;
      toGridCoords(e.clientX, e.clientY);
      curCol = targetCol;
      curRow = targetRow;
      stage.classList.add('is-hovered');
      kick();
    };

    const handlePointerMove = (e) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      if (!hovering) {
        hovering = true;
        stage.classList.add('is-hovered');
      }
      toGridCoords(e.clientX, e.clientY);
      kick();
    };

    const handlePointerLeave = () => {
      hovering = false;
      kick();
    };

    const handlePointerDown = (e) => {
      if (reducedMotion) return;
      toGridCoords(e.clientX, e.clientY);
      pulseWaves.push({ col: targetCol, row: targetRow, start: performance.now() });
      kick();
    };

    stage.addEventListener('pointerenter', handlePointerEnter);
    stage.addEventListener('pointermove', handlePointerMove);
    stage.addEventListener('pointerleave', handlePointerLeave);
    stage.addEventListener('pointerdown', handlePointerDown);

    return () => {
      stage.removeEventListener('pointerenter', handlePointerEnter);
      stage.removeEventListener('pointermove', handlePointerMove);
      stage.removeEventListener('pointerleave', handlePointerLeave);
      stage.removeEventListener('pointerdown', handlePointerDown);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      pre.textContent = asciiText;
      stage.classList.remove('is-hovered');
    };
  }, [asciiText]);

  return (
    <div
      ref={stageRef}
      className={`ascii-portrait ${className}`.trim()}
      role="img"
      aria-label="ASCII art portrait of Hamim Reja"
    >
      {asciiText && (
        <pre ref={preRef} className="ascii-portrait__pre" style={{ fontSize: `${fontSize}px` }} aria-hidden="true">
          {asciiText}
        </pre>
      )}
    </div>
  );
}
