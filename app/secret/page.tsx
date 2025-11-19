"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import CircuitBackground from "@/components/circuit-background"
import { Button } from "@/components/ui/button"
import RhythmGame from "./rhythm-game"

interface Cell {
  isMine: boolean
  isRevealed: boolean
  isFlagged: boolean
  adjacent: number
}

interface FortuneResult {
  message: string
  color: string
  item: string
  advice: string
  category: string
  grade: string
  score: number
  emoji: string
  detail: {
    study: { score: number; message: string }
    love: { score: number; message: string }
    money: { score: number; message: string }
    health: { score: number; message: string }
    popularity: { score: number; message: string }
    luck: { score: number; message: string }
  }
}

type GameStatus = "idle" | "playing" | "won" | "lost"
type SecretMode = "menu" | "minesweeper" | "fortune" | "gacha" | "rhythm"

type ItemGrade = "쓰레기" | "쓸모있는" | "좋은" | "희귀" | "전설" | "고대" | "미친!" | "$@!#$1!!$$#"

interface GachaItem {
  id: string
  name: string
  grade: ItemGrade
  emoji: string
  description: string
  effect?: string
  youtubeId?: string // YouTube 비디오 ID
  moneyMultiplier?: number // 돈 획득 배율 (고대급 이상만)
}

const BOARD_SIZE = 9
const MINE_COUNT = 10

function createEmptyBoard(): Cell[][] {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacent: 0,
    }))
  )
}

function generateBoard(safeRow: number, safeCol: number): Cell[][] {
  const board = createEmptyBoard()
  let minesPlaced = 0

  while (minesPlaced < MINE_COUNT) {
    const row = Math.floor(Math.random() * BOARD_SIZE)
    const col = Math.floor(Math.random() * BOARD_SIZE)

    if ((row === safeRow && col === safeCol) || board[row][col].isMine) {
      continue
    }

    board[row][col].isMine = true
    minesPlaced++
  }

  const direction = [-1, 0, 1]
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c].isMine) continue
      let count = 0
      direction.forEach((dr) => {
        direction.forEach((dc) => {
          if (dr === 0 && dc === 0) return
          const nr = r + dr
          const nc = c + dc
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && board[nr][nc].isMine) {
            count++
          }
        })
      })
      board[r][c].adjacent = count
    }
  }

  return board
}

const fortuneMessages = [
  "오늘은 작은 도전을 시도하기 딱 좋아요!",
  "예상치 못한 행운이 다가옵니다. 열린 마음으로 맞이하세요.",
  "집중력이 중요한 하루! 계획한 일을 끝까지 밀고 가보세요.",
  "평소보다 에너지가 넘치는 날입니다. 사람들과의 협업에 힘을 주세요.",
  "느긋함 속에서 힌트를 얻을 수 있어요. 속도를 잠시 늦춰보세요.",
  "새로운 아이디어가 번쩍 떠오르는 순간이 찾아옵니다!",
  "덕분에 웃게 될 일이 생겨요. 주변 사람에게 친절을 베풀어 보세요.",
  "평소 아끼던 물건이 도움이 될 수 있어요. 오늘은 꺼내서 사용해보세요.",
  "오늘 하루는 특별한 만남이 기다리고 있어요!",
  "뜻밖의 기회가 찾아올 거예요. 준비된 자에게만 보이는 기회랍니다.",
  "오늘은 창의력이 폭발하는 날! 새로운 시도를 해보세요.",
  "작은 변화가 큰 행운을 불러올 거예요. 두려워하지 마세요!",
  "오늘은 인내심이 필요한 하루입니다. 급하게 서두르지 마세요.",
  "주변 사람들의 도움이 필요할 때예요. 혼자서 하려 하지 마세요.",
  "오늘은 휴식이 필요해요. 무리하지 말고 충분히 쉬어가세요.",
  "새로운 시작을 위한 완벽한 타이밍입니다!",
  "오늘은 감사한 마음을 가져보세요. 작은 것에도 감사하면 행운이 찾아옵니다.",
  "과거의 경험이 오늘 도움이 될 거예요. 배운 것을 활용해보세요.",
  "오늘은 소통이 중요한 날입니다. 솔직한 대화를 나눠보세요.",
  "작은 실수도 큰 교훈이 될 수 있어요. 두려워하지 마세요!",
]

const fortuneColors = [
  "파란색", "초록색", "보라색", "분홍색", "하늘색",
  "연두색", "주황색", "노란색",
]

const fortuneItems = [
  "공책", "펜", "필통", "가방", "물병",
  "우산", "지갑", "손목시계",
]

const fortuneAdvice = [
  "잠깐이라도 스트레칭을 해보세요. 머리가 맑아질 거예요.",
  "오늘은 평소보다 10분만 빨리 움직여 보세요.",
  "중요한 대화를 미루지 않는 것이 좋겠어요.",
  "차분한 음악이 집중에 큰 도움을 줍니다.",
  "아이디어가 떠오르면 바로 메모하세요. 금방 잊혀질 수 있어요.",
  "공기 좋은 곳을 잠깐 산책하면 기분이 새로워집니다.",
  "시작이 고민이라면, 가장 쉬운 것부터 해보세요.",
  "오늘은 물을 많이 마셔보세요. 몸과 마음이 깨끗해집니다.",
  "긍정적인 생각이 하루를 바꿀 수 있어요.",
  "작은 목표를 세우고 하나씩 달성해보세요.",
]

const fortuneCategories = ["학업", "연애", "금전", "건강", "인기", "행운"]
const fortuneEmojis = ["📚", "💕", "💰", "💪", "⭐", "🍀", "🎯", "✨", "🌟", "🎁"]
const fortuneGrades = ["SSS", "SS", "S", "A", "B", "C"]

const studyMessages = [
  "오늘은 집중력이 최고조예요! 어려운 문제도 척척 풀릴 거예요.",
  "공부하기 좋은 날입니다. 새로운 내용을 배우기에 완벽해요.",
  "조금만 더 노력하면 원하는 결과를 얻을 수 있어요.",
  "오늘은 복습하기 좋은 날이에요. 배운 내용을 정리해보세요.",
  "시험이나 과제가 있다면 충분히 준비할 수 있을 거예요.",
  "오늘은 공부보다는 휴식이 필요해요. 무리하지 마세요.",
]

const loveMessages = [
  "오늘은 새로운 인연이 생길 수 있어요! 눈을 크게 뜨고 주변을 둘러보세요.",
  "특별한 사람과의 관계가 더 깊어질 거예요.",
  "솔직한 마음을 전하는 것이 좋겠어요.",
  "오늘은 혼자만의 시간을 즐기는 것도 좋아요.",
  "작은 관심이 큰 변화를 만들 수 있어요.",
  "오늘은 감정에 휘둘리지 않도록 조심하세요.",
]

const moneyMessages = [
  "뜻밖의 소득이 생길 수 있어요! 작은 기회도 놓치지 마세요.",
  "오늘은 돈을 쓸 때 신중하게 생각해보세요.",
  "저축이나 투자에 관심을 가져보면 좋겠어요.",
  "작은 돈이라도 아끼는 습관이 도움이 될 거예요.",
  "오늘은 돈과 관련된 중요한 결정을 내리기 좋은 날이에요.",
  "금전적인 문제는 서두르지 말고 신중하게 접근하세요.",
]

const healthMessages = [
  "오늘은 건강이 최고조예요! 운동하기 좋은 날입니다.",
  "충분한 수면과 휴식이 필요해요. 무리하지 마세요.",
  "규칙적인 식사와 운동이 중요해요.",
  "스트레스를 풀 수 있는 활동을 해보세요.",
  "오늘은 몸에 좋은 음식을 먹어보세요.",
  "건강 검진이나 병원 방문을 고려해볼 수 있어요.",
]

const popularityMessages = [
  "오늘은 인기가 폭발하는 날! 많은 사람들이 당신을 주목할 거예요.",
  "새로운 사람들과의 만남이 기대돼요.",
  "솔직하고 친절한 태도가 인기를 끌 거예요.",
  "오늘은 조용히 지내는 것도 좋아요.",
  "작은 친절이 큰 인상을 남길 수 있어요.",
  "오늘은 혼자만의 시간을 즐기는 것이 좋겠어요.",
]

const luckMessages = [
  "오늘은 행운이 가득한 날! 모든 일이 순조롭게 풀릴 거예요.",
  "작은 행운이 찾아올 거예요. 눈을 크게 뜨고 기다려보세요.",
  "오늘은 평범한 하루일 거예요. 하지만 작은 기쁨을 찾을 수 있어요.",
  "인내심을 가지면 더 큰 행운이 찾아올 거예요.",
  "오늘은 조금 조심스럽게 행동하는 것이 좋겠어요.",
  "행운을 만들기 위해서는 노력이 필요해요.",
]

function getGradeFromScore(score: number): string {
  if (score >= 95) return "SSS"
  if (score >= 85) return "SS"
  if (score >= 75) return "S"
  if (score >= 65) return "A"
  if (score >= 50) return "B"
  return "C"
}

function getGradeColor(grade: string): string {
  switch (grade) {
    case "SSS": return "text-yellow-300"
    case "SS": return "text-purple-300"
    case "S": return "text-pink-300"
    case "A": return "text-cyan-300"
    case "B": return "text-green-300"
    default: return "text-gray-300"
  }
}

