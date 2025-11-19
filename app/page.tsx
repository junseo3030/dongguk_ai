"use client"

import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import CircuitBackground from "@/components/circuit-background"
import { soundEffects } from "@/lib/sounds"
import { Volume2, VolumeX } from "lucide-react"

export default function LandingPage() {
  const router = useRouter()
  const [isAnimating, setIsAnimating] = useState(false)
  const [isMusicPlaying, setIsMusicPlaying] = useState(false)

  useEffect(() => {
    soundEffects.startBackgroundMusic()
    setIsMusicPlaying(true)

    return () => {
      soundEffects.stopBackgroundMusic()
    }
  }, [])

  const handleStart = () => {
    soundEffects.playWhoosh()
    setIsAnimating(true)
    setTimeout(() => {
      router.push("/login")
    }, 5500)
  }

  const toggleMusic = () => {
    const playing = soundEffects.toggleBackgroundMusic()
    setIsMusicPlaying(playing)
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#000814]">
      <CircuitBackground />

      {/* Page Transition Overlay - 시공간 왜곡 효과 */}
      <div
        className={`fixed inset-0 z-50 pointer-events-none transition-all ${
          isAnimating
            ? "opacity-100 backdrop-blur-xl"
            : "opacity-0 backdrop-blur-0"
        }`}
        style={{
          transitionDuration: "5500ms",
          background: isAnimating
            ? "radial-gradient(circle at center, rgba(0, 217, 255, 0.4) 0%, rgba(138, 43, 226, 0.3) 25%, rgba(255, 20, 147, 0.2) 50%, rgba(0, 8, 20, 0.95) 75%, rgba(0, 26, 51, 0.98) 100%)"
            : "transparent",
        }}
      >
        {/* 시공간 왜곡 링 효과 */}
        {isAnimating && (
          <>
            <div className="absolute inset-0 overflow-hidden">
              {/* 스캔 라인 */}
              <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,217,255,0.03)_50%)] bg-[length:100%_4px] animate-scan-lines"></div>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-scan-top"></div>
              
              {/* 글로우 링들 - 시공간 터널 효과 (더 많은 링) */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full border-4 border-cyan-400/60 animate-warp-ring-1"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full border-4 border-blue-400/60 animate-warp-ring-2"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full border-4 border-purple-400/50 animate-warp-ring-3"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full border-4 border-pink-400/40 animate-warp-ring-4"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full border-4 border-cyan-300/30 animate-warp-ring-5"></div>
              
              {/* 중앙 글로우 (다중 색상) */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-cyan-400/30 rounded-full blur-3xl animate-warp-glow"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-purple-400/20 rounded-full blur-3xl animate-warp-glow-2"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-pink-400/20 rounded-full blur-3xl animate-warp-glow-3"></div>
              
              {/* 별똥별 효과 */}
              {[...Array(8)].map((_, i) => {
                const angle = (360 / 8) * i
                const radian = (angle * Math.PI) / 180
                const distance = 400
                const x = Math.cos(radian) * distance
                const y = Math.sin(radian) * distance
                return (
                  <div
                    key={`star-${i}`}
                    className="absolute top-1/2 left-1/2 w-1 h-12 bg-gradient-to-b from-cyan-400 via-transparent to-transparent animate-shooting-star"
                    style={{
                      animationDelay: `${i * 0.33}s`,
                      '--star-x': `${x}px`,
                      '--star-y': `${y}px`,
                      '--star-angle': `${angle}deg`,
                      transform: `translate(-50%, -50%) rotate(${angle + 90}deg)`,
                    } as React.CSSProperties}
                  ></div>
                )
              })}
              
              {/* 회전하는 별들 */}
              {[...Array(12)].map((_, i) => {
                const angle = (360 / 12) * i
                const radian = (angle * Math.PI) / 180
                const distance = 250
                const x = Math.cos(radian) * distance
                const y = Math.sin(radian) * distance
                const colorMap = [
                  { bg: 'rgb(34, 211, 238)', shadow: 'rgb(0, 217, 255)' }, // cyan
                  { bg: 'rgb(96, 165, 250)', shadow: 'rgb(59, 130, 246)' }, // blue
                  { bg: 'rgb(192, 132, 252)', shadow: 'rgb(168, 85, 247)' }, // purple
                  { bg: 'rgb(244, 114, 182)', shadow: 'rgb(236, 72, 153)' }, // pink
                ]
                const color = colorMap[i % colorMap.length]
                return (
                  <div
                    key={`star-rotate-${i}`}
                    className="absolute top-1/2 left-1/2 w-3 h-3 rounded-full animate-rotating-star"
                    style={{
                      backgroundColor: color.bg,
                      animationDelay: `${i * 0.22}s`,
                      '--star-rotate-x': `${x}px`,
                      '--star-rotate-y': `${y}px`,
                      '--star-rotate-x-2': `${x * 1.5}px`,
                      '--star-rotate-y-2': `${y * 1.5}px`,
                      '--star-rotate-x-3': `${x * 2}px`,
                      '--star-rotate-y-3': `${y * 2}px`,
                      boxShadow: `0 0 10px ${color.shadow}, 0 0 20px ${color.shadow}`,
                    } as React.CSSProperties}
                  ></div>
                )
              })}
              
              {/* 파티클 효과 (더 많고 화려하게) */}
              {[...Array(40)].map((_, i) => {
                const angle = (360 / 40) * i
                const radian = (angle * Math.PI) / 180
                const distance1 = 300
                const distance2 = 800
                const x1 = Math.cos(radian) * distance1
                const y1 = Math.sin(radian) * distance1
                const x2 = Math.cos(radian) * distance2
                const y2 = Math.sin(radian) * distance2
                const colorMap = [
                  'rgb(34, 211, 238)', // cyan
                  'rgb(96, 165, 250)', // blue
                  'rgb(192, 132, 252)', // purple
                  'rgb(244, 114, 182)', // pink
                ]
                const color = colorMap[i % colorMap.length]
                const size = 2 + (i % 3)
                return (
                  <div
                    key={i}
                    className="absolute top-1/2 left-1/2 rounded-full animate-warp-particle"
                    style={{
                      width: `${size * 4}px`,
                      height: `${size * 4}px`,
                      backgroundColor: color,
                      animationDelay: `${i * 0.1375}s`,
                      '--particle-x1': `${x1}px`,
                      '--particle-y1': `${y1}px`,
                      '--particle-x2': `${x2}px`,
                      '--particle-y2': `${y2}px`,
                      boxShadow: `0 0 ${size * 6}px ${color}`,
                    } as React.CSSProperties}
                  ></div>
                )
              })}
              
              {/* 빛의 파동 효과 */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full border-2 border-cyan-400/30 animate-ripple-1"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full border-2 border-purple-400/30 animate-ripple-2"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full border-2 border-pink-400/30 animate-ripple-3"></div>
            </div>
          </>
        )}
      </div>

      {/* Slide out effect */}
      <div
        className={`fixed inset-0 z-40 pointer-events-none transition-transform ease-in-out ${
          isAnimating ? "-translate-x-full" : "translate-x-0"
        }`}
        style={{
          transitionDuration: "5500ms",
          background: "linear-gradient(90deg, rgba(0, 217, 255, 0.1) 0%, transparent 100%)",
        }}
      ></div>

      <button
        onClick={toggleMusic}
        className={`absolute top-6 right-6 z-[60] p-3 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/30 transition-all duration-300 ${
          isAnimating ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        style={{
          boxShadow: "0 0 10px rgba(0, 217, 255, 0.3)",
        }}
      >
        {isMusicPlaying ? (
          <Volume2 className="w-6 h-6 text-cyan-400" />
        ) : (
          <VolumeX className="w-6 h-6 text-cyan-400/50" />
        )}
      </button>

      <div
        className={`relative z-[30] text-center transition-all ${
          isAnimating ? "scale-[1.5] opacity-0 -translate-y-12 rotate-12 blur-md pointer-events-none" : "scale-100 opacity-100 translate-y-0 rotate-0 blur-0"
        }`}
        style={{
          transitionDuration: "5500ms",
          transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
          filter: isAnimating ? "blur(8px) brightness(1.5)" : "blur(0px) brightness(1)",
        }}
      >
        <div className="mb-12">
          <div className="relative inline-block">
            <h1
              className="text-8xl md:text-9xl font-black tracking-wider text-center"
              style={{
                color: "#00d9ff",
                textShadow:
                  "0 0 10px #00d9ff, 0 0 20px #00d9ff, 0 0 30px #00d9ff, 0 0 40px #0080ff, 0 0 70px #0080ff, 0 0 80px #0080ff, 0 0 100px #0080ff",
                animation: "pulse 2s ease-in-out infinite",
              }}
            >
              DONGGUK_AI
            </h1>
            <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500 rounded-lg opacity-20 blur-3xl animate-pulse"></div>
          </div>
          <p className="mt-6 text-cyan-400/80 text-lg tracking-[0.3em] font-mono animate-pulse">
            [ 동국대사범부중 AI 시스템 ]
          </p>
        </div>

        <div className="mb-12 space-y-2 animate-fade-in-up">
          <p className="text-cyan-300/60 text-sm tracking-widest font-mono">INTELLIGENT SCHOOL MANAGEMENT</p>
          <p className="text-cyan-400/40 text-xs tracking-wider font-mono">급식 · 일정 · AI 명령어 시스템</p>
        </div>

        <Button
          onClick={handleStart}
          className="cyber-button text-xl px-12 py-6 relative group overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #00d9ff 0%, #0080ff 100%)",
            border: "2px solid #00d9ff",
            boxShadow: "0 0 20px rgba(0, 217, 255, 0.5), inset 0 0 20px rgba(0, 217, 255, 0.2)",
          }}
        >
          <span className="relative z-10 font-mono tracking-wider">시작하기</span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        </Button>

        <div className="mt-16 flex items-center justify-center gap-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"
              style={{
                animationDelay: `${i * 0.2}s`,
              }}
            ></div>
          ))}
        </div>
      </div>
    </div>
  )
}
