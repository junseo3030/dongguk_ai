"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import CircuitBackground from "@/components/circuit-background"
import { Users, Activity, AlertTriangle, Trash2, LogOut, Shield, MinusCircle, Music, Settings } from "lucide-react"

interface User {
  username: string
  password: string
  warnings: number
  agreed: boolean
}

interface LoginLog {
  username: string
  timestamp: string
  ip: string
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [logs, setLogs] = useState<LoginLog[]>([])
  const [bgMusicType, setBgMusicType] = useState<"default" | "energetic" | "calm" | "cyber">("default")
  const [systemMessage, setSystemMessage] = useState("")
  const router = useRouter()

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser !== "admin") {
      router.push("/")
      return
    }

    loadData()
  }, [router])

  const loadData = () => {
    const usersData = JSON.parse(localStorage.getItem("users") || "[]")
    const logsData = JSON.parse(localStorage.getItem("loginLogs") || "[]")
    setUsers(usersData)
    setLogs(logsData.reverse())
    
    // 관리자 설정 로드
    fetch("/api/admin/control")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setBgMusicType(data.data.backgroundMusic || "default")
          setSystemMessage(data.data.systemMessage || "")
        }
      })
  }

  const updateBackgroundMusic = async (type: "default" | "energetic" | "calm" | "cyber") => {
    await fetch("/api/admin/control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "setBackgroundMusic", value: type }),
    })
    setBgMusicType(type)
  }

  const updateSystemMessage = async () => {
    await fetch("/api/admin/control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "setSystemMessage", value: systemMessage }),
    })
  }

  const addWarning = (username: string) => {
    const updatedUsers = users.map((user) => {
      if (user.username === username) {
        return { ...user, warnings: (user.warnings || 0) + 1 }
      }
      return user
    })
    setUsers(updatedUsers)
    localStorage.setItem("users", JSON.stringify(updatedUsers))
  }

  const removeWarning = (username: string) => {
    const updatedUsers = users.map((user) => {
      if (user.username === username && (user.warnings || 0) > 0) {
        return { ...user, warnings: (user.warnings || 0) - 1 }
      }
      return user
    })
    setUsers(updatedUsers)
    localStorage.setItem("users", JSON.stringify(updatedUsers))
  }

  const deleteUser = (username: string) => {
    if (confirm(`"${username}" 사용자를 삭제하시겠습니까?`)) {
      const updatedUsers = users.filter((user) => user.username !== username)
      setUsers(updatedUsers)
      localStorage.setItem("users", JSON.stringify(updatedUsers))
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("currentUser")
    router.push("/")
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#000814]">
      <CircuitBackground />

      <div className="relative z-10 max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-cyan-400" />
            <div>
              <h1 className="text-4xl font-black text-cyan-400 neon-text-blue">관리자 패널</h1>
              <p className="text-cyan-400/60 font-mono text-sm mt-1">ADMIN CONTROL PANEL</p>
            </div>
          </div>
          <Button onClick={handleLogout} className="cyber-button-outline">
            <LogOut className="w-4 h-4 mr-2" />
            로그아웃
          </Button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="cyber-card">
            <div className="cyber-card-inner p-6">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-cyan-400" />
                <div>
                  <p className="text-cyan-400/60 text-sm font-mono">총 사용자</p>
                  <p className="text-3xl font-bold text-cyan-400">{users.length}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="cyber-card">
            <div className="cyber-card-inner p-6">
              <div className="flex items-center gap-3">
                <Activity className="w-8 h-8 text-cyan-400" />
                <div>
                  <p className="text-cyan-400/60 text-sm font-mono">로그인 기록</p>
                  <p className="text-3xl font-bold text-cyan-400">{logs.length}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="cyber-card">
            <div className="cyber-card-inner p-6">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-8 h-8 text-red-400" />
                <div>
                  <p className="text-red-400/60 text-sm font-mono">경고 사용자</p>
                  <p className="text-3xl font-bold text-red-400">{users.filter((u) => (u.warnings || 0) > 0).length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="cyber-card mb-8">
          <div className="cyber-card-inner p-6">
            <h2 className="text-2xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
              <Users className="w-6 h-6" />
              사용자 관리
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-cyan-500/30">
                    <th className="text-left py-3 px-4 text-cyan-400 font-mono text-sm">사용자명</th>
                    <th className="text-left py-3 px-4 text-cyan-400 font-mono text-sm">비밀번호</th>
                    <th className="text-left py-3 px-4 text-cyan-400 font-mono text-sm">경고</th>
                    <th className="text-left py-3 px-4 text-cyan-400 font-mono text-sm">약관동의</th>
                    <th className="text-right py-3 px-4 text-cyan-400 font-mono text-sm">작업</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.username} className="border-b border-cyan-500/10 hover:bg-cyan-500/5">
                      <td className="py-3 px-4 text-cyan-100 font-mono text-sm">{user.username}</td>
                      <td className="py-3 px-4 text-cyan-100/60 font-mono text-sm">••••••</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded text-xs font-mono ${
                            (user.warnings || 0) >= 3
                              ? "bg-red-500/20 text-red-400"
                              : (user.warnings || 0) > 0
                                ? "bg-yellow-500/20 text-yellow-400"
                                : "bg-green-500/20 text-green-400"
                          }`}
                        >
                          {user.warnings || 0}/3
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs font-mono ${user.agreed ? "text-green-400" : "text-red-400"}`}>
                          {user.agreed ? "✓ 동의" : "✗ 미동의"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            onClick={() => addWarning(user.username)}
                            className="cyber-button-outline h-8 px-3 text-xs"
                          >
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            경고
                          </Button>
                          <Button
                            onClick={() => removeWarning(user.username)}
                            disabled={(user.warnings || 0) === 0}
                            className="cyber-button-outline h-8 px-3 text-xs hover:border-green-500 hover:text-green-500 disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <MinusCircle className="w-3 h-3 mr-1" />
                            경고 제거
                          </Button>
                          <Button
                            onClick={() => deleteUser(user.username)}
                            className="cyber-button-outline h-8 px-3 text-xs hover:border-red-500 hover:text-red-500"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* System Control */}
        <div className="cyber-card mb-8">
          <div className="cyber-card-inner p-6">
            <h2 className="text-2xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
              <Settings className="w-6 h-6" />
              시스템 제어
            </h2>
            
            <div className="space-y-6">
              {/* 배경음악 설정 */}
              <div>
                <label className="block text-cyan-400 text-sm font-mono mb-2 flex items-center gap-2">
                  <Music className="w-4 h-4" />
                  배경음악 타입
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  <Button
                    onClick={() => updateBackgroundMusic("default")}
                    className={`cyber-button-outline ${bgMusicType === "default" ? "bg-cyan-500/20 border-cyan-400" : ""}`}
                  >
                    기본
                  </Button>
                  <Button
                    onClick={() => updateBackgroundMusic("energetic")}
                    className={`cyber-button-outline ${bgMusicType === "energetic" ? "bg-cyan-500/20 border-cyan-400" : ""}`}
                  >
                    활기찬
                  </Button>
                  <Button
                    onClick={() => updateBackgroundMusic("calm")}
                    className={`cyber-button-outline ${bgMusicType === "calm" ? "bg-cyan-500/20 border-cyan-400" : ""}`}
                  >
                    차분한
                  </Button>
                  <Button
                    onClick={() => updateBackgroundMusic("cyber")}
                    className={`cyber-button-outline ${bgMusicType === "cyber" ? "bg-cyan-500/20 border-cyan-400" : ""}`}
                  >
                    사이버
                  </Button>
                </div>
              </div>

              {/* 시스템 메시지 */}
              <div>
                <label className="block text-cyan-400 text-sm font-mono mb-2">시스템 메시지</label>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={systemMessage}
                    onChange={(e) => setSystemMessage(e.target.value)}
                    placeholder="시스템 메시지 입력..."
                    className="cyber-input flex-1"
                  />
                  <Button onClick={updateSystemMessage} className="cyber-button">
                    저장
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Login Logs */}
        <div className="cyber-card">
          <div className="cyber-card-inner p-6">
            <h2 className="text-2xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
              <Activity className="w-6 h-6" />
              로그인 기록
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {logs.map((log, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-cyan-500/5 border border-cyan-500/20 rounded flex items-center justify-between"
                >
                  <div>
                    <p className="text-cyan-300 font-mono text-sm">{log.username}</p>
                    <p className="text-cyan-400/40 text-xs">{new Date(log.timestamp).toLocaleString("ko-KR")}</p>
                  </div>
                  <p className="text-cyan-400/60 text-xs font-mono">IP: {log.ip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
