interface KineticLabelProps {
  text: string;
  staggerMs?: number;
  className?: string;
  hoverColorClass?: string;
  charDelaysMs?: number[];
}

/**
 * Staggered character-by-character vertical kinetic roll with optional per-character
 * radial delays computed from the cursor's exact entry point.
 */
export function KineticLabel({
  text,
  staggerMs = 12,
  className = '',
  hoverColorClass = '',
  charDelaysMs,
}: KineticLabelProps) {
  const chars = Array.from(text);

  return (
    <span className={`kinetic-root relative inline-flex items-center ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {chars.map((ch, idx) => {
          const glyph = ch === ' ' ? '\u00A0' : ch;
          const delayMs = charDelaysMs?.[idx] ?? Math.min(idx * staggerMs, 180);
          return (
            <span key={`${idx}-${ch}`} className="kinetic-char-wrap" data-kinetic-char={idx}>
              <span
                className="kinetic-char kinetic-char-primary"
                style={{ transitionDelay: `${delayMs}ms` }}
              >
                {glyph}
              </span>
              <span
                className={`kinetic-char kinetic-char-hover ${hoverColorClass}`}
                style={{ transitionDelay: `${delayMs}ms` }}
              >
                {glyph}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
