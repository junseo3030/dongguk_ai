"use client"

import { useEffect, useRef } from "react"
import { soundEffects } from "@/lib/sounds"

export default function MurasakiPortalPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    soundEffects.playSuccess()
    const closeTimer = setTimeout(() => {
      window.close()
    }, 7500)

    return () => {
      clearTimeout(closeTimer)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    const shards: {
      x: number
      y: number
      vx: number
      vy: number
      rotation: number
      vr: number
      scale: number
      opacity: number
      delay: number
    }[] = []

    const shardCount = 120

    for (let i = 0; i < shardCount; i++) {
      const angle = (Math.random() * Math.PI * 2) % (Math.PI * 2)
      const speed = Math.random() * 7 + 3
      shards.push({
        x: width / 2,
        y: height / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 2,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        scale: Math.random() * 0.6 + 0.3,
        opacity: 0,
        delay: 350 + Math.random() * 120,
      })
    }

    let start: number | null = null
    let animationFrameId: number

    const gravity = 0.16
    const friction = 0.985

    const drawShard = (shard: typeof shards[number]) => {
      ctx.save()
      ctx.translate(shard.x, shard.y)
      ctx.rotate(shard.rotation)
      ctx.globalAlpha = shard.opacity

      const shardWidth = 18 * shard.scale
      const shardHeight = 38 * shard.scale

      const gradient = ctx.createLinearGradient(-shardWidth / 2, -shardHeight / 2, shardWidth / 2, shardHeight / 2)
      gradient.addColorStop(0, "rgba(255, 255, 255, 0.55)")
      gradient.addColorStop(0.5, "rgba(180, 210, 255, 0.35)")
      gradient.addColorStop(1, "rgba(130, 80, 255, 0.45)")

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.moveTo(-shardWidth / 2, shardHeight / 2)
      ctx.lineTo(0, -shardHeight / 2)
      ctx.lineTo(shardWidth / 2, shardHeight / 3)
      ctx.closePath()
      ctx.fill()

      ctx.restore()
    }

    const animate = (timestamp: number) => {
      if (start === null) start = timestamp
      const elapsed = timestamp - start

      ctx.clearRect(0, 0, width, height)

      shards.forEach((shard) => {
        const t = elapsed - shard.delay
        if (t < 0) return
        const progress = Math.min(t / 3200, 1)

        shard.opacity = Math.min(progress * 2, 0.9)
        shard.x += shard.vx
        shard.y += shard.vy
        shard.vx *= friction
        shard.vy = shard.vy * friction + gravity
        shard.rotation += shard.vr

        drawShard(shard)
      })

      animationFrameId = requestAnimationFrame(animate)
    }

    animationFrameId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div className="murasaki-portal-body">
      <div className="murasaki-portal-sky"></div>
      <div className="murasaki-portal-stars"></div>
      <div className="murasaki-portal-stage">
        <div className="murasaki-portal-grid"></div>
        <div className="murasaki-portal-horizon"></div>
        <div className="murasaki-portal-sphere murasaki-portal-sphere-blue"></div>
        <div className="murasaki-portal-sphere murasaki-portal-sphere-red"></div>
        <div className="murasaki-portal-core"></div>
        <div className="murasaki-portal-core-glow"></div>
        <div className="murasaki-portal-ring"></div>
        <div className="murasaki-portal-ring murasaki-portal-ring-secondary"></div>
        <div className="murasaki-portal-particles"></div>
        <div className="murasaki-portal-impact"></div>
        <div className="murasaki-portal-fragments"></div>
        <div className="murasaki-portal-shockfront"></div>
        <div className="murasaki-portal-cracks"></div>
        <div className="murasaki-portal-glass"></div>
        <div className="murasaki-portal-shards-layer murasaki-portal-shards-layer-a"></div>
        <div className="murasaki-portal-shards-layer murasaki-portal-shards-layer-b"></div>
        <div className="murasaki-portal-shards-layer murasaki-portal-shards-layer-c"></div>
        <canvas ref={canvasRef} className="murasaki-portal-shard-canvas" width="1400" height="900"></canvas>
        <div className="murasaki-portal-screen-split"></div>
      </div>
      <div className="murasaki-portal-title">무&nbsp;라&nbsp;사&nbsp;키</div>
      <button className="murasaki-portal-close" onClick={() => window.close()}>
        창 닫기
      </button>
    </div>
  )
}

