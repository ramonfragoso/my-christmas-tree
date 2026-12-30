export function StarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path
        d="M50 7l12.6 27.4 30 3.6-22.2 20.4 5.9 29.6L50 73.2 23.700 88l5.900-29.600L7.400 38l30-3.600z"
        fill="var(--gold)"
        stroke="var(--ink)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M36 41l10-3 4-9"
        fill="none"
        stroke="#fff6d8"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
