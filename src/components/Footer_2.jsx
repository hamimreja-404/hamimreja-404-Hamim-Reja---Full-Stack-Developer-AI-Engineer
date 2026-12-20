import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { websiteConfig } from '@/data/ConfigData';
import { createASCIIShift } from '@/lib/asciiShift';
import { SHOW_SITE_ACTIONS } from '@/lib/uiFlags';
import './Footer_2.css';

const { name, email, socials } = websiteConfig.profile;
const WORDMARK = name.toUpperCase();

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: socials.linkedin },
  { label: 'GitHub', href: socials.github },
  { label: 'Instagram', href: socials.instagram },
];

const NAV_LINKS = [
  { label: 'Projects', to: '/projects', external: false },
  { label: 'About', to: '/#about', external: false },
  { label: 'Work', to: '/#experience', external: false },
  { label: 'Writings', to: '/blog', external: false },
];

function SparkleMark() {
  return (
    <svg className="footer2__sparkle" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M24 2C24 14.2 33.8 24 46 24C33.8 24 24 33.8 24 46C24 33.8 14.2 24 2 24C14.2 24 24 14.2 24 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg className="footer2__copy-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="footer2__check-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path className="footer2__check-path" d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function Footer_2() {
  const footerRef = useRef(null);
  const stageRef = useRef(null);
  const waveRef = useRef(null);
  const connectHeadingRef = useRef(null);
  const connectLinksRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const portraitRevealRef = useRef(null);
  const copyTimeoutRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [portraitVisible, setPortraitVisible] = useState(false);
  const fillClipId = useId();

  // Attach ASCII glitch ripple animation to "Let's connect" heading and social links.
  useEffect(() => {
    const instances = [];

    if (connectHeadingRef.current) {
      instances.push(
        createASCIIShift(connectHeadingRef.current, {
          dur: 700,
          spread: 0.42,
        }),
      );
    }

    if (connectLinksRef.current) {
      const links = Array.from(connectLinksRef.current.querySelectorAll('a'));
      links.forEach((link) => {
        if (link.textContent.trim().length > 0) {
          instances.push(createASCIIShift(link, { dur: 520, spread: 0.36 }));
        }
      });
    }

    // Trigger one subtle ASCII entrance ripple when the heading scrolls into view.
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let triggerObserver = null;
    if (!reducedMotion && connectHeadingRef.current) {
      let played = false;
      triggerObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !played) {
            played = true;
            const heading = connectHeadingRef.current;
            const rect = heading.getBoundingClientRect();
            heading.dispatchEvent(
              new MouseEvent('mouseenter', {
                clientX: rect.left + rect.width * 0.25,
                clientY: rect.top + rect.height * 0.5,
              }),
            );
            heading.dispatchEvent(new MouseEvent('mouseleave'));
            triggerObserver?.disconnect();
          }
        },
        { threshold: 0.5 },
      );
      triggerObserver.observe(connectHeadingRef.current);
    }

    return () => {
      triggerObserver?.disconnect();
      instances.forEach((instance) => instance.destroy());
    };
  }, []);

  // Reveal the portrait smoothly rising up from the bottom edge when scrolled into view.
  useEffect(() => {
    const target = portraitWrapRef.current;
    if (!target) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPortraitVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPortraitVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(target);

    return () => observer.disconnect();
  }, []);

  // Cursor-tracked radial color reveal over the grayscale portrait.
  useEffect(() => {
    const wrap = portraitWrapRef.current;
    const colorLayer = portraitRevealRef.current;
    if (!wrap || !colorLayer) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    let rafId = null;
    let hovering = false;
    let targetX = 50;
    let targetY = 42;
    let curX = 50;
    let curY = 42;
    let curR = 0;
    let targetR = 0;
    let tiltX = 0;
    let tiltY = 0;
    let curTiltX = 0;
    let curTiltY = 0;

    const tick = () => {
      rafId = null;
      curX += (targetX - curX) * 0.18;
      curY += (targetY - curY) * 0.18;
      curR += (targetR - curR) * (hovering ? 0.16 : 0.11);
      curTiltX += (tiltX - curTiltX) * 0.12;
      curTiltY += (tiltY - curTiltY) * 0.12;

      colorLayer.style.setProperty('--reveal-x', `${curX.toFixed(2)}%`);
      colorLayer.style.setProperty('--reveal-y', `${curY.toFixed(2)}%`);
      colorLayer.style.setProperty('--reveal-r', `${curR.toFixed(1)}px`);
      wrap.style.setProperty('--portrait-shift-x', `${curTiltX.toFixed(2)}px`);
      wrap.style.setProperty('--portrait-shift-y', `${curTiltY.toFixed(2)}px`);

      const moving =
        Math.abs(targetX - curX) > 0.08 ||
        Math.abs(targetY - curY) > 0.08 ||
        Math.abs(targetR - curR) > 0.4 ||
        Math.abs(tiltX - curTiltX) > 0.05 ||
        Math.abs(tiltY - curTiltY) > 0.05;

      if (moving) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!hovering && curR < 1) {
        colorLayer.style.setProperty('--reveal-r', '0px');
        wrap.classList.remove('is-revealing');
      }
    };

    const kick = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    };

    const updateTarget = (e) => {
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      targetX = nx * 100;
      targetY = ny * 100;
      targetR = Math.min(rect.width, rect.height) * 0.46;
      tiltX = (nx - 0.5) * 8;
      tiltY = (ny - 0.5) * 5;
    };

    const onEnter = (e) => {
      if (e.pointerType === 'touch') return;
      hovering = true;
      updateTarget(e);
      curX = targetX;
      curY = targetY;
      wrap.classList.add('is-revealing');
      kick();
    };

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      if (!hovering) {
        hovering = true;
        wrap.classList.add('is-revealing');
      }
      updateTarget(e);
      kick();
    };

    const onLeave = () => {
      hovering = false;
      targetR = 0;
      tiltX = 0;
      tiltY = 0;
      kick();
    };

    wrap.addEventListener('pointerenter', onEnter);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);

    return () => {
      wrap.removeEventListener('pointerenter', onEnter);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Smoothly fills HAMIM REJA when reaching the bottom, and unfills with the exact inverted wave when scrolling back up.
  useEffect(() => {
    const stage = stageRef.current;
    const wave = waveRef.current;
    if (!stage || !wave) return;

    const setWave = (progress, drift = progress) => {
      // Keep the clip path covering x=[0..1] throughout: path spans [-0.36..1.44],
      // so translating by -0.36 leaves right edge at 1.08 (>= 1.0, never clips).
      wave.setAttribute('transform', `translate(${-0.36 * drift} ${1.08 - 1.28 * progress})`);
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWave(1, 0);
      return;
    }

    const FILL_DURATION = 1450;
    let rafId = null;
    let target = 0;
    let current = 0;
    let lastTime = 0;

    setWave(0, 0);

    const renderWave = (t) => {
      // Single monotonic curve guarantees the inverted unfill is seamless even if reversed mid-wave.
      const eased = 1 - Math.pow(1 - t, 3);
      setWave(eased, t);
    };

    const step = (now) => {
      const dt = lastTime ? Math.min(50, now - lastTime) : 16;
      lastTime = now;
      const delta = dt / FILL_DURATION;

      current = target === 1 ? Math.min(1, current + delta) : Math.max(0, current - delta);
      renderWave(current);

      if ((target === 1 && current < 1) || (target === 0 && current > 0)) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
        lastTime = 0;
      }
    };

    const setTarget = (next) => {
      if (next === target) return;
      target = next;
      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(step);
      }
    };

    const checkPosition = () => {
      const viewportHeight = document.documentElement.clientHeight;
      const rect = stage.getBoundingClientRect();

      // Hysteresis band prevents jitter right around the trigger threshold.
      if (rect.bottom <= viewportHeight + 24) {
        setTarget(1);
      } else if (rect.bottom > viewportHeight + 56) {
        setTarget(0);
      }
    };

    checkPosition();
    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition);

    return () => {
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const input = document.createElement('input');
        input.value = email;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <footer ref={footerRef} className="footer2" aria-label="Footer">
      <svg className="footer2__clip" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={fillClipId} clipPathUnits="objectBoundingBox">
            <path
              ref={waveRef}
              d="M -.36 0 Q -.27 -.12 -.18 0 T 0 0 T .18 0 T .36 0 T .54 0 T .72 0 T .9 0 T 1.08 0 T 1.26 0 T 1.44 0 V 1.2 H -.36 Z"
              transform="translate(0 1.08)"
            />
          </clipPath>
        </defs>
      </svg>

      <div ref={stageRef} className="footer2__stage">
        {/* Open editorial footer band — portrait emerges from bottom overlapping ~5% of HAMIM */}
        <div className={SHOW_SITE_ACTIONS ? 'footer2__upper' : 'footer2__upper footer2__upper--compact'}>
          {/* Left column: ASCII-animated Let's connect + socials + email */}
          <div className="footer2__connect">
            <p className="footer2__eyebrow">Have a project in mind?</p>
            <h2 ref={connectHeadingRef} className="footer2__connect-title">
              Let&rsquo;s connect
            </h2>

            <nav ref={connectLinksRef} className="footer2__socials" aria-label="Social profiles">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer2__social-link"
                  aria-label={label}
                >
                  {label}
                </a>
              ))}
            </nav>

            <div className="footer2__email">
              <a href={`mailto:${email}`} className="footer2__email-link">
                {email}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={copied ? 'footer2__copy is-copied' : 'footer2__copy'}
                aria-label={copied ? 'Copied to clipboard' : 'Copy email address'}
              >
                <span className="footer2__copy-inner">
                  {copied ? (
                    <span key="copied" className="footer2__copy-state footer2__copy-state--done">
                      <CheckIcon />
                      <span>Copied to clipboard</span>
                    </span>
                  ) : (
                    <span key="copy" className="footer2__copy-state">
                      <CopyIcon />
                      <span>Copy</span>
                    </span>
                  )}
                </span>
                <span className="footer2__copy-bar" aria-hidden="true" />
              </button>
              <span className="footer2__sr" role="status" aria-live="polite">
                {copied ? 'Email copied to clipboard' : ''}
              </span>
            </div>
          </div>

          {/* Middle column: clean site navigation (hidden while only landing page is live) */}
          {SHOW_SITE_ACTIONS && (
            <nav className="footer2__nav" aria-label="Footer navigation">
              <p className="footer2__eyebrow">Explore</p>
              <ul className="footer2__nav-list">
                {NAV_LINKS.map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to} className="footer2__nav-link">
                      <span>{label}</span>
                      <span className="footer2__nav-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Right column: bottom-emerging cutout portrait at the far right + rhythmic sparkle */}
          <div className="footer2__visual">
            <div
              ref={portraitWrapRef}
              className={portraitVisible ? 'footer2__portrait-wrap is-visible' : 'footer2__portrait-wrap'}
              aria-hidden="true"
            >
              <div className="footer2__portrait-motion">
                <img
                  src="/footer-portrait.webp"
                  alt=""
                  width="722"
                  height="950"
                  className="footer2__portrait footer2__portrait--gray"
                  loading="lazy"
                  decoding="async"
                />
                <img
                  ref={portraitRevealRef}
                  src="/footer-portrait.webp"
                  alt=""
                  width="722"
                  height="950"
                  className="footer2__portrait footer2__portrait--color"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            <div className="footer2__sparkle-wrap" aria-hidden="true">
              <SparkleMark />
            </div>
          </div>
        </div>

        {/* Monumental extra-bold uppercase HAMIM wordmark with wave-fill scroll animation */}
        <div className="footer2__wordmark-wrap">
          <p className="footer2__name" aria-label={name}>
            <span className="footer2__outline">{WORDMARK}</span>
            <span
              className="footer2__fill"
              style={{ '--f2-fill-clip': `url("#${fillClipId}")` }}
              aria-hidden="true"
            >
              {WORDMARK}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
