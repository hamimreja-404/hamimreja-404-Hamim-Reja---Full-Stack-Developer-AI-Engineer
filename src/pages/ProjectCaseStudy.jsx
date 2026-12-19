import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Download,
  ExternalLink,
  Github,
  Maximize2,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import SEO from '@/components/SEO';
import SubpageNav from '@/components/SubpageNav';
import Footer from '@/components/Footer';
import { getProjectBySlug, PROJECTS_DATA } from '@/data/projectsData';

const LightboxModal = ({ project, initialSlideIdx, onClose }) => {
  const slides = project.gallery || [];
  const [slideIdx, setSlideIdx] = useState(initialSlideIdx || 0);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
      }
      if (e.key === 'ArrowRight') {
        setSlideIdx((prev) => (prev + 1) % slides.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slides.length, onClose]);

  const currentSlide = slides[slideIdx];

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div>
            <h4 className="text-base font-bold text-white">{project.title}</h4>
            <p className="text-xs text-slate-400">
              {currentSlide?.caption || (currentSlide?.type === 'architecture' ? 'System Architecture' : 'Visual Preview')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-slate-950 p-4">
          {currentSlide?.type === 'video' ? (
            <video
              src={currentSlide.src}
              poster={currentSlide.poster || project.coverImage}
              controls
              autoPlay
              playsInline
              className="max-h-[65vh] w-auto max-w-full rounded-xl shadow-lg"
            />
          ) : currentSlide?.type === 'image' ? (
            <img
              src={currentSlide.src}
              alt={`${project.shortTitle} — ${currentSlide.caption || project.title} by Hamim Reja`}
              className="max-h-[65vh] w-auto max-w-full rounded-xl object-contain shadow-lg"
            />
          ) : (
            <div className="w-full max-w-3xl rounded-2xl border border-white/10 bg-white/5 p-6 text-white">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-mono text-cyan-300">
                <Cpu className="size-3.5" /> System Architecture
              </span>
              <h5 className="mt-3 text-xl font-bold">{currentSlide?.title}</h5>
              <p className="mt-1 text-sm text-slate-300">{currentSlide?.caption}</p>

              <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {currentSlide?.flow?.map((step, idx) => (
                  <div key={idx} className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <span className="font-mono text-xs font-bold text-cyan-400">0{idx + 1}</span>
                    <p className="mt-1 text-xs font-semibold text-slate-200">{step}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
                {currentSlide?.metrics?.map((m) => (
                  <div key={m.label}>
                    <p className="font-mono text-[10px] uppercase text-slate-400">{m.label}</p>
                    <p className="text-sm font-bold text-white">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                className="absolute left-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/30"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                className="absolute right-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/30"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </div>

        {slides.length > 1 && (
          <div className="flex items-center justify-center gap-2 border-t border-white/10 bg-slate-900/90 px-6 py-3">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSlideIdx(i)}
                className={`h-2 rounded-full transition-all ${i === slideIdx ? 'w-8 bg-cyan-400' : 'w-2 bg-white/30'}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default function ProjectCaseStudy() {
  const { project_name } = useParams();

  const project = getProjectBySlug(project_name);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Automatically scroll to the top of the case study page when navigating
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setActiveSlideIdx(0);
  }, [project_name]);

  const jsonLd = useMemo(() => {
    if (!project) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.title,
      description: project.subtitle,
      url: `https://hamimreja.in/projects/${project.slug}`,
      image: project.coverImage?.startsWith('http')
        ? project.coverImage
        : `https://hamimreja.in${project.coverImage}`,
      keywords: project.tech?.join(', '),
      author: {
        '@type': 'Person',
        '@id': 'https://hamimreja.in/#person',
        name: 'Hamim Reja',
      },
    };
  }, [project]);

  if (!project) {
    return (
      <div className="min-h-screen bg-[#f4f4f4] text-[#121212]">
        <SEO title="Project Not Found" noindex url={`/projects/${project_name || ''}`} />
        <SubpageNav />
        <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
          <span className="font-mono text-xs uppercase tracking-wider text-[#595959]">404 // Case Study</span>
          <h1
            className="mt-2 text-4xl font-black uppercase tracking-tight sm:text-5xl"
            style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
          >
            Project Not Found
          </h1>
          <p className="mt-3 max-w-md text-sm text-[#595959]">
            The requested case study &ldquo;{project_name}&rdquo; could not be found or has been moved.
          </p>
          <Link
            to="/projects"
            className="mt-6 inline-flex items-center gap-2 border border-[#191919] bg-[#191919] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#f4f4f4] transition-colors hover:bg-transparent hover:text-[#191919]"
          >
            <ArrowLeft className="size-4" /> Back to All Projects
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // Find index for next/previous pagination
  const currentIndex = PROJECTS_DATA.findIndex((p) => p.id === project.id);
  const prevProject = currentIndex > 0 ? PROJECTS_DATA[currentIndex - 1] : null;
  const nextProject = currentIndex < PROJECTS_DATA.length - 1 ? PROJECTS_DATA[currentIndex + 1] : null;

  const slides = project.gallery || [];
  const currentSlide = slides[activeSlideIdx] || slides[0];

  return (
    <div
      className="relative min-h-screen text-[#121212]"
      style={{
        backgroundColor: '#f4f4f4',
        backgroundImage:
          'linear-gradient(to right, transparent calc(100% - 1px), #e5e5e5 0), linear-gradient(to bottom, transparent calc(100% - 1px), #e5e5e5 0)',
        backgroundSize: '12.5% 100%, 100% 180px',
      }}
    >
      <SEO
        title={`${project.shortTitle} — Case Study`}
        description={project.subtitle}
        url={`/projects/${project.slug}`}
        image={project.coverImage}
        type="article"
        jsonLd={jsonLd}
      />

      <SubpageNav />

      {/* Case Study Action Subbar */}
      <div className="border-b border-[#dcdcdc] bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="group inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#595959] transition-colors hover:text-[#121212]"
          >
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Projects</span>
          </Link>

          <div className="flex items-center gap-2.5">
            {project.links?.demo && (
              <a
                href={project.links.demo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#191919] bg-[#191919] px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#f4f4f4] transition-colors hover:bg-transparent hover:text-[#191919]"
              >
                <span>Live Demo</span>
                <ExternalLink className="size-3" />
              </a>
            )}

            {project.links?.code && (
              <a
                href={project.links.code}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#191919] bg-white px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#191919] transition-colors hover:bg-[#191919] hover:text-[#f4f4f4]"
              >
                <Github className="size-3.5" />
                <span className="hidden sm:inline">Source</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Case Study Content Container */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 space-y-12">
        {/* ==================== 01: HERO & METRICS HEADER ==================== */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-wider">
            <span className="border border-[#191919] bg-[#191919] px-3 py-1 font-semibold text-[#f4f4f4]">
              {project.categoryLabel}
            </span>

            <span className="border border-[#d4d4d4] bg-white px-3 py-1 text-[#595959]">
              {project.year}
            </span>

            <span className="inline-flex items-center gap-1.5 border border-[#d4d4d4] bg-white px-3 py-1 font-semibold text-[#121212]">
              <Sparkles className="size-3" />
              {project.impactMetric}
            </span>
          </div>

          <h1
            className="text-4xl font-black uppercase tracking-tight leading-[0.88] text-[#121212] sm:text-6xl lg:text-7xl"
            style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
          >
            {project.title}
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-[#404040] sm:text-lg">
            {project.subtitle}
          </p>

          {/* Quick Metrics & Highlights Strip */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 border-y border-[#d4d4d4] py-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#595959]">Timeline</p>
              <p className="mt-1 text-sm sm:text-base font-bold text-[#121212]">{project.year}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#595959]">Category</p>
              <p className="mt-1 text-sm sm:text-base font-bold text-[#121212]">{project.categoryLabel}</p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#595959]">Primary Impact</p>
              <p className="mt-1 text-sm sm:text-base font-bold text-[#121212] truncate">
                {project.impactMetric.split('·')[0] || project.impactMetric}
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#595959]">Stack Count</p>
              <p className="mt-1 text-sm sm:text-base font-bold text-[#121212]">
                {project.tech.length} Core Technologies
              </p>
            </div>
          </div>
        </section>

        {/* ==================== 02: VISUAL STAGE & GALLERY ==================== */}
        {slides.length > 0 && (
          <section className="space-y-4">
            <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#191919] bg-[#191919]">
              {currentSlide?.type === 'video' ? (
                <video
                  src={currentSlide.src}
                  poster={currentSlide.poster || project.coverImage}
                  controls
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  aria-label={`${project.shortTitle} — ${currentSlide.caption || project.title} by Hamim Reja`}
                  className="h-full w-full object-cover"
                />
              ) : currentSlide?.type === 'image' ? (
                <img
                  src={currentSlide.src}
                  alt={`${project.shortTitle} — ${currentSlide.caption || project.title} by Hamim Reja`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between bg-[#191919] p-6 sm:p-10 text-[#f4f4f4]">
                  <div>
                    <span className="inline-flex items-center gap-1.5 border border-[#444] bg-[#222] px-3 py-1 font-mono text-xs text-[#f4f4f4]">
                      <Cpu className="size-3.5" /> Architecture Deep-Dive
                    </span>
                    <h2
                      className="mt-3 text-3xl font-black uppercase tracking-tight sm:text-4xl"
                      style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
                    >
                      {currentSlide.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#b8b8b8]">{currentSlide.caption}</p>
                  </div>

                  <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {currentSlide.flow?.map((step, idx) => (
                      <div key={idx} className="border border-[#333] bg-[#121212] p-4">
                        <span className="font-mono text-xs font-bold text-[#9a9a9a]">0{idx + 1}</span>
                        <p className="mt-1 text-xs sm:text-sm font-semibold text-[#f4f4f4]">{step}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-3 border-t border-[#333] pt-4">
                    {currentSlide.metrics?.map((m) => (
                      <div key={m.label}>
                        <p className="font-mono text-[10px] uppercase text-[#9a9a9a]">{m.label}</p>
                        <p className="text-sm sm:text-base font-bold text-[#f4f4f4]">{m.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fullscreen Zoom Pill */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                title="View Fullscreen"
                className="absolute top-4 right-4 flex items-center gap-1.5 border border-[#444] bg-[#191919]/85 px-3 py-1.5 font-mono text-xs uppercase text-[#f4f4f4] backdrop-blur-md transition-colors hover:bg-[#f4f4f4] hover:text-[#191919]"
              >
                <Maximize2 className="size-3.5" />
                <span className="hidden sm:inline">Fullscreen</span>
              </button>

              {/* Slide Navigation Arrows */}
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={() => setActiveSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center border border-[#191919] bg-white/90 text-[#121212] backdrop-blur-md transition-transform hover:scale-105"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={() => setActiveSlideIdx((prev) => (prev + 1) % slides.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 flex size-10 items-center justify-center border border-[#191919] bg-white/90 text-[#121212] backdrop-blur-md transition-transform hover:scale-105"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Selector Strip */}
            {slides.length > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#595959]">{currentSlide?.caption}</p>

                <div className="flex items-center gap-2">
                  {slides.map((slide, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`h-12 w-16 overflow-hidden border-2 transition-all ${
                        idx === activeSlideIdx
                          ? 'border-[#191919] scale-105'
                          : 'border-[#d4d4d4] opacity-70 hover:opacity-100'
                      }`}
                    >
                      {slide.type === 'video' ? (
                        <div className="flex h-full w-full items-center justify-center gap-0.5 bg-[#191919] font-mono text-[10px] font-bold text-[#f4f4f4]">
                          <Play className="size-3 fill-current" />
                        </div>
                      ) : slide.type === 'image' ? (
                        <img
                          src={slide.src}
                          alt={`${project.shortTitle} thumbnail ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#191919] font-mono text-[10px] font-bold text-[#f4f4f4]">
                          FLOW
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ==================== 03: DEEP-DIVE EDITORIAL BREAKDOWN ==================== */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 items-start">
          {/* Left Column: Problem & Engineering Solution (7 cols) */}
          <div className="space-y-8 lg:col-span-7">
            <div className="border border-[#d4d4d4] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#595959]">
                01 // The Problem &amp; Challenge
              </span>
              <h2
                className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#121212]"
                style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
              >
                What gap was this built to solve?
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#404040]">
                {project.challenge}
              </p>
            </div>

            <div className="border border-[#d4d4d4] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#595959]">
                02 // The Engineering Solution
              </span>
              <h2
                className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#121212]"
                style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
              >
                How it was architected and delivered
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#404040]">
                {project.solution}
              </p>
            </div>

            <div className="border border-[#d4d4d4] bg-white p-6 sm:p-8">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#595959]">
                03 // Technical Highlights &amp; Outcomes
              </span>
              <h2
                className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#121212]"
                style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
              >
                Key accomplishments &amp; design decisions
              </h2>

              <ul className="mt-5 space-y-3">
                {project.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 border border-[#e5e5e5] bg-[#f8f8f8] p-3.5 text-sm text-[#191919]"
                  >
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#191919]" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Tech Stack & Action Sidebar (5 cols) */}
          <div className="space-y-6 lg:col-span-5 lg:sticky lg:top-20">
            <div className="border border-[#d4d4d4] bg-white p-6">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#595959]">
                04 // Technologies &amp; Tools
              </span>
              <h3 className="mt-1 text-lg font-bold text-[#121212]">System Stack</h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <span
                    key={t}
                    className="border border-[#d4d4d4] bg-[#f4f4f4] px-3 py-1.5 font-mono text-xs font-semibold text-[#191919]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="border border-[#d4d4d4] bg-white p-6 space-y-3">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#595959]">
                05 // Project Links &amp; Deliverables
              </span>

              {project.links?.demo && (
                <a
                  href={project.links.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex w-full items-center justify-between border border-[#191919] bg-[#191919] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#f4f4f4] transition-colors hover:bg-transparent hover:text-[#191919]"
                >
                  <span className="flex items-center gap-2">
                    <ExternalLink className="size-4" />
                    <span>Open Live Demo</span>
                  </span>
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              )}

              {project.links?.code && (
                <a
                  href={project.links.code}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex w-full items-center justify-between border border-[#191919] bg-[#f4f4f4] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#191919] transition-colors hover:bg-[#191919] hover:text-[#f4f4f4]"
                >
                  <span className="flex items-center gap-2">
                    <Github className="size-4" />
                    <span>View Source Code</span>
                  </span>
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              )}

              {project.links?.download && (
                <a
                  href={project.links.download}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex w-full items-center justify-between border border-[#d4d4d4] bg-white px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#191919] transition-colors hover:border-[#191919]"
                >
                  <span className="flex items-center gap-2">
                    <Download className="size-4" />
                    <span>{project.links.downloadLabel || 'Download Assets'}</span>
                  </span>
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              )}

              {project.links?.note && (
                <p className="pt-2 text-xs italic leading-relaxed text-[#595959]">
                  {project.links.note}
                </p>
              )}
            </div>

            <div className="border border-[#191919] bg-[#191919] p-6 text-[#f4f4f4]">
              <span className="font-mono text-xs uppercase tracking-wider text-[#9a9a9a]">
                Questions on this architecture?
              </span>
              <h4 className="mt-1 text-lg font-bold">Discuss this system with Hamim</h4>
              <p className="mt-2 text-xs leading-relaxed text-[#b8b8b8]">
                Available to walk through the system design, code patterns, and production trade-offs in an interview.
              </p>
              <Link
                to="/#contact"
                className="mt-4 inline-flex items-center gap-2 border border-[#f4f4f4] bg-[#f4f4f4] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#191919] transition-colors hover:bg-transparent hover:text-[#f4f4f4]"
              >
                <span>Initiate Contact</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* ==================== 04: PREV / NEXT CASE STUDY PAGINATION ==================== */}
        <section className="border-t border-[#d4d4d4] pt-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {prevProject ? (
              <Link
                to={`/projects/${prevProject.slug || prevProject.id}`}
                className="group flex flex-col justify-between border border-[#d4d4d4] bg-white p-5 transition-colors hover:border-[#191919]"
              >
                <div>
                  <span className="flex items-center gap-1.5 font-mono text-xs uppercase text-[#595959]">
                    <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
                    Previous Case Study
                  </span>
                  <h4 className="mt-2 text-base font-bold text-[#121212]">
                    {prevProject.title}
                  </h4>
                  <p className="mt-1 text-xs text-[#595959] line-clamp-1">{prevProject.subtitle}</p>
                </div>
              </Link>
            ) : (
              <div className="border border-dashed border-[#d4d4d4] p-5 text-[#737373] text-xs font-mono">
                First Project in Portfolio
              </div>
            )}

            {nextProject ? (
              <Link
                to={`/projects/${nextProject.slug || nextProject.id}`}
                className="group flex flex-col justify-between border border-[#d4d4d4] bg-white p-5 text-right transition-colors hover:border-[#191919]"
              >
                <div>
                  <span className="flex items-center justify-end gap-1.5 font-mono text-xs uppercase text-[#595959]">
                    Next Case Study
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <h4 className="mt-2 text-base font-bold text-[#121212]">
                    {nextProject.title}
                  </h4>
                  <p className="mt-1 text-xs text-[#595959] line-clamp-1">{nextProject.subtitle}</p>
                </div>
              </Link>
            ) : (
              <div className="border border-dashed border-[#d4d4d4] p-5 text-right text-[#737373] text-xs font-mono">
                Latest Project in Portfolio
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <LightboxModal
          project={project}
          initialSlideIdx={activeSlideIdx}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}

