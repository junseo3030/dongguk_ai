"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"

type NoteDirection = "left" | "up" | "down" | "right"
type Judgement = "perfect" | "great" | "good" | "miss" | null
type Difficulty = "easy" | "normal" | "hard"

interface Note {
  id: number
  direction: NoteDirection
  y: number
  hit: boolean
  judgement: Judgement
  spawnTime: number
}

// 난이도별 설정
const DIFFICULTY_SETTINGS = {
  easy: {
    noteSpeed: 3,
    hitZoneTolerance: 60,
    spawnInterval: 1.0,
    perfectRange: 20,
    greatRange: 40,
    goodRange: 60,
  },
  normal: {
    noteSpeed: 4,
    hitZoneTolerance: 50,
    spawnInterval: 0.7,
    perfectRange: 15,
    greatRange: 30,
    goodRange: 50,
  },
  hard: {
    noteSpeed: 5,
    hitZoneTolerance: 40,
    spawnInterval: 0.5,
    perfectRange: 12,
    greatRange: 25,
    goodRange: 40,
  },
}

const HIT_ZONE_Y = 100 // 히트 존 위치 (하단에서 100px)
const GAME_HEIGHT = 600

// 음악에 맞춘 노트 타이밍 데이터 (초 단위) - 더 많은 노트 추가
const generateNoteTimings = (difficulty: Difficulty): { time: number; direction: NoteDirection }[] => {
  const timings: { time: number; direction: NoteDirection }[] = []
  const interval = DIFFICULTY_SETTINGS[difficulty].spawnInterval
  const directions: NoteDirection[] = ["left", "up", "down", "right"]
  
  // 60초 분량의 노트 생성 (더 긴 게임)
  // 각 방향이 균등하게 나오도록 패턴 생성
  let directionIndex = 0
  for (let time = 0.5; time < 60; time += interval) {
    // 순환하면서 각 방향이 균등하게 나오도록
    const direction = directions[directionIndex % directions.length]
    timings.push({ time, direction })
    directionIndex++
  }
  
  return timings
}

const directions: NoteDirection[] = ["left", "up", "down", "right"]
const directionKeys: Record<NoteDirection, string> = {
  left: "ArrowLeft",
  up: "ArrowUp",
  down: "ArrowDown",
  right: "ArrowRight",
}
const directionEmojis: Record<NoteDirection, string> = {
  left: "←",
  up: "↑",
  down: "↓",
  right: "→",
}
const directionColors: Record<NoteDirection, string> = {
  left: "bg-blue-500",
  up: "bg-green-500",
  down: "bg-yellow-500",
  right: "bg-red-500",
}
const directionGlowColors: Record<NoteDirection, string> = {
  left: "shadow-blue-400",
  up: "shadow-green-400",
  down: "shadow-yellow-400",
  right: "shadow-red-400",
}

// PHONK 음악 YouTube ID
const PHONK_MUSIC_ID = "-aytZ0n_KNQ"

