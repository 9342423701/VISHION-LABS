import { KineticButton } from './KineticButton';

const NAV_LINKS = [
  { href: '#campaigns', label: 'Campaigns' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#studio-reel', label: 'Studio Reel' },
  { href: '#process', label: 'Difference' },
  { href: '#reels', label: 'Reels' },
];

export function TopNav() {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-16 border-b border-white/10 bg-[#08080B]/95">
      <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between gap-8 px-6">
        <a
          href="#hero"
          className="font-display text-2xl tracking-[0.06em] text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6]"
        >
          VISHION LABS
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-xs font-medium tracking-wide text-neutral-300"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-1.5 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <KineticButton
            href="#contact"
            text="Start a Project"
            variant="blue"
            rightIcon="arrow-up-right"
            className="px-5 py-2 text-xs font-semibold tracking-wide"
          />
        </div>
      </div>
    </header>
  );
}
