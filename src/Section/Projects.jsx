import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, ExternalLink } from 'lucide-react'
import { GlowKeyButton } from '@/components/ui/glow-key-button'
import { PROJECTS_DATA } from '@/data/projectsData'
import { SHOW_SITE_ACTIONS } from '@/lib/uiFlags'
import './Projects.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const FEATURED_IDS = [
  'wedding-invites-startup',
  'doctor-platform-internship',
  'attendsync-internship',
  'remotesnap-app',
  'drishti-fyp',
  // 'prantik-educare',
]

const FEATURED_PROJECTS = FEATURED_IDS
  .map(id => PROJECTS_DATA.find(item => item.id === id))
  .filter(Boolean)

const REVEAL_SCROLL = 0.68
const STEP_HOLD = 0.42
const STEP_TRANSITION = 0.96
const FINAL_HOLD = 0.45
const STEP_STRIDE = STEP_HOLD + STEP_TRANSITION
const TRANSITIONS_SCROLL = STEP_STRIDE * Math.max(0, FEATURED_PROJECTS.length - 1)
const ANIMATED_SCROLL = REVEAL_SCROLL + TRANSITIONS_SCROLL

function ProjectMediaSurface({ project, videoRef }) {
  const hasVideo = Boolean(project.video)

  return (
    <div className="projects__media-surface">
      {hasVideo ? (
        <video
          ref={videoRef}
          src={project.video}
          poster={project.coverImage}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-label={`${project.shortTitle} — ${project.categoryLabel} demo video by Hamim Reja`}
          className="projects__media"
        />
      ) : (
        <img
          src={project.coverImage}
          alt={`${project.shortTitle} — ${project.categoryLabel} project built by Hamim Reja`}
          className="projects__media projects__media--motion"
          loading="lazy"
        />
      )}
    </div>
  )
}

function ProjectsDotGrid({ pointerRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let rafId = null
    let isVisible = false
    let startTime = performance.now()

    const renderFrame = (now) => {
      rafId = null
      if (width <= 0 || height <= 0) return

      const elapsed = reducedMotion ? 0 : (now - startTime) / 1000
      const pointer = pointerRef.current
      const targetStrength = pointer.active ? 1 : 0
      pointer.strength += (targetStrength - pointer.strength) * 0.14

      ctx.clearRect(0, 0, width, height)

      const cell = 18
      const cols = Math.ceil(width / cell)
      const rows = Math.ceil(height / cell)
      const radius = 135

      for (let r = 0; r < rows; r++) {
        const py = r * cell + cell * 0.5
        for (let c = 0; c < cols; c++) {
          const px = c * cell + cell * 0.5
          const waveBand = Math.sin((px / width) * Math.PI * 3.0 - elapsed * 1.25) * 0.5 + 0.5
          const centerWaveY =
            height * 0.5 + Math.sin((px / width) * Math.PI * 2.2 - elapsed * 0.95) * (height * 0.24)
          const distWave = Math.abs(py - centerWaveY) / (height * 0.38)
          const waveGlow = Math.max(0, 1 - distWave) * 0.055

          let hoverBoost = 0
          if (pointer.strength > 0.01) {
            const dx = px - pointer.x
            const dy = py - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist < radius) {
              const t = 1 - dist / radius
              hoverBoost = t * t * 0.34 * pointer.strength
            }
          }

          const alpha = 0.045 + waveBand * 0.03 + waveGlow + hoverBoost
          ctx.fillStyle = `rgba(38, 38, 38, ${alpha.toFixed(3)})`
          const size = hoverBoost > 0.08 ? 3.5 : hoverBoost > 0.02 ? 2.5 : 2
          ctx.fillRect(Math.round(px - size / 2), Math.round(py - size / 2), size, size)
        }
      }

      if (isVisible && !reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    const schedule = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(renderFrame)
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      renderFrame(performance.now())
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)

    const visObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      if (isVisible) {
        startTime = performance.now()
        schedule()
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    })
    visObserver.observe(canvas)
    resize()

    return () => {
      resizeObserver.disconnect()
      visObserver.disconnect()
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [pointerRef])

  return <canvas ref={canvasRef} className="projects__dots-canvas" aria-hidden="true" />
}

