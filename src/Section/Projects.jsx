import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ExternalLink } from 'lucide-react'
import { PROJECTS_DATA } from '@/data/projectsData'
import './Projects.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const FEATURED_IDS = [
  'wedding-invites-startup',
  'doctor-platform-internship',
  'attendsync-internship',
  'drishti-fyp',
  'prantik-educare',
]

const FEATURED_PROJECTS = FEATURED_IDS
  .map(id => PROJECTS_DATA.find(item => item.id === id))
  .filter(Boolean)

const FORMAT_BY_ID = {
  'attendsync-internship': 'mobile',
  'drishti-fyp': 'hardware',
}

const REVEAL_SCROLL = 0.72
const PROJECT_STEP_SCROLL = 0.85
const FINAL_HOLD = 0.25
const WIPE_SCROLL = PROJECT_STEP_SCROLL * Math.max(1, FEATURED_PROJECTS.length - 1)
const ANIMATED_SCROLL = REVEAL_SCROLL + WIPE_SCROLL

function ProjectStudioSlide({ project }) {
  const format = FORMAT_BY_ID[project.id] || 'web'

  if (format === 'hardware') {
    return (
      <div className="projects__studio projects__studio--hardware">
        <img
          src={project.coverImage}
          alt={project.title}
          className="projects__media"
          loading="lazy"
        />
        <div className="projects__hud-tags">
          <span className="projects__hud-tag">48.3 ms Edge Latency</span>
          <span className="projects__hud-tag">₹2,960 Hardware BOM</span>
          <span className="projects__hud-tag">100% Offline AI</span>
        </div>
      </div>
    )
  }

  if (format === 'mobile') {
    return (
      <div className="projects__studio projects__studio--mobile">
        <div className="projects__phone-shell">
          <img
            src={project.coverImage}
            alt={project.title}
            className="projects__media"
            loading="lazy"
          />
        </div>
        <div className="projects__mobile-specs">
          <span className="projects__mobile-spec">Geofenced Punch-In / Out</span>
          <span className="projects__mobile-spec">Admin &amp; Employee Portals</span>
          <span className="projects__mobile-spec">Real-Time Shift &amp; Excel Reports</span>
        </div>
      </div>
    )
  }

  return (
    <div className="projects__studio">
      <div className="projects__browser-bar" aria-hidden="true">
        <span className="projects__browser-dot" />
        <span className="projects__browser-dot" />
        <span className="projects__browser-dot" />
        <span className="projects__browser-url">/{project.slug}</span>
      </div>
      <img
        src={project.coverImage}
        alt={project.title}
        className="projects__media"
        loading="lazy"
      />
    </div>
  )
}