function generateFortune(): FortuneResult {
  const message = fortuneMessages[Math.floor(Math.random() * fortuneMessages.length)]
  const color = fortuneColors[Math.floor(Math.random() * fortuneColors.length)]
  const item = fortuneItems[Math.floor(Math.random() * fortuneItems.length)]
  const advice = fortuneAdvice[Math.floor(Math.random() * fortuneAdvice.length)]
  const category = fortuneCategories[Math.floor(Math.random() * fortuneCategories.length)]
  const emoji = fortuneEmojis[Math.floor(Math.random() * fortuneEmojis.length)]

  // 각 카테고리별 점수 생성 (60-100 범위로 조정하여 평균 점수 상승)
  const studyScore = Math.floor(Math.random() * 41) + 60 // 60-100
  const loveScore = Math.floor(Math.random() * 41) + 60 // 60-100
  const moneyScore = Math.floor(Math.random() * 41) + 60 // 60-100
  const healthScore = Math.floor(Math.random() * 41) + 60 // 60-100
  const popularityScore = Math.floor(Math.random() * 41) + 60 // 60-100
  const luckScore = Math.floor(Math.random() * 41) + 60 // 60-100

  // 전체 평균 점수
  const totalScore = Math.round((studyScore + loveScore + moneyScore + healthScore + popularityScore + luckScore) / 6)
  const grade = getGradeFromScore(totalScore)

  return {
    message,
    color,
    item,
    advice,
    category,
    grade,
    score: totalScore,
    emoji,
    detail: {
      study: {
        score: studyScore,
        message: studyMessages[Math.floor(Math.random() * studyMessages.length)],
      },
      love: {
        score: loveScore,
        message: loveMessages[Math.floor(Math.random() * loveMessages.length)],
      },
      money: {
        score: moneyScore,
        message: moneyMessages[Math.floor(Math.random() * moneyMessages.length)],
      },
      health: {
        score: healthScore,
        message: healthMessages[Math.floor(Math.random() * healthMessages.length)],
      },
      popularity: {
        score: popularityScore,
        message: popularityMessages[Math.floor(Math.random() * popularityMessages.length)],
      },
      luck: {
        score: luckScore,
        message: luckMessages[Math.floor(Math.random() * luckMessages.length)],
      },
    },
  }
}

