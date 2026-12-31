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

export function PauseIcon() {
  return (
    <Icon>
      <path d="M8 5v14M16 5v14" strokeWidth={4} />
    </Icon>
  )
}

export function MusicIcon() {
  return (
    <Icon>
      <path d="M9 18V5.5L19.5 3.5V16" />
      <circle cx="6.5" cy="18" r="2.7" fill="currentColor" />
      <circle cx="17" cy="16" r="2.7" fill="currentColor" />
    </Icon>
  )
}

export function StickIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="12" r="3.6" fill="currentColor" />
    </Icon>
  )
}

export function DragIcon() {
  return (
    <Icon>
      <path d="M3 12h18M3 12l4-4M3 12l4 4M21 12l-4-4M21 12l-4 4" />
    </Icon>
  )
}

export function TapIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="3" fill="currentColor" />
      <circle cx="12" cy="12" r="8.5" />
    </Icon>
  )
}

export function HandIcon() {
  return (
    <Icon>
      <path d="M7 12V7.5a1.6 1.6 0 0 1 3.2 0V11 5.6a1.6 1.6 0 0 1 3.2 0V11 6.6a1.6 1.6 0 0 1 3.2 0V15a6 6 0 0 1-6 6c-3 0-4.6-1.6-6-4.4L3.4 14a1.5 1.5 0 0 1 2.6-1.5L7 14" />
    </Icon>
  )
}
