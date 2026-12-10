import { useEffect, useId, useRef, useState } from 'react';
import { websiteConfig } from '@/data/ConfigData';
import './Footer.css';

const indiaTime = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const { name, email, socials } = websiteConfig.profile;
const [firstName, ...remainingNames] = name.split(' ');

function FooterClock() {
  const [time, setTime] = useState(() => indiaTime.format(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => setTime(indiaTime.format(new Date())), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <time dateTime={time}>IST - {time}</time>;
}

export default function Footer() {
  const footerRef = useRef(null);
  const stageRef = useRef(null);
  const detailsRef = useRef(null);
  const waveRef = useRef(null);
  const fillClipId = useId();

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
      // Move the crest past both edges so the outline and solid fill are clean.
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
      // Keep the last fraction of scroll available for the fill on all pixel densities.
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
    };
  }, []);

  const wordmark = <>{firstName} <em>{remainingNames.join(' ')}</em></>;

  const scrollToTop = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
  };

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
          <p className="portfolio-footer__copyright">© {new Date().getFullYear()} All rights reserved.</p>

          <nav className="portfolio-footer__links" aria-label="Footer contact links">
            <a href={`mailto:${email}`}>Email</a>
            <a href={socials.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={socials.instagram} target="_blank" rel="noreferrer">Instagram</a>
          </nav>

          <div className="portfolio-footer__links">
            <button type="button" onClick={scrollToTop}>To top</button>
            <FooterClock />
          </div>
        </div>
      </div>
    </footer>
  );
}
