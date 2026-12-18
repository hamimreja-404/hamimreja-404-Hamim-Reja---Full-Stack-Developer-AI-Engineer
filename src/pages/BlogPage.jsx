import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Linkedin } from 'lucide-react';
import SEO from '@/components/SEO';
import SubpageNav from '@/components/SubpageNav';
import Footer from '@/components/Footer';
import { BLOG_POSTS, getPostBySlug, LINKEDIN_POSTS_URL } from '@/data/blogData';

const LIGHT_GRID_STYLE = {
  backgroundColor: '#f4f4f4',
  backgroundImage:
    'linear-gradient(to right, transparent calc(100% - 1px), #e5e5e5 0), linear-gradient(to bottom, transparent calc(100% - 1px), #e5e5e5 0)',
  backgroundSize: '12.5% 100%, 100% 180px',
};

function BlogDetail({ post }) {
  const index = BLOG_POSTS.findIndex((item) => item.id === post.id);
  const prevPost = index > 0 ? BLOG_POSTS[index - 1] : null;
  const nextPost = index < BLOG_POSTS.length - 1 ? BLOG_POSTS[index + 1] : null;

  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.publishedOn,
      image: post.coverImage.startsWith('http')
        ? post.coverImage
        : `https://hamimreja.in${post.coverImage}`,
      url: `https://hamimreja.in/blog/${post.slug}`,
      author: {
        '@type': 'Person',
        '@id': 'https://hamimreja.in/#person',
        name: 'Hamim Reja',
      },
    }),
    [post],
  );

  return (
    <div className="min-h-screen text-[#121212]" style={LIGHT_GRID_STYLE}>
      <SEO
        title={post.title}
        description={post.excerpt}
        url={`/blog/${post.slug}`}
        image={post.coverImage}
        type="article"
        jsonLd={jsonLd}
      />

      <SubpageNav />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#595959] hover:text-[#121212]"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to all articles</span>
          </Link>

          <a
            href={post.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 border border-[#191919] px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider text-[#191919] transition-colors hover:bg-[#191919] hover:text-[#f4f4f4]"
          >
            <Linkedin className="size-3.5" />
            <span>Discuss on LinkedIn</span>
            <ExternalLink className="size-3" />
          </a>
        </div>

        <article className="space-y-8 border border-[#dcdcdc] bg-white p-6 sm:p-10">
          <header className="space-y-4 border-b border-[#e5e5e5] pb-8">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-[#595959]">
              <span>{post.index}</span>
              <span>//</span>
              <span>{post.tag}</span>
              <span>·</span>
              <span>{post.dateLabel}</span>
              <span>·</span>
              <span>{post.readTime}</span>
            </div>

            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-[0.9] text-[#121212]"
              style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
            >
              {post.title}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#404040]">{post.excerpt}</p>
          </header>

          <div className="aspect-[16/9] overflow-hidden border border-[#e5e5e5] bg-[#191919]">
            <img
              src={post.coverImage}
              alt={post.imageAlt}
              className="h-full w-full object-cover"
            />
          </div>

          <section className="border border-[#e5e5e5] bg-[#f8f8f8] p-6 space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#595959]">
              Key Engineering Takeaways
            </h2>
            <ul className="space-y-2.5">
              {post.takeaways.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#191919]">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#191919]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="space-y-8">
            {post.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2.5">
                <h2
                  className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#121212]"
                  style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
                >
                  {sec.heading}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#333333]">{sec.body}</p>
              </section>
            ))}
          </div>

          <footer className="border-t border-[#e5e5e5] pt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#595959]">
              Written by <strong className="text-[#121212]">Hamim Reja</strong> — Full-Stack Software
              Engineer in Kolkata.
            </p>
            <Link
              to="/#contact"
              className="font-mono text-xs uppercase tracking-wider text-[#121212] underline underline-offset-4"
            >
              Get in touch →
            </Link>
          </footer>
        </article>

        <nav className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-label="Article navigation">
          {prevPost ? (
            <Link
              to={`/blog/${prevPost.slug}`}
              className="border border-[#dcdcdc] bg-white p-5 transition-colors hover:border-[#191919]"
            >
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-[#595959]">
                <ArrowLeft className="size-3.5" /> Previous Article
              </span>
              <p className="mt-2 font-bold text-[#121212]">{prevPost.title}</p>
            </Link>
          ) : (
            <div className="border border-dashed border-[#d4d4d4] p-5 font-mono text-xs text-[#737373]">
              First article
            </div>
          )}

          {nextPost ? (
            <Link
              to={`/blog/${nextPost.slug}`}
              className="border border-[#dcdcdc] bg-white p-5 text-right transition-colors hover:border-[#191919]"
            >
              <span className="inline-flex items-center justify-end gap-1.5 font-mono text-xs uppercase text-[#595959]">
                Next Article <ArrowRight className="size-3.5" />
              </span>
              <p className="mt-2 font-bold text-[#121212]">{nextPost.title}</p>
            </Link>
          ) : (
            <div className="border border-dashed border-[#d4d4d4] p-5 text-right font-mono text-xs text-[#737373]">
              Latest article
            </div>
          )}
        </nav>
      </main>

      <Footer />
    </div>
  );
}

export default function BlogPage() {
  const { slug } = useParams();
  const [activeTag, setActiveTag] = useState('All');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slug]);

  const tags = useMemo(() => ['All', ...new Set(BLOG_POSTS.map((p) => p.tag))], []);
  const filteredPosts = useMemo(() => {
    if (activeTag === 'All') return BLOG_POSTS;
    return BLOG_POSTS.filter((p) => p.tag === activeTag);
  }, [activeTag]);

  if (slug) {
    const post = getPostBySlug(slug);
    if (!post) {
      return (
        <div className="min-h-screen text-[#121212]" style={LIGHT_GRID_STYLE}>
          <SEO title="Article Not Found" noindex url={`/blog/${slug}`} />
          <SubpageNav />
          <main className="mx-auto max-w-3xl px-4 py-24 text-center space-y-4">
            <h1 className="text-3xl font-bold">Article not found</h1>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 border border-[#191919] px-4 py-2 font-mono text-xs uppercase tracking-wider"
            >
              <ArrowLeft className="size-3.5" /> Back to Blog
            </Link>
          </main>
          <Footer />
        </div>
      );
    }
    return <BlogDetail post={post} />;
  }

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Engineering Blog & Build Logs — Hamim Reja',
    url: 'https://hamimreja.in/blog',
    author: { '@id': 'https://hamimreja.in/#person' },
  };

  return (
    <div className="min-h-screen text-[#121212]" style={LIGHT_GRID_STYLE}>
      <SEO
        title="Engineering Blog & Build Logs"
        description="Technical articles by Hamim Reja on Next.js SEO, WebRTC telemedicine systems, Edge AI on Raspberry Pi, and scaling startup products."
        url="/blog"
        jsonLd={blogJsonLd}
      />

      <SubpageNav />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-12">
        <section className="space-y-5 border-b border-[#d4d4d4] pb-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-4">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#595959]">
                Engineering Notes &amp; LinkedIn Deep-Dives
              </p>
              <h1
                className="text-5xl sm:text-7xl lg:text-8xl font-black uppercase tracking-tight leading-[0.84]"
                style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
              >
                Writing &amp; Logs
              </h1>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[#404040]">
                Full technical breakdowns published first on <strong className="text-[#121212]">hamimreja.in</strong> and
                cross-shared on LinkedIn—covering Next.js performance, distributed systems, Edge AI, and bootstrapping products.
              </p>
            </div>

            <a
              href={LINKEDIN_POSTS_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 border border-[#191919] bg-[#191919] px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#f4f4f4] transition-colors hover:bg-transparent hover:text-[#191919]"
            >
              <Linkedin className="size-3.5" />
              <span>LinkedIn Posts</span>
              <ExternalLink className="size-3" />
            </a>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(tag)}
                className={`border px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                  activeTag === tag
                    ? 'border-[#191919] bg-[#191919] text-[#f4f4f4]'
                    : 'border-[#d4d4d4] bg-white text-[#595959] hover:border-[#191919] hover:text-[#191919]'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-8 md:grid-cols-2" aria-label="Blog articles">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="group flex flex-col justify-between border border-[#d4d4d4] bg-white transition-colors hover:border-[#191919]"
            >
              <div>
                <Link to={`/blog/${post.slug}`} className="block aspect-[16/10] overflow-hidden border-b border-[#e5e5e5] bg-[#191919]">
                  <img
                    src={post.coverImage}
                    alt={post.imageAlt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#595959]">
                    <span>
                      {post.index} // {post.tag}
                    </span>
                    <span>
                      {post.dateLabel} · {post.readTime}
                    </span>
                  </div>

                  <h2
                    className="text-2xl sm:text-3xl font-black uppercase tracking-tight leading-[0.95] text-[#121212]"
                    style={{ fontFamily: "'Barlow Condensed', Impact, sans-serif" }}
                  >
                    <Link to={`/blog/${post.slug}`} className="hover:underline underline-offset-4">
                      {post.title}
                    </Link>
                  </h2>

                  <p className="text-sm leading-relaxed text-[#404040]">{post.excerpt}</p>
                </div>
              </div>

              <div className="border-t border-[#e5e5e5] px-6 py-4 flex items-center justify-between font-mono text-xs uppercase tracking-wider">
                <Link
                  to={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-[#121212] underline underline-offset-4"
                >
                  <span>Read Article</span>
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a
                  href={post.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#595959] hover:text-[#121212]"
                >
                  <Linkedin className="size-3.5" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </article>
          ))}
        </section>
      </main>

      <Footer />
    </div>
  );
}
