"use client"

import type React from "react"
import { soundEffects } from "@/lib/sounds"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Eye, EyeOff, X, ArrowLeft, Volume2, VolumeX } from "lucide-react"
import CircuitBackground from "@/components/circuit-background"

export default function LoginPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showAdminModal, setShowAdminModal] = useState(false)
  const [adminPassword, setAdminPassword] = useState("")
  const [adminError, setAdminError] = useState("")
  const [isMusicPlaying, setIsMusicPlaying] = useState(true)
  const [isPageLoaded, setIsPageLoaded] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Page entrance animation
    setIsPageLoaded(true)
  }, [])

  useEffect(() => {
    const handleAdminShortcut = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === "F2") {
        e.preventDefault()
        setShowAdminModal(true)
        setAdminPassword("")
        setAdminError("")
      }
    }
    window.addEventListener("keydown", handleAdminShortcut)
    return () => window.removeEventListener("keydown", handleAdminShortcut)
  }, [router])

  const toggleMusic = () => {
    const playing = soundEffects.toggleBackgroundMusic()
    setIsMusicPlaying(playing)
  }

  const handleAdminAccess = (e: React.FormEvent) => {
    e.preventDefault()
    if (adminPassword === "js_-::3030!@") {
      soundEffects.playSuccess()
      localStorage.setItem("currentUser", "admin")
      router.push("/admin")
    } else {
      soundEffects.playError()
      setAdminError("비밀번호가 올바르지 않습니다")
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    await new Promise((resolve) => setTimeout(resolve, 800))

    if (username === "admin" && password === "js_-::3030!@") {
      soundEffects.playSuccess()
      localStorage.setItem("currentUser", "admin")
      router.push("/admin")
      return
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const user = users.find((u: any) => u.username === username && u.password === password)

    if (user) {
      let userIp = "Unknown"
      try {
        const ipResponse = await fetch("https://api.ipify.org?format=json")
        const ipData = await ipResponse.json()
        userIp = ipData.ip
      } catch (error) {
        userIp = "IP Fetch Failed"
      }

      const loginLog = {
        username,
        timestamp: new Date().toISOString(),
        ip: userIp,
      }
      const logs = JSON.parse(localStorage.getItem("loginLogs") || "[]")
      localStorage.setItem("loginLogs", JSON.stringify([...logs, loginLog]))
      localStorage.setItem("currentUser", username)

      soundEffects.playSuccess()
      router.push("/main")
    } else {
      soundEffects.playError()
      setError("아이디 또는 비밀번호가 올바르지 않습니다")
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#000814]">
      {/* Page Entrance Animation Overlay */}
      <div
        className={`fixed inset-0 z-50 pointer-events-none transition-all ${
          isPageLoaded ? "opacity-0" : "opacity-100"
        }`}
        style={{
          transitionDuration: "800ms",
          background: "linear-gradient(135deg, rgba(0, 8, 20, 0.98) 0%, rgba(0, 26, 51, 0.95) 100%)",
        }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,217,255,0.03)_50%)] bg-[length:100%_4px] animate-scan-lines"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-scan-top"></div>
      </div>

      {/* Slide in effect */}
      <div
        className={`fixed inset-0 z-40 pointer-events-none transition-transform ease-out ${
          isPageLoaded ? "translate-x-0" : "translate-x-full"
        }`}
        style={{
          transitionDuration: "800ms",
          background: "linear-gradient(90deg, transparent 0%, rgba(0, 217, 255, 0.1) 100%)",
        }}
      ></div>

      <CircuitBackground />

      <button
        onClick={() => {
          soundEffects.playClick()
          router.push("/")
        }}
        className="fixed top-6 left-6 z-20 flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors font-mono text-sm"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>시작 화면으로</span>
      </button>

      <button
        onClick={toggleMusic}
        className="fixed top-6 right-6 z-20 p-3 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/30 transition-all duration-300"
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

      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="cyber-card w-full max-w-md mx-4">
            <div className="cyber-card-inner">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-cyan-400 font-mono">관리자 인증</h2>
                <button
                  onClick={() => {
                    setShowAdminModal(false)
                    setAdminError("")
                  }}
                  className="text-cyan-400/60 hover:text-cyan-400 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAdminAccess} className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-cyan-400 text-sm font-mono tracking-wider">
                    <span className="inline-block w-2 h-2 bg-cyan-400 rounded-full animate-pulse mr-2"></span>
                    관리자 비밀번호
                  </label>
                  <Input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    onKeyDown={(e) => soundEffects.playTyping(e.key)}
                    className="cyber-input"
                    placeholder="Enter admin password"
                    required
                    autoFocus
                  />
                </div>

                {adminError && (
                  <div className="cyber-error">
                    <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2"></span>
                    {adminError}
                  </div>
                )}

                <Button type="submit" className="cyber-button w-full">
                  인증
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}

      <div
        className={`relative z-[30] w-full max-w-md px-6 transition-all ${
          isPageLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
        }`}
        style={{
          transitionDuration: "800ms",
        }}
      >
        <div className="mb-12 flex flex-col items-center">
          <div className="relative inline-block">
            <h1
              className="text-7xl font-black tracking-wider"
              style={{
                color: "#00d9ff",
                textShadow: "0 0 10px #00d9ff, 0 0 20px #00d9ff, 0 0 30px #00d9ff, 0 0 40px #0080ff, 0 0 70px #0080ff",
                animation: "pulse 2s ease-in-out infinite",
                fontFamily: "Orbitron, monospace",
              }}
            >
              DONGGUK_AI
            </h1>
            <div className="absolute -inset-2 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500 rounded-lg opacity-20 blur-xl animate-pulse"></div>
          </div>
          <p className="mt-4 text-cyan-400/70 text-sm tracking-widest font-mono">[ SYSTEM ACCESS TERMINAL ]</p>
        </div>

        {/* Cyber Card */}
        <div className="cyber-card">
          <div className="cyber-card-inner">
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-400"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-400"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyan-400"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-400"></div>

            <form onSubmit={handleLogin} className="space-y-6">
              {/* Username Input */}
              <div className="space-y-2">
                <label className="block text-cyan-400 text-sm font-mono tracking-wider">
                  <span className="inline-block w-2 h-2 bg-cyan-400 rounded-full animate-pulse mr-2"></span>
                  USER ID
                </label>
                <div className="relative group">
                  <Input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => soundEffects.playTyping(e.key)}
                    className="cyber-input"
                    placeholder="Enter username"
                    required
                  />
                  <div className="absolute inset-0 rounded-lg bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <label className="block text-cyan-400 text-sm font-mono tracking-wider">
                  <span className="inline-block w-2 h-2 bg-cyan-400 rounded-full animate-pulse mr-2"></span>
                  PASSWORD
                </label>
                <div className="relative group">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => soundEffects.playTyping(e.key)}
                    className="cyber-input pr-12"
                    placeholder="Enter password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400/60 hover:text-cyan-400 transition-colors z-10"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  <div className="absolute inset-0 rounded-lg bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                </div>
              </div>

              {error && (
                <div className="cyber-error">
                  <span className="inline-block w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2"></span>
                  {error}
                </div>
              )}

              {/* Buttons */}
              <div className="space-y-3 pt-4">
                <Button type="submit" disabled={loading} className="cyber-button w-full">
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <span className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mr-2"></span>
                      ACCESSING...
                    </span>
                  ) : (
                    "ACCESS SYSTEM"
                  )}
                </Button>

                <Button
                  type="button"
                  onClick={() => {
                    soundEffects.playClick()
                    router.push("/register")
                  }}
                  className="cyber-button-outline w-full"
                >
                  CREATE NEW ACCOUNT
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
