"use client"

import type React from "react"
import { soundEffects } from "@/lib/sounds"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Eye, EyeOff, FileText } from "lucide-react"
import CircuitBackground from "@/components/circuit-background"

const badWords = [
  // 한글 일반 욕설
  "씨발",
  "시발",
  "시빨",
  "씨팔",
  "씨8",
  "ㅅㅂ",
  "ㅆㅂ",
  "ㅅ바",
  "ㅅ1발",
  "개새",
  "개새끼",
  "개색",
  "개색기",
  "개자식",
  "개같",
  "개놈",
  "개년",
  "개병신",
  "병신",
  "ㅂㅅ",
  "븅신",
  "빙신",
  "쌍놈",
  "썅",
  "좆",
  "존나",
  "졸라",
  "좇",
  "좆같",
  "닥쳐",
  "꺼져",
  "꺼지셈",
  "죽어",
  "죽일",
  "뒤져",
  "뒤질",
  "디질",
  "병신같",
  "미친",
  "미치광이",
  "또라이",
  "돌아이",
  "ㅁㅊ",
  "ㅁ친",
  "염병",
  "엿먹",
  "똥개",
  "지랄",
  "지럴",
  "지롤",
  "ㅈㄹ",
  "ㅈㄴ",
  "ㅈ나",
  "ㅈ같",
  "ㅈ같은",

  // 선정적 단어
  "보지",
  "자지",
  "섹스",
  "sex",
  "fuck",
  "porn",
  "av",
  "18",
  "69",
  "dildo",
  "vagina",
  "penis",
  "breast",
  "nipple",
  "oral",
  "cum",
  "suck",
  "lick",
  "horny",
  "hentai",
  "에로",
  "야동",
  "야사",
  "야설",
  "노모",
  "노출",
  "강간",
  "강제",
  "불륜",
  "sexmovie",
  "adult",
  "porno",
  "sperm",
  "ejaculation",
  "orgasm",
  "pornhub",

  // 영어 욕설/비하
  "fuckyou",
  "shit",
  "bitch",
  "bastard",
  "dick",
  "pussy",
  "asshole",
  "retard",
  "stupid",
  "idiot",
  "moron",
  "loser",
  "kill",
  "die",
  "suicide",
  "애미",
  "느금마",
  "애비",
  "느금",

  // 초성/숫자치환 욕설
  "ㅅㅂㄹㅁ",
  "ㅅㅂ놈",
  "ㅆㅂㄴ",
  "ㅆㅂㄹ",
  "ㅆㄹㄱ",
  "ㅄ",
  "18nom",
  "18놈",
  "18련",
  "18놈",
  "10새",
  "10세",
  "10쎄",
  "10쉐",
  "10발",
  "10발년",
  "10발놈",
  "10발넘",
  "10발련",
  "10발놈",
  "10련",
  "10놈",
  "10뇬",
  "10넘",

  // 인종/비하성 표현
  "짱깨",
  "쪽바리",
  "흑형",
  "니거",
  "nigger",
  "negro",
  "spic",
  "chink",
  "gook",
  "wetback",
  "cracker",

  // 기타 비속 표현
  "씹",
  "씹새",
  "씹할",
  "씹덕",
  "씹치",
  "씹년",
  "씹놈",
  "씹물",
  "씹보",
  "씹자",
  "씹할놈",
  "좆먹",
  "보슬아치",
  "김치녀",
  "한남충",
  "맘충",
  "틀딱",
  "급식충",
]

