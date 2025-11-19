import type React from "react"
import type { Metadata } from "next"
import { Orbitron } from "next/font/google"
import "./globals.css"

const orbitron = Orbitron({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Dongguk_AI - 학생용 AI 관리 시스템",
  description: "동국중학교 AI 관리 웹앱",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body className={`${orbitron.className} antialiased`}>{children}</body>
    </html>
  )
}
