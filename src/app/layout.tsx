import type { Metadata, Viewport } from "next"
import { Geist_Mono } from "next/font/google"
import type { ReactNode } from "react"
import "./globals.css"

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "My christmas tree",
  description: "A customizable christmas tree",
  appleWebApp: {
    capable: true,
    title: "Christmas tree",
    statusBarStyle: "black-translucent",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistMono.variable} overflow-hidden font-mono antialiased`}>
        {children}
      </body>
    </html>
  )
}