function FortuneSection() {
  const [fortune, setFortune] = useState<FortuneResult>(() => generateFortune())
  const [history, setHistory] = useState<FortuneResult[]>(() => {
    const stored = localStorage.getItem("secretFortuneHistory")
    return stored ? JSON.parse(stored) : []
  })
  const [isAnimating, setIsAnimating] = useState(false)

  const refreshFortune = () => {
    setIsAnimating(true)
    setTimeout(() => {
      const next = generateFortune()
      setFortune(next)
      const updated = [next, ...history].slice(0, 10)
      setHistory(updated)
      localStorage.setItem("secretFortuneHistory", JSON.stringify(updated))
      setIsAnimating(false)
    }, 500)
  }

  useEffect(() => {
    if (history.length === 0) {
      localStorage.setItem("secretFortuneHistory", JSON.stringify([fortune]))
    }
  }, [])

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-300"
    if (score >= 60) return "text-yellow-300"
    if (score >= 40) return "text-orange-300"
    return "text-red-300"
  }

  const getScoreBarColor = (score: number) => {
    if (score >= 80) return "bg-green-400"
    if (score >= 60) return "bg-yellow-400"
    if (score >= 40) return "bg-orange-400"
    return "bg-red-400"
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 space-y-6">
        {/* 메인 운세 카드 */}
        <div className="cyber-card">
          <div className="cyber-card-inner p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold text-cyan-300 flex items-center gap-3">
                <span className="text-4xl">{fortune.emoji}</span>
                오늘의 운세
              </h2>
              <Button className="cyber-button" onClick={refreshFortune} disabled={isAnimating}>
                {isAnimating ? "뽑는 중..." : "다시 뽑기"}
              </Button>
            </div>

            <div className={`p-6 rounded-xl bg-gradient-to-br from-cyan-500/20 via-blue-500/10 to-purple-500/20 border border-cyan-400/40 shadow-lg space-y-6 transition-all ${isAnimating ? "opacity-50 scale-95" : "opacity-100 scale-100"}`}>
              {/* 전체 등급 및 점수 */}
              <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-400/30">
                <div>
                  <p className="text-xs text-cyan-300/70 font-mono mb-1">종합 등급</p>
                  <p className={`text-4xl font-black ${getGradeColor(fortune.grade)} drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]`}>
                    {fortune.grade}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-cyan-300/70 font-mono mb-1">종합 점수</p>
                  <p className={`text-3xl font-bold ${getScoreColor(fortune.score)}`}>
                    {fortune.score}<span className="text-lg">/100</span>
                  </p>
                </div>
              </div>

              {/* 메인 메시지 */}
              <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                <p className="text-xl font-semibold text-cyan-100 leading-relaxed">
                  {fortune.message}
                </p>
              </div>

              {/* 기본 정보 */}
              <div className="grid gap-3 md:grid-cols-3">
                <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                  <p className="text-xs text-cyan-300/70 font-mono mb-1">럭키 컬러</p>
                  <p className="text-lg font-bold text-cyan-100">{fortune.color}</p>
                </div>
                <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                  <p className="text-xs text-cyan-300/70 font-mono mb-1">행운 아이템</p>
                  <p className="text-lg font-bold text-cyan-100">{fortune.item}</p>
                </div>
                <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                  <p className="text-xs text-cyan-300/70 font-mono mb-1">오늘의 팁</p>
                  <p className="text-sm font-semibold text-cyan-100">{fortune.advice}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 카테고리별 상세 운세 */}
        <div className="cyber-card">
          <div className="cyber-card-inner p-6 space-y-4">
            <h3 className="text-2xl font-bold text-cyan-300">📊 카테고리별 운세</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {/* 학업 */}
              <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-cyan-300">📚 학업</p>
                  <p className={`text-lg font-bold ${getScoreColor(fortune.detail.study.score)}`}>
                    {fortune.detail.study.score}점
                  </p>
                </div>
                <div className="w-full h-2 bg-cyan-950/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getScoreBarColor(fortune.detail.study.score)} transition-all duration-500`}
                    style={{ width: `${fortune.detail.study.score}%` }}
                  />
                </div>
                <p className="text-xs text-cyan-200/80">{fortune.detail.study.message}</p>
              </div>

              {/* 연애 */}
              <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-cyan-300">💕 연애</p>
                  <p className={`text-lg font-bold ${getScoreColor(fortune.detail.love.score)}`}>
                    {fortune.detail.love.score}점
                  </p>
                </div>
                <div className="w-full h-2 bg-cyan-950/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getScoreBarColor(fortune.detail.love.score)} transition-all duration-500`}
                    style={{ width: `${fortune.detail.love.score}%` }}
                  />
                </div>
                <p className="text-xs text-cyan-200/80">{fortune.detail.love.message}</p>
              </div>

              {/* 금전 */}
              <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-cyan-300">💰 금전</p>
                  <p className={`text-lg font-bold ${getScoreColor(fortune.detail.money.score)}`}>
                    {fortune.detail.money.score}점
                  </p>
                </div>
                <div className="w-full h-2 bg-cyan-950/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getScoreBarColor(fortune.detail.money.score)} transition-all duration-500`}
                    style={{ width: `${fortune.detail.money.score}%` }}
                  />
                </div>
                <p className="text-xs text-cyan-200/80">{fortune.detail.money.message}</p>
              </div>

              {/* 건강 */}
              <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-cyan-300">💪 건강</p>
                  <p className={`text-lg font-bold ${getScoreColor(fortune.detail.health.score)}`}>
                    {fortune.detail.health.score}점
                  </p>
                </div>
                <div className="w-full h-2 bg-cyan-950/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getScoreBarColor(fortune.detail.health.score)} transition-all duration-500`}
                    style={{ width: `${fortune.detail.health.score}%` }}
                  />
                </div>
                <p className="text-xs text-cyan-200/80">{fortune.detail.health.message}</p>
              </div>

              {/* 인기 */}
              <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-cyan-300">⭐ 인기</p>
                  <p className={`text-lg font-bold ${getScoreColor(fortune.detail.popularity.score)}`}>
                    {fortune.detail.popularity.score}점
                  </p>
                </div>
                <div className="w-full h-2 bg-cyan-950/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getScoreBarColor(fortune.detail.popularity.score)} transition-all duration-500`}
                    style={{ width: `${fortune.detail.popularity.score}%` }}
                  />
                </div>
                <p className="text-xs text-cyan-200/80">{fortune.detail.popularity.message}</p>
              </div>

              {/* 행운 */}
              <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-cyan-300">🍀 행운</p>
                  <p className={`text-lg font-bold ${getScoreColor(fortune.detail.luck.score)}`}>
                    {fortune.detail.luck.score}점
                  </p>
                </div>
                <div className="w-full h-2 bg-cyan-950/50 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getScoreBarColor(fortune.detail.luck.score)} transition-all duration-500`}
                    style={{ width: `${fortune.detail.luck.score}%` }}
                  />
                </div>
                <p className="text-xs text-cyan-200/80">{fortune.detail.luck.message}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 사이드바 - 최근 운세 기록 */}
      <aside className="w-full max-w-md space-y-4">
        <div className="cyber-card">
          <div className="cyber-card-inner p-5 space-y-3 text-cyan-200 text-sm font-mono">
            <h3 className="text-lg font-bold text-cyan-300">📜 최근 운세 기록</h3>
            {history.length === 0 ? (
              <p className="text-cyan-300/60">아직 받은 운세가 없습니다.</p>
            ) : (
              <ul className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                {history.map((item, index) => (
                  <li key={index} className="p-3 rounded bg-cyan-500/10 border border-cyan-500/20">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-lg font-bold ${getGradeColor(item.grade)}`}>
                        {item.grade}
                      </span>
                      <span className={`text-sm font-bold ${getScoreColor(item.score)}`}>
                        {item.score}점
                      </span>
                    </div>
                    <p className="text-sm text-cyan-100 mb-2">{item.message}</p>
                    <div className="text-xs text-cyan-300/70 flex flex-wrap gap-2">
                      <span>{item.emoji}</span>
                      <span>•</span>
                      <span>{item.color}</span>
                      <span>•</span>
                      <span>{item.item}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}


// 가챠 아이템 데이터
const gachaItems: GachaItem[] = [
  // 쓰레기 (50%)
  { id: "trash1", name: "부서진 펜", grade: "쓰레기", emoji: "🗑️", description: "완전히 쓸모없는 펜" },
  { id: "trash2", name: "찢어진 종이", grade: "쓰레기", emoji: "📄", description: "아무것도 못하는 종이" },
  { id: "trash3", name: "낡은 지우개", grade: "쓰레기", emoji: "🧹", description: "이미 다 쓴 지우개" },
  { id: "trash4", name: "부러진 자", grade: "쓰레기", emoji: "📏", description: "더 이상 쓸 수 없는 자" },
  { id: "trash5", name: "빈 펜심", grade: "쓰레기", emoji: "💀", description: "잉크가 다 떨어진 펜심" },
  { id: "trash6", name: "찢어진 책", grade: "쓰레기", emoji: "📕", description: "페이지가 다 떨어진 책" },
  { id: "trash7", name: "부러진 연필", grade: "쓰레기", emoji: "✏️", description: "심이 다 부러진 연필" },
  { id: "trash8", name: "빈 볼펜", grade: "쓰레기", emoji: "🖊️", description: "잉크가 없는 볼펜" },
  { id: "trash9", name: "낡은 가방", grade: "쓰레기", emoji: "🎒", description: "바닥이 뚫린 가방" },
  { id: "trash10", name: "고장난 계산기", grade: "쓰레기", emoji: "🧮", description: "숫자가 안 나오는 계산기" },
  
  // 쓸모있는 (30%)
  { id: "useful1", name: "기본 펜", grade: "쓸모있는", emoji: "✏️", description: "평범하지만 쓸만한 펜" },
  { id: "useful2", name: "공책", grade: "쓸모있는", emoji: "📓", description: "필기하기 좋은 공책" },
  { id: "useful3", name: "연필", grade: "쓸모있는", emoji: "✒️", description: "부드럽게 써지는 연필" },
  
  // 좋은 (15%)
  { id: "good1", name: "고급 펜", grade: "좋은", emoji: "🖋️", description: "품질 좋은 펜" },
  { id: "good2", name: "노트북", grade: "좋은", emoji: "💻", description: "성능 좋은 노트북" },
  { id: "good3", name: "태블릿", grade: "좋은", emoji: "📱", description: "고급 태블릿" },
  
  // 희귀 (4%)
  { id: "rare1", name: "행운의 지우개", grade: "희귀", emoji: "✨", description: "실수를 지워주는 행운의 지우개" },
  { id: "rare2", name: "집중 형광펜", grade: "희귀", emoji: "🖍️", description: "중요한 부분을 자동으로 표시" },
  { id: "rare3", name: "기억력 향상 책갈피", grade: "희귀", emoji: "🔖", description: "읽은 내용을 오래 기억하게 해줌" },
  { id: "rare4", name: "에너지 물병", grade: "희귀", emoji: "💧", description: "피로를 회복시켜주는 물병" },
  { id: "rare5", name: "자신감 키링", grade: "희귀", emoji: "🔑", description: "자신감을 높여주는 열쇠고리" },
  { id: "rare6", name: "창의력 스티커", grade: "희귀", emoji: "⭐", description: "아이디어가 샘솟게 해주는 스티커" },
  { id: "rare7", name: "인내심 손목시계", grade: "희귀", emoji: "⏱️", description: "인내심을 길러주는 손목시계" },
  { id: "rare8", name: "협력 지갑", grade: "희귀", emoji: "👛", description: "친구들과 협력할 수 있게 해주는 지갑" },
  { id: "rare9", name: "집중력 향상 헤드폰", grade: "희귀", emoji: "🎧", description: "집중력을 높여주는 헤드폰" },
  { id: "rare10", name: "행운의 펜", grade: "희귀", emoji: "🪄", description: "행운을 가져다주는 마법 펜" },
  
  // 전설 (0.8%)
  { id: "legend1", name: "전설의 펜", grade: "전설", emoji: "⚡", description: "모든 시험을 완벽하게 풀 수 있는 펜", effect: "⚡ 전설의 힘이 깨어났다!" },
  { id: "legend2", name: "무한 노트", grade: "전설", emoji: "📚", description: "필기한 내용이 절대 지워지지 않는 노트", effect: "📚 무한한 지식이 흐른다!" },
  { id: "legend3", name: "시간 정지 시계", grade: "전설", emoji: "⏰", description: "시험 시간을 멈출 수 있는 시계", effect: "⏰ 시간이 멈췄다!" },
  { id: "legend4", name: "완벽한 가방", grade: "전설", emoji: "🎒", description: "무한한 공간을 가진 마법의 가방", effect: "🎒 공간이 무한으로 확장된다!" },
  { id: "legend5", name: "지식의 보석", grade: "전설", emoji: "💎", description: "모든 지식을 담고 있는 신비한 보석", effect: "💎 지식이 폭발한다!" },
  { id: "legend6", name: "천재의 안경", grade: "전설", emoji: "👓", description: "모든 것을 이해하게 해주는 안경", effect: "👓 천재의 시야가 열린다!" },
  { id: "legend7", name: "영원의 책", grade: "전설", emoji: "📖", description: "모든 지식을 담은 영원한 책", effect: "📖 영원한 지식이 흐른다!" },
  { id: "legend8", name: "마법의 지우개", grade: "전설", emoji: "🧹", description: "모든 실수를 지워주는 마법 지우개", effect: "🧹 모든 실수가 사라진다!" },
  
  // 고대 (0.15%) - 각 아이템마다 다른 PHONK 음악과 돈 배율
  { id: "ancient1", name: "고대의 서약서", grade: "고대", emoji: "📜", description: "고대의 힘이 깃든 서약서", effect: "📜 고대의 힘이 깨어났다!", youtubeId: "-aytZ0n_KNQ", moneyMultiplier: 2 }, // PHONK
  { id: "ancient2", name: "시간의 결정", grade: "고대", emoji: "🔮", description: "시간을 조작할 수 있는 결정", effect: "🔮 시간이 뒤틀린다!", youtubeId: "2Vv-BfVoq4g", moneyMultiplier: 3 }, // Kordhell - Murder In My Mind
  { id: "ancient3", name: "영원의 깃털", grade: "고대", emoji: "🪶", description: "영원한 지식을 담은 깃털", effect: "🪶 영원의 힘이 흐른다!", youtubeId: "v6HBZC9pZHQ", moneyMultiplier: 4 }, // DVRST - Close Eyes
  { id: "ancient4", name: "신의 펜", grade: "고대", emoji: "✍️", description: "신이 사용했던 전설의 펜", effect: "✍️ 신의 힘이 깃든다!", youtubeId: "UqyT8IEBkvY", moneyMultiplier: 5 }, // KSLV Noh - After Dark
  { id: "ancient5", name: "우주의 노트", grade: "고대", emoji: "🌌", description: "우주의 모든 지식을 담은 노트", effect: "🌌 우주의 지식이 폭발한다!", youtubeId: "ZZ5LpwO-An4", moneyMultiplier: 6 }, // Kordhell - GigaChad Theme
  
  // 미친! (0.05%) - 각 아이템마다 다른 PHONK 음악과 돈 배율
  { id: "crazy1", name: "미친! 펜", grade: "미친!", emoji: "🤯", description: "상식을 초월한 미친 펜", effect: "🤯 미친! 힘이 폭발한다!!!", youtubeId: "kXYiU_JCYtU", moneyMultiplier: 7 }, // Kordhell - Why Not
  { id: "crazy2", name: "미친! 노트", grade: "미친!", emoji: "💥", description: "모든 것을 기록하는 미친 노트", effect: "💥 미친! 기록이 시작된다!!!", youtubeId: "fJ9rUzIMcZQ", moneyMultiplier: 8 }, // Kordhell - Memory Reboot
  { id: "crazy3", name: "미친! 시계", grade: "미친!", emoji: "⏱️", description: "시간을 조작하는 미친 시계", effect: "⏱️ 미친! 시간이 멈춘다!!!", youtubeId: "v2AC41dglnM", moneyMultiplier: 9 }, // Kordhell - Tokyo Drift
  { id: "crazy4", name: "미친! 가방", grade: "미친!", emoji: "🎒", description: "무한 공간의 미친 가방", effect: "🎒 미친! 공간이 무한이다!!!", youtubeId: "L_jWHffIx5E", moneyMultiplier: 10 }, // Kordhell - All The Things She Said
  { id: "crazy5", name: "미친! 보석", grade: "미친!", emoji: "💎", description: "모든 것을 가능하게 하는 미친 보석", effect: "💎 미친! 모든 것이 가능하다!!!", youtubeId: "OPf0YbXqDm0", moneyMultiplier: 10 }, // Kordhell - Ultimate
]

// 합성 전용 아이템 ($@!#$1!!$$#)
const synthesisOnlyItem: GachaItem = {
  id: "ultimate",
  name: "$@!#$1!!$$#",
  grade: "$@!#$1!!$$#",
  emoji: "🔥",
  description: "합성으로만 얻을 수 있는 궁극의 아이템",
  effect: "🔥🔥🔥 궁극의 힘이 깨어났다!!! 🔥🔥🔥",
  youtubeId: "-aytZ0n_KNQ", // PHONK 플레이리스트 첫 곡
  moneyMultiplier: 10 // 최대 배율
}

function getGachaItem(probabilityBonus: number = 0): GachaItem {
  const rand = Math.random() * 100
  const adjustedRand = rand - probabilityBonus
  
  if (adjustedRand < 0.05) {
    // 미친! 0.05%
    const items = gachaItems.filter(item => item.grade === "미친!")
    return items[Math.floor(Math.random() * items.length)]
  } else if (adjustedRand < 0.2) {
    // 고대 0.15%
    const items = gachaItems.filter(item => item.grade === "고대")
    return items[Math.floor(Math.random() * items.length)]
  } else if (adjustedRand < 1) {
    // 전설 0.8%
    const items = gachaItems.filter(item => item.grade === "전설")
    return items[Math.floor(Math.random() * items.length)]
  } else if (adjustedRand < 5) {
    // 희귀 4%
    const items = gachaItems.filter(item => item.grade === "희귀")
    return items[Math.floor(Math.random() * items.length)]
  } else if (adjustedRand < 20) {
    // 좋은 15%
    const items = gachaItems.filter(item => item.grade === "좋은")
    return items[Math.floor(Math.random() * items.length)]
  } else if (adjustedRand < 50) {
    // 쓸모있는 30%
    const items = gachaItems.filter(item => item.grade === "쓸모있는")
    return items[Math.floor(Math.random() * items.length)]
  } else {
    // 쓰레기 50%
    const items = gachaItems.filter(item => item.grade === "쓰레기")
    return items[Math.floor(Math.random() * items.length)]
  }
}

function GachaSection() {
  const [money, setMoney] = useState<number>(() => {
    const stored = localStorage.getItem("gachaMoney")
    return stored ? parseInt(stored) : 0
  })
  const [clickValue, setClickValue] = useState<number>(() => {
    const stored = localStorage.getItem("gachaClickValue")
    return stored ? parseInt(stored) : 1
  })
  const [probabilityBonus, setProbabilityBonus] = useState<number>(() => {
    const stored = localStorage.getItem("gachaProbabilityBonus")
    return stored ? parseFloat(stored) : 0
  })
  const [gachaCost, setGachaCost] = useState<number>(() => {
    const stored = localStorage.getItem("gachaCost")
    return stored ? parseInt(stored) : 50
  })
  const [results, setResults] = useState<GachaItem[]>([])
  const [isRolling, setIsRolling] = useState(false)
  const [inventory, setInventory] = useState<{ item: GachaItem; count: number }[]>(() => {
    const stored = localStorage.getItem("gachaInventory")
    return stored ? JSON.parse(stored) : []
  })
  const [equippedItem, setEquippedItem] = useState<GachaItem | null>(() => {
    const stored = localStorage.getItem("gachaEquipped")
    return stored ? JSON.parse(stored) : null
  })
  const [synthesisItems, setSynthesisItems] = useState<GachaItem[]>([])
  const audioIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const youtubePlayerRef = useRef<any>(null)
  const [selectedItem, setSelectedItem] = useState<GachaItem | null>(null)
  const [draggedItem, setDraggedItem] = useState<GachaItem | null>(null)
  const [rareItemAnimation, setRareItemAnimation] = useState<GachaItem | null>(null)

  useEffect(() => {
    localStorage.setItem("gachaMoney", money.toString())
  }, [money])

  useEffect(() => {
    localStorage.setItem("gachaClickValue", clickValue.toString())
  }, [clickValue])

  useEffect(() => {
    localStorage.setItem("gachaProbabilityBonus", probabilityBonus.toString())
  }, [probabilityBonus])

  useEffect(() => {
    localStorage.setItem("gachaCost", gachaCost.toString())
  }, [gachaCost])

  // YouTube IFrame API 로드
  useEffect(() => {
    const initYouTubePlayer = () => {
      const playerDiv = document.getElementById('youtube-player')
      if (!playerDiv) return
      
      if ((window as any).YT && (window as any).YT.Player) {
        try {
          youtubePlayerRef.current = new (window as any).YT.Player('youtube-player', {
            height: '0',
            width: '0',
              playerVars: {
                autoplay: 1,
                controls: 0,
                disablekb: 1,
                enablejsapi: 1,
                fs: 0,
                iv_load_policy: 3,
                modestbranding: 1,
                playsinline: 1,
                rel: 0,
                loop: 1,
              },
            events: {
              onReady: (event: any) => {
                console.log('YouTube player ready')
              },
              onError: (event: any) => {
                console.error('YouTube player error:', event.data)
              }
            }
          })
        } catch (e) {
          console.error('Failed to create YouTube player:', e)
        }
      }
    }

    if (!(window as any).YT) {
      const tag = document.createElement('script')
      tag.src = 'https://www.youtube.com/iframe_api'
      const firstScriptTag = document.getElementsByTagName('script')[0]
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)
      
      ;(window as any).onYouTubeIframeAPIReady = () => {
        setTimeout(initYouTubePlayer, 100)
      }
    } else {
      setTimeout(initYouTubePlayer, 100)
    }
  }, [])

  useEffect(() => {
    if (equippedItem) {
      localStorage.setItem("gachaEquipped", JSON.stringify(equippedItem))
      
      // 기존 인터벌 정리
      if (audioIntervalRef.current) {
        clearInterval(audioIntervalRef.current)
        audioIntervalRef.current = null
      }
      
      // YouTube 음악 재생 (간단한 iframe 방식)
      if (equippedItem.youtubeId) {
        const playerDiv = document.getElementById('youtube-player')
        if (playerDiv) {
          // 기존 iframe 제거
          playerDiv.innerHTML = ''
          
          // 새 iframe 생성
          const iframe = document.createElement('iframe')
          iframe.src = `https://www.youtube.com/embed/${equippedItem.youtubeId}?autoplay=1&loop=1&playlist=${equippedItem.youtubeId}&controls=0&modestbranding=1&rel=0&playsinline=1&enablejsapi=1`
          iframe.width = '0'
          iframe.height = '0'
          iframe.frameBorder = '0'
          iframe.allow = 'autoplay'
          iframe.style.display = 'none'
          playerDiv.appendChild(iframe)
        }
      }
      
      // 클린업 함수
      return () => {
        const playerDiv = document.getElementById('youtube-player')
        if (playerDiv) {
          playerDiv.innerHTML = ''
        }
      }
    } else {
      const playerDiv = document.getElementById('youtube-player')
      if (playerDiv) {
        playerDiv.innerHTML = ''
      }
      localStorage.removeItem("gachaEquipped")
    }
  }, [equippedItem])

  const handleClick = () => {
    let baseEarned = Math.floor(Math.random() * clickValue) + 1
    let earned = baseEarned
    
    // 장착된 아이템의 돈 배율 적용
    if (equippedItem && equippedItem.moneyMultiplier) {
      earned = Math.floor(baseEarned * equippedItem.moneyMultiplier)
      console.log(`기본: ${baseEarned}, 배율: ${equippedItem.moneyMultiplier}x, 최종: ${earned}`)
    } else {
      console.log(`장착된 아이템 없음, 기본: ${earned}`)
    }
    
    setMoney(prev => prev + earned)
  }

  const upgradeClickValue = () => {
    if (clickValue < 10) {
      const cost = clickValue * 100
      if (money >= cost) {
        setMoney(prev => prev - cost)
        setClickValue(prev => prev + 1)
      }
    }
  }

  const upgradeProbability = () => {
    const cost = Math.floor(probabilityBonus * 1000) + 500
    if (money >= cost) {
      setMoney(prev => prev - cost)
      setProbabilityBonus(prev => prev + 0.1)
    }
  }

  const upgradeGachaCost = () => {
    if (gachaCost > 10) {
      const cost = (50 - gachaCost) * 200 + 500
      if (money >= cost) {
        setMoney(prev => prev - cost)
        setGachaCost(prev => Math.max(10, prev - 5))
      }
    }
  }

  const addToInventory = (item: GachaItem) => {
    setInventory((prev) => {
      const existing = prev.find((inv) => inv.item.id === item.id)
      if (existing) {
        const updated = prev.map((inv) =>
          inv.item.id === item.id ? { ...inv, count: inv.count + 1 } : inv
        )
        localStorage.setItem("gachaInventory", JSON.stringify(updated))
        return updated
      } else {
        const updated = [...prev, { item, count: 1 }]
        localStorage.setItem("gachaInventory", JSON.stringify(updated))
        return updated
      }
    })
  }

  const rollGacha = (count: number) => {
    const totalCost = gachaCost * count
    if (money < totalCost) {
      alert(`돈이 부족합니다! 필요: ${totalCost}원`)
      return
    }
    
    setMoney(prev => prev - totalCost)
    setIsRolling(true)
    setResults([])
    
    setTimeout(() => {
      const newResults: GachaItem[] = []
      let rareItem: GachaItem | null = null
      
      for (let i = 0; i < count; i++) {
        const item = getGachaItem(probabilityBonus)
        newResults.push(item)
        addToInventory(item)
        
        // 고대급 이상 아이템 체크
        if (!rareItem && (item.grade === "고대" || item.grade === "미친!" || item.grade === "$@!#$1!!$$#")) {
          rareItem = item
        }
      }
      
      setResults(newResults)
      setIsRolling(false)
      
      // 고대급 이상 아이템이 있으면 애니메이션 표시
      if (rareItem) {
        setRareItemAnimation(rareItem)
        // 5초 후 자동으로 닫기
        setTimeout(() => {
          setRareItemAnimation(null)
        }, 5000)
      }
    }, 1000)
  }

  const handleSynthesis = () => {
    if (synthesisItems.length === 3 && synthesisItems[0].id === synthesisItems[1].id && synthesisItems[1].id === synthesisItems[2].id) {
      const item = synthesisItems[0]
      const success = Math.random() < 0.2 // 20% 확률
      
      if (success) {
        const gradeOrder: ItemGrade[] = ["쓰레기", "쓸모있는", "좋은", "희귀", "전설", "고대", "미친!", "$@!#$1!!$$#"]
        const currentIndex = gradeOrder.indexOf(item.grade)
        
        if (currentIndex < gradeOrder.length - 1) {
          const nextGrade = gradeOrder[currentIndex + 1]
          let newItem: GachaItem
          
          if (nextGrade === "$@!#$1!!$$#") {
            newItem = { ...synthesisOnlyItem }
          } else {
            const nextGradeItems = gachaItems.filter(i => i.grade === nextGrade)
            newItem = nextGradeItems[Math.floor(Math.random() * nextGradeItems.length)]
          }
          
          // 인벤토리에서 3개 제거
          setInventory((prev) => {
            const updated = prev.map((inv) => {
              if (inv.item.id === item.id) {
                const newCount = inv.count - 3
                if (newCount <= 0) return null
                return { ...inv, count: newCount }
              }
              return inv
            }).filter(Boolean) as { item: GachaItem; count: number }[]
            localStorage.setItem("gachaInventory", JSON.stringify(updated))
            return updated
          })
          
          addToInventory(newItem)
          setSynthesisItems([])
          alert(`합성 성공! ${newItem.name}을(를) 얻었습니다!`)
        }
      } else {
        // 실패 - 아이템 3개 소모
        setInventory((prev) => {
          const updated = prev.map((inv) => {
            if (inv.item.id === item.id) {
              const newCount = inv.count - 3
              if (newCount <= 0) return null
              return { ...inv, count: newCount }
            }
            return inv
          }).filter(Boolean) as { item: GachaItem; count: number }[]
          localStorage.setItem("gachaInventory", JSON.stringify(updated))
          return updated
        })
        setSynthesisItems([])
        alert("합성 실패... 아이템이 소모되었습니다.")
      }
    }
  }

  const getGradeColor = (grade: ItemGrade) => {
    switch (grade) {
      case "$@!#$1!!$$#": return "text-red-300 border-red-400 bg-red-500/30"
      case "미친!": return "text-pink-300 border-pink-400 bg-pink-500/20"
      case "고대": return "text-purple-300 border-purple-400 bg-purple-500/20"
      case "전설": return "text-yellow-300 border-yellow-400 bg-yellow-500/20"
      case "희귀": return "text-blue-300 border-blue-400 bg-blue-500/20"
      case "좋은": return "text-green-300 border-green-400 bg-green-500/20"
      case "쓸모있는": return "text-cyan-300 border-cyan-400 bg-cyan-500/20"
      case "쓰레기": return "text-gray-300 border-gray-400 bg-gray-500/20"
      default: return "text-gray-300 border-gray-400 bg-gray-500/20"
    }
  }

  const getGradeGlow = (grade: ItemGrade) => {
    switch (grade) {
      case "$@!#$1!!$$#": return "shadow-[0_0_30px_rgba(239,68,68,1)] animate-pulse"
      case "미친!": return "shadow-[0_0_25px_rgba(236,72,153,0.9)]"
      case "고대": return "shadow-[0_0_20px_rgba(168,85,247,0.8)]"
      case "전설": return "shadow-[0_0_20px_rgba(250,204,21,0.8)]"
      case "희귀": return "shadow-[0_0_15px_rgba(59,130,246,0.6)]"
      case "좋은": return "shadow-[0_0_10px_rgba(34,197,94,0.4)]"
      default: return ""
    }
  }

  const canEquip = (item: GachaItem) => {
    return item.grade === "고대" || item.grade === "미친!" || item.grade === "$@!#$1!!$$#"
  }

  const gradeOrder: Record<ItemGrade, number> = {
    "쓰레기": 0,
    "쓸모있는": 1,
    "좋은": 2,
    "희귀": 3,
    "전설": 4,
    "고대": 5,
    "미친!": 6,
    "$@!#$1!!$$#": 7
  }

  const isRareGrade = (grade: ItemGrade) => {
    return grade === "고대" || grade === "미친!" || grade === "$@!#$1!!$$#"
  }

  const getRareAnimationColor = (grade: ItemGrade) => {
    switch (grade) {
      case "$@!#$1!!$$#": return "from-red-500 via-orange-500 to-yellow-500"
      case "미친!": return "from-pink-500 via-purple-500 to-pink-500"
      case "고대": return "from-purple-500 via-blue-500 to-purple-500"
      default: return "from-cyan-500 to-blue-500"
    }
  }

  return (
    <div className="space-y-6">
      {/* YouTube 플레이어 (숨김) */}
      <div 
        id="youtube-player" 
        style={{ 
          position: 'fixed',
          top: '-9999px',
          left: '-9999px',
          width: '1px',
          height: '1px',
          opacity: 0,
          pointerEvents: 'none'
        }}
      ></div>
      
      {/* Sol's RNG 스타일 희귀 아이템 애니메이션 */}
      {rareItemAnimation && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{
            background: `radial-gradient(circle, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.95) 100%)`,
            animation: 'fadeIn 0.3s ease-in'
          }}
          onClick={() => setRareItemAnimation(null)}
        >
          {/* 배경 파티클 효과 */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(50)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full animate-ping"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  width: `${Math.random() * 20 + 10}px`,
                  height: `${Math.random() * 20 + 10}px`,
                  background: rareItemAnimation.grade === "$@!#$1!!$$#" 
                    ? `rgba(239, 68, 68, ${Math.random() * 0.5 + 0.3})`
                    : rareItemAnimation.grade === "미친!"
                    ? `rgba(236, 72, 153, ${Math.random() * 0.5 + 0.3})`
                    : `rgba(168, 85, 247, ${Math.random() * 0.5 + 0.3})`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${Math.random() * 2 + 1}s`
                }}
              />
            ))}
          </div>

          {/* 메인 콘텐츠 */}
          <div className="relative z-10 text-center space-y-8 animate-pulse">
            {/* 등급 배지 */}
            <div className={`text-6xl font-black bg-gradient-to-r ${getRareAnimationColor(rareItemAnimation.grade)} bg-clip-text text-transparent animate-bounce`}>
              {rareItemAnimation.grade}
            </div>

            {/* 아이템 이모지 */}
            <div 
              className="text-9xl"
              style={{
                filter: `drop-shadow(0 0 40px ${rareItemAnimation.grade === "$@!#$1!!$$#" ? '#ef4444' : rareItemAnimation.grade === "미친!" ? '#ec4899' : '#a855f7'})`,
                animation: 'bounce 1s ease-in-out infinite, spin 3s linear infinite'
              }}
            >
              {rareItemAnimation.emoji}
            </div>

            {/* 아이템 이름 */}
            <div className="space-y-4">
              <h2 
                className={`text-5xl font-black bg-gradient-to-r ${getRareAnimationColor(rareItemAnimation.grade)} bg-clip-text text-transparent animate-pulse`}
                style={{
                  textShadow: `0 0 30px ${rareItemAnimation.grade === "$@!#$1!!$$#" ? '#ef4444' : rareItemAnimation.grade === "미친!" ? '#ec4899' : '#a855f7'}`,
                  filter: `drop-shadow(0 0 20px ${rareItemAnimation.grade === "$@!#$1!!$$#" ? '#ef4444' : rareItemAnimation.grade === "미친!" ? '#ec4899' : '#a855f7'})`
                }}
              >
                {rareItemAnimation.name}
              </h2>
              
              {rareItemAnimation.effect && (
                <p className="text-2xl text-yellow-300 font-bold animate-pulse">
                  {rareItemAnimation.effect}
                </p>
              )}
            </div>

            {/* 하단 텍스트 */}
            <p className="text-xl text-cyan-300 font-mono animate-pulse">
              희귀한 아이템을 획득했습니다!
            </p>
          </div>

          {/* 클릭하여 닫기 안내 */}
          <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-cyan-300/70 text-sm animate-pulse">
            클릭하여 닫기
          </div>

        </div>
      )}
      
      {/* 아이템 상세 정보 모달 */}
      {selectedItem && (
        <div 
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setSelectedItem(null)}
        >
          <div 
            className={`p-8 rounded-lg border-2 max-w-md ${getGradeColor(selectedItem.grade)} ${getGradeGlow(selectedItem.grade)}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center space-y-4">
              <div className="text-8xl animate-bounce">{selectedItem.emoji}</div>
              <h3 className="text-3xl font-bold">{selectedItem.name}</h3>
              <p className="text-xl">{selectedItem.grade}</p>
              <p className="text-sm">{selectedItem.description}</p>
              {selectedItem.effect && (
                <p className="text-lg text-yellow-300 animate-pulse">{selectedItem.effect}</p>
              )}
              <Button
                className="cyber-button w-full"
                onClick={() => setSelectedItem(null)}
              >
                닫기
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* 클릭 수익 영역 */}
      <div className="cyber-card">
        <div className="cyber-card-inner p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-cyan-300">💰 돈 모으기</h2>
              <p className="text-cyan-200/70 text-sm">클릭해서 돈을 모으세요!</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-yellow-300">{money.toLocaleString()}원</p>
              <p className="text-sm text-cyan-300/70">
                클릭당: 1~{clickValue}원
                {equippedItem && equippedItem.moneyMultiplier && (
                  <span className="text-green-300 font-bold"> ×{equippedItem.moneyMultiplier}</span>
                )}
              </p>
              {equippedItem && equippedItem.moneyMultiplier ? (
                <p className="text-xs text-green-300 font-bold mt-1">
                  {equippedItem.name} 장착 중 ({equippedItem.moneyMultiplier}배 보너스)
                  <br />
                  <span className="text-yellow-300">실제 획득: {clickValue * equippedItem.moneyMultiplier}원까지 가능</span>
                </p>
              ) : (
                <p className="text-xs text-cyan-300/50 mt-1">고대급 이상 아이템 장착 시 배율 적용</p>
              )}
            </div>
          </div>
          <Button
            className="cyber-button w-full py-6 text-xl"
            onClick={handleClick}
          >
            💰 클릭해서 돈 벌기!
          </Button>
        </div>
      </div>

      {/* 업그레이드 영역 */}
      <div className="cyber-card">
        <div className="cyber-card-inner p-6 space-y-4">
          <h3 className="text-xl font-bold text-cyan-300">⚙️ 업그레이드</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-cyan-300">클릭당 최대 금액</span>
                <span className="text-yellow-300 font-bold">Lv.{clickValue}/10</span>
              </div>
              <p className="text-sm text-cyan-200/70 mb-3">클릭할 때 얻을 수 있는 최대 금액 증가</p>
              <Button
                className="cyber-button w-full"
                onClick={upgradeClickValue}
                disabled={clickValue >= 10 || money < clickValue * 100}
              >
                {clickValue >= 10 ? "최대 레벨" : `업그레이드 (${clickValue * 100}원)`}
              </Button>
            </div>
            <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-cyan-300">확률 보너스</span>
                <span className="text-purple-300 font-bold">+{probabilityBonus.toFixed(1)}%</span>
              </div>
              <p className="text-sm text-cyan-200/70 mb-3">고급 아이템 뽑을 확률 증가</p>
              <Button
                className="cyber-button w-full"
                onClick={upgradeProbability}
                disabled={money < Math.floor(probabilityBonus * 1000) + 500}
              >
                업그레이드 ({Math.floor(probabilityBonus * 1000) + 500}원)
              </Button>
            </div>
            <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-cyan-300">뽑기 비용</span>
                <span className="text-green-300 font-bold">{gachaCost}원/회</span>
              </div>
              <p className="text-sm text-cyan-200/70 mb-3">뽑기 한 번당 비용 감소 (최소 10원)</p>
              <Button
                className="cyber-button w-full"
                onClick={upgradeGachaCost}
                disabled={gachaCost <= 10 || money < (50 - gachaCost) * 200 + 500}
              >
                {gachaCost <= 10 ? "최소 비용" : `업그레이드 (${(50 - gachaCost) * 200 + 500}원)`}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          {/* 가챠 뽑기 영역 */}
          <div className="cyber-card">
            <div className="cyber-card-inner p-8 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold text-cyan-300">🎰 가챠 뽑기</h2>
                <div className="flex gap-3">
                  <Button
                    className="cyber-button"
                    onClick={() => rollGacha(1)}
                    disabled={isRolling || money < gachaCost}
                  >
                    {isRolling ? "뽑는 중..." : `1뽑기 (${gachaCost}원)`}
                  </Button>
                  <Button
                    className="cyber-button"
                    onClick={() => rollGacha(10)}
                    disabled={isRolling || money < gachaCost * 10}
                  >
                    {isRolling ? "뽑는 중..." : `10뽑기 (${gachaCost * 10}원)`}
                  </Button>
                  <Button
                    className="cyber-button"
                    onClick={() => rollGacha(100)}
                    disabled={isRolling || money < gachaCost * 100}
                  >
                    {isRolling ? "뽑는 중..." : `100뽑기 (${gachaCost * 100}원)`}
                  </Button>
                </div>
              </div>

              {/* 확률 표시 */}
              <div className="grid grid-cols-4 gap-2 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs">
                <div className="text-center">
                  <p className="text-cyan-300/70 font-mono mb-1">미친!</p>
                  <p className="text-lg font-bold text-pink-300">0.05%</p>
                </div>
                <div className="text-center">
                  <p className="text-cyan-300/70 font-mono mb-1">고대</p>
                  <p className="text-lg font-bold text-purple-300">0.15%</p>
                </div>
                <div className="text-center">
                  <p className="text-cyan-300/70 font-mono mb-1">전설</p>
                  <p className="text-lg font-bold text-yellow-300">0.8%</p>
                </div>
                <div className="text-center">
                  <p className="text-cyan-300/70 font-mono mb-1">희귀</p>
                  <p className="text-lg font-bold text-blue-300">4%</p>
                </div>
              </div>

              {/* 결과 표시 */}
              {isRolling && (
                <div className="flex items-center justify-center py-12">
                  <div className="text-6xl animate-spin">🎰</div>
                </div>
              )}

              {results.length > 0 && !isRolling && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-cyan-300">뽑은 아이템</h3>
                  <div className="grid gap-3 grid-cols-2 md:grid-cols-5 lg:grid-cols-10 max-h-[400px] overflow-y-auto">
                    {results.map((item, index) => (
                      <div
                        key={`${item.id}-${index}`}
                        className={`p-3 rounded-lg border-2 ${getGradeColor(item.grade)} ${getGradeGlow(item.grade)} transition-all cursor-pointer hover:scale-110 active:scale-95 animate-bounce`}
                        onClick={() => setSelectedItem(item)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1) rotate(0deg)'
                        }}
                      >
                        <div className="text-center space-y-1">
                          <div className="text-3xl">{item.emoji}</div>
                          <p className="text-xs font-bold">{item.grade}</p>
                          <p className="text-xs font-semibold">{item.name}</p>
                          {item.effect && (
                            <p className="text-xs text-yellow-300 animate-pulse">{item.effect}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 보관함 */}
          <div className="cyber-card">
            <div className="cyber-card-inner p-6 space-y-4">
              <h3 className="text-2xl font-bold text-cyan-300">📦 보관함</h3>
              {inventory.length === 0 ? (
                <p className="text-cyan-300/60 text-center py-8">아직 뽑은 아이템이 없습니다.</p>
              ) : (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 max-h-[400px] overflow-y-auto pr-1">
                    {inventory
                    .sort((a, b) => gradeOrder[b.item.grade] - gradeOrder[a.item.grade])
                    .map((inv) => (
                      <div
                        key={inv.item.id}
                        className={`p-3 rounded-lg border ${getGradeColor(inv.item.grade)} ${equippedItem?.id === inv.item.id ? "ring-2 ring-yellow-400" : ""} cursor-pointer transition-all hover:scale-105 hover:shadow-lg active:scale-95`}
                        onClick={() => setSelectedItem(inv.item)}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.05) rotate(2deg)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1) rotate(0deg)'
                        }}
                        draggable
                        onDragStart={(e) => {
                          setDraggedItem(inv.item)
                          e.dataTransfer.effectAllowed = 'move'
                        }}
                        onDragOver={(e) => {
                          e.preventDefault()
                          e.currentTarget.style.opacity = '0.5'
                        }}
                        onDragLeave={(e) => {
                          e.currentTarget.style.opacity = '1'
                        }}
                        onDrop={(e) => {
                          e.preventDefault()
                          e.currentTarget.style.opacity = '1'
                          if (draggedItem && draggedItem.id !== inv.item.id) {
                            // 아이템 교환 로직 (선택사항)
                            alert(`${draggedItem.name}과 ${inv.item.name}을 교환했습니다!`)
                          }
                          setDraggedItem(null)
                        }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl animate-pulse">{inv.item.emoji}</span>
                            <div>
                              <p className="text-sm font-bold">{inv.item.name}</p>
                              <p className="text-xs text-cyan-200/70">{inv.item.grade}</p>
                            </div>
                          </div>
                          <span className="text-lg font-bold text-cyan-300">x{inv.count}</span>
                        </div>
                        <p className="text-xs text-cyan-300/50 mt-1">클릭: 상세보기 | 드래그: 이동</p>
                        {inv.item.moneyMultiplier && (
                          <p className="text-xs text-green-300 font-bold mt-1">
                            💰 돈 획득 ×{inv.item.moneyMultiplier}
                          </p>
                        )}
                        {canEquip(inv.item) && (
                          <Button
                            className="cyber-button w-full text-xs py-1 mt-1"
                            onClick={() => {
                              const itemToEquip = equippedItem?.id === inv.item.id ? null : inv.item
                              setEquippedItem(itemToEquip)
                              if (itemToEquip) {
                                console.log('장착된 아이템:', itemToEquip.name, '배율:', itemToEquip.moneyMultiplier)
                              } else {
                                console.log('장착 해제')
                              }
                            }}
                          >
                            {equippedItem?.id === inv.item.id ? "장착 해제" : "장착"}
                          </Button>
                        )}
                        {inv.count >= 3 && (
                          <Button
                            className="cyber-button-outline w-full text-xs py-1 mt-1"
                            onClick={() => {
                              if (synthesisItems.length < 3) {
                                const sameItemCount = synthesisItems.filter(s => s.id === inv.item.id).length
                                if (sameItemCount < 3 && inv.count >= 3) {
                                  setSynthesisItems([...synthesisItems, inv.item])
                                }
                              }
                            }}
                            disabled={synthesisItems.length >= 3 || synthesisItems.filter(s => s.id === inv.item.id).length >= 3}
                          >
                            합성에 추가
                          </Button>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* 합성 영역 */}
          <div className="cyber-card">
            <div className="cyber-card-inner p-6 space-y-4">
              <h3 className="text-2xl font-bold text-cyan-300">🔬 합성</h3>
              <p className="text-sm text-cyan-200/70">같은 아이템 3개를 조합하면 20% 확률로 다음 등급으로 업그레이드!</p>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="p-4 rounded-lg border-2 border-cyan-500/30 bg-cyan-500/10 min-h-[120px] flex items-center justify-center"
                  >
                    {synthesisItems[i] ? (
                      <div className={`text-center ${getGradeColor(synthesisItems[i].grade)}`}>
                        <div className="text-4xl">{synthesisItems[i].emoji}</div>
                        <p className="text-xs font-bold">{synthesisItems[i].name}</p>
                      </div>
                    ) : (
                      <span className="text-cyan-300/30 text-4xl">?</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  className="cyber-button flex-1"
                  onClick={handleSynthesis}
                  disabled={synthesisItems.length !== 3}
                >
                  합성 시도 (20% 확률)
                </Button>
                <Button
                  className="cyber-button-outline"
                  onClick={() => setSynthesisItems([])}
                >
                  초기화
                </Button>
              </div>
              {synthesisItems.length === 3 && synthesisItems[0].id === synthesisItems[1].id && synthesisItems[1].id === synthesisItems[2].id && (
                <p className="text-sm text-green-300 text-center">✓ 같은 아이템 3개 준비 완료!</p>
              )}
            </div>
          </div>

          {/* 장착 아이템 */}
          {equippedItem && (
            <div className="cyber-card">
              <div className="cyber-card-inner p-6 space-y-4">
                <h3 className="text-2xl font-bold text-cyan-300">🎵 장착 중</h3>
                <div className={`p-4 rounded-lg border-2 ${getGradeColor(equippedItem.grade)} ${getGradeGlow(equippedItem.grade)}`}>
                  <div className="text-center space-y-2">
                    <div className="text-6xl">{equippedItem.emoji}</div>
                    <p className="text-xl font-bold">{equippedItem.name}</p>
                    <p className="text-sm">{equippedItem.grade}</p>
                    <p className="text-xs text-cyan-200/70">{equippedItem.description}</p>
                    {equippedItem.effect && (
                      <p className="text-sm text-yellow-300 animate-pulse">{equippedItem.effect}</p>
                    )}
                    {equippedItem.moneyMultiplier && (
                      <p className="text-lg text-green-300 font-bold mt-2">
                        💰 돈 획득 ×{equippedItem.moneyMultiplier} 배율 적용 중!
                      </p>
                    )}
                    <p className="text-sm text-pink-300 mt-2">🎸 펑크 음악이 재생 중입니다!</p>
                    <div className="space-y-2 mt-2">
                      {equippedItem.youtubeId ? (
                        <>
                          <Button
                            className="cyber-button w-full text-xs py-1"
                            onClick={() => {
                              const playerDiv = document.getElementById('youtube-player')
                              if (playerDiv) {
                                playerDiv.innerHTML = ''
                                const iframe = document.createElement('iframe')
                                iframe.src = `https://www.youtube.com/embed/${equippedItem.youtubeId}?autoplay=1&loop=1&playlist=${equippedItem.youtubeId}&controls=0&modestbranding=1&rel=0&playsinline=1&enablejsapi=1`
                                iframe.width = '0'
                                iframe.height = '0'
                                iframe.frameBorder = '0'
                                iframe.allow = 'autoplay'
                                iframe.style.display = 'none'
                                playerDiv.appendChild(iframe)
                              } else {
                                window.open(`https://www.youtube.com/watch?v=${equippedItem.youtubeId}`, '_blank')
                              }
                            }}
                          >
                            🎵 음악 재생/다시 재생
                          </Button>
                          <Button
                            className="cyber-button-outline w-full text-xs py-1"
                            onClick={() => {
                              window.open(`https://www.youtube.com/watch?v=${equippedItem.youtubeId}`, '_blank')
                            }}
                          >
                            🎬 YouTube에서 열기
                          </Button>
                        </>
                      ) : (
                        <p className="text-xs text-cyan-300/50 text-center">이 아이템에는 음악이 없습니다.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 사이드바 */}
        <aside className="w-full max-w-md space-y-4">
          <div className="cyber-card">
            <div className="cyber-card-inner p-5 space-y-3 text-cyan-200 text-sm font-mono">
              <h3 className="text-lg font-bold text-cyan-300">📋 가이드</h3>
              <div className="space-y-2 text-xs">
                <p>• 클릭해서 돈을 모으세요</p>
                <p>• 돈으로 업그레이드를 구매하세요</p>
                <p>• 10배/100배 뽑기로 아이템을 획득하세요</p>
                <p>• 같은 아이템 3개로 합성하세요 (10% 확률)</p>
                <p>• 고대 이상 아이템은 장착 가능</p>
                <p>• 장착하면 펑크 음악이 재생됩니다!</p>
              </div>
            </div>
          </div>

          <div className="cyber-card">
            <div className="cyber-card-inner p-5 space-y-3 text-cyan-200 text-sm font-mono">
              <h3 className="text-lg font-bold text-cyan-300">🎁 등급별 확률</h3>
              <div className="space-y-2 text-xs">
                <div className="p-2 rounded bg-red-500/10 border border-red-500/30">
                  <p className="font-bold text-red-300 mb-1">$@!#$1!!$$# (합성 전용)</p>
                  <p className="text-cyan-200/70">합성으로만 얻을 수 있음</p>
                </div>
                <div className="p-2 rounded bg-pink-500/10 border border-pink-500/30">
                  <p className="font-bold text-pink-300 mb-1">미친! (0.05%)</p>
                </div>
                <div className="p-2 rounded bg-purple-500/10 border border-purple-500/30">
                  <p className="font-bold text-purple-300 mb-1">고대 (0.15%)</p>
                </div>
                <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/30">
                  <p className="font-bold text-yellow-300 mb-1">전설 (0.8%)</p>
                </div>
                <div className="p-2 rounded bg-blue-500/10 border border-blue-500/30">
                  <p className="font-bold text-blue-300 mb-1">희귀 (4%)</p>
                </div>
                <div className="p-2 rounded bg-green-500/10 border border-green-500/30">
                  <p className="font-bold text-green-300 mb-1">좋은 (15%)</p>
                </div>
                <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/30">
                  <p className="font-bold text-cyan-300 mb-1">쓸모있는 (30%)</p>
                </div>
                <div className="p-2 rounded bg-gray-500/10 border border-gray-500/30">
                  <p className="font-bold text-gray-300 mb-1">쓰레기 (50%)</p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function Minesweeper() {
  const [board, setBoard] = useState<Cell[][]>(() => createEmptyBoard())
  const [isInitialized, setIsInitialized] = useState(false)
  const [gameStatus, setGameStatus] = useState<GameStatus>("idle")
  const [isFlagMode, setIsFlagMode] = useState(false)

  const flagsPlaced = useMemo(() => board.flat().filter((cell) => cell.isFlagged).length, [board])
  const remainingMines = useMemo(() => Math.max(MINE_COUNT - flagsPlaced, 0), [flagsPlaced])

  const checkVictory = (targetBoard: Cell[][]) => {
    const cells = targetBoard.flat()
    const allSafeRevealed = cells.filter((cell) => !cell.isMine).every((cell) => cell.isRevealed)
    const allMinesFlagged =
      cells.filter((cell) => cell.isMine && cell.isFlagged).length === MINE_COUNT &&
      cells.filter((cell) => cell.isFlagged && !cell.isMine).length === 0
    return allSafeRevealed || allMinesFlagged
  }

  const revealCell = (row: number, col: number, currentBoard: Cell[][]): Cell[][] => {
    const newBoard = currentBoard.map((rowCells) => rowCells.map((cell) => ({ ...cell })))
    const cell = newBoard[row][col]
    if (cell.isRevealed || cell.isFlagged) return newBoard

    const stack: Array<[number, number]> = [[row, col]]

    while (stack.length > 0) {
      const [r, c] = stack.pop()!
      const target = newBoard[r][c]
      if (target.isRevealed || target.isFlagged) continue
      target.isRevealed = true

      if (target.adjacent === 0 && !target.isMine) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = r + dr
            const nc = c + dc
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
              const neighbor = newBoard[nr][nc]
              if (!neighbor.isRevealed && !neighbor.isMine) {
                stack.push([nr, nc])
              }
            }
          }
        }
      }
    }

    return newBoard
  }

  const handleCellClick = (row: number, col: number) => {
    if (gameStatus === "lost" || gameStatus === "won") return

    if (!isInitialized) {
      const initializedBoard = generateBoard(row, col)
      if (initializedBoard[row][col].isMine) {
        initializedBoard[row][col].isMine = false
      }
      const resultBoard = revealCell(row, col, initializedBoard)
      const hasWon = checkVictory(resultBoard)

      setBoard(resultBoard)
      setIsInitialized(true)
      setGameStatus(hasWon ? "won" : "playing")
      return
    }

    setBoard((prevBoard) => {
      const cell = prevBoard[row][col]
      if (cell.isFlagged) return prevBoard

      if (isFlagMode) {
        const updated = prevBoard.map((r) => r.map((c) => ({ ...c })))
        const target = updated[row][col]
        if (target.isRevealed) return prevBoard

        const currentFlags = prevBoard.flat().filter((c) => c.isFlagged).length
        if (!target.isFlagged && currentFlags >= MINE_COUNT) {
          return prevBoard
        }

        target.isFlagged = !target.isFlagged
        if (checkVictory(updated)) {
          setGameStatus("won")
        }
        return updated
      }

      if (cell.isMine) {
        const updated = prevBoard.map((r) =>
          r.map((c) => ({ ...c, isRevealed: c.isMine ? true : c.isRevealed }))
        )
        setGameStatus("lost")
        return updated
      }

      const revealed = revealCell(row, col, prevBoard)
      if (checkVictory(revealed)) {
        setGameStatus("won")
      }
      return revealed
    })
  }

  const handleContextMenu = (event: React.MouseEvent, row: number, col: number) => {
    event.preventDefault()
    if (gameStatus === "lost" || gameStatus === "won" || !isInitialized) return
    setBoard((prevBoard) => {
      const updated = prevBoard.map((r) => r.map((c) => ({ ...c })))
      const cell = updated[row][col]
      if (cell.isRevealed) return prevBoard

      const currentFlags = prevBoard.flat().filter((c) => c.isFlagged).length
      if (!cell.isFlagged && currentFlags >= MINE_COUNT) {
        return prevBoard
      }

      cell.isFlagged = !cell.isFlagged
      if (checkVictory(updated)) {
        setGameStatus("won")
      }
      return updated
    })
  }

  const resetGame = () => {
    setBoard(createEmptyBoard())
    setIsInitialized(false)
    setGameStatus("idle")
    setIsFlagMode(false)
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1">
        <div className="cyber-card">
          <div className="cyber-card-inner p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/40 rounded text-cyan-300 font-mono text-sm">
                  💣 남은 지뢰: {remainingMines}
                </span>
                <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/40 rounded text-cyan-300 font-mono text-sm">
                  {gameStatus === "won"
                    ? "🎉 승리!"
                    : gameStatus === "lost"
                      ? "💥 실패!"
                      : isFlagMode
                        ? "🚩 깃발 모드"
                        : "👆 탐색 모드"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  className="cyber-button-outline px-4"
                  onClick={() => setIsFlagMode((prev) => !prev)}
                >
                  {isFlagMode ? "탐색으로" : "🚩 깃발모드"}
                </Button>
                <Button className="cyber-button" onClick={resetGame}>
                  새 게임
                </Button>
              </div>
            </div>

            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(0, 1fr))` }}>
              {board.map((row, rowIndex) =>
                row.map((cell, colIndex) => {
                  const key = `${rowIndex}-${colIndex}`
                  const isNumberVisible = cell.isRevealed && cell.adjacent > 0 && !cell.isMine
                  const numberColors = [
                    "",
                    "text-cyan-300",
                    "text-green-300",
                    "text-blue-300",
                    "text-yellow-300",
                    "text-orange-300",
                    "text-red-300",
                    "text-purple-300",
                    "text-pink-300",
                  ]

                  return (
                    <button
                      key={key}
                      onClick={() => handleCellClick(rowIndex, colIndex)}
                      onContextMenu={(event) => handleContextMenu(event, rowIndex, colIndex)}
                      className={`relative w-full aspect-square flex items-center justify-center font-bold text-xl border border-cyan-500/30 rounded shadow-sm transition-all duration-150 select-none
                        ${cell.isRevealed ? "bg-cyan-500/20 border-cyan-400/60" : "bg-cyan-950/40 hover:bg-cyan-500/20"}
                        ${cell.isMine && cell.isRevealed ? "bg-red-500/50 text-red-100" : ""}
                        ${cell.isFlagged ? "bg-amber-500/20 border-amber-300/60" : ""}
                      `}
                    >
                      {cell.isRevealed && cell.isMine && "💣"}
                      {!cell.isMine && isNumberVisible && (
                        <span className={`${numberColors[cell.adjacent]} drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]`}>
                          {cell.adjacent}
                        </span>
                      )}
                      {!cell.isRevealed && cell.isFlagged && "🚩"}
                    </button>
                  )
                })
              )}
            </div>

            {gameStatus !== "playing" && gameStatus !== "idle" && (
              <div className="mt-6 p-4 bg-cyan-500/10 border border-cyan-500/40 rounded-lg text-center text-cyan-200 font-mono">
                {gameStatus === "won"
                  ? "모든 지뢰를 찾았습니다! 최고예요!"
                  : "지뢰를 밟았어요! 다시 도전해보세요!"}
              </div>
            )}
          </div>
        </div>
      </div>

      <aside className="w-full max-w-md space-y-4">
        <div className="cyber-card">
          <div className="cyber-card-inner p-5 space-y-3 text-cyan-200 text-sm font-mono">
            <h2 className="text-lg font-bold text-cyan-300">🎮 플레이 가이드</h2>
            <p>좌클릭으로 칸을 열고, 깃발 모드에서 클릭하거나 우클릭으로 지뢰를 표시하세요.</p>
            <p>숫자는 주변 8칸에 숨겨진 지뢰의 개수를 나타냅니다.</p>
            <p>모든 안전한 칸을 열면 승리합니다!</p>
          </div>
        </div>

        <div className="cyber-card">
          <div className="cyber-card-inner p-5 space-y-2 text-cyan-200 text-sm font-mono">
            <h2 className="text-lg font-bold text-cyan-300">🔒 비밀 메뉴</h2>
            <p>추가 미니게임과 이벤트가 계속 업데이트될 예정입니다.</p>
            <p className="text-cyan-300/60">아이디어가 있다면 관리자에게 알려주세요!</p>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default function SecretPage() {
  const [mode, setMode] = useState<SecretMode>("menu")

  useEffect(() => {
    const log = {
      timestamp: new Date().toISOString(),
      type: "secret_access",
      mode,
    }
    const logs = JSON.parse(localStorage.getItem("secretLogs") || "[]")
    localStorage.setItem("secretLogs", JSON.stringify([...logs, log]))
  }, [mode])

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#000814]">
      <CircuitBackground />
      <div className="relative z-10 w-full max-w-5xl mx-auto px-6 py-14">
        <div className="text-center mb-10 space-y-2">
          <h1 className="text-5xl font-black text-cyan-400 neon-text-blue">🔓 SECRET PLAY ROOM</h1>
          <p className="text-cyan-300/70 font-mono text-sm">숨겨진 미니게임을 즐겨보세요!</p>
        </div>

        {mode === "menu" ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="cyber-card group cursor-pointer" onClick={() => setMode("minesweeper")}>
              <div className="cyber-card-inner p-6 flex flex-col h-full justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-cyan-300 mb-2 group-hover:text-cyan-200 transition">지뢰찾기</h2>
                  <p className="text-cyan-200/70 text-sm font-mono">클래식한 퍼즐 게임! 모든 지뢰를 찾을 수 있을까요?</p>
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 text-cyan-300 font-mono text-sm">
                    <span className="text-lg">💣</span>
                    9x9 / 지뢰 10개
                  </span>
                  <Button className="cyber-button-outline">게임 시작</Button>
                </div>
              </div>
            </div>

            <div className="cyber-card group cursor-pointer" onClick={() => setMode("fortune")}
            >
              <div className="cyber-card-inner p-6 flex flex-col h-full justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-cyan-300 mb-2 group-hover:text-cyan-200 transition">오늘의 운세</h2>
                  <p className="text-cyan-200/70 text-sm font-mono">행운 메시지와 오늘의 팁을 받아보세요.</p>
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 text-cyan-300 font-mono text-sm">
                    <span className="text-lg">🔮</span>
                    하루 딱 한 번의 행운!
                  </span>
                  <Button className="cyber-button-outline">운세 보기</Button>
                </div>
              </div>
            </div>

            <div className="cyber-card group cursor-pointer" onClick={() => setMode("gacha")}>
              <div className="cyber-card-inner p-6 flex flex-col h-full justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-cyan-300 mb-2 group-hover:text-cyan-200 transition">가챠 뽑기</h2>
                  <p className="text-cyan-200/70 text-sm font-mono">SSR, SR, R 등급의 아이템을 뽑아보세요!</p>
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 text-cyan-300 font-mono text-sm">
                    <span className="text-lg">🎰</span>
                    무료 뽑기 가능!
                  </span>
                  <Button className="cyber-button-outline">뽑기 시작</Button>
                </div>
              </div>
            </div>

            <div className="cyber-card group cursor-pointer" onClick={() => setMode("rhythm")}>
              <div className="cyber-card-inner p-6 flex flex-col h-full justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-purple-400 mb-2 group-hover:text-purple-300 transition">리듬 게임</h2>
                  <p className="text-purple-200/70 text-sm font-mono">음악에 맞춰 화살표 키를 누르세요!</p>
                </div>
                <div className="mt-6 flex items-center gap-3">
                  <span className="inline-flex items-center gap-2 text-purple-300 font-mono text-sm">
                    <span className="text-lg">🎵</span>
                    리듬 액션
                  </span>
                  <Button className="cyber-button-outline">게임 시작</Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Button variant="outline" className="cyber-button-outline" onClick={() => setMode("menu")}>
                ◀ 비밀 메뉴로 돌아가기
              </Button>
              <div className="text-cyan-300 font-mono text-sm">
                {mode === "minesweeper" && "지뢰찾기 모드"}
                {mode === "fortune" && "오늘의 운세"}
                {mode === "gacha" && "가챠 뽑기"}
                {mode === "rhythm" && "리듬 게임"}
              </div>
            </div>
            {mode === "minesweeper" && <Minesweeper />}
            {mode === "fortune" && <FortuneSection />}
            {mode === "gacha" && <GachaSection />}
            {mode === "rhythm" && <RhythmGame />}
          </div>
        )}
      </div>
    </div>
  )
}

