import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import './HeroSection.css'

gsap.registerPlugin(useGSAP)

export const HERO_PORTRAIT_URL = '/hamim-hero-cutout.png'
const HERO_REVEAL_DURATION_SECONDS = 2.2

export default function HeroSection({ isIntroActive = false }) {
  const hero = useRef(null)
  const enteredWithIntro = useRef(isIntroActive)

  useGSAP(() => {
    if (isIntroActive || !enteredWithIntro.current) return

    const media = gsap.matchMedia()
    const duration = HERO_REVEAL_DURATION_SECONDS

    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline()
        .fromTo(
          '.portfolio-hero__name, .portfolio-hero__role',
          { opacity: 0 },
          { opacity: 1, duration: duration * 0.29, stagger: duration * 0.06, ease: 'power1.out' },
        )
        .fromTo(
          '.portfolio-hero__backdrop',
          { scaleX: 0 },
          { scaleX: 1, duration: duration * 0.25, ease: 'power3.inOut' },
        )
        .fromTo(
          '.portfolio-hero__portrait',
          { yPercent: 100 },
          { yPercent: 0, duration: duration * 0.4, ease: 'power3.out' },
        )
    }, hero.current)

    return () => media.revert()
  }, { scope: hero, dependencies: [isIntroActive], revertOnUpdate: true })

  return (
    <section
      id="hero"
      ref={hero}
      className="portfolio-hero"
      data-waiting-for-intro={isIntroActive ? '' : undefined}
      aria-labelledby="hero-heading"
      itemScope
      itemType="https://schema.org/Person"
    >
      <h1 id="hero-heading" className="portfolio-hero__name" itemProp="name">HAMIM REJA</h1>
      <meta itemProp="addressLocality" content="Kolkata" />
      <meta itemProp="addressCountry" content="India" />
      <div className="portfolio-hero__artwork">
        <div className="portfolio-hero__backdrop-motion" aria-hidden="true">
          <div className="portfolio-hero__backdrop" />
        </div>
        <div className="portfolio-hero__portrait-window">
          <img
            className="portfolio-hero__portrait"
            src={HERO_PORTRAIT_URL}
            alt="Hamim Reja — Full-Stack Software Engineer in Kolkata"
            fetchPriority="high"
            itemProp="image"
          />
        </div>
      </div>
      <p className="portfolio-hero__role" itemProp="jobTitle">Software Engineer</p>
    </section>
  )
}