export default function Projects() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const headingRef = useRef(null)
  const showcaseRef = useRef(null)
  const slideRefs = useRef([])
  const dialogRef = useRef(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [detailsProject, setDetailsProject] = useState(null)

  const activeProject = FEATURED_PROJECTS[activeIndex] || FEATURED_PROJECTS[0]

  function openDetails(project) {
    setDetailsProject(project)
    dialogRef.current?.showModal()
  }

  function scrollToProject(index) {
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return
    const targetProgress = (REVEAL_SCROLL + index * PROJECT_STEP_SCROLL) / ANIMATED_SCROLL
    const startY = section.offsetTop
    const endY = startY + stage.clientHeight * ANIMATED_SCROLL
    const scrollY = startY + (endY - startY) * targetProgress
    window.scrollTo({ top: scrollY, behavior: 'smooth' })
  }

  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference) and (min-height: 32rem)', () => {
      const section = sectionRef.current
      const stage = stageRef.current
      const title = headingRef.current
      const showcase = showcaseRef.current
      const slides = slideRefs.current.filter(Boolean)

      const dockedTitleScale = () => {
        const titleFontSize = Number.parseFloat(getComputedStyle(title).fontSize)
        const targetFontSize = gsap.utils.clamp(60, 160, stage.clientWidth * 0.1)
        return Math.min(targetFontSize / titleFontSize, (stage.clientWidth - 32) / title.offsetWidth)
      }

      function syncProject({ progress }) {
        const time = progress * ANIMATED_SCROLL
        const currentPos = gsap.utils.clamp(
          0,
          FEATURED_PROJECTS.length - 1,
          (time - REVEAL_SCROLL) / PROJECT_STEP_SCROLL,
        )
        setActiveIndex(Math.round(currentPos))
      }

      section.setAttribute('data-projects-showcase', '')

      slides.forEach((slide, index) => {
        gsap.set(slide, {
          zIndex: index + 1,
          clipPath: index === 0 ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)',
        })
      })

      const motion = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: () => 'top top',
          end: () => '+=' + stage.clientHeight * ANIMATED_SCROLL,
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: syncProject,
          onUpdate: syncProject,
        },
      })
        .to(title, {
          y: () => {
            const topInset = gsap.utils.clamp(16, 36, stage.clientHeight * 0.03)
            return topInset + (title.offsetHeight * dockedTitleScale() - stage.clientHeight) / 2
          },
          scale: dockedTitleScale,
          duration: REVEAL_SCROLL,
          ease: 'power2.inOut',
        }, 0)
        .fromTo(showcase,
          { autoAlpha: 0, y: 28 },
          { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power2.out' },
          0.46,
        )

      slides.slice(1).forEach((slide, idx) => {
        motion.to(slide, {
          clipPath: 'inset(0% 0 0 0)',
          duration: PROJECT_STEP_SCROLL,
          ease: 'none',
        }, REVEAL_SCROLL + idx * PROJECT_STEP_SCROLL)
      })

      const observer = new ResizeObserver(() => ScrollTrigger.refresh(true))
      observer.observe(stage)

      return () => {
        observer.disconnect()
        slides.forEach(slide => gsap.set(slide, { clearProps: 'clipPath,zIndex' }))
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
      <meta itemProp="description" content="Selected software engineering, SaaS, mobile, and edge AI hardware projects built by Hamim Reja." />

      <div className="projects__stage" ref={stageRef}>
        <header className="projects__opening">
          <h2 id="projects-heading" ref={headingRef} className="projects__title">
            Projects
          </h2>
        </header>

        <div ref={showcaseRef} className="projects__showcase">
          <div className="projects__rail projects__rail--left" aria-label="Project quick navigation">
            {FEATURED_PROJECTS.map((project, index) => (
              <button
                key={project.id}
                type="button"
                className="projects__thumb"
                data-active={index === activeIndex}
                aria-label={'Jump to ' + project.shortTitle}
                onClick={() => scrollToProject(index)}
              >
                <img src={project.coverImage} alt="" loading="lazy" />
              </button>
            ))}
          </div>

          <div className="projects__center">
            <div className="projects__frame">
              <span className="projects__corner projects__corner--tl" aria-hidden="true" />
              <span className="projects__corner projects__corner--tr" aria-hidden="true" />
              <span className="projects__corner projects__corner--bl" aria-hidden="true" />
              <span className="projects__corner projects__corner--br" aria-hidden="true" />

              {FEATURED_PROJECTS.map((project, index) => (
                <div
                  key={project.id}
                  ref={el => { slideRefs.current[index] = el }}
                  className="projects__slide"
                >
                  <ProjectStudioSlide project={project} />
                </div>
              ))}
            </div>

            {activeProject && (
              <div className="projects__caption">
                <h3 className="projects__caption-title">{activeProject.shortTitle}</h3>
                <p className="projects__caption-meta">
                  {activeProject.categoryLabel} · {activeProject.year}
                </p>
                <div className="projects__caption-actions">
                  <button
                    type="button"
                    className="projects__action-link"
                    onClick={() => openDetails(activeProject)}
                  >
                    Project details
                  </button>
                  {activeProject.links?.demo && (
                    <a
                      href={activeProject.links.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="projects__action-link"
                    >
                      <span>Live site</span>
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="projects__rail projects__rail--right" aria-hidden="true">
            {FEATURED_PROJECTS.map((project, index) => (
              <button
                key={project.id}
                type="button"
                tabIndex={-1}
                className="projects__thumb"
                data-active={index === activeIndex}
                onClick={() => scrollToProject(index)}
              >
                <img src={project.coverImage} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <dialog ref={dialogRef} className="projects__dialog" aria-labelledby="projects-dialog-heading">
        <form method="dialog" className="projects__dialog-actions">
          <button type="submit">Close</button>
        </form>
        <p className="projects__caption-meta">{detailsProject?.categoryLabel}</p>
        <h3 id="projects-dialog-heading">{detailsProject?.title}</h3>
        <p className="projects__dialog-subtitle">{detailsProject?.subtitle}</p>
        <ul className="projects__dialog-list">
          {detailsProject?.features?.slice(0, 5).map(item => <li key={item}>{item}</li>)}
        </ul>
        <ul className="projects__dialog-tags" aria-label="Technologies used">
          {detailsProject?.tech?.map(tag => <li key={tag}>{tag}</li>)}
        </ul>
      </dialog>
    </section>
  )
}
