import { NextResponse } from "next/server"
import { generateText } from "ai"

export async function POST(request: Request) {
  try {
    const { imageData, fileName } = await request.json()

    if (!imageData || typeof imageData !== "string") {
      return NextResponse.json({ success: false, error: "이미지 데이터가 필요합니다." }, { status: 400 })
    }

    const summaryPrompt = `사용자가 이미지를 업로드했습니다. 이미지의 주요 내용을 한국어로 간결하게 요약해 주세요.
가능하다면 항목별로 정리하고, 중요한 키워드를 포함해 주세요.
이미지는 수업 필기나 학습자료일 수 있습니다.
파일명: ${fileName || "알 수 없음"}`

    const { text } = await generateText({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            { type: "input_text", text: summaryPrompt },
            { type: "input_image", image_url: imageData },
          ],
        },
      ],
    })

    return NextResponse.json({ success: true, summary: text.trim() })
  } catch (error) {
    console.error("Image summary error", error)
    return NextResponse.json(
      { success: false, error: "이미지를 요약하는 중 문제가 발생했습니다." },
      { status: 500 }
    )
  }
}
