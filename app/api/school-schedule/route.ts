import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch("https://dongguk.sen.ms.kr/75703/subMenu.do", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })
    const html = await response.text()

    const scheduleData = extractScheduleData(html)

    return NextResponse.json({ success: true, data: scheduleData })
  } catch (error) {
    return NextResponse.json({ success: false, error: "학사 일정을 가져올 수 없습니다." }, { status: 500 })
  }
}

function extractScheduleData(html: string) {
  const today = new Date()
  const monthStr = `${today.getFullYear()}년 ${today.getMonth() + 1}월`

  // Simple regex to find schedule content
  const scheduleMatch = html.match(/<div[^>]*class="[^"]*schedule[^"]*"[^>]*>([\s\S]*?)<\/div>/i)

  if (scheduleMatch) {
    const content = scheduleMatch[1]
      .replace(/<[^>]+>/g, "\n")
      .replace(/&nbsp;/g, " ")
      .trim()
    return {
      month: monthStr,
      events: content,
    }
  }

  return {
    month: monthStr,
    events:
      "학사 일정을 불러올 수 없습니다. 학교 홈페이지를 확인해주세요.\n\nhttps://dongguk.sen.ms.kr/75703/subMenu.do",
  }
}
