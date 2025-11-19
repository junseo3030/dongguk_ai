export class SoundEffects {
  private audioContext: AudioContext | null = null
  private bgMusicGain: GainNode | null = null
  private bgOscillators: OscillatorNode[] = []
  private bgOscillatorGains: GainNode[] = []
  private bgMusicPatternInterval: number | null = null
  private bgMusicArpInterval: number | null = null
  private bgMusicMelodyInterval: number | null = null
  private bgMusicCheckInterval: number | null = null
  private isBgMusicPlaying = false

  constructor() {
    if (typeof window !== "undefined") {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
  }

  // Button click sound
  playClick() {
    if (!this.audioContext) return
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.value = 800
    oscillator.type = "sine"

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 0.1)
  }

  // Success sound
  playSuccess() {
    if (!this.audioContext) return
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.type = "sine"
    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5)

    // Play a chord
    oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime) // C5
    oscillator.frequency.setValueAtTime(659.25, this.audioContext.currentTime + 0.1) // E5
    oscillator.frequency.setValueAtTime(783.99, this.audioContext.currentTime + 0.2) // G5

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 0.5)
  }

  // Error sound
  playError() {
    if (!this.audioContext) return
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.value = 200
    oscillator.type = "sawtooth"

    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 0.3)
  }

  // Whoosh transition sound
  playWhoosh() {
    if (!this.audioContext) return
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.type = "sine"
    oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.5)

    gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 0.5)
  }

  // Command execution sound
  playCommand() {
    if (!this.audioContext) return
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    oscillator.frequency.value = 1200
    oscillator.type = "square"

    gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 0.15)
  }

  // Typing sound effect for keyboard input
  playTyping(key?: string) {
    if (!this.audioContext) return
    const oscillator = this.audioContext.createOscillator()
    const gainNode = this.audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(this.audioContext.destination)

    // Detect if the key is Korean (Hangul) or English
    const isKorean = key && /[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/.test(key)

    // Korean: higher, softer tone (800-900Hz)
    // English: lower, sharper tone (500-600Hz)
    oscillator.frequency.value = isKorean ? 850 + Math.random() * 50 : 550 + Math.random() * 50

    oscillator.type = isKorean ? "sine" : "triangle"

    gainNode.gain.setValueAtTime(0.08, this.audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05)

    oscillator.start(this.audioContext.currentTime)
    oscillator.stop(this.audioContext.currentTime + 0.05)
  }

  private currentMusicType: "default" | "energetic" | "calm" | "cyber" = "default"

  setBackgroundMusicType(type: "default" | "energetic" | "calm" | "cyber") {
    this.currentMusicType = type
    if (this.isBgMusicPlaying) {
      this.stopBackgroundMusic()
      this.startBackgroundMusic()
    }
  }

  startBackgroundMusic() {
    if (!this.audioContext) return

    // AudioContext가 suspended 상태면 resume 시도
    if (this.audioContext.state === "suspended") {
      this.audioContext.resume().catch(() => {
        // 사용자 상호작용이 필요할 수 있음
        console.log("AudioContext resume requires user interaction")
      })
    }

    // 이미 재생 중이면 중지 후 재시작
    if (this.isBgMusicPlaying) {
      this.stopBackgroundMusic()
    }

    this.isBgMusicPlaying = true
    this.bgMusicGain = this.audioContext.createGain()
    this.bgMusicGain.connect(this.audioContext.destination)
    this.bgMusicGain.gain.setValueAtTime(0.04, this.audioContext.currentTime)

    let oscillatorType: OscillatorType = "sine"

    const chordSequences: Record<"default" | "energetic" | "calm" | "cyber", number[][]> = {
      default: [
        [110, 146.83, 220, 261.63],
        [98, 130.81, 196, 246.94],
        [123.47, 164.81, 207.65, 261.63],
        [130.81, 174.61, 220, 293.66],
      ],
      energetic: [
        [196, 246.94, 293.66, 392],
        [220, 277.18, 329.63, 415.3],
        [246.94, 311.13, 369.99, 466.16],
        [220, 293.66, 349.23, 440],
      ],
      calm: [
        [82.41, 110, 164.81, 196],
        [87.31, 116.54, 174.61, 207.65],
        [98, 130.81, 196, 246.94],
        [92.5, 116.54, 174.61, 220],
      ],
      cyber: [
        [110, 138.59, 220, 311.13],
        [123.47, 155.56, 246.94, 349.23],
        [103.83, 138.59, 207.65, 311.13],
        [116.54, 146.83, 220, 329.63],
      ],
    }

    const sequence = chordSequences[this.currentMusicType]

    switch (this.currentMusicType) {
      case "energetic":
        oscillatorType = "square"
        break
      case "calm":
        oscillatorType = "sine"
        break
      case "cyber":
        oscillatorType = "sawtooth"
        break
      default:
        oscillatorType = "sine"
    }

    const createOscillators = () => {
      this.clearPatternIntervals()

      this.bgOscillators.forEach((osc) => {
        try {
          osc.stop()
        } catch (e) {
          // Ignore
        }
      })

      this.bgOscillators = []
      this.bgOscillatorGains = []

      sequence[0].forEach((freq, index) => {
        const oscillator = this.audioContext!.createOscillator()
        const oscillatorGain = this.audioContext!.createGain()

        oscillator.connect(oscillatorGain)
        oscillatorGain.connect(this.bgMusicGain!)

        oscillator.type = oscillatorType
        oscillator.frequency.value = freq
        oscillator.detune.value = (Math.random() - 0.5) * 12

        const baseGain = this.currentMusicType === "energetic" ? 0.06 : this.currentMusicType === "calm" ? 0.035 : 0.04
        oscillatorGain.gain.setValueAtTime(baseGain + index * 0.01, this.audioContext!.currentTime)

        oscillator.start()
        this.bgOscillators.push(oscillator)
        this.bgOscillatorGains.push(oscillatorGain)
      })

      this.applyMusicPattern(sequence)
    }

    createOscillators()

    // 주기적으로 oscillator 상태 확인 및 재생성 (필요시)
    if (this.bgMusicCheckInterval) {
      clearInterval(this.bgMusicCheckInterval)
    }

    this.bgMusicCheckInterval = window.setInterval(() => {
      if (!this.isBgMusicPlaying) {
        if (this.bgMusicCheckInterval) {
          clearInterval(this.bgMusicCheckInterval)
          this.bgMusicCheckInterval = null
        }
        return
      }

      if (this.audioContext!.state === "suspended") {
        this.audioContext!.resume().catch(() => {
          // ignore
        })
      }

      const allAlive = this.bgOscillators.every((osc) => {
        try {
          return osc.context.state !== "closed"
        } catch {
          return false
        }
      })

      if (!allAlive || this.bgOscillators.length === 0) {
        createOscillators()
      }
    }, 5000)

    // Add subtle pulsing effect
    this.pulseBgMusic()
  }

  private playMelodyNote(frequency: number, options?: { duration?: number; volume?: number; type?: OscillatorType }) {
    if (!this.audioContext || !this.bgMusicGain) return

    const duration = options?.duration ?? 1.8
    const volume = options?.volume ?? 0.035
    const type = options?.type ?? (this.currentMusicType === "calm" ? "sine" : "triangle")

    const osc = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()

    const now = this.audioContext.currentTime

    osc.type = type
    osc.frequency.setValueAtTime(frequency, now)
    osc.connect(gain)
    gain.connect(this.bgMusicGain)

    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.12)
    gain.gain.setTargetAtTime(0.0001, now + duration, 0.4)

    osc.start(now)
    osc.stop(now + duration + 0.8)

    osc.onended = () => {
      try {
        gain.disconnect()
        osc.disconnect()
      } catch (e) {
        // ignore
      }
    }
  }

  private applyMusicPattern(sequence: number[][]) {
    if (!this.audioContext || this.bgOscillators.length === 0) return

    this.clearPatternIntervals()

    let step = 0
    const totalSteps = sequence.length

    const updateChord = (index: number) => {
      const chord = sequence[index]
      const now = this.audioContext!.currentTime
      this.bgOscillators.forEach((osc, oscIndex) => {
        const targetFreq = chord[oscIndex % chord.length]
        osc.frequency.cancelScheduledValues(now)
        osc.frequency.linearRampToValueAtTime(targetFreq, now + 1.2)
      })

      if (this.currentMusicType === "calm") {
        const main = chord[chord.length - 1]
        this.playMelodyNote(main * 2, { duration: 3.2, volume: 0.02, type: "sine" })
      } else if (this.currentMusicType === "default") {
        const pick = chord[Math.floor(Math.random() * chord.length)]
        this.playMelodyNote(pick * 2, { duration: 1.6, volume: 0.03, type: "triangle" })
      }
    }

    updateChord(step)

    this.bgMusicPatternInterval = window.setInterval(() => {
      if (!this.isBgMusicPlaying || !this.audioContext) return
      step = (step + 1) % totalSteps
      updateChord(step)
    }, this.currentMusicType === "calm" ? 8000 : 5000)

    // Additional movement per style
    if (this.currentMusicType === "energetic") {
      this.bgMusicArpInterval = window.setInterval(() => {
        if (!this.audioContext || !this.isBgMusicPlaying) return
        const now = this.audioContext.currentTime
        const index = Math.floor(Math.random() * this.bgOscillatorGains.length)
        const gainNode = this.bgOscillatorGains[index]
        gainNode.gain.cancelScheduledValues(now)
        gainNode.gain.setValueAtTime(0.12, now)
        gainNode.gain.linearRampToValueAtTime(0.04, now + 0.25)
      }, 350)
    } else if (this.currentMusicType === "cyber") {
      this.bgMusicArpInterval = window.setInterval(() => {
        if (!this.audioContext || !this.isBgMusicPlaying) return
        const now = this.audioContext.currentTime
        this.bgOscillators.forEach((osc, idx) => {
          const mod = Math.sin((performance.now() / 400) + idx) * 20
          osc.detune.setTargetAtTime(mod, now, 0.4)
        })
      }, 200)
    } else if (this.currentMusicType === "calm") {
      this.bgMusicArpInterval = window.setInterval(() => {
        if (!this.audioContext || !this.isBgMusicPlaying) return
        const now = this.audioContext.currentTime
        this.bgOscillatorGains.forEach((gain, idx) => {
          const base = 0.03 + idx * 0.008
          const variation = Math.sin((performance.now() / 2000) + idx) * 0.01
          gain.gain.cancelScheduledValues(now)
          gain.gain.linearRampToValueAtTime(base + variation, now + 1.5)
        })
      }, 1500)

      this.bgMusicMelodyInterval = window.setInterval(() => {
        if (!this.audioContext || !this.isBgMusicPlaying) return
        const chord = sequence[Math.floor(Math.random() * sequence.length)]
        this.playMelodyNote(chord[0] * 2, { duration: 2.8, volume: 0.018, type: "sine" })
      }, 4200)
    } else {
      this.bgMusicMelodyInterval = window.setInterval(() => {
        if (!this.audioContext || !this.isBgMusicPlaying) return
        const chord = sequence[(step + Math.floor(Math.random() * totalSteps)) % totalSteps]
        const freq = chord[chord.length - 1] * (Math.random() > 0.6 ? 2.5 : 2)
        this.playMelodyNote(freq, { duration: 1.7, volume: 0.032, type: "triangle" })
      }, 2600)
    }
  }

  private clearPatternIntervals() {
    if (this.bgMusicPatternInterval) {
      clearInterval(this.bgMusicPatternInterval)
      this.bgMusicPatternInterval = null
    }
    if (this.bgMusicArpInterval) {
      clearInterval(this.bgMusicArpInterval)
      this.bgMusicArpInterval = null
    }
    if (this.bgMusicMelodyInterval) {
      clearInterval(this.bgMusicMelodyInterval)
      this.bgMusicMelodyInterval = null
    }
  }

  private pulseBgMusic() {
    if (!this.audioContext || !this.bgMusicGain || !this.isBgMusicPlaying) return

    const pulseInterval = 4 // 4 seconds per pulse
    const startTime = this.audioContext.currentTime

    const pulse = () => {
      if (!this.isBgMusicPlaying) return

      this.bgMusicGain!.gain.cancelScheduledValues(this.audioContext!.currentTime)
      this.bgMusicGain!.gain.setValueAtTime(0.05, this.audioContext!.currentTime)
      this.bgMusicGain!.gain.linearRampToValueAtTime(0.08, this.audioContext!.currentTime + pulseInterval / 2)
      this.bgMusicGain!.gain.linearRampToValueAtTime(0.05, this.audioContext!.currentTime + pulseInterval)

      setTimeout(pulse, pulseInterval * 1000)
    }

    pulse()
  }

  stopBackgroundMusic() {
    if (!this.audioContext || !this.isBgMusicPlaying) return

    this.isBgMusicPlaying = false

    this.clearPatternIntervals()
    if (this.bgMusicCheckInterval) {
      clearInterval(this.bgMusicCheckInterval)
      this.bgMusicCheckInterval = null
    }

    const oscillatorsToStop = this.bgOscillators
    const gainsToRelease = this.bgOscillatorGains
    this.bgOscillators = []
    this.bgOscillatorGains = []

    // Fade out
    if (this.bgMusicGain) {
      this.bgMusicGain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 1)
    }

    // Stop all oscillators
    setTimeout(() => {
      oscillatorsToStop.forEach((osc) => {
        try {
          osc.stop()
        } catch (e) {
          // Ignore if already stopped
        }
      })
      gainsToRelease.forEach((gain) => {
        try {
          gain.disconnect()
        } catch (e) {
          // Ignore
        }
      })
    }, 1000)
  }

  toggleBackgroundMusic() {
    if (this.isBgMusicPlaying) {
      this.stopBackgroundMusic()
    } else {
      this.startBackgroundMusic()
    }
    return this.isBgMusicPlaying
  }

  isBackgroundMusicPlaying() {
    return this.isBgMusicPlaying
  }
}

export const soundEffects = new SoundEffects()
