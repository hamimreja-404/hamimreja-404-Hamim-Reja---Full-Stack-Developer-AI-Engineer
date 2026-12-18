import { Link, useLocation } from 'react-router-dom';
import { Github, Linkedin } from 'lucide-react';
import { websiteConfig } from '@/data/ConfigData';

const { socials } = websiteConfig.profile;

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact', to: '/#contact' },
];

export default function SubpageNav({ dark = false }) {
  const { pathname } = useLocation();

  const surface = dark
    ? 'border-[#262626] bg-[#191919]/90 text-[#f4f4f4]'
    : 'border-[#e5e5e5] bg-[#f4f4f4]/90 text-[#191919]';

  const muted = dark ? 'text-[#9a9a9a] hover:text-[#f4f4f4]' : 'text-[#595959] hover:text-[#121212]';
  const active = dark ? 'text-[#f4f4f4] underline underline-offset-4' : 'text-[#121212] underline underline-offset-4';

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${surface}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="font-mono text-xs font-bold uppercase tracking-[0.16em]"
        >
          Hamim Reja
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6 font-mono text-xs uppercase tracking-wider" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.to === '/'
                ? pathname === '/'
                : item.to !== '/#contact' && pathname.startsWith(item.to);
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`transition-colors ${isActive ? active : muted}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden sm:flex items-center gap-3">
          <a
            href={socials.github}
            target="_blank"
            rel="noreferrer"
            aria-label="Hamim Reja on GitHub"
            className={`transition-colors ${muted}`}
          >
            <Github className="size-4" />
          </a>
          <a
            href={socials.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="Hamim Reja on LinkedIn"
            className={`transition-colors ${muted}`}
          >
            <Linkedin className="size-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
