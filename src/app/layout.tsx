import type { Metadata, Viewport } from "next"
import { Fontdiner_Swanky, Space_Mono } from "next/font/google"
import type { ReactNode } from "react"
import "./globals.css"

const fontdinerSwanky = Fontdiner_Swanky({
  variable: "--font-title",
  weight: "400",
  subsets: ["latin"],
  display: "block",
})

const spaceMono = Space_Mono({
  variable: "--font-body",
  weight: ["400", "700"],
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "My Christmas Tree 2.0",
  description: "A cozy Christmas adventure around a very big tree",
  appleWebApp: {
    capable: true,
    title: "My Christmas Tree",
    statusBarStyle: "black-translucent",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0d2a2e",
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${fontdinerSwanky.variable} ${spaceMono.variable}`}>
      <body className="overflow-hidden font-mono antialiased">{children}</body>
    </html>
  )
}
