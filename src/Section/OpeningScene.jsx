import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-react'
import { GlowKeyButton } from '@/components/ui/glow-key-button'
import { SHOW_SITE_ACTIONS } from '@/lib/uiFlags'
import HeroSection, { HERO_PORTRAIT_URL } from './HeroSection'
import './OpeningScene.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const ABOUT_COPY = [
  "I'm Hamim Reja, a Full-Stack Software Engineer in Kolkata building scalable web platforms, real-time WebRTC backends, and Edge AI systems.",
  'From zero-to-one startup products to production apps serving thousands of users, I take software from first prototype to reliable production.',
]

export default function OpeningScene({ isIntroActive }) {
  const opening = useRef(null)
  const stage = useRef(null)
  const portraitTarget = useRef(null)
  const about = useRef(null)

  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference) and (min-height: 38rem)', () => {
      const track = opening.current
      const scene = stage.current
      const target = portraitTarget.current
      const select = gsap.utils.selector(track)
      const [artwork] = select('.portfolio-hero__artwork')
      const [portrait] = select('.portfolio-hero__portrait-window')
      const [backdrop] = select('.portfolio-hero__backdrop-motion')
      const [hero] = select('.portfolio-hero')
      const identityLabels = select('.portfolio-hero__name, .portfolio-hero__role')
      const identitySlots = select('.portfolio-about__identity-slot')
      const primaryInk = getComputedStyle(about.current).getPropertyValue('--about-copy-primary').trim()
      const slideFromBottom = (_, element) => scene.clientHeight - element.offsetTop
      const identityScale = (index, element) => {
        const slot = identitySlots[index]
        return Math.min(slot.offsetHeight / element.offsetHeight, slot.offsetWidth / element.offsetWidth)
      }
      const identityX = (index, element) => {
        const slot = identitySlots[index]
        const center = getComputedStyle(slot).textAlign === 'center'
        const alignment = center ? (slot.offsetWidth - element.offsetWidth * identityScale(index, element)) / 2 : 0
        return slot.getBoundingClientRect().left - hero.getBoundingClientRect().left - element.offsetLeft + alignment
      }

      track.setAttribute('data-about-scroll', '')

      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: () => `+=${track.offsetHeight - scene.offsetHeight}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
        .to(backdrop, {
          x: () => scene.getBoundingClientRect().left - artwork.getBoundingClientRect().left,
          y: () => scene.getBoundingClientRect().top - artwork.getBoundingClientRect().top,
          scaleX: () => (scene.getBoundingClientRect().width + 1) / artwork.getBoundingClientRect().width,
          scaleY: () => (scene.getBoundingClientRect().height + 1) / artwork.getBoundingClientRect().height,
          duration: 0.42,
        }, 0)
        .to(portrait, {
          x: () => {
            const destination = target.getBoundingClientRect()
            const initial = artwork.getBoundingClientRect()
            return (destination.left + destination.width / 2) - (initial.left + initial.width / 2)
          },
          y: () => target.getBoundingClientRect().bottom - artwork.getBoundingClientRect().bottom,
          scale: () => target.clientHeight / portrait.offsetHeight,
          duration: 0.5,
          ease: 'power1.inOut',
        }, 0)
        .to(identityLabels, {
          x: identityX,
          y: (index, element) => identitySlots[index].getBoundingClientRect().top - hero.getBoundingClientRect().top - element.offsetTop,
          scale: identityScale,
          duration: 0.42,
          ease: 'power1.inOut',
        }, 0)
        .to(portrait, { '--about-portrait-fade-start': '78%', duration: 0.18 }, 0.32)
        .fromTo(select('.portfolio-about__heading'),
          { y: slideFromBottom, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.18, ease: 'power2.out' },
          0.43)
        .fromTo(select('.portfolio-about__description'),
          { y: slideFromBottom, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.17, ease: 'power2.out' },
          0.55)
        .to(select('.portfolio-about__word'),
          { color: primaryInk, duration: 0.065, stagger: { amount: 0.22 } },
          0.715)

      const observer = new ResizeObserver(() => ScrollTrigger.refresh())
      observer.observe(scene)
      observer.observe(artwork)
      observer.observe(target)
      identityLabels.forEach(label => observer.observe(label))

      return () => {
        observer.disconnect()
        track.removeAttribute('data-about-scroll')
      }
    }, opening.current)

    return () => media.revert()
  }, { scope: opening })

  return (
    <div ref={opening} className="portfolio-opening">
      <span id="about" className="portfolio-opening__about-anchor" aria-hidden="true" />
      <div ref={stage} className="portfolio-opening__stage">
        <HeroSection isIntroActive={isIntroActive} />
        <section ref={about} className="portfolio-about" aria-labelledby="about-heading">
          <div className="portfolio-about__identity" aria-hidden="true">
            <span className="portfolio-about__identity-slot" />
            <span className="portfolio-about__identity-slot" />
          </div>
          <div className="portfolio-about__copy">
            <h2 id="about-heading" className="portfolio-about__heading">About Hamim</h2>
            <div className="portfolio-about__description">
              {ABOUT_COPY.map(paragraph => (
                <p key={paragraph}>
                  {paragraph.split(' ').map((word, index) => (
                    <span key={index} className="portfolio-about__word">{word}{' '}</span>
                  ))}
                </p>
              ))}
              {SHOW_SITE_ACTIONS && (
                <div className="portfolio-about__actions">
                  <GlowKeyButton
                    to="/#experience"
                    variant="dark"
                    glow="none"
                    bezel="none"
                    size="md"
                    font="pixel"
                    iconRight={<ArrowUpRight strokeWidth={2.25} />}
                  >
                    View experience
                  </GlowKeyButton>
                </div>
              )}
            </div>
          </div>
          <div ref={portraitTarget} className="portfolio-about__portrait-area" aria-hidden="true">
            <img src={HERO_PORTRAIT_URL} className="portfolio-about__portrait" alt="" loading="lazy" />
          </div>
        </section>
      </div>
    </div>
  )
}
