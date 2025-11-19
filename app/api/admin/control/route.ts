import { NextResponse } from "next/server"

// 간단한 인메모리 저장소 (실제로는 DB 사용 권장)
let adminSettings = {
  backgroundMusic: "default",
  systemMessage: "",
  maintenanceMode: false,
}

export async function GET() {
  return NextResponse.json({ success: true, data: adminSettings })
}

export async function POST(req: Request) {
  try {
    const { action, value } = await req.json()

    switch (action) {
      case "setBackgroundMusic":
        adminSettings.backgroundMusic = value
        break
      case "setSystemMessage":
        adminSettings.systemMessage = value
        break
      case "setMaintenanceMode":
        adminSettings.maintenanceMode = value
        break
      default:
        return NextResponse.json({ success: false, error: "Unknown action" }, { status: 400 })
    }

    return NextResponse.json({ success: true, data: adminSettings })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 })
  }
}

