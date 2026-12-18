import { useEffect, useId, useRef, useState } from 'react';
import { websiteConfig } from '@/data/ConfigData';
import { createASCIIShift } from '@/lib/asciiShift';
import AsciiPortrait from './AsciiPortrait';
import './Footer.css';

const { name, email, socials } = websiteConfig.profile;
const [firstName, ...remainingNames] = name.split(' ');

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: socials.linkedin },
  { label: 'GitHub', href: socials.github },
  { label: 'Instagram', href: socials.instagram },
];

export default function Footer() {
  const footerRef = useRef(null);
  const stageRef = useRef(null);
  const detailsRef = useRef(null);
  const socialsRef = useRef(null);
  const waveRef = useRef(null);
  const copyTimeoutRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const fillClipId = useId();

  // Attach ASCII glitch ripple animation to social links (LinkedIn, GitHub, Instagram).
  useEffect(() => {
    const nav = socialsRef.current;
    if (!nav) return;

    const links = Array.from(nav.querySelectorAll('a'));
    const instances = links
      .filter((link) => link.textContent.trim().length > 0)
      .map((link) => createASCIIShift(link, { dur: 550, spread: 0.35 }));

    return () => {
      instances.forEach((instance) => instance.destroy());
    };
  }, []);

  // Pins the stage and drives the wave fill on the wordmark.
  useEffect(() => {
    const footer = footerRef.current;
    const stage = stageRef.current;
    const details = detailsRef.current;
    const wave = waveRef.current;
    let pinTop = 0;
    let outlineDistance = 0;
    let revealDistance = 1;
    let frame = null;

    const updateFill = () => {
      frame = null;
      const scrolledPastOutline = pinTop - footer.getBoundingClientRect().top - outlineDistance;
      const progress = Math.min(1, Math.max(0, scrolledPastOutline / revealDistance));
      wave.setAttribute('transform', `translate(${-0.36 * progress} ${1.08 - 1.16 * progress})`);
    };

    const scheduleFill = () => {
      if (frame === null) frame = window.requestAnimationFrame(updateFill);
    };

    const updateLayout = () => {
      const viewportHeight = document.documentElement.clientHeight;
      const availableGridHeight = Math.max(0, viewportHeight - details.getBoundingClientRect().height);
      footer.style.setProperty('--footer-grid-max-height', `${availableGridHeight}px`);
      const stageHeight = stage.getBoundingClientRect().height;
      pinTop = Math.max(0, viewportHeight - stageHeight);
      outlineDistance = Math.min(96, viewportHeight * 0.12);
      revealDistance = Math.max(1, viewportHeight * 0.9);
      footer.style.setProperty('--footer-pin-top', `${pinTop}px`);
      footer.style.setProperty('--footer-scroll-distance', `${outlineDistance + revealDistance + 1}px`);
      scheduleFill();
    };

    const observer = new ResizeObserver(updateLayout);
    observer.observe(details);
    updateLayout();
    window.addEventListener('scroll', scheduleFill, { passive: true });
    window.addEventListener('resize', updateLayout);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleFill);
      window.removeEventListener('resize', updateLayout);
      if (frame !== null) window.cancelAnimationFrame(frame);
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
      copyTimeoutRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const wordmark = (
    <>
      {firstName} <em>{remainingNames.join(' ')}</em>
    </>
  );

  return (
    <footer ref={footerRef} className="portfolio-footer">
      <svg className="portfolio-footer__clip" width="0" height="0" aria-hidden="true" focusable="false">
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

      <div ref={stageRef} className="portfolio-footer__stage">
        <div className="portfolio-footer__grid">
          <p className="portfolio-footer__name">
            <span className="portfolio-footer__outline">{wordmark}</span>
            <span
              className="portfolio-footer__fill"
              style={{ '--footer-fill-clip': `url("#${fillClipId}")` }}
              aria-hidden="true"
            >
              {wordmark}
            </span>
          </p>
        </div>

        <div ref={detailsRef} className="portfolio-footer__details">
          <div className="portfolio-footer__main">
            <nav ref={socialsRef} className="portfolio-footer__socials" aria-label="Social profiles">
              {SOCIAL_LINKS.map(({ label, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  {label}
                </a>
              ))}
            </nav>

            <div className="portfolio-footer__email">
              <a href={`mailto:${email}`}>{email}</a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={copied ? 'is-copied' : undefined}
                aria-label={copied ? 'Email copied' : 'Copy email address'}
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
              <span className="portfolio-footer__sr" role="status" aria-live="polite">
                {copied ? 'Email copied to clipboard' : ''}
              </span>
            </div>
          </div>

          <div className="portfolio-footer__portrait">
            <AsciiPortrait />
          </div>

          <div className="portfolio-footer__bar">
            <p>Made with Love by {name}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
