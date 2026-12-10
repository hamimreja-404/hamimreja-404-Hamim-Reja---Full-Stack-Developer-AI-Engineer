import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Experience.css'

gsap.registerPlugin(useGSAP, ScrollTrigger)

const EXPERIENCES = [
  {
    id: 'martian-trainee',
    year: '2026',
    period: 'Oct 2026 - Present',
    start: [2026, 10],
    end: null,
    role: 'SDE Trainee',
    company: 'Martian Corporation',
    mode: 'On-site',
    tags: ['Next.js', 'React.js', 'Node.js', 'MongoDB', 'Razorpay', 'Brevo', 'Google Analytics', 'Vercel', 'SEO', 'Production Support'],
    points: [
      'Own end-to-end development and maintenance of 5+ production web apps serving 1,000s of daily users, keeping them live 24x7.',
      'Ship new features and fix production bugs from client requirements, with weekly progress reports and direct client communication.',
      'Integrated Razorpay payments, Brevo email services, Google Analytics and Meta Pixel across live projects.',
      'Drive genuine client leads by writing technical blogs and managing LinkedIn, Google and Medium profiles.',
    ],
  },
  {
    id: 'martian-intern',
    year: '2026',
    period: 'Jul 2026 - Sep 2026',
    start: [2026, 7],
    end: [2026, 9],
    role: 'SDE Intern',
    company: 'Martian Corporation',
    duration: '3 Months',
    mode: 'On-site',
    tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'WebSockets', 'WebRTC', 'STUN / TURN Server', 'Razorpay', 'Brevo', 'RBAC', 'EER / DFD', 'Geolocation', 'Excel Export', 'System Design', 'Figma'],
    points: [
      'Built AttendSync, an attendance platform with Admin and Employee dashboards, owned end to end from design to production.',
      'Admins manage employees, locations, shifts, holidays and Excel reports. Employees punch in/out via live location.',
      'Architected and shipped a live doctor consultation platform, from EER diagram and Data Flow diagram to Figma UI, with a mobile-first 3-step booking flow.',
      'Added Razorpay payments, custom slot durations and doctor revenue and booking controls.',
      'Implemented WebSocket chat and WebRTC audio/video calls with a STUN / TURN server, plus digital prescriptions and patient history.',
    ],
  },
  {
    id: 'starium',
    year: '2025',
    period: 'Sep 2025 - Nov 2025',
    start: [2025, 9],
    end: [2025, 11],
    role: 'Full-Stack Intern',
    company: 'Starium Infotech',
    mode: 'Remote',
    duration: '2 Months',
    tags: ['React.js', 'Tailwind CSS', 'Figma to Code', 'REST APIs', 'Performance Optimization', 'E-commerce'],
    points: [
      'Converted Figma designs into pixel-accurate, responsive React interfaces for an e-commerce website.',
      'Built reusable product cards and a product detail page, with backend integration for product data.',
      'Optimized performance with image optimization and lazy loading, achieving very low load times, and delivered under mentor code reviews.',
    ],
  },
  {
    id: 'indian-railways',
    year: '2025',
    period: 'Jun - Jul 2025',
    start: [2025, 6],
    end: [2025, 7],
    role: 'Signal & Telecom Intern',
    duration: '1 Month',
    company: 'Indian Railways (Sealdah Div.)',
    mode: 'On-site',
    tags: ['Railway Signalling', 'Telecommunication', 'Indian Railways', 'Systems Analysis', 'MSDAC'],
    points: [
      'Studied railway signalling systems at Sealdah Division, Indian Railways, covering signal types, aspects and how each operates in train movement.',
      'Analysed relay-based interlocking and signalling mechanisms and how they work in practice, under the guidance of Signal & Telecommunication engineers.',
    ],
  },
]

const REVEAL_SCROLL = 0.78
const ROLE_SCROLL = 0.9
const FINAL_HOLD = 0.28
const YEAR_ROLL = 0.32
const TRACK_SCROLL = ROLE_SCROLL * (EXPERIENCES.length - 1)
const ANIMATED_SCROLL = REVEAL_SCROLL + TRACK_SCROLL
const YEAR_CHANGES = EXPERIENCES.flatMap((entry, index) =>
  index === 0 || entry.year !== EXPERIENCES[index - 1].year ? [{ year: entry.year, index }] : [],
)

function getRoleDuration(entry) {
  if (entry.duration) return entry.duration

  const now = new Date()
  const [startYear, startMonth] = entry.start
  const [endYear, endMonth] = entry.end ?? [now.getFullYear(), now.getMonth() + 1]
  const totalMonths = Math.max(1, (endYear - startYear) * 12 + (endMonth - startMonth) + 1)
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  const monthLabel = months + (months === 1 ? ' Month' : ' Months')

  if (!years) return monthLabel
  const yearLabel = years + (years === 1 ? ' Year' : ' Years')
  return months ? yearLabel + ' ' + monthLabel : yearLabel
}

function ExperienceRole({ entry, onDetails }) {
  return (
    <li className="experience__slide">
      <article className="experience__role">
        <div className="experience__role-heading">
          <p className="experience__company">{entry.company}</p>
          <h3 className="experience__role-title">{entry.role}</h3>
          <p className="experience__meta">
            <span>{entry.period}</span>
            <span>{getRoleDuration(entry)}</span>
            <span>{entry.mode}</span>
          </p>
          <button
            type="button"
            className="experience__details-button"
            aria-label={'Role details for ' + entry.role + ' at ' + entry.company}
            onClick={() => onDetails(entry)}
          >
            Role details
          </button>
        </div>
        <p className="experience__year experience__slide-year">{entry.year}</p>
      </article>
    </li>
  )
}

