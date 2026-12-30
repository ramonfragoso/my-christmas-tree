import type { ReactNode } from "react"
import { X_PROFILE } from "./credits"

type XLinkProps = {
  className: string
  children: ReactNode
}

export function XLink({ className, children }: XLinkProps) {
  return (
    <a
      className={className}
      href={X_PROFILE.url}
      target="_blank"
      rel="noopener noreferrer"
      data-sound="uiPress"
      aria-label={`${X_PROFILE.handle} on X`}
    >
      {children}
    </a>
  )
}

export function XLogo() {
  return (
    <svg className="x-logo" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
      />
    </svg>
  )
}
