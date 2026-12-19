import { useEffect, useId, useRef } from 'react';
import { websiteConfig } from '@/data/ConfigData';
import './Footer_2.css';

const { name, socials } = websiteConfig.profile;
const [firstName, ...remainingNames] = name.split(' ');

function LinkedInMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="footer2__icon">
      <path
        fill="currentColor"
        d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"
      />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="footer2__icon">
      <path
        fill="currentColor"
        d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33c.85 0 1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"
      />
    </svg>
  );
}

function InstagramMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="footer2__icon">
      <path
        fill="currentColor"
        d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8A1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5a5 5 0 0 1-5 5a5 5 0 0 1-5-5a5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3a3 3 0 0 0 3 3a3 3 0 0 0 3-3a3 3 0 0 0-3-3Z"
      />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: socials.linkedin, Icon: LinkedInMark },
  { label: 'GitHub', href: socials.github, Icon: GitHubMark },
  { label: 'Instagram', href: socials.instagram, Icon: InstagramMark },
];

export default function Footer_2() {
  const footerRef = useRef(null);
  const stageRef = useRef(null);
  const cardWrapRef = useRef(null);
  const waveRef = useRef(null);
  const fillClipId = useId();
  const year = new Date().getFullYear();

  // Pins the stage and drives the signature wave fill on the "Hamim Reja" wordmark.
  useEffect(() => {
    const footer = footerRef.current;
    const stage = stageRef.current;
    const cardWrap = cardWrapRef.current;
    const wave = waveRef.current;
    if (!footer || !stage || !cardWrap || !wave) return;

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
      const availableGridHeight = Math.max(0, viewportHeight - cardWrap.getBoundingClientRect().height);
      footer.style.setProperty('--f2-grid-max-height', `${availableGridHeight}px`);
      const stageHeight = stage.getBoundingClientRect().height;
      pinTop = Math.max(0, viewportHeight - stageHeight);
      outlineDistance = Math.min(96, viewportHeight * 0.12);
      revealDistance = Math.max(1, viewportHeight * 0.9);
      footer.style.setProperty('--f2-pin-top', `${pinTop}px`);
      footer.style.setProperty('--f2-scroll-distance', `${outlineDistance + revealDistance + 1}px`);
      scheduleFill();
    };

    const observer = new ResizeObserver(updateLayout);
    observer.observe(cardWrap);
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const wordmark = (
    <>
      {firstName} <em>{remainingNames.join(' ')}</em>
    </>
  );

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
        {/* Modern Dark Accent card on TOP with pop-out B&W cutout portrait */}
        <div ref={cardWrapRef} className="footer2__card-wrap">
          <div className="footer2__card">
            <div className="footer2__bg" aria-hidden="true">
              <svg
                className="footer2__arcs"
                viewBox="0 0 600 420"
                fill="none"
                preserveAspectRatio="xMaxYMax slice"
              >
                <circle cx="490" cy="270" r="290" stroke="rgba(255,255,255,0.11)" strokeWidth="1" />
                <circle cx="520" cy="360" r="220" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              </svg>
              <svg className="footer2__sparkle" viewBox="0 0 40 40" fill="none">
                <path
                  d="M20 2C20 12.5 27.5 20 38 20C27.5 20 20 27.5 20 38C20 27.5 12.5 20 2 20C12.5 20 20 12.5 20 2Z"
                  fill="#FFFFFF"
                />
              </svg>
            </div>

            <div className="footer2__content">
              <div className="footer2__copy">
                <p className="footer2__eyebrow">HAVE A PROJECT IN MIND?</p>
                <h2 className="footer2__title">Let&rsquo;s connect.</h2>

                <nav className="footer2__pills" aria-label="Social profiles">
                  {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer2__pill"
                      aria-label={label}
                    >
                      <Icon />
                      <span>{label}</span>
                      <span className="footer2__arrow" aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  ))}
                </nav>
              </div>

              <div className="footer2__bottom">
                <p className="footer2__copyright">
                  &copy; {year} {name}. All rights reserved.
                </p>
                <button type="button" onClick={scrollToTop} className="footer2__top-btn">
                  Back to top <span aria-hidden="true">&uarr;</span>
                </button>
              </div>
            </div>

            <div className="footer2__portrait-wrap" aria-hidden="true">
              <img
                src="/footer-portrait.webp"
                alt=""
                className="footer2__portrait"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>

        {/* Giant clean (grid-free) "Hamim Reja" outlined/wave-fill wordmark on BOTTOM */}
        <div className="footer2__wordmark-wrap">
          <p className="footer2__name">
            <span className="footer2__outline">{wordmark}</span>
            <span
              className="footer2__fill"
              style={{ '--f2-fill-clip': `url("#${fillClipId}")` }}
              aria-hidden="true"
            >
              {wordmark}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
