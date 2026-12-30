import { Geist_Mono } from "next/font/google"
import type { ReactNode } from "react"
import "./editorFont.css"

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export default function CourseEditorLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <div className={`${geistMono.variable} editor-font`}>{children}</div>
}
