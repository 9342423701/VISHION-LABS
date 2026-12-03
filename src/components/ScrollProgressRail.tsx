import { CHAPTERS } from '../utils/scrollMath';

interface ScrollProgressRailProps {
  activeChapter: number;
  scrollProgress: number;
}

export function ScrollProgressRail({ activeChapter, scrollProgress }: ScrollProgressRailProps) {
  return (
    <aside
      aria-label="Section Progress"
      className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 xl:flex flex-col items-end gap-3"
    >
      <div className="flex flex-col items-end gap-2.5">
        {CHAPTERS.map((ch) => {
          const isActive = ch.index === activeChapter;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              title={ch.label}
              aria-label={`${ch.label} section`}
              aria-current={isActive ? 'step' : undefined}
              className="group flex items-center gap-2 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
            >
              <span className="hidden 2xl:inline-block whitespace-nowrap text-[11px] uppercase tracking-[0.06em] text-neutral-400 group-hover:text-white transition-colors">
                {ch.label}
              </span>
              <span
                className={`block h-0.5 rounded-full transition-all duration-200 ${
                  isActive ? 'w-5 bg-[#EF233C]' : 'w-2 bg-white/25 group-hover:w-3.5 group-hover:bg-white/60'
                }`}
              />
            </a>
          );
        })}
      </div>

      <span className="font-mono text-[10px] text-neutral-400 tabular-nums">
        {Math.round(scrollProgress * 100)}%
      </span>
    </aside>
  );
}
