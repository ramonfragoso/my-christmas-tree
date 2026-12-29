import type { ReactNode } from "react"

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="h-[48%] w-[48%]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  )
}

export function JumpIcon() {
  return (
    <Icon>
      <path d="M6 12l6-6 6 6M6 19l6-6 6 6" />
    </Icon>
  )
}

export function ThrowIcon() {
  return (
    <Icon>
      <path d="M4 18C6 10 12 6 19 7M14 3l5 4-4 5" />
    </Icon>
  )
}

export function AimIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="6" />
      <path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
    </Icon>
  )
}

export function CancelIcon() {
  return (
    <Icon>
      <path d="M5 5l14 14M19 5L5 19" />
    </Icon>
  )
}
