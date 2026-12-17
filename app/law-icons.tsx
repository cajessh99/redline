/** Thin line drawings used as quiet accents. Decorative only, so hidden from screen readers. */

export function ScalesIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`law-icon law-icon-scales ${className}`} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 8v46M22 56h20M26 54h12" />
      <circle cx="32" cy="8" r="2" />
      <g className="beam">
        <path d="M12 16h40" />
        <path d="M12 16 5 32h14L12 16zM52 16l-7 16h14l-7-16z" />
        <path d="M5 32a7 4 0 0 0 14 0M45 32a7 4 0 0 0 14 0" />
      </g>
    </svg>
  );
}

export function ColumnIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`law-icon law-icon-column ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M6 10 20 3l14 7zM6 10h28M8 13h24M11 13v19M16 13v19M24 13v19M29 13v19M8 32h24M5 36h30" />
    </svg>
  );
}