export default function Experience() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const headingRef = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const yearWindowRef = useRef(null)
  const yearTrackRef = useRef(null)
  const dialogRef = useRef(null)
  const [detailsRole, setDetailsRole] = useState(null)

  function openDetails(entry) {
    setDetailsRole(entry)
    dialogRef.current.showModal()
  }

  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference) and (min-height: 32rem)', () => {
      const section = sectionRef.current
      const stage = stageRef.current
      const title = headingRef.current
      const viewport = viewportRef.current
      const track = trackRef.current
      const yearWindow = yearWindowRef.current
      const yearTrack = yearTrackRef.current
      const slides = [...track.children]
      let active = null
      const yearSizedTitleScale = () =>
        Number.parseFloat(getComputedStyle(yearWindow).fontSize) / Number.parseFloat(getComputedStyle(title).fontSize)

      function setActiveSlide(nextIndex) {
        if (nextIndex === active) return
        active = nextIndex
        slides.forEach((slide, index) => {
          slide.inert = index !== active
        })
      }

      function syncSlide({ progress }) {
        const time = progress * ANIMATED_SCROLL
        const slideIndex = gsap.utils.clamp(0, slides.length - 1, Math.round((time - REVEAL_SCROLL) / ROLE_SCROLL))
        setActiveSlide(time >= 0.7 ? slideIndex : -1)
      }

      section.setAttribute('data-experience-horizontal', '')
      setActiveSlide(-1)

      const motion = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: () => 'top+=' + stage.clientHeight + ' top',
          end: () => '+=' + stage.clientHeight * ANIMATED_SCROLL,
          scrub: true,
          invalidateOnRefresh: true,
          onRefresh: syncSlide,
          onUpdate: syncSlide,
        },
      })
        .to(title, {
          y: () => {
            const topInset = gsap.utils.clamp(10, 28, stage.clientHeight * 0.025)
            return topInset + (title.offsetHeight * yearSizedTitleScale() - stage.clientHeight) / 2
          },
          scaleX: () => Math.min(yearSizedTitleScale(), (stage.clientWidth - 16) / title.offsetWidth),
          scaleY: yearSizedTitleScale,
          opacity: 0.1,
          duration: REVEAL_SCROLL,
          ease: 'power2.inOut',
        }, 0)
        .fromTo([viewport, yearWindow],
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' },
          0.48,
        )
        .to(track, {
          x: () => viewport.clientWidth - track.scrollWidth,
          duration: TRACK_SCROLL,
          ease: 'none',
        }, REVEAL_SCROLL)

      YEAR_CHANGES.slice(1).forEach(({ index }, yearIndex) => {
        const transitionMiddle = REVEAL_SCROLL + (index - 0.5) * ROLE_SCROLL
        motion.to(yearTrack, {
          yPercent: -100 * (yearIndex + 1) / YEAR_CHANGES.length,
          duration: YEAR_ROLL,
          ease: 'power1.inOut',
        }, transitionMiddle - YEAR_ROLL / 2)
      })

      const observer = new ResizeObserver(() => ScrollTrigger.refresh(true))
      observer.observe(stage)

      return () => {
        observer.disconnect()
        slides.forEach(slide => { slide.inert = false })
        section.removeAttribute('data-experience-horizontal')
      }
    }, sectionRef.current)

    return () => media.revert()
  }, { scope: sectionRef })

  return (
    <section
      ref={sectionRef}
      className="experience"
      aria-labelledby="experience-heading"
      itemScope
      itemType="https://schema.org/ItemList"
      style={{ '--experience-scroll-distance': (ANIMATED_SCROLL + FINAL_HOLD) * 100 + 'svh' }}
    >
      <meta itemProp="name" content="Software Engineering Career History and Work Experience" />
      <meta itemProp="description" content="Software engineering roles spanning production web apps, real-time systems, and telecommunications." />
      <span id="experience" className="experience__anchor" aria-hidden="true" />
      <div className="experience__stage" ref={stageRef}>
        <header className="experience__opening">
          <h2 id="experience-heading" ref={headingRef} className="experience__title">Experience</h2>
        </header>
        <div className="experience__viewport" ref={viewportRef}>
          <ol className="experience__track" ref={trackRef}>
            {EXPERIENCES.map(entry => <ExperienceRole key={entry.id} entry={entry} onDetails={openDetails} />)}
          </ol>
        </div>
        <div ref={yearWindowRef} className="experience__year-window" aria-hidden="true">
          <div ref={yearTrackRef} className="experience__year-track">
            {YEAR_CHANGES.map(({ year, index }) => <span key={index} className="experience__year">{year}</span>)}
          </div>
        </div>
      </div>

      <dialog ref={dialogRef} className="experience__details-dialog" aria-labelledby="experience-details-heading">
        <form method="dialog" className="experience__details-actions">
          <button type="submit">Close</button>
        </form>
        <p className="experience__company">{detailsRole?.company}</p>
        <h3 id="experience-details-heading">{detailsRole?.role}</h3>
        <ul className="experience__points">
          {detailsRole?.points.map(point => <li key={point}>{point}</li>)}
        </ul>
        <ul className="experience__tags" aria-label="Tools and areas of work">
          {detailsRole?.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>
      </dialog>
    </section>
  )
}
