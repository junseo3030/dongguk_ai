import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch("https://dongguk.sen.ms.kr/75702/subMenu.do", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    })
    const html = await response.text()

    const mealData = extractMealData(html)

    return NextResponse.json({ success: true, data: mealData })
  } catch (error) {
    return NextResponse.json({ success: false, error: "급식 정보를 가져올 수 없습니다." }, { status: 500 })
  }
}

function extractMealData(html: string) {
  // Parse HTML to extract meal information
  const today = new Date()
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`

  // Simple regex to find meal content
  const mealMatch = html.match(/<div[^>]*class="[^"]*meal[^"]*"[^>]*>([\s\S]*?)<\/div>/i)

  if (mealMatch) {
    const content = mealMatch[1]
      .replace(/<[^>]+>/g, "\n")
      .replace(/&nbsp;/g, " ")
      .trim()
    return {
      date: dateStr,
      meals: content,
    }
  }

  return {
    date: dateStr,
    meals:
      "급식 정보를 불러올 수 없습니다. 학교 홈페이지를 확인해주세요.\n\nhttps://dongguk.sen.ms.kr/75702/subMenu.do",
  }
}
