import "./backButton.css"

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label="Back"
      className="back-button"
      data-sound="uiBack"
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden>
        <path
          d="M15 5l-8 7 8 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
