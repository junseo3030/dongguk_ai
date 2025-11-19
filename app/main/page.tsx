"use client"

import type React from "react"

import { useState, useEffect, useRef, useCallback } from "react"

// Speech Recognition 타입 정의
declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}

interface SpeechRecognition extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  start(): void
  stop(): void
  onresult: (event: SpeechRecognitionEvent) => void
  onerror: (event: any) => void
  onend: () => void
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult
  length: number
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative
  length: number
  isFinal: boolean
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import CircuitBackground from "@/components/circuit-background"
import Cube3D from "@/components/3d-cube"
import SlotMachine from "@/components/slot-machine"
import { Send, AlertTriangle, LogOut, Calendar, UtensilsCrossed, GripVertical, Settings, Music, Mic } from "lucide-react"
import { soundEffects } from "@/lib/sounds"


export default function MainPage() {
  const [currentUser, setCurrentUser] = useState("")
  const [command, setCommand] = useState("")
  const [result, setResult] = useState("")
  const [warnings, setWarnings] = useState(0)
  const [loading, setLoading] = useState(false)
  const [panelWidth, setPanelWidth] = useState(320)
  const [panelHeight, setPanelHeight] = useState(300)
  const [isResizing, setIsResizing] = useState(false)
  const [isResizingVertical, setIsResizingVertical] = useState(false)
  const [showSlotMachine, setShowSlotMachine] = useState(false)
  const [showRestMessage, setShowRestMessage] = useState(false)
  const [typingAnimation, setTypingAnimation] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [bgMusicType, setBgMusicType] = useState<"default" | "energetic" | "calm" | "cyber">("default")
  const [isListening, setIsListening] = useState(false)
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null)
  const isListeningRef = useRef(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const startTimeRef = useRef<number>(Date.now())

  useEffect(() => {
    const user = localStorage.getItem("currentUser")
    if (!user) {
      router.push("/")
      return
    }
    setCurrentUser(user)

    const users = JSON.parse(localStorage.getItem("users") || "[]")
    const userData = users.find((u: any) => u.username === user)
    if (userData) {
      setWarnings(userData.warnings || 0)
    }

    // 배경음악 타입 로드 및 적용
    const savedMusicType = localStorage.getItem("bgMusicType") as "default" | "energetic" | "calm" | "cyber" | null
    const musicType = savedMusicType || "default"
    setBgMusicType(musicType)
    soundEffects.setBackgroundMusicType(musicType)
    
    // 사용자 상호작용 후 배경음악 시작
    const startMusicOnInteraction = () => {
      soundEffects.startBackgroundMusic()
      document.removeEventListener("click", startMusicOnInteraction)
      document.removeEventListener("keydown", startMusicOnInteraction)
      document.removeEventListener("touchstart", startMusicOnInteraction)
    }
    
    // 즉시 시도하고, 실패하면 사용자 상호작용 대기
    soundEffects.startBackgroundMusic()
    
    // 사용자 상호작용 이벤트 리스너 추가 (클릭, 키보드, 터치)
    document.addEventListener("click", startMusicOnInteraction, { once: true })
    document.addEventListener("keydown", startMusicOnInteraction, { once: true })
    document.addEventListener("touchstart", startMusicOnInteraction, { once: true })
    
    // 10분 경과 체크
    startTimeRef.current = Date.now()
    const restCheckInterval = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000 / 60 // 분 단위
      if (elapsed >= 10 && !showRestMessage) {
        setShowRestMessage(true)
        soundEffects.playClick()
      }
    }, 60000) // 1분마다 체크
    
    // 주기적으로 AudioContext 상태 확인 및 재시작
    const musicCheckInterval = setInterval(() => {
      if (!soundEffects.isBackgroundMusicPlaying()) {
        // 재생 중이 아니면 다시 시도
        soundEffects.startBackgroundMusic()
      }
    }, 2000)

    return () => {
      clearInterval(restCheckInterval)
      clearInterval(musicCheckInterval)
      document.removeEventListener("click", startMusicOnInteraction)
      document.removeEventListener("keydown", startMusicOnInteraction)
      document.removeEventListener("touchstart", startMusicOnInteraction)
    }
  }, [router, showRestMessage])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isResizing) {
        const newWidth = window.innerWidth - e.clientX
        if (newWidth >= 200 && newWidth <= 600) {
          setPanelWidth(newWidth)
        }
      }
      if (isResizingVertical) {
        const newHeight = window.innerHeight - e.clientY - 24
        if (newHeight >= 200 && newHeight <= 800) {
          setPanelHeight(newHeight)
        }
      }
    }

    const handleMouseUp = () => {
      setIsResizing(false)
      setIsResizingVertical(false)
    }

    if (isResizing || isResizingVertical) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }
  }, [isResizing, isResizingVertical])

  // 명령어 실행 함수
  const handleCommandExecution = useCallback(async (cmd: string) => {
    setLoading(true)
    setResult("🔄 처리중...")

    const lowerCmd = cmd.toLowerCase().trim()
    const normalizedCommand = cmd.trim()

    if (lowerCmd.includes("무라사키") || lowerCmd.includes("murasaki")) {
      soundEffects.playSuccess()
      setResult("🟣 무라사키 발동! 붉은 아카와 푸른 아오가 합쳐집니다.")
      if (typeof window !== "undefined") {
        window.open("/murasaki", "murasakiPortal", "width=960,height=620,menubar=no,toolbar=no,status=no")
      }
      setLoading(false)
      return
    }

    try {
      if (lowerCmd.includes("급식")) {
        window.open("https://dongguk.sen.ms.kr/75702/subMenu.do", "_blank")
        setResult("🍱 급식 페이지를 새 창으로 열었습니다.")
        soundEffects.playSuccess()
      } else if (lowerCmd.includes("일정")) {
        window.open("https://dongguk.sen.ms.kr/75703/subMenu.do", "_blank")
        setResult("📆 일정 페이지를 새 창으로 열었습니다.")
        soundEffects.playSuccess()
      } else if (lowerCmd.startsWith("헬로동국") || lowerCmd.startsWith("헬로 동국")) {
        // "헬로동국" 또는 "헬로 동국"으로 시작하는 경우
        const aiMessage = cmd.replace(/^헬로\s*동국\s*/i, "").trim()
        if (aiMessage) {
          const response = await fetch("/api/ai", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: aiMessage }),
          })
          const data = await response.json()
          setResult(`🤖 AI 응답:\n\n${data.response}`)
          soundEffects.playSuccess()
        } else {
          setResult("🤖 헬로동국! 무엇을 도와드릴까요?")
        soundEffects.playSuccess()
        }
      } else {
        // 급식, 일정, 헬로동국이 아닌 모든 명령어는 AI가 처리
        const aiMessage = cmd.trim()
        const response = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: aiMessage }),
        })
        const data = await response.json()
        setResult(`🤖 AI 응답:\n\n${data.response}`)
        soundEffects.playSuccess()
      }
    } catch (error) {
      setResult("⚠️ 명령을 실행하는 중 오류가 발생했습니다.")
      soundEffects.playError()
    } finally {
      setLoading(false)
    }
  }, [])

  // 음성인식 초기화
  useEffect(() => {
    if (typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      const SpeechRecognition = window.SpeechRecognition || (window as any).webkitSpeechRecognition
      const recognitionInstance = new SpeechRecognition()
      recognitionInstance.lang = "ko-KR"
      recognitionInstance.continuous = true
      recognitionInstance.interimResults = false

      recognitionInstance.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0].transcript)
          .join("")
          .trim()

        if (transcript.toLowerCase().includes("헬로동국") || transcript.toLowerCase().includes("헬로 동국")) {
          const aiMessage = transcript.replace(/헬로\s*동국\s*/i, "").trim()
          const fullCommand = aiMessage ? `헬로동국 ${aiMessage}` : "헬로동국"
          setCommand(fullCommand)
          // 비동기로 처리하여 handleCommandExecution이 정의된 후 호출
          setTimeout(() => {
            handleCommandExecution(fullCommand)
          }, 0)
          setIsListening(false)
          isListeningRef.current = false
          recognitionInstance.stop()
        }
      }

      recognitionInstance.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error)
        setIsListening(false)
        isListeningRef.current = false
        if (event.error === "not-allowed") {
          setResult("⚠️ 마이크 권한이 필요합니다. 브라우저 설정에서 마이크 권한을 허용해주세요.")
        } else if (event.error === "no-speech") {
          // 음성이 감지되지 않음 - 무시 (계속 듣기)
        } else {
          setResult(`⚠️ 음성인식 오류: ${event.error}`)
        }
      }

      recognitionInstance.onend = () => {
        if (isListeningRef.current) {
          // 계속 듣기
          try {
            setTimeout(() => {
              recognitionInstance.start()
            }, 100)
          } catch (e) {
            setIsListening(false)
            isListeningRef.current = false
          }
        }
      }

      setRecognition(recognitionInstance)
    }
  }, [handleCommandExecution])

  // 음성인식 시작/중지
  const toggleListening = () => {
    if (!recognition) {
      setResult("⚠️ 이 브라우저는 음성인식을 지원하지 않습니다.")
      return
    }

    if (isListening) {
      recognition.stop()
      setIsListening(false)
      isListeningRef.current = false
      setResult("🎤 음성인식이 중지되었습니다.")
    } else {
      try {
        recognition.start()
        setIsListening(true)
        isListeningRef.current = true
        setResult("🎤 음성인식을 시작했습니다. '헬로동국'이라고 말하세요.")
        soundEffects.playClick()
      } catch (e) {
        setResult("⚠️ 음성인식을 시작할 수 없습니다.")
        isListeningRef.current = false
      }
    }
  }

  const handleQuickCommand = async (commandType: string) => {
    soundEffects.playCommand()
    setCommand(commandType)
    await handleCommandExecution(commandType)
  }

  const handleCommand = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!command.trim()) return
    
    const trimmedCommand = command.trim().toLowerCase()

    if (trimmedCommand.includes("무라사키") || trimmedCommand.includes("murasaki")) {
      setCommand("")
      soundEffects.playSuccess()
      setResult("🟣 무라사키 발동! 붉은 아카와 푸른 아오가 합쳐집니다.")
      if (typeof window !== "undefined") {
        window.open("/murasaki", "murasakiPortal", "width=960,height=620,menubar=no,toolbar=no,status=no")
      }
      if (!soundEffects.isBackgroundMusicPlaying()) {
        soundEffects.startBackgroundMusic()
      }
      setLoading(false)
      return
    }

    
    // 777 슬롯머신 체크
    if (command.trim() === "777") {
      setShowSlotMachine(true)
      setCommand("")
      return
    }

    // 이진법 비밀번호 체크
    const secretBinary = "11101011 10111001 10000100 11101011 10110000 10000000 00001010"
    const normalizedCommand = command.trim().replace(/\s+/g, " ")
    if (normalizedCommand === secretBinary || command.trim().replace(/\s+/g, "") === secretBinary.replace(/\s+/g, "")) {
      window.open("/secret", "_blank", "width=800,height=600")
      setResult("🔓 비밀 창이 열렸습니다.")
      setCommand("")
      soundEffects.playSuccess()
      return
    }

    // 기존 이진법 비밀번호 체크 (예: 10101010 같은 패턴)
    const binaryPattern = /^[01]+$/
    if (binaryPattern.test(command.trim()) && command.trim().length >= 8) {
      // 특정 이진법 비밀번호 (예: 11011101 = 221)
      const binaryValue = parseInt(command.trim(), 2)
      if (binaryValue === 221 || command.trim() === "11011101") {
        window.open("/secret", "_blank", "width=800,height=600")
        setResult("🔓 비밀 창이 열렸습니다.")
        setCommand("")
        soundEffects.playSuccess()
        return
      }
    }

    soundEffects.playCommand()
    await handleCommandExecution(command)
    setCommand("")
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCommand(e.target.value)
    setTypingAnimation(true)
    setTimeout(() => setTypingAnimation(false), 200)
    
    // 사용자 상호작용 시 배경음악 시작 시도
    if (!soundEffects.isBackgroundMusicPlaying()) {
      soundEffects.startBackgroundMusic()
    }
  }


  const handleLogout = () => {
    soundEffects.playClick()
    localStorage.removeItem("currentUser")
    router.push("/")
  }

  const handleMusicTypeChange = (type: "default" | "energetic" | "calm" | "cyber") => {
    setBgMusicType(type)
    localStorage.setItem("bgMusicType", type)
    soundEffects.setBackgroundMusicType(type)
    soundEffects.playClick()
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#000814]">
      {showSlotMachine && <SlotMachine onComplete={() => setShowSlotMachine(false)} />}
      
      {showRestMessage && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="cyber-card w-full max-w-md mx-4">
            <div className="cyber-card-inner p-8 text-center">
              <div className="text-6xl mb-4">😴</div>
              <h2 className="text-3xl font-black text-cyan-400 mb-4 neon-text-blue">휴식 시간</h2>
              <p className="text-cyan-300 mb-6 font-mono">
                지금까지 10분 이상 사용하셨습니다.<br />
                잠시 눈을 감고 휴식을 취하시는 것을 권장합니다.
              </p>
              <Button
                onClick={() => {
                  setShowRestMessage(false)
                  startTimeRef.current = Date.now() // 시간 리셋
                }}
                className="cyber-button w-full"
              >
                확인
              </Button>
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="cyber-card w-full max-w-md mx-4">
            <div className="cyber-card-inner p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-cyan-400 neon-text-blue flex items-center gap-2">
                  <Settings className="w-6 h-6" />
                  설정
                </h2>
                <Button
                  onClick={() => setShowSettings(false)}
                  className="cyber-button-outline h-8 w-8 p-0"
                >
                  ×
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-cyan-400 text-sm font-mono mb-3 flex items-center gap-2">
                    <Music className="w-4 h-4" />
                    배경음악 타입
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      onClick={() => handleMusicTypeChange("default")}
                      className={`cyber-button-outline ${bgMusicType === "default" ? "bg-cyan-500/20 border-cyan-400" : ""}`}
                    >
                      기본
                    </Button>
                    <Button
                      onClick={() => handleMusicTypeChange("energetic")}
                      className={`cyber-button-outline ${bgMusicType === "energetic" ? "bg-cyan-500/20 border-cyan-400" : ""}`}
                    >
                      활기찬
                    </Button>
                    <Button
                      onClick={() => handleMusicTypeChange("calm")}
                      className={`cyber-button-outline ${bgMusicType === "calm" ? "bg-cyan-500/20 border-cyan-400" : ""}`}
                    >
                      차분한
                    </Button>
                    <Button
                      onClick={() => handleMusicTypeChange("cyber")}
                      className={`cyber-button-outline ${bgMusicType === "cyber" ? "bg-cyan-500/20 border-cyan-400" : ""}`}
                    >
                      사이버
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <CircuitBackground />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6">
          <div>
            <h1 className="text-3xl font-black text-cyan-400 neon-text-blue">DONGGUK_AI</h1>
            <p className="text-cyan-400/60 font-mono text-sm mt-1">Welcome, {currentUser}</p>
          </div>
          <div className="flex items-center gap-4">
            {warnings > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <span className="text-red-400 font-mono">경고 {warnings}/3</span>
              </div>
            )}
            <Button onClick={() => setShowSettings(true)} className="cyber-button-outline">
              <Settings className="w-4 h-4 mr-2" />
              설정
            </Button>
            <Button onClick={handleLogout} className="cyber-button-outline">
              <LogOut className="w-4 h-4 mr-2" />
              로그아웃
            </Button>
          </div>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row items-center justify-center px-6 gap-8">
          {/* 3D Cube */}
          <div className="w-40 h-40 lg:w-48 lg:h-48 flex-shrink-0">
            <Cube3D />
          </div>

          <div className="w-full max-w-3xl">
            {/* Quick Commands */}
            <div className="flex gap-3 mb-6 justify-center">
              <Button
                onClick={() => handleQuickCommand("급식")}
                className="cyber-button-outline gap-2"
                disabled={loading}
              >
                <UtensilsCrossed className="w-5 h-5" />
                급식
              </Button>
              <Button
                onClick={() => handleQuickCommand("일정")}
                className="cyber-button-outline gap-2"
                disabled={loading}
              >
                <Calendar className="w-5 h-5" />
                일정
              </Button>
            </div>

            {/* Command Input */}
            <div className="cyber-card mb-6">
              <div className="cyber-card-inner p-8">
                <h2 className="text-2xl font-bold text-cyan-400 text-center mb-6 neon-text-blue">
                  AI 명령어 실행 시스템
                </h2>

                <form onSubmit={handleCommand} className="flex gap-3">
                  <div className="relative flex-1">
                    <Input
                      type="text"
                      value={command}
                      onChange={handleInputChange}
                      onKeyDown={(e) => soundEffects.playTyping(e.key)}
                      placeholder="명령어를 입력하세요... (예: 오늘 급식 뭐야? / 이번주 일정 알려줘 / 헬로동국 안녕)"
                      className={`cyber-input flex-1 h-14 text-lg transition-all ${
                        typingAnimation ? "scale-[1.02] shadow-[0_0_20px_rgba(0,217,255,0.5)]" : ""
                      }`}
                      disabled={loading}
                    />
                    {typingAnimation && (
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-typing-glow"></div>
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    onClick={toggleListening}
                    className={`cyber-button-outline h-14 px-4 ${isListening ? "bg-red-500/20 border-red-400" : ""}`}
                    disabled={loading}
                    title={isListening ? "음성인식 중지" : "음성인식 시작"}
                  >
                    <Mic className={`w-5 h-5 ${isListening ? "text-red-400 animate-pulse" : ""}`} />
                  </Button>
                  <Button type="submit" className="cyber-button h-14 px-6" disabled={loading}>
                    <Send className="w-5 h-5" />
                  </Button>
                </form>

                {result && (
                  <div className="mt-6 p-6 bg-cyan-500/10 border border-cyan-500/30 rounded-lg animate-fade-in">
                    <pre className="text-cyan-300 font-mono text-sm whitespace-pre-wrap">{result}</pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div ref={panelRef} className="fixed bottom-6 right-6 flex flex-col" style={{ width: `${panelWidth}px` }}>
          {/* Vertical Resize Handle (Top) */}
          <div
            onMouseDown={() => setIsResizingVertical(true)}
            className="h-2 cursor-row-resize hover:bg-cyan-500/30 transition-colors flex items-center justify-center group"
          >
            <GripVertical className="w-4 h-4 text-cyan-500/50 group-hover:text-cyan-500 rotate-90" />
          </div>

          {/* Panel Content with Horizontal Resize Handle */}
          <div className="flex" style={{ height: `${panelHeight}px` }}>
            {/* Horizontal Resize Handle (Left) */}
            <div
              onMouseDown={() => setIsResizing(true)}
              className="w-2 cursor-col-resize hover:bg-cyan-500/30 transition-colors flex items-center justify-center group"
            >
              <GripVertical className="w-4 h-4 text-cyan-500/50 group-hover:text-cyan-500" />
            </div>

            {/* Content */}
            <div className="cyber-card flex-1 overflow-auto">
              <div className="cyber-card-inner p-4">
                <h3 className="text-lg font-bold text-cyan-400 mb-3 flex items-center gap-2">
                  <span className="inline-block w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                  사용 가능한 명령어
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="p-2 bg-cyan-500/5 border border-cyan-500/20 rounded">
                    <p className="text-cyan-400 font-mono font-bold">급식</p>
                    <p className="text-cyan-300/60 text-xs">오늘의 급식 정보 (실시간)</p>
                  </div>
                  <div className="p-2 bg-cyan-500/5 border border-cyan-500/20 rounded">
                    <p className="text-cyan-400 font-mono font-bold">일정</p>
                    <p className="text-cyan-300/60 text-xs">이번 달 학사 일정 (실시간)</p>
                  </div>
                  <div className="p-2 bg-cyan-500/5 border border-cyan-500/20 rounded">
                    <p className="text-cyan-400 font-mono font-bold">헬로동국</p>
                    <p className="text-cyan-300/60 text-xs">음성 또는 텍스트로 AI와 대화</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