export default function Projects() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const headingRef = useRef(null)
  const showcaseRef = useRef(null)
  const detailRefs = useRef([])
  const mediaRefs = useRef([])
  const videoRefs = useRef([])
  const leftPointerRef = useRef({ x: -999, y: -999, active: false, strength: 0 })

  const handleLeftPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    leftPointerRef.current.x = e.clientX - rect.left
    leftPointerRef.current.y = e.clientY - rect.top
    leftPointerRef.current.active = true
  }

  const handleLeftPointerLeave = () => {
    leftPointerRef.current.active = false
  }

  const [activeIndex, setActiveIndex] = useState(0)

  // Keep only the active project's video playing for smooth frame rates
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return
      if (index === activeIndex) {
        video.play().catch(() => {})
      } else {
        video.pause()
      }
    })
  }, [activeIndex])

  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference) and (min-width: 64rem) and (min-height: 34rem)', () => {
      const section = sectionRef.current
      const stage = stageRef.current
      const title = headingRef.current
      const showcase = showcaseRef.current
      const details = detailRefs.current.filter(Boolean)
      const mediaCards = mediaRefs.current.filter(Boolean)
      const totalScrollUnits = ANIMATED_SCROLL + FINAL_HOLD

      function syncProject({ progress }) {
        const time = progress * totalScrollUnits
        const raw = (time - REVEAL_SCROLL) / STEP_STRIDE
        const nextIndex = gsap.utils.clamp(0, FEATURED_PROJECTS.length - 1, Math.round(raw))
        setActiveIndex(nextIndex)
      }

      section.setAttribute('data-projects-showcase', '')

      details.forEach((el, index) => {
        gsap.set(el, {
          y: 56,
          autoAlpha: 0,
          zIndex: index + 1,
        })
      })

      mediaCards.forEach((el, index) => {
        gsap.set(el, {
          yPercent: 72,
          scale: 0.58,
          autoAlpha: 0,
          zIndex: index + 1,
          transformOrigin: '50% 75%',
        })
      })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => '+=' + stage.clientHeight * totalScrollUnits,
          scrub: 0.6,
          invalidateOnRefresh: true,
          onRefresh: syncProject,
          onUpdate: syncProject,
        },
      })

      // 1. Opening "Projects" title moves up/scales and disappears completely
      tl.to(
        title,
        {
          y: -70,
          scale: 1.14,
          autoAlpha: 0,
          duration: REVEAL_SCROLL * 0.68,
          ease: 'power2.in',
        },
        0,
      )
        .fromTo(
          showcase,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.2, ease: 'power1.out' },
          REVEAL_SCROLL * 0.34,
        )

      // 2. First project rises from bottom to center (left text + right video small -> full 50%)
      if (mediaCards[0]) {
        tl.to(
          mediaCards[0],
          {
            yPercent: 0,
            scale: 1,
            autoAlpha: 1,
            duration: REVEAL_SCROLL * 0.65,
            ease: 'power2.out',
          },
          REVEAL_SCROLL * 0.35,
        )
      }
      if (details[0]) {
        tl.to(
          details[0],
          {
            y: 0,
            autoAlpha: 1,
            duration: REVEAL_SCROLL * 0.55,
            ease: 'power2.out',
          },
          REVEAL_SCROLL * 0.45,
        )
      }

      // 3. Scroll transitions: sequential text handoff (zero overlap) + video shrink-top / grow-bottom
      FEATURED_PROJECTS.slice(0, -1).forEach((_, idx) => {
        const startAt = REVEAL_SCROLL + STEP_HOLD + idx * STEP_STRIDE

        if (mediaCards[idx]) {
          tl.to(
            mediaCards[idx],
            {
              yPercent: -72,
              scale: 0.58,
              autoAlpha: 0,
              transformOrigin: '50% 20%',
              duration: STEP_TRANSITION,
              ease: 'power2.inOut',
            },
            startAt,
          )
        }

        // Old text exits completely during first 44% of the transition
        if (details[idx]) {
          tl.to(
            details[idx],
            {
              y: -56,
              autoAlpha: 0,
              duration: STEP_TRANSITION * 0.44,
              ease: 'power2.in',
            },
            startAt,
          )
        }

        if (mediaCards[idx + 1]) {
          tl.fromTo(
            mediaCards[idx + 1],
            {
              yPercent: 72,
              scale: 0.58,
              autoAlpha: 0,
              transformOrigin: '50% 80%',
            },
            {
              yPercent: 0,
              scale: 1,
              autoAlpha: 1,
              duration: STEP_TRANSITION,
              ease: 'power2.inOut',
            },
            startAt,
          )
        }

        // New text enters only after old text has fully disappeared (starts at 52%)
        if (details[idx + 1]) {
          tl.fromTo(
            details[idx + 1],
            {
              y: 56,
              autoAlpha: 0,
            },
            {
              y: 0,
              autoAlpha: 1,
              duration: STEP_TRANSITION * 0.48,
              ease: 'power2.out',
            },
            startAt + STEP_TRANSITION * 0.52,
          )
        }
      })

      tl.to({}, { duration: FINAL_HOLD })

      const observer = new ResizeObserver(() => ScrollTrigger.refresh(true))
      observer.observe(stage)

      return () => {
        observer.disconnect()
        gsap.set([...details, ...mediaCards, title], { clearProps: 'all' })
        section.removeAttribute('data-projects-showcase')
      }
    }, sectionRef.current)

    return () => media.revert()
  }, { scope: sectionRef })

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="projects"
      aria-labelledby="projects-heading"
      itemScope
      itemType="https://schema.org/ItemList"
      style={{ '--projects-scroll-distance': (ANIMATED_SCROLL + FINAL_HOLD) * 100 + 'svh' }}
    >
      <meta itemProp="name" content="Selected Production Software and Hardware Projects" />
      <meta
        itemProp="description"
        content="Selected software engineering, SaaS, mobile, and edge AI hardware projects built by Hamim Reja."
      />

      <div className="projects__stage" ref={stageRef}>
        <header className="projects__opening">
          <h2 id="projects-heading" ref={headingRef} className="projects__title">
            Projects
          </h2>
        </header>

        <div ref={showcaseRef} className="projects__showcase">
          {/* Desktop 50/50 Fullscreen Split */}
          <div className="projects__split">
            {/* Left 50%: Editorial Copy with interactive gray dot grid */}
            <div
              className="projects__left"
              onPointerMove={handleLeftPointerMove}
              onPointerLeave={handleLeftPointerLeave}
            >
              <ProjectsDotGrid pointerRef={leftPointerRef} />
              <div className="projects__detail-stack">
                {FEATURED_PROJECTS.map((project, index) => (
                  <article
                    key={project.id}
                    ref={el => { detailRefs.current[index] = el }}
                    className="projects__detail-card"
                    data-active={index === activeIndex}
                    aria-hidden={index !== activeIndex}
                  >
                    <p className="projects__eyebrow">
                      {project.categoryLabel} — {project.year}
                    </p>

                    <h3 className="projects__caption-title">{project.shortTitle}</h3>

                    <p className="projects__summary">{project.subtitle}</p>

                    <p className="projects__impact">{project.impactMetric}</p>

                    <p className="projects__stack">{project.tech.slice(0, 5).join(' · ')}</p>

                    {SHOW_SITE_ACTIONS && (
                      <div className="projects__caption-actions">
                        <GlowKeyButton
                          to={`/projects/${project.slug}`}
                          variant="dark"
                          glow="none"
                          bezel="none"
                          size="sm"
                          font="pixel"
                          iconRight={<ArrowUpRight strokeWidth={2.25} />}
                        >
                          View Case Study
                        </GlowKeyButton>
                        {project.links?.demo && (
                          <a
                            href={project.links.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="projects__action-link"
                          >
                            <span>Live Site</span>
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {/* Right 50%: Full-height Auto-playing Video / Media Stage */}
            <div className="projects__right">
              <div className="projects__media-stage">
                {FEATURED_PROJECTS.map((project, index) => (
                  <div
                    key={project.id}
                    ref={el => { mediaRefs.current[index] = el }}
                    className="projects__media-card"
                  >
                    <ProjectMediaSurface
                      project={project}
                      videoRef={el => { videoRefs.current[index] = el }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile / Reduced-Motion Fallback Stack */}
          <div className="projects__mobile-list">
            {FEATURED_PROJECTS.map((project, index) => (
              <article key={project.id} className="projects__mobile-item">
                <div className="projects__mobile-media">
                  <ProjectMediaSurface project={project} />
                </div>
                <div className="projects__mobile-copy">
                  <p className="projects__eyebrow">
                    {project.categoryLabel} — {project.year}
                  </p>
                  <h3 className="projects__caption-title">{project.shortTitle}</h3>
                  <p className="projects__summary">{project.subtitle}</p>
                  <p className="projects__impact">{project.impactMetric}</p>
                  {SHOW_SITE_ACTIONS && (
                    <div className="projects__caption-actions">
                      <GlowKeyButton
                        to={`/projects/${project.slug}`}
                        variant="dark"
                        glow="none"
                        bezel="none"
                        size="sm"
                        font="pixel"
                        iconRight={<ArrowUpRight strokeWidth={2.25} />}
                      >
                        View Case Study
                      </GlowKeyButton>
                      {project.links?.demo && (
                        <a
                          href={project.links.demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="projects__action-link"
                        >
                          <span>Live Site</span>
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
