import type { ReactNode } from "react"
import type { TrialDevice } from "./devices"

const PICTURES: Record<TrialDevice, { name: string; picture: ReactNode }> = {
  phone: {
    name: "Phone",
    picture: (
      <>
        <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
        <path d="M10.500 18.300h3" />
      </>
    ),
  },
  pc: {
    name: "PC",
    picture: (
      <>
        <rect x="2.5" y="4" width="19" height="12.500" rx="2" />
        <path d="M8 20.500h8M12 16.500v4" />
      </>
    ),
  },
  gamepad: {
    name: "Gamepad",
    picture: (
      <>
        <path d="M7.500 6.500h9c3.500 0 5 3.500 5 7.500 0 2.500-1 4-2.500 4-2 0-2.500-3-4.500-3h-5c-2 0-2.500 3-4.500 3-1.500 0-2.500-1.500-2.500-4 0-4 1.500-7.500 5-7.500z" />
        <path d="M8 9.500v3M6.500 11h3M16 10.200v.01M17.500 12v.01" />
      </>
    ),
  },
}

export function DeviceIcon({ device }: { device: TrialDevice }) {
  const { name, picture } = PICTURES[device]
  return (
    <svg
      className="device-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={name}
    >
      {picture}
    </svg>
  )
}
