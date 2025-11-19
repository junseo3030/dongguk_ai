"use client"

import { useState, useRef, useEffect } from "react"

export default function Cube3D() {
  const [rotation, setRotation] = useState({ x: -20, y: 45 })
  const [isDragging, setIsDragging] = useState(false)
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 })
  const [lastTouchPos, setLastTouchPos] = useState({ x: 0, y: 0 })
  const [isAutoRotating, setIsAutoRotating] = useState(true)
  const cubeRef = useRef<HTMLDivElement>(null)
  const autoRotateRef = useRef<number>()

  useEffect(() => {
    if (isAutoRotating && !isDragging) {
      autoRotateRef.current = window.setInterval(() => {
        setRotation((prev) => ({
          x: prev.x,
          y: prev.y + 0.5,
        }))
      }, 16) // ~60fps
    } else {
      if (autoRotateRef.current) {
        clearInterval(autoRotateRef.current)
      }
    }

    return () => {
      if (autoRotateRef.current) {
        clearInterval(autoRotateRef.current)
      }
    }
  }, [isAutoRotating, isDragging])

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    setIsAutoRotating(false)
    setLastMousePos({ x: e.clientX, y: e.clientY })
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return

    const deltaX = e.clientX - lastMousePos.x
    const deltaY = e.clientY - lastMousePos.y

    setRotation((prev) => ({
      x: Math.max(-90, Math.min(90, prev.x - deltaY * 0.5)),
      y: prev.y + deltaX * 0.5,
    }))

    setLastMousePos({ x: e.clientX, y: e.clientY })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    setTimeout(() => setIsAutoRotating(true), 2000) // 2초 후 자동 회전 재개
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true)
    setIsAutoRotating(false)
    const touch = e.touches[0]
    setLastTouchPos({ x: touch.clientX, y: touch.clientY })
  }

  const handleTouchMove = (e: globalThis.TouchEvent) => {
    if (!isDragging || e.touches.length === 0) return
    e.preventDefault()

    const touch = e.touches[0]
    const deltaX = touch.clientX - lastTouchPos.x
    const deltaY = touch.clientY - lastTouchPos.y

    setRotation((prev) => ({
      x: Math.max(-90, Math.min(90, prev.x - deltaY * 0.5)),
      y: prev.y + deltaX * 0.5,
    }))

    setLastTouchPos({ x: touch.clientX, y: touch.clientY })
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    setTimeout(() => setIsAutoRotating(true), 2000)
  }

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.addEventListener("touchmove", handleTouchMove)
      document.addEventListener("touchend", handleTouchEnd)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.removeEventListener("touchmove", handleTouchMove)
      document.removeEventListener("touchend", handleTouchEnd)
    }
  }, [isDragging, lastMousePos, lastTouchPos])

  const handleDoubleClick = () => {
    setRotation({ x: -20, y: 45 })
    setIsAutoRotating(true)
  }

  const cubeSize = 150 // 기본 크기
  const halfSize = cubeSize / 2

  return (
    <div className="relative w-full h-full flex items-center justify-center perspective-1000">
      <div
        ref={cubeRef}
        className="relative preserve-3d cursor-grab active:cursor-grabbing"
        style={{
          width: `${cubeSize}px`,
          height: `${cubeSize}px`,
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transition: isDragging ? "none" : "transform 0.1s ease-out",
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onDoubleClick={handleDoubleClick}
      >
        {/* Front */}
        <div
          className="absolute bg-gradient-to-br from-cyan-500/90 to-blue-600/90 border-2 border-cyan-400"
          style={{
            width: `${cubeSize}px`,
            height: `${cubeSize}px`,
            transform: `translateZ(${halfSize}px)`,
            boxShadow: "inset 0 0 50px rgba(0, 217, 255, 0.4), 0 0 40px rgba(0, 217, 255, 0.6), 0 0 80px rgba(0, 217, 255, 0.3)",
            background: "linear-gradient(135deg, rgba(34, 211, 238, 0.9) 0%, rgba(59, 130, 246, 0.9) 100%)",
          }}
        ></div>

        {/* Back */}
        <div
          className="absolute bg-gradient-to-br from-purple-500/90 to-pink-600/90 border-2 border-purple-400"
          style={{
            width: `${cubeSize}px`,
            height: `${cubeSize}px`,
            transform: `translateZ(-${halfSize}px) rotateY(180deg)`,
            boxShadow: "inset 0 0 50px rgba(168, 85, 247, 0.4), 0 0 40px rgba(168, 85, 247, 0.6), 0 0 80px rgba(168, 85, 247, 0.3)",
            background: "linear-gradient(135deg, rgba(168, 85, 247, 0.9) 0%, rgba(236, 72, 153, 0.9) 100%)",
          }}
        ></div>

        {/* Right */}
        <div
          className="absolute bg-gradient-to-br from-blue-500/90 to-cyan-600/90 border-2 border-blue-400"
          style={{
            width: `${cubeSize}px`,
            height: `${cubeSize}px`,
            transform: `rotateY(90deg) translateZ(${halfSize}px)`,
            boxShadow: "inset 0 0 50px rgba(59, 130, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.6), 0 0 80px rgba(59, 130, 246, 0.3)",
            background: "linear-gradient(135deg, rgba(59, 130, 246, 0.9) 0%, rgba(34, 211, 238, 0.9) 100%)",
          }}
        ></div>

        {/* Left */}
        <div
          className="absolute bg-gradient-to-br from-pink-500/90 to-purple-600/90 border-2 border-pink-400"
          style={{
            width: `${cubeSize}px`,
            height: `${cubeSize}px`,
            transform: `rotateY(-90deg) translateZ(${halfSize}px)`,
            boxShadow: "inset 0 0 50px rgba(236, 72, 153, 0.4), 0 0 40px rgba(236, 72, 153, 0.6), 0 0 80px rgba(236, 72, 153, 0.3)",
            background: "linear-gradient(135deg, rgba(236, 72, 153, 0.9) 0%, rgba(168, 85, 247, 0.9) 100%)",
          }}
        ></div>

        {/* Top */}
        <div
          className="absolute bg-gradient-to-br from-cyan-400/90 to-purple-500/90 border-2 border-cyan-300"
          style={{
            width: `${cubeSize}px`,
            height: `${cubeSize}px`,
            transform: `rotateX(90deg) translateZ(${halfSize}px)`,
            boxShadow: "inset 0 0 50px rgba(0, 217, 255, 0.4), 0 0 40px rgba(0, 217, 255, 0.6), 0 0 80px rgba(0, 217, 255, 0.3)",
            background: "linear-gradient(135deg, rgba(34, 211, 238, 0.9) 0%, rgba(168, 85, 247, 0.9) 100%)",
          }}
        ></div>

        {/* Bottom */}
        <div
          className="absolute bg-gradient-to-br from-blue-600/90 to-pink-500/90 border-2 border-blue-500"
          style={{
            width: `${cubeSize}px`,
            height: `${cubeSize}px`,
            transform: `rotateX(-90deg) translateZ(${halfSize}px)`,
            boxShadow: "inset 0 0 50px rgba(59, 130, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.6), 0 0 80px rgba(59, 130, 246, 0.3)",
            background: "linear-gradient(135deg, rgba(59, 130, 246, 0.9) 0%, rgba(236, 72, 153, 0.9) 100%)",
          }}
        ></div>
      </div>

      {/* Instructions */}
      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-cyan-400/70 text-xs font-mono text-center whitespace-nowrap">
        <p className="mb-1">🖱️ 드래그: 회전</p>
        <p>🖱️ 더블클릭: 리셋</p>
      </div>
    </div>
  )
}

