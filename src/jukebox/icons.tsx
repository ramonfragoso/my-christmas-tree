import type { ReactNode } from "react"

type IconProps = { children: ReactNode }

function Icon({ children }: IconProps) {
  return (
    <svg
      className="jukebox-icon"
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

export function PlayIcon() {
  return (
    <Icon>
      <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
    </Icon>
  )
}

export function StopIcon() {
  return (
    <Icon>
      <path d="M8.5 6v12M15.5 6v12" strokeWidth={4.5} />
    </Icon>
  )
}

export function NextIcon() {
  return (
    <Icon>
      <path d="M6 6v12l9-6z" fill="currentColor" />
      <path d="M18.5 6v12" strokeWidth={3} />
    </Icon>
  )
}

export function PreviousIcon() {
  return (
    <Icon>
      <path d="M18 6v12l-9-6z" fill="currentColor" />
      <path d="M5.5 6v12" strokeWidth={3} />
    </Icon>
  )
}

export function InOrderIcon() {
  return (
    <Icon>
      <path d="M4 6h9M4 12h9M4 18h6M18 5v14M14.5 15.5L18 19l3.5-3.5" />
    </Icon>
  )
}

export function RandomIcon() {
  return (
    <Icon>
      <path d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.8 0 3-1.3 4-3M13.5 10c1-1.7 2.2-3 4-3H21M18.5 4L21.5 7l-3 3M18.5 14l3 3-3 3" />
    </Icon>
  )
}

export function RepeatIcon() {
  return (
    <Icon>
      <path d="M4 12V9.5a3 3 0 0 1 3-3h12M16 3.5l3 3-3 3M20 12v2.5a3 3 0 0 1-3 3H5M8 20.5l-3-3 3-3M12 10.5v3.5" />
    </Icon>
  )
}

const LOUD = 0.5

export function VolumeIcon({ volume }: { volume: number }) {
  return (
    <Icon>
      <path d="M3.5 9.5v5h3.5l5 4v-13l-5 4z" fill="currentColor" />
      {volume === 0 && <path d="M16 9.5l5 5M21 9.5l-5 5" />}
      {volume > 0 && <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5" />}
      {volume >= LOUD && <path d="M18.2 6.8a7.5 7.5 0 0 1 0 10.4" />}
    </Icon>
  )
}
