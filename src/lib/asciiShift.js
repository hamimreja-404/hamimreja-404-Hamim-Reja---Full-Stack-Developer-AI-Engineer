const WAVE_THRESH = 3;
const CHAR_MULT = 3;
const ANIM_STEP = 40;
const WAVE_BUF = 5;

/**
 * ASCII glitch ripple hover animation for text elements.
 * Adapted from Bastien Cornier's createASCIIShift experiment.
 */
export function createASCIIShift(el, opts = {}) {
  let origTxt = el.textContent;
  let origChars = origTxt.split('');
  let isAnim = false;
  let cursorPos = 0;
  let waves = [];
  let animId = null;
  let isHover = false;
  let origW = null;

  const cfg = {
    dur: 550,
    chars: '.,·-~+:;=*!?&#$@0123456789',
    preserveSpaces: true,
    spread: 0.35,
    ...opts,
  };

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const updateCursorPos = (e) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || origTxt.length === 0) return;
    const x = e.clientX - rect.left;
    const len = origTxt.length;
    const pos = Math.round((x / rect.width) * len);
    cursorPos = Math.max(0, Math.min(pos, len - 1));
  };

  const cleanupWaves = (t) => {
    waves = waves.filter((w) => t - w.startTime < cfg.dur);
  };

  const calcWaveEffect = (charIdx, t) => {
    let shouldAnim = false;
    let resultChar = origChars[charIdx];

    for (const w of waves) {
      const age = t - w.startTime;
      const prog = Math.min(age / cfg.dur, 1);
      const dist = Math.abs(charIdx - w.startPos);
      const maxDist = Math.max(w.startPos, origChars.length - w.startPos - 1);
      const rad = (prog * (maxDist + WAVE_BUF)) / cfg.spread;

      if (dist <= rad) {
        shouldAnim = true;
        const intens = Math.max(0, rad - dist);
        if (intens <= WAVE_THRESH && intens > 0) {
          const glyphIdx =
            (dist * CHAR_MULT + Math.floor(age / ANIM_STEP)) % cfg.chars.length;
          resultChar = cfg.chars[glyphIdx];
        }
      }
    }

    return { shouldAnim, char: resultChar };
  };

  const genScrambledTxt = (t) =>
    origChars
      .map((char, i) => {
        if (cfg.preserveSpaces && char === ' ') return ' ';
        const res = calcWaveEffect(i, t);
        return res.shouldAnim ? res.char : char;
      })
      .join('');

  const stop = () => {
    el.textContent = origTxt;
    el.classList.remove('as');

    if (origW !== null) {
      el.style.width = '';
      el.style.maxWidth = '';
      origW = null;
    }
    isAnim = false;
    animId = null;
  };

  const start = () => {
    if (isAnim || prefersReducedMotion()) return;

    if (origW === null) {
      origW = el.getBoundingClientRect().width;
      if (origW > 0) {
        const locked = `${Math.ceil(origW)}px`;
        el.style.width = locked;
        el.style.maxWidth = locked;
      }
    }

    isAnim = true;
    el.classList.add('as');

    const animate = () => {
      const t = Date.now();
      cleanupWaves(t);

      if (waves.length === 0) {
        stop();
        return;
      }

      el.textContent = genScrambledTxt(t);
      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);
  };

  const startWave = () => {
    if (prefersReducedMotion()) return;
    waves.push({
      startPos: cursorPos,
      startTime: Date.now(),
      id: Math.random(),
    });
    if (!isAnim) start();
  };

  const handleEnter = (e) => {
    isHover = true;
    updateCursorPos(e);
    startWave();
  };

  const handleMove = (e) => {
    if (!isHover) return;
    const old = cursorPos;
    updateCursorPos(e);
    if (cursorPos !== old) startWave();
  };

  const handleLeave = () => {
    isHover = false;
  };

  el.addEventListener('mouseenter', handleEnter);
  el.addEventListener('mousemove', handleMove);
  el.addEventListener('mouseleave', handleLeave);

  const resetToOrig = () => {
    waves = [];
    if (animId !== null) {
      window.cancelAnimationFrame(animId);
      animId = null;
    }
    stop();
  };

  const updateTxt = (newTxt) => {
    origTxt = newTxt;
    origChars = newTxt.split('');
    if (!isAnim) el.textContent = newTxt;
  };

  const destroy = () => {
    resetToOrig();
    el.removeEventListener('mouseenter', handleEnter);
    el.removeEventListener('mousemove', handleMove);
    el.removeEventListener('mouseleave', handleLeave);
  };

  return { updateTxt, resetToOrig, destroy };
}
