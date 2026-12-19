import React, { useCallback, useEffect, useRef, useState, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import GlobalStyles from '@/components/GlobalStyles';
import RopeScrollbar from '@/components/RopeScrollbar';

gsap.registerPlugin(ScrollTrigger);
import SEO from '@/components/SEO';
import HelloIntro from '@/Section/HelloIntro';
import OpeningScene from '@/Section/OpeningScene';
// import Footer from '@/components/Footer';
import Footer_2 from '@/components/Footer_2';
// import ScrollToTopButton from '@/components/ScrollToTopButton';

// Lazy-load below-the-fold sections and subpages for maximum initial page load speed
const SkillsSection = lazy(() => import('@/Section/SkillsSection'));
const Experience = lazy(() => import('@/Section/Experience'));
const Projects = lazy(() => import('@/Section/Projects'));
const Contact = lazy(() => import('@/Section/Contact'));
// const TarsChat = lazy(() => import('@/components/tars/TarsChat'));
const TarsDashboard = lazy(() => import('@/pages/TarsDashboard'));
const ProjectsPage = lazy(() => import('@/pages/ProjectsPage'));
const ProjectCaseStudy = lazy(() => import('@/pages/ProjectCaseStudy'));
const BlogPage = lazy(() => import('@/pages/BlogPage'));

function ScrollToHashElement() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) return;

    const scrollToTarget = () => {
      const target = document.getElementById(hash.slice(1));
      if (!target) return false;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const behavior = reducedMotion || ['about', 'experience'].includes(target.id) ? 'instant' : 'smooth';
      target.scrollIntoView({ behavior });
      return true;
    };

    if (scrollToTarget()) return;

    // A deep link can arrive before its lazy section has mounted.
    const observer = new MutationObserver(() => {
      if (scrollToTarget()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, hash]);

  return null;
}

function SectionFallback() {
  return <div className="min-h-[240px] w-full" aria-hidden="true" />;
}

function HomePage() {
  const { hash } = useLocation();
  const openingFlow = useRef(null);
  const [showIntro, setShowIntro] = useState(
    () => !hash && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  // const [pastOpening, setPastOpening] = useState(false);
  const dismissIntro = useCallback(() => setShowIntro(false), []);

  // useEffect(() => {
  //   const observer = new IntersectionObserver(([entry]) => {
  //     setPastOpening(entry.boundingClientRect.bottom <= 0);
  //   });
  //   observer.observe(openingFlow.current);
  //   return () => observer.disconnect();
  // }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <SEO url="/" type="profile" />
      {showIntro && <HelloIntro onComplete={dismissIntro} />}
      <main className="relative z-10">
        <div ref={openingFlow} className="portfolio-opening-flow">
          <div className="portfolio-home-opening">
            <OpeningScene isIntroActive={showIntro} />
          </div>
          <Suspense fallback={<SectionFallback />}>
            <Experience />
          </Suspense>
        </div>
        <Suspense fallback={<SectionFallback />}>
          <Projects />
          <SkillsSection />
          <Contact />
        </Suspense>
      </main>
      {/* <Footer /> */}
      <Footer_2 />
      {/* <div data-home-utilities hidden={!pastOpening}>
        <ScrollToTopButton />
        <Suspense fallback={null}>
          <TarsChat />
        </Suspense>
      </div> */}
    </>
  );
}

function NotFoundRoute() {
  return (
    <main className="min-h-screen bg-[#f4f4f4] text-[#121212] flex flex-col items-center justify-center px-4 text-center">
      <SEO title="Page Not Found" noindex url="/404" />
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#595959]">404 // Route Not Found</p>
      <h1
        className="mt-2 text-5xl sm:text-7xl font-black uppercase tracking-tight"
        style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
      >
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#595959]">
        The page you requested does not exist. Explore Hamim Reja&apos;s portfolio, case studies, or blog.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3 font-mono text-xs uppercase tracking-wider">
        <Link to="/" className="border border-[#191919] bg-[#191919] px-4 py-2.5 text-[#f4f4f4]">
          Home
        </Link>
        <Link to="/projects" className="border border-[#191919] px-4 py-2.5 text-[#191919]">
          Projects
        </Link>
        <Link to="/blog" className="border border-[#191919] px-4 py-2.5 text-[#191919]">
          Blog
        </Link>
      </div>
    </main>
  );
}

// --- Main App Component ---
export default function App() {
  return (
    <BrowserRouter>
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100 font-sans selection:bg-cyan-500/20 selection:text-cyan-900 dark:selection:text-cyan-200 relative transition-colors duration-300">
        <GlobalStyles />
        <RopeScrollbar />
        <ScrollToHashElement />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<Navigate to="/#about" replace />} />
          <Route
            path="/projects"
            element={
              <Suspense fallback={<SectionFallback />}>
                <ProjectsPage />
              </Suspense>
            }
          />
          <Route
            path="/projects/:project_name"
            element={
              <Suspense fallback={<SectionFallback />}>
                <ProjectCaseStudy />
              </Suspense>
            }
          />
          <Route
            path="/blog"
            element={
              <Suspense fallback={<SectionFallback />}>
                <BlogPage />
              </Suspense>
            }
          />
          <Route
            path="/blog/:slug"
            element={
              <Suspense fallback={<SectionFallback />}>
                <BlogPage />
              </Suspense>
            }
          />
          <Route
            path="/admin/tars"
            element={
              <Suspense fallback={<SectionFallback />}>
                <TarsDashboard />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFoundRoute />} />
        </Routes>

      </div>
    </BrowserRouter>
  );
}