export default function RegisterPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()

  const containsBadWord = (text: string) => {
    return badWords.some((word) => text.includes(word))
  }

  const validateUsername = (username: string): string | null => {
    if (username.length < 3) {
      return "아이디는 3글자 이상이어야 합니다"
    }
    if (username.length > 10) {
      return "아이디는 10글자 이하여야 합니다"
    }
    return null
  }

  const validatePassword = (password: string): string | null => {
    // 최소 길이 체크
    if (password.length < 4) {
      return "비밀번호는 최소 4자 이상이어야 합니다"
    }

    // 한글자 체크 (이미 위에서 4자 이상 체크하므로 불필요하지만 명시적으로)
    if (password.length === 1) {
      return "비밀번호는 최소 4자 이상이어야 합니다"
    }

    // 연속된 숫자 체크 (1234, 4321, 5678 등)
    const isSequential = (str: string, ascending: boolean): boolean => {
      for (let i = 0; i < str.length - 1; i++) {
        const current = parseInt(str[i])
        const next = parseInt(str[i + 1])
        if (isNaN(current) || isNaN(next)) return false
        if (ascending && next !== current + 1) return false
        if (!ascending && next !== current - 1) return false
      }
      return true
    }

    if (/^\d+$/.test(password)) {
      // 숫자만으로 구성된 경우
      if (isSequential(password, true) || isSequential(password, false)) {
        return "연속된 숫자로만 구성된 비밀번호는 사용할 수 없습니다 (예: 1234, 4321)"
      }
      // 같은 숫자 반복 체크
      if (/^(\d)\1+$/.test(password)) {
        return "같은 숫자로만 구성된 비밀번호는 사용할 수 없습니다 (예: 1111, 2222)"
      }
    }

    // 같은 문자 반복 체크 (aaaa, 1111 등)
    if (/^(.)\1+$/.test(password)) {
      return "같은 문자로만 구성된 비밀번호는 사용할 수 없습니다"
    }

    // 너무 단순한 패턴 체크 (abab, 1212 등)
    if (password.length >= 4) {
      const half = Math.floor(password.length / 2)
      const firstHalf = password.substring(0, half)
      const secondHalf = password.substring(half)
      if (firstHalf === secondHalf) {
        return "반복되는 패턴의 비밀번호는 사용할 수 없습니다 (예: abab, 1212)"
      }
    }

    return null
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // 아이디 유효성 검사
    const usernameError = validateUsername(username)
    if (usernameError) {
      soundEffects.playError()
      setError(usernameError)
      return
    }

    if (containsBadWord(username)) {
      soundEffects.playError()
      setError("아이디에 부적절한 단어가 포함되어 있습니다")
      return
    }

    // 비밀번호 유효성 검사
    const passwordError = validatePassword(password)
    if (passwordError) {
      soundEffects.playError()
      setError(passwordError)
      return
    }

    if (password !== confirmPassword) {
      soundEffects.playError()
      setError("비밀번호가 일치하지 않습니다")
      return
    }

    if (!agreed) {
      soundEffects.playError()
      setError("이용약관에 동의해주세요")
      return
    }

    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const users = JSON.parse(localStorage.getItem("users") || "[]")

    if (users.find((u: any) => u.username === username)) {
      soundEffects.playError()
      setError("이미 존재하는 아이디입니다")
      setLoading(false)
      return
    }

    users.push({
      username,
      password,
      warnings: 0,
      registeredAt: new Date().toISOString(),
    })

    localStorage.setItem("users", JSON.stringify(users))

    soundEffects.playSuccess()
    setSuccess(true)
    setLoading(false)

    setTimeout(() => {
      router.push("/login")
    }, 2000)
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#000814]">
      <CircuitBackground />

      {showTerms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl bg-[#001a33] border-2 border-cyan-400 rounded-lg p-6 max-h-[80vh] overflow-y-auto">
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-cyan-400 mb-2">이용약관</h2>
              <div className="h-px bg-gradient-to-r from-cyan-400 to-transparent mb-4"></div>
            </div>

            <div className="space-y-4 text-cyan-100/80 text-sm leading-relaxed font-mono">
              <section>
                <h3 className="text-cyan-400 font-bold mb-2">제1조 (목적)</h3>
                <p>
                  본 약관은 Dongguk_AI 서비스의 이용과 관련하여 회사와 이용자 간의 권리, 의무 및 책임사항을 규정함을
                  목적으로 합니다.
                </p>
              </section>

              <section>
                <h3 className="text-cyan-400 font-bold mb-2">제2조 (정의)</h3>
                <p>"서비스"란 학생들의 학교 생활을 돕기 위한 AI 기반 정보 제공 시스템을 의미합니다.</p>
                <p>"이용자"란 본 약관에 동의하고 서비스를 이용하는 회원을 말합니다.</p>
              </section>

              <section>
                <h3 className="text-cyan-400 font-bold mb-2">제3조 (서비스 이용)</h3>
                <p>
                  이용자는 서비스를 학업 목적으로만 사용해야 하며, 부적절한 언어 사용이나 악의적인 행위는 금지됩니다.
                </p>
                <p>서비스는 급식 정보, 학사 일정, AI 명령어 실행 등의 기능을 제공합니다.</p>
              </section>

              <section>
                <h3 className="text-cyan-400 font-bold mb-2">제4조 (개인정보 보호)</h3>
                <p>
                  회사는 이용자의 개인정보를 본 서비스 제공 목적 외에 사용하지 않으며, 관련 법령에 따라 안전하게
                  관리합니다.
                </p>
              </section>

              <section>
                <h3 className="text-cyan-400 font-bold mb-2">제5조 (경고 및 이용 제한)</h3>
                <p>부적절한 행위 시 경고가 누적되며, 3회 경고 시 계정이 정지될 수 있습니다.</p>
              </section>

              <section>
                <h3 className="text-cyan-400 font-bold mb-2">제6조 (면책조항)</h3>
                <p>서비스는 있는 그대로 제공되며, 회사는 서비스 이용으로 발생한 손해에 대해 책임을 지지 않습니다.</p>
              </section>
            </div>

            <Button onClick={() => setShowTerms(false)} className="cyber-button w-full mt-6">
              닫기
            </Button>
          </div>
        </div>
      )}

      {success && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm">
          <div className="text-center space-y-6 animate-fade-in">
            <div className="relative inline-block">
              <div className="w-24 h-24 border-4 border-cyan-400 rounded-full flex items-center justify-center animate-scale-in">
                <svg
                  className="w-12 h-12 text-cyan-400 animate-check"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-xl animate-pulse"></div>
            </div>
            <div>
              <h2 className="text-3xl font-bold text-cyan-400 neon-text-blue">회원가입 완료!</h2>
              <p className="text-cyan-300/70 mt-2 font-mono">로그인 페이지로 이동합니다...</p>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Neon Logo */}
        <div className="mb-12 text-center">
          <div className="relative inline-block">
            <h1 className="text-6xl font-black tracking-wider neon-text-blue animate-pulse-slow">DONGGUK_AI</h1>
            <div className="absolute -inset-2 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500 rounded-lg opacity-20 blur-xl animate-pulse"></div>
          </div>
          <p className="mt-4 text-cyan-400/70 text-sm tracking-widest font-mono">[ NEW USER REGISTRATION ]</p>
        </div>

        {/* Cyber Card */}
        <div className="cyber-card">
          <div className="cyber-card-inner">
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cyan-400"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-400"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyan-400"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-400"></div>

            <form onSubmit={handleRegister} className="space-y-5">
              {/* Username */}
              <div className="space-y-2">
                <label className="block text-cyan-400 text-sm font-mono tracking-wider">
                  <span className="inline-block w-2 h-2 bg-cyan-400 rounded-full animate-pulse mr-2"></span>
                  USER ID
                </label>
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => soundEffects.playTyping(e.key)}
                  className="cyber-input"
                  placeholder="Create username"
                  required
                />
                <p className="text-cyan-400/50 text-xs font-mono">3-10자 사이로 입력해주세요</p>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="block text-cyan-400 text-sm font-mono tracking-wider">
                  <span className="inline-block w-2 h-2 bg-cyan-400 rounded-full animate-pulse mr-2"></span>
                  PASSWORD
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => soundEffects.playTyping(e.key)}
                    className="cyber-input pr-12"
                    placeholder="Create password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400/60 hover:text-cyan-400 transition-colors z-10"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-cyan-400/50 text-xs font-mono">최소 4자 이상, 연속된 숫자나 단순한 패턴은 사용 불가</p>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <label className="block text-cyan-400 text-sm font-mono tracking-wider">
                  <span className="inline-block w-2 h-2 bg-cyan-400 rounded-full animate-pulse mr-2"></span>
                  CONFIRM PASSWORD
                </label>
                <div className="relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onKeyDown={(e) => soundEffects.playTyping(e.key)}
                    className="cyber-input pr-12"
                    placeholder="Confirm password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-400/60 hover:text-cyan-400 transition-colors z-10"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Terms Agreement */}
              <div className="cyber-checkbox-container">
                <Checkbox
                  id="terms"
                  checked={agreed}
                  onCheckedChange={(checked) => setAgreed(checked as boolean)}
                  className="cyber-checkbox"
                />
                <label htmlFor="terms" className="text-cyan-300/80 text-sm font-mono cursor-pointer flex-1">
                  이용약관 및 개인정보 처리방침에 동의합니다
                </label>
                <button
                  type="button"
                  onClick={() => setShowTerms(true)}
                  className="text-cyan-400 hover:text-cyan-300 transition-colors ml-2"
                  title="이용약관 보기"
                >
                  <FileText className="w-5 h-5" />
                </button>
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
                      REGISTERING...
                    </span>
                  ) : (
                    "REGISTER ACCOUNT"
                  )}
                </Button>

                <Button
                  type="button"
                  onClick={() => {
                    soundEffects.playClick()
                    router.push("/login")
                  }}
                  className="cyber-button-outline w-full"
                >
                  BACK TO LOGIN
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
