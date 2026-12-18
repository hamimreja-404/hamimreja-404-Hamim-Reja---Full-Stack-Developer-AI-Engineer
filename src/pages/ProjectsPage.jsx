import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Github, GitFork, Star } from 'lucide-react';
import SEO from '@/components/SEO';
import SubpageNav from '@/components/SubpageNav';
import Footer from '@/components/Footer';
import { PROJECT_CATEGORIES, PROJECTS_DATA } from '@/data/projectsData';
import { CURATED_REPOS, GITHUB_PROFILE_URL } from '@/data/blogData';

const DARK_GRID_STYLE = {
  backgroundColor: '#191919',
  backgroundImage:
    'linear-gradient(to right, transparent calc(100% - 1px), #262626 0), linear-gradient(to bottom, transparent calc(100% - 1px), #262626 0)',
  backgroundSize: '12.5% 100%, 100% 180px',
};

export default function ProjectsPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [repoStats, setRepoStats] = useState({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch('https://api.github.com/users/hamimreja-404/repos?per_page=100&sort=updated', {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((repos) => {
        if (!Array.isArray(repos)) return;
        const map = {};
        repos.forEach((repo) => {
          map[repo.name] = {
            stars: repo.stargazers_count || 0,
            forks: repo.forks_count || 0,
            language: repo.language,
          };
        });
        setRepoStats(map);
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'all') return PROJECTS_DATA;
    return PROJECTS_DATA.filter((project) => project.category === selectedCategory);
  }, [selectedCategory]);

  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Projects & Case Studies — Hamim Reja',
      url: 'https://hamimreja.in/projects',
      description:
        'Full-stack software engineering, Next.js SaaS, real-time WebRTC, and Edge AI hardware projects built by Hamim Reja in Kolkata.',
      author: { '@id': 'https://hamimreja.in/#person' },
    }),
    [],
  );

  return (
    <div className="min-h-screen text-[#f4f4f4]" style={DARK_GRID_STYLE}>
      <SEO
        title="Projects & Case Studies — Software Engineering & Edge AI"
        description="Explore production web applications, WebRTC telemedicine, Digital Nimantran SaaS, Drishti Edge AI smart glasses, and open-source GitHub repositories by Hamim Reja."
        url="/projects"
        jsonLd={jsonLd}
      />

      <SubpageNav dark />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-16">
        {/* Header */}
        <section className="space-y-5 border-b border-[#262626] pb-10">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#9a9a9a]">
            Selected Work &amp; Architecture Case Studies
          </p>
          <h1
            className="text-5xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight leading-[0.84]"
            style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
          >
            Projects &amp; Builds
          </h1>
          <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[#b8b8b8]">
            Production systems, bootstrapped SaaS products, and Edge AI hardware engineered by{' '}
            <strong className="text-[#f4f4f4] font-semibold">Hamim Reja</strong> in Kolkata—covering
            architecture decisions, latency benchmarks, and real user impact.
          </p>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 pt-2" role="tablist" aria-label="Filter projects by category">
            {PROJECT_CATEGORIES.map((category) => {
              const Icon = category.icon;
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`inline-flex items-center gap-2 border px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                    isSelected
                      ? 'border-[#f4f4f4] bg-[#f4f4f4] text-[#191919] font-semibold'
                      : 'border-[#333] bg-[#191919] text-[#b8b8b8] hover:border-[#666] hover:text-[#f4f4f4]'
                  }`}
                >
                  <Icon className="size-3.5" />
                  <span>{category.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Projects Grid */}
        <section aria-label="Case study cards" className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {filteredProjects.map((project, index) => (
            <article
              key={project.id}
              className="group flex flex-col justify-between border border-[#2f2f2f] bg-[#191919] transition-colors hover:border-[#f4f4f4]"
            >
              <div>
                <Link to={`/projects/${project.slug}`} className="block overflow-hidden border-b border-[#262626]">
                  <div className="flex items-center gap-1.5 border-b border-[#262626] bg-[#141414] px-3 py-2 font-mono text-[11px] text-[#858585]">
                    <span>0{index + 1}</span>
                    <span>//</span>
                    <span className="truncate">/{project.slug}</span>
                  </div>
                  <div className="aspect-[16/10] overflow-hidden bg-[#121212]">
                    <img
                      src={project.coverImage}
                      alt={`${project.shortTitle} — ${project.categoryLabel} project built by Hamim Reja`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </Link>

                <div className="p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#9a9a9a]">
                    <span>{project.categoryLabel}</span>
                    <span>{project.year}</span>
                  </div>

                  <h2
                    className="text-2xl sm:text-3xl font-black uppercase tracking-tight leading-none text-[#f4f4f4]"
                    style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
                  >
                    <Link to={`/projects/${project.slug}`} className="hover:underline underline-offset-4">
                      {project.title}
                    </Link>
                  </h2>

                  <p className="text-sm leading-relaxed text-[#b8b8b8]">
                    {project.subtitle}
                  </p>

                  <p className="font-mono text-xs text-[#f4f4f4] border-l-2 border-[#f4f4f4] pl-3 py-0.5">
                    {project.impactMetric}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#262626] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.tech.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="border border-[#2f2f2f] px-2 py-0.5 font-mono text-[11px] text-[#9a9a9a]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <Link
                  to={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#f4f4f4] underline underline-offset-4"
                >
                  <span>Case Study</span>
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </article>
          ))}
        </section>

        {/* GitHub Open Source Repositories */}
        <section id="github-repos" className="border-t border-[#262626] pt-12 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#9a9a9a]">
                Open Source &amp; Public Code
              </p>
              <h2
                className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-none"
                style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
              >
                GitHub Repositories
              </h2>
            </div>

            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-[#f4f4f4] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#f4f4f4] transition-colors hover:bg-[#f4f4f4] hover:text-[#191919]"
            >
              <Github className="size-3.5" />
              <span>@hamimreja-404</span>
              <ExternalLink className="size-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CURATED_REPOS.map((repo) => {
              const live = repoStats[repo.name];
              return (
                <article
                  key={repo.name}
                  className="flex flex-col justify-between border border-[#2f2f2f] bg-[#141414] p-5 space-y-4 transition-colors hover:border-[#777]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#9a9a9a]">
                      <span>{live?.language || repo.language}</span>
                      {live && (
                        <span className="inline-flex items-center gap-2">
                          <span className="inline-flex items-center gap-1">
                            <Star className="size-3" /> {live.stars}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <GitFork className="size-3" /> {live.forks}
                          </span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#f4f4f4]">{repo.title}</h3>
                    <p className="text-xs leading-relaxed text-[#a8a8a8]">{repo.description}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#262626] pt-3 font-mono text-[11px] uppercase tracking-wider">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#f4f4f4] underline underline-offset-4"
                    >
                      <span>View Repo</span>
                      <ExternalLink className="size-3" />
                    </a>
                    {repo.caseStudySlug && (
                      <Link
                        to={`/projects/${repo.caseStudySlug}`}
                        className="text-[#9a9a9a] hover:text-[#f4f4f4]"
                      >
                        Case Study →
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
