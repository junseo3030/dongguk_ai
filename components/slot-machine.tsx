"use client"

import { useState, useEffect } from "react"
import { soundEffects } from "@/lib/sounds"

interface SlotMachineProps {
  onComplete: () => void
}

export default function SlotMachine({ onComplete }: SlotMachineProps) {
  const [reel1, setReel1] = useState<number[]>([])
  const [reel2, setReel2] = useState<number[]>([])
  const [reel3, setReel3] = useState<number[]>([])
  const [isSpinning, setIsSpinning] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [finalResult, setFinalResult] = useState<number[]>([0, 0, 0])

  const symbols = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] // 0-9 숫자

  useEffect(() => {
    // 초기화: 각 릴에 20개의 심볼 생성
    const initReels = () => {
      const createReel = () => {
        const reel: number[] = []
        for (let i = 0; i < 20; i++) {
          reel.push(Math.floor(Math.random() * symbols.length))
        }
        return reel
      }
      setReel1(createReel())
      setReel2(createReel())
      setReel3(createReel())
    }

    initReels()
    setIsSpinning(true)
    setShowResult(false)

    // 스핀 애니메이션
    const spinInterval = setInterval(() => {
      setReel1((prev) => {
        const newReel = [...prev]
        newReel.push(Math.floor(Math.random() * symbols.length))
        return newReel.slice(-20)
      })
      setReel2((prev) => {
        const newReel = [...prev]
        newReel.push(Math.floor(Math.random() * symbols.length))
        return newReel.slice(-20)
      })
      setReel3((prev) => {
        const newReel = [...prev]
        newReel.push(Math.floor(Math.random() * symbols.length))
        return newReel.slice(-20)
      })
    }, 50)

    // 2초 후 잭팟 결과
    setTimeout(() => {
      clearInterval(spinInterval)
      const jackpot = [7, 7, 7]
      setFinalResult(jackpot)
      setReel1([...Array(19).fill(0), 7])
      setReel2([...Array(19).fill(0), 7])
      setReel3([...Array(19).fill(0), 7])
      setIsSpinning(false)
      setShowResult(true)
      soundEffects.playSuccess()
      
      // 잭팟 사운드 효과
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          soundEffects.playSuccess()
        }, i * 200)
      }

      setTimeout(() => {
        setShowResult(false)
        onComplete()
      }, 4000)
    }, 2000)

    return () => clearInterval(spinInterval)
  }, [onComplete])

  const Reel = ({ reel, isSpinning: spinning }: { reel: number[], isSpinning: boolean }) => {
    const [position, setPosition] = useState(0)
    const reelHeight = 96 // 각 심볼 높이

    useEffect(() => {
      if (spinning) {
        const interval = setInterval(() => {
          setPosition((prev) => prev + reelHeight)
        }, 50)
        return () => clearInterval(interval)
      } else {
        // 최종 위치로 이동 (마지막 심볼이 중앙에 오도록)
        // 보이는 높이는 h-72 = 288px, 중앙은 144px
        // 마지막 심볼(인덱스 reel.length - 1)의 상단 위치 = (reel.length - 1) * reelHeight
        // 마지막 심볼의 중앙 위치 = (reel.length - 1) * reelHeight + reelHeight/2
        // 중앙 하이라이트(144px)에 맞추려면:
        const lastSymbolCenter = (reel.length - 1) * reelHeight + reelHeight / 2
        const centerLine = 144 // h-72의 중앙
        setPosition(lastSymbolCenter - centerLine)
      }
    }, [spinning, reel.length, reelHeight])

    return (
      <div className="relative h-72 overflow-hidden bg-gradient-to-b from-cyan-900/30 to-blue-900/30 border-2 border-cyan-400/50 rounded-lg" style={{ boxShadow: "inset 0 0 30px rgba(0, 217, 255, 0.2)" }}>
        <div
          className="absolute w-full"
          style={{
            transform: `translateY(-${position}px)`,
            transition: spinning ? "none" : "transform 0.5s ease-out",
          }}
        >
          {reel.map((symbol, idx) => (
            <div
              key={idx}
              className="h-24 flex items-center justify-center text-7xl font-black text-cyan-400 border-b border-cyan-500/20"
              style={{
                textShadow: "0 0 20px rgba(0, 217, 255, 0.8)",
                lineHeight: "96px",
              }}
            >
              {symbol}
            </div>
          ))}
        </div>
        {/* 중앙 하이라이트 */}
        <div className="absolute top-1/2 left-0 right-0 h-24 border-t-2 border-b-2 border-yellow-400/50 bg-yellow-400/10 pointer-events-none z-10" style={{ transform: "translateY(-50%)" }}></div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md">
      <div className="cyber-card w-full max-w-4xl mx-4">
        <div className="cyber-card-inner p-8">
          <h2 className="text-5xl font-black text-cyan-400 text-center mb-8 neon-text-blue animate-pulse">🎰 슬롯머신 🎰</h2>

          {/* Slot Machine */}
          <div className="relative bg-[#001a33] border-4 border-cyan-400 rounded-lg p-6 mb-6" style={{ boxShadow: "0 0 50px rgba(0, 217, 255, 0.5), inset 0 0 50px rgba(0, 217, 255, 0.1)" }}>
            <div className="grid grid-cols-3 gap-4">
              <Reel reel={reel1} isSpinning={isSpinning} />
              <Reel reel={reel2} isSpinning={isSpinning} />
              <Reel reel={reel3} isSpinning={isSpinning} />
            </div>

            {/* 상하 마스크 */}
            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#001a33] to-transparent pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#001a33] to-transparent pointer-events-none"></div>
          </div>

          {showResult && (
            <div className="text-center animate-scale-in">
              <div className="text-8xl mb-4 animate-bounce">🎉</div>
              <h3 className="text-4xl font-black text-yellow-400 neon-text-blue mb-2 animate-pulse">
                777 JACKPOT! 🎰
              </h3>
              <p className="text-cyan-300 text-xl font-mono mb-2">축하합니다! 잭팟입니다!</p>
              <p className="text-cyan-400/60 text-sm font-mono">잠시 후 자동으로 닫힙니다...</p>
            </div>
          )}

          {isSpinning && (
            <div className="text-center">
              <p className="text-cyan-400/80 text-lg font-mono animate-pulse">🎰 스핀 중... 🎰</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

