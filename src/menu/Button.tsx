import type { ButtonHTMLAttributes, ReactNode } from "react"

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger"
  size?: "sm" | "md" | "lg"
  children: ReactNode
}

const BASE_STYLE =
  "font-bold rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"

const VARIANT_STYLE = {
  primary: "bg-red-600 hover:bg-red-700 text-white border-2 border-red-800",
  secondary: "bg-green-600 hover:bg-green-700 text-white border-2 border-green-800",
  danger: "bg-red-800 hover:bg-red-900 text-white border-2 border-red-950",
}

const SIZE_STYLE = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-6 py-3 text-lg",
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${BASE_STYLE} ${VARIANT_STYLE[variant]} ${SIZE_STYLE[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