export default function RhythmGame() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [difficulty, setDifficulty] = useState<Difficulty>("normal")
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [notes, setNotes] = useState<Note[]>([])
  const [judgement, setJudgement] = useState<Judgement>(null)
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set())
  const [gameStartTime, setGameStartTime] = useState<number>(0)
  const [currentTime, setCurrentTime] = useState<number>(0)
  const [showComboEffect, setShowComboEffect] = useState(false)
  const [hitEffects, setHitEffects] = useState<Array<{ id: number; x: number; y: number; direction: NoteDirection }>>([])
  
  const gameLoopRef = useRef<number | null>(null)
  const noteIdCounterRef = useRef<number>(0)
  const judgementTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const spawnedNotesRef = useRef<Set<number>>(new Set())
  const gameStartTimeRef = useRef<number>(0)
  const noteTimingsRef = useRef<{ time: number; direction: NoteDirection }[]>([])
  const hitEffectIdRef = useRef<number>(0)
  const youtubePlayerRef = useRef<HTMLIFrameElement | null>(null)

  const settings = DIFFICULTY_SETTINGS[difficulty]
  // 노트가 히트 존까지 도달하는데 걸리는 시간 (초 단위)
  // 노트는 500px를 이동해야 하므로: 500 / (noteSpeed * 60fps) = 초
  const NOTE_TRAVEL_TIME = (GAME_HEIGHT - HIT_ZONE_Y) / (settings.noteSpeed * 60)

  const getDistanceFromHitZone = (y: number) => Math.abs(y - 0) // 히트 존은 y=0 위치

  const checkNoteHit = useCallback((note: Note): Judgement => {
    const distance = getDistanceFromHitZone(note.y)
    // 판정 범위를 더 넓게 조정
    if (distance <= settings.perfectRange) return "perfect"
    if (distance <= settings.greatRange) return "great"
    if (distance <= settings.goodRange) return "good"
    return "miss"
  }, [settings])

  const handleKeyPress = useCallback(
    (key: string) => {
      if (!isPlaying) return

      const direction = Object.entries(directionKeys).find(([_, value]) => value === key)?.[0] as NoteDirection | undefined
      if (!direction) return

      setPressedKeys((prev) => new Set(prev).add(key))

      // 가장 가까운 해당 방향의 노트 찾기
      const availableNotes = notes.filter((note) => !note.hit && note.direction === direction)
      if (availableNotes.length === 0) {
        // 노트가 없으면 miss이지만 콤보는 유지 (노트를 놓친 것이 아니므로)
        setJudgement("miss")
        if (judgementTimeoutRef.current) clearTimeout(judgementTimeoutRef.current)
        judgementTimeoutRef.current = setTimeout(() => setJudgement(null), 300)
        return
      }

      const closestNote = availableNotes.reduce((closest, note) => {
        const closestDist = getDistanceFromHitZone(closest.y)
        const noteDist = getDistanceFromHitZone(note.y)
        return noteDist < closestDist ? note : closest
      })

      const dist = getDistanceFromHitZone(closestNote.y)
      // 판정 범위를 더 넓게 조정 (good 범위까지 허용)
      if (dist > settings.goodRange) {
        // 타이밍이 안 맞으면 miss이지만 콤보는 유지 (노트를 놓친 것이 아니므로)
        setJudgement("miss")
        if (judgementTimeoutRef.current) clearTimeout(judgementTimeoutRef.current)
        judgementTimeoutRef.current = setTimeout(() => setJudgement(null), 300)
        return
      }

      const judgement = checkNoteHit(closestNote)
      setJudgement(judgement)

      // 히트 효과 추가
      const directionIndex = directions.indexOf(direction)
      const hitX = (directionIndex + 1) * (100 / (directions.length + 1))
      const hitY = HIT_ZONE_Y
      const effectId = hitEffectIdRef.current++
      setHitEffects((prev) => [...prev, { id: effectId, x: hitX, y: hitY, direction }])
      setTimeout(() => {
        setHitEffects((prev) => prev.filter((e) => e.id !== effectId))
      }, 500)

      // 노트를 히트 처리
      setNotes((prev) =>
        prev.map((n) =>
          n.id === closestNote.id
            ? { ...n, hit: true, judgement }
            : n
        )
      )

      // 점수 계산
      let points = 0
      if (judgement === "perfect") points = 100
      else if (judgement === "great") points = 80
      else if (judgement === "good") points = 50

      setScore((prev) => prev + points)

      // 콤보 처리 - miss일 때만 콤보 끊김
      if (judgement === "miss") {
        setCombo(0)
      } else {
        // perfect, great, good일 때는 콤보 증가
        setCombo((prev) => {
          const newCombo = prev + 1
          if (newCombo > maxCombo) setMaxCombo(newCombo)
          if (newCombo > 0 && newCombo % 10 === 0) {
            setShowComboEffect(true)
            setTimeout(() => setShowComboEffect(false), 1000)
          }
          return newCombo
        })
      }

      if (judgementTimeoutRef.current) clearTimeout(judgementTimeoutRef.current)
      judgementTimeoutRef.current = setTimeout(() => setJudgement(null), 300)
    },
    [isPlaying, notes, checkNoteHit, maxCombo, settings]
  )

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"].includes(e.key)) {
        e.preventDefault()
        handleKeyPress(e.key)
      }
    },
    [handleKeyPress]
  )

  const handleKeyUp = useCallback(
    (e: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"].includes(e.key)) {
        setPressedKeys((prev) => {
          const next = new Set(prev)
          next.delete(e.key)
          return next
        })
      }
    },
    []
  )

  useEffect(() => {
    if (isPlaying) {
      window.addEventListener("keydown", handleKeyDown)
      window.addEventListener("keyup", handleKeyUp)
      return () => {
        window.removeEventListener("keydown", handleKeyDown)
        window.removeEventListener("keyup", handleKeyUp)
      }
    }
  }, [isPlaying, handleKeyDown, handleKeyUp])

  // YouTube 음악 로드
  useEffect(() => {
    if (!isPlaying) {
      if (youtubePlayerRef.current) {
        const iframe = youtubePlayerRef.current
        if (iframe.contentWindow) {
          iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*')
        }
      }
      return
    }

    // YouTube iframe 생성
    const playerDiv = document.getElementById('rhythm-youtube-player')
    if (playerDiv) {
      playerDiv.innerHTML = ''
      const iframe = document.createElement('iframe')
      iframe.src = `https://www.youtube.com/embed/${PHONK_MUSIC_ID}?autoplay=1&loop=1&playlist=${PHONK_MUSIC_ID}&controls=0&modestbranding=1&rel=0&playsinline=1&enablejsapi=1&start=0`
      iframe.width = '0'
      iframe.height = '0'
      iframe.frameBorder = '0'
      iframe.allow = 'autoplay'
      iframe.style.display = 'none'
      iframe.id = 'rhythm-youtube-iframe'
      playerDiv.appendChild(iframe)
      youtubePlayerRef.current = iframe
    }

    return () => {
      if (youtubePlayerRef.current) {
        const iframe = youtubePlayerRef.current
        if (iframe.contentWindow) {
          iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*')
        }
      }
    }
  }, [isPlaying])

  // 게임 루프 및 노트 스폰
  useEffect(() => {
    if (!isPlaying) {
      if (gameLoopRef.current) {
        window.cancelAnimationFrame(gameLoopRef.current)
        gameLoopRef.current = null
      }
      spawnedNotesRef.current.clear()
      return
    }

    // 난이도별 노트 타이밍 생성
    noteTimingsRef.current = generateNoteTimings(difficulty)

    const startTime = Date.now()
    gameStartTimeRef.current = startTime
    setGameStartTime(startTime)
    setCurrentTime(0)
    spawnedNotesRef.current.clear()

    // 게임 루프
    const gameLoop = () => {
      if (!isPlaying) return

      const elapsed = (Date.now() - gameStartTimeRef.current) / 1000
      setCurrentTime(elapsed)

      // 노트 스폰 체크
      noteTimingsRef.current.forEach((timing, index) => {
        if (!spawnedNotesRef.current.has(index) && elapsed >= timing.time - NOTE_TRAVEL_TIME) {
          const newId = noteIdCounterRef.current
          noteIdCounterRef.current += 1
          
          const newNote = {
            id: newId,
            direction: timing.direction,
            y: GAME_HEIGHT - HIT_ZONE_Y, // 화면 상단에서 시작 (500px, bottom 기준으로는 600px)
            hit: false,
            judgement: null,
            spawnTime: elapsed,
          }
          
          setNotes((prev) => [...prev, newNote])
          spawnedNotesRef.current.add(index)
        }
      })

      // 노트 이동 및 정리
      setNotes((prev) => {
        const updated = prev
          .map((note) => {
            if (note.hit) {
              // 히트된 노트는 빠르게 사라지도록
              return { ...note, y: note.y - settings.noteSpeed * 3 }
            }
            // y를 감소시켜서 아래로 내려가도록 (히트 존은 0에 가까워짐)
            return { ...note, y: note.y - settings.noteSpeed }
          })
          .filter((note) => {
            // 노트의 실제 화면 위치 계산 (bottom 기준)
            const screenBottom = HIT_ZONE_Y + note.y
            
            // 히트되지 않은 노트
            if (!note.hit) {
              // 화면 밖으로 완전히 나갔으면 제거 (콤보는 유지 - 노트를 놓친 것이므로)
              if (screenBottom < -100) {
                return false
              }
              // 화면 위로 너무 올라갔으면 제거 (안전장치) - 하지만 여유있게
              if (screenBottom > GAME_HEIGHT + 300) {
                return false
              }
              // 화면 안에 있으면 무조건 유지
              return true
            }
            
            // 히트된 노트: 화면 밖으로 나가면 제거
            if (note.hit) {
              return screenBottom >= -50
            }
            
            return true
          })
        return updated
      })

      if (isPlaying) {
        gameLoopRef.current = window.requestAnimationFrame(gameLoop)
      }
    }

    gameLoopRef.current = window.requestAnimationFrame(gameLoop)

    return () => {
      if (gameLoopRef.current) {
        window.cancelAnimationFrame(gameLoopRef.current)
        gameLoopRef.current = null
      }
      spawnedNotesRef.current.clear()
    }
  }, [isPlaying, difficulty, settings, NOTE_TRAVEL_TIME])

  const startGame = () => {
    setIsPlaying(true)
    setScore(0)
    setCombo(0)
    setMaxCombo(0)
    setNotes([])
    noteIdCounterRef.current = 0
    setJudgement(null)
    spawnedNotesRef.current.clear()
    setHitEffects([])
    setShowComboEffect(false)
  }

  const stopGame = () => {
    setIsPlaying(false)
    if (judgementTimeoutRef.current) clearTimeout(judgementTimeoutRef.current)
  }

  const getJudgementColor = (judge: Judgement) => {
    if (judge === "perfect") return "text-yellow-400"
    if (judge === "great") return "text-green-400"
    if (judge === "good") return "text-blue-400"
    if (judge === "miss") return "text-red-400"
    return ""
  }

  const getJudgementText = (judge: Judgement) => {
    if (judge === "perfect") return "PERFECT!"
    if (judge === "great") return "GREAT!"
    if (judge === "good") return "GOOD"
    if (judge === "miss") return "MISS"
    return ""
  }

  const getDifficultyColor = (diff: Difficulty) => {
    if (diff === "easy") return "text-green-400"
    if (diff === "normal") return "text-yellow-400"
    return "text-red-400"
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[700px] space-y-6 p-6 bg-gradient-to-b from-[#000814] to-[#001d3d]">
      {/* YouTube 플레이어 (숨김) */}
      <div id="rhythm-youtube-player" className="hidden" />

      {/* 게임 정보 */}
      <div className="flex items-center gap-8 text-cyan-300 font-mono">
        <div className="text-center">
          <div className="text-sm text-cyan-400/70">점수</div>
          <div className="text-3xl font-bold text-cyan-400 animate-pulse">{score.toLocaleString()}</div>
        </div>
        <div className="text-center">
          <div className="text-sm text-cyan-400/70">콤보</div>
          <div className={`text-3xl font-bold ${combo > 0 ? "text-yellow-400 animate-bounce" : "text-yellow-400"}`}>
            {combo}
          </div>
        </div>
        <div className="text-center">
          <div className="text-sm text-cyan-400/70">최대 콤보</div>
          <div className="text-3xl font-bold text-purple-400">{maxCombo}</div>
        </div>
      </div>

      {/* 난이도 선택 */}
      {!isPlaying && (
        <div className="flex gap-4">
          {(["easy", "normal", "hard"] as Difficulty[]).map((diff) => (
            <Button
              key={diff}
              onClick={() => setDifficulty(diff)}
              className={`cyber-button-outline ${
                difficulty === diff ? "border-cyan-400 bg-cyan-400/20" : ""
              }`}
            >
              <span className={getDifficultyColor(diff)}>
                {diff === "easy" ? "😊 쉬움" : diff === "normal" ? "😐 보통" : "😈 어려움"}
              </span>
            </Button>
          ))}
        </div>
      )}

      {/* 판정 표시 - 더 명확하게 */}
      {judgement && (
        <div className="fixed top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none">
          <div className={`text-9xl font-black ${getJudgementColor(judgement)} animate-bounce drop-shadow-2xl text-center mb-4`}>
            {getJudgementText(judgement)}
          </div>
          <div className={`text-3xl font-bold ${getJudgementColor(judgement)} text-center bg-black/50 px-6 py-3 rounded-lg`}>
            {judgement === "perfect" && "✨ 완벽한 타이밍! +100점"}
            {judgement === "great" && "👍 좋아요! +80점"}
            {judgement === "good" && "👌 괜찮아요 +50점"}
            {judgement === "miss" && "❌ 놓쳤어요 콤보 끊김"}
          </div>
        </div>
      )}

      {/* 콤보 효과 */}
      {showComboEffect && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-9xl font-black text-yellow-400 animate-ping z-50 pointer-events-none">
          {combo} COMBO!
        </div>
      )}

      {/* 게임 영역 */}
      <div 
        ref={containerRef}
        className="relative w-full max-w-3xl h-[600px] bg-gradient-to-b from-cyan-900/30 via-purple-900/20 to-cyan-900/30 border-4 border-cyan-500/50 rounded-xl overflow-hidden shadow-2xl"
      >
        {/* 배경 그리드 애니메이션 */}
        <div className="absolute inset-0 opacity-20">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-full h-px bg-cyan-400/30 animate-pulse"
              style={{ 
                top: `${(i * 600) / 20}px`,
                animationDelay: `${i * 0.1}s`
              }}
            />
          ))}
        </div>

        {/* 히트 존 표시 (애니메이션) */}
        <div className="absolute left-0 right-0 h-1 bg-yellow-400 shadow-lg shadow-yellow-400/50 z-10 animate-pulse" style={{ bottom: `${HIT_ZONE_Y}px` }} />
        <div className="absolute left-0 right-0 h-20 bg-yellow-400/10 border-t-2 border-b-2 border-yellow-400/30 z-0 animate-pulse" style={{ bottom: `${HIT_ZONE_Y - 40}px` }} />

        {/* 히트 효과 */}
        {hitEffects.map((effect) => {
          const directionIndex = directions.indexOf(effect.direction)
          return (
            <div
              key={effect.id}
              className="absolute w-32 h-32 pointer-events-none animate-ping"
              style={{
                left: `${(directionIndex + 1) * (100 / (directions.length + 1)) - 4}%`,
                bottom: `${HIT_ZONE_Y - 64}px`,
              }}
            >
              <div className={`w-full h-full ${directionColors[effect.direction]} rounded-full opacity-50`} />
            </div>
          )
        })}

        {/* 노트 레인 */}
        <div className="absolute inset-0 flex items-start pt-4">
          {directions.map((direction, index) => {
            const laneWidth = 100 / directions.length
            const laneLeft = (index * laneWidth)
            const laneCenter = laneLeft + (laneWidth / 2)
            
            return (
              <div
                key={direction}
                className="absolute h-full relative"
                style={{
                  left: `${laneLeft}%`,
                  width: `${laneWidth}%`,
                }}
              >
                {/* 레인 구분선 (애니메이션) */}
                {index > 0 && (
                  <div className="absolute left-0 top-0 bottom-0 w-px bg-cyan-500/20 animate-pulse" />
                )}
                
                {/* 노트들 */}
                {notes
                  .filter((note) => note.direction === direction && !note.hit)
                  .map((note) => {
                    const screenBottom = HIT_ZONE_Y + note.y
                    // 화면 밖에 있으면 렌더링하지 않음 (하지만 여유있게)
                    if (screenBottom < -100 || screenBottom > GAME_HEIGHT + 200) {
                      return null
                    }
                    return (
                      <div
                        key={`${direction}-${note.id}`}
                        className={`absolute w-20 h-20 ${directionColors[note.direction]} rounded-xl flex items-center justify-center text-4xl font-bold shadow-2xl border-2 border-white/20`}
                        style={{
                          bottom: `${screenBottom}px`,
                          left: "50%",
                          transform: "translateX(-50%)",
                          zIndex: 10,
                          pointerEvents: "none",
                        }}
                      >
                        {directionEmojis[note.direction]}
                      </div>
                    )
                  })
                  .filter((element) => element !== null)}

                {/* 키 표시 (하단) - 애니메이션 */}
                <div
                  className={`absolute bottom-8 w-24 h-24 ${directionColors[direction]} rounded-xl flex items-center justify-center text-5xl font-bold shadow-2xl border-4 transition-all ${
                    pressedKeys.has(directionKeys[direction])
                      ? "border-cyan-400 scale-125 shadow-cyan-400/50 animate-pulse"
                      : "border-transparent hover:scale-110"
                  }`}
                  style={{
                    left: "50%",
                    transform: "translateX(-50%)",
                  }}
                >
                  {directionEmojis[direction]}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 컨트롤 */}
      <div className="flex gap-4 items-center">
        {!isPlaying ? (
          <Button onClick={startGame} className="cyber-button text-lg px-8 py-6 animate-pulse">
            🎵 게임 시작
          </Button>
        ) : (
          <Button onClick={stopGame} className="cyber-button-outline text-lg px-8 py-6">
            ⏸️ 게임 중지
          </Button>
        )}
      </div>

      {/* 조작법 및 설명 */}
      <div className="text-center text-cyan-300/80 font-mono text-sm space-y-3 max-w-2xl">
        <div className="bg-cyan-900/20 border border-cyan-500/30 rounded-lg p-4 space-y-2">
          <p className="text-cyan-400 font-bold text-base">🎮 조작법</p>
          <p>화살표 키(← ↑ ↓ →)를 사용하여 노트를 맞추세요!</p>
          <p>노트가 하단의 노란색 히트 존에 도달했을 때 키를 누르세요!</p>
        </div>
        <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-4 space-y-2">
          <p className="text-purple-400 font-bold text-base">⭐ 판정 기준</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="text-yellow-400">
              <span className="font-bold">Perfect (완벽):</span> 100점 - 노란색 히트 존 정중앙
            </div>
            <div className="text-green-400">
              <span className="font-bold">Great (좋음):</span> 80점 - 히트 존 근처
            </div>
            <div className="text-blue-400">
              <span className="font-bold">Good (괜찮음):</span> 50점 - 히트 존 주변
            </div>
            <div className="text-red-400">
              <span className="font-bold">Miss (놓침):</span> 0점 - 타이밍이 안 맞음
            </div>
          </div>
          <p className="text-cyan-300/70 text-xs mt-2">
            💡 노트가 노란색 히트 존에 정확히 닿을 때 키를 누르면 Perfect!
          </p>
        </div>
      </div>
    </div>
  )
}
