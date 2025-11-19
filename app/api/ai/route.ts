export async function POST(req: Request) {
  try {
    const { message } = await req.json()

    // Groq API 사용 (무료, 빠름)
    const apiKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY

    if (!apiKey) {
      return Response.json(
        { response: "API 키가 설정되지 않았습니다. 환경 변수 GROQ_API_KEY를 설정해주세요.\n\nGroq API 키 발급: https://console.groq.com/keys" },
        { status: 500 }
      )
    }

    // Groq API 사용 시도 (무료) - GROQ_API_KEY가 있을 때만
    let response
    if (process.env.GROQ_API_KEY) {
      const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant", // 더 안정적인 모델
          messages: [
            {
              role: "system",
              content: `당신은 동국대학교사범부속중학교(동대부중)의 AI 도우미입니다. 
      
학교 정보:
- 학교 홈페이지: https://dongguk.sen.ms.kr
- 급식 정보: https://dongguk.sen.ms.kr/75702/subMenu.do
- 학사일정: https://dongguk.sen.ms.kr/75703/subMenu.do
- 위치: 서울 동대문구 장안벚꽃로 201 (장안동)
- 전화: 02-6716-1700

친절하고 도움이 되는 답변을 한국어로 제공해주세요. 급식이나 학사일정에 대한 질문이라면 위 홈페이지 링크를 안내해주세요.`,
            },
            {
              role: "user",
              content: message,
            },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
      })
      response = groqResponse
    }

    // Groq가 실패하거나 없으면 OpenAI로 폴백
    if (!response || (!response.ok && process.env.OPENAI_API_KEY)) {
      response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: `당신은 동국대학교사범부속중학교(동대부중)의 AI 도우미입니다. 

학교 정보:
- 학교 홈페이지: https://dongguk.sen.ms.kr
- 급식 정보: https://dongguk.sen.ms.kr/75702/subMenu.do
- 학사일정: https://dongguk.sen.ms.kr/75703/subMenu.do
- 위치: 서울 동대문구 장안벚꽃로 201 (장안동)
- 전화: 02-6716-1700

친절하고 도움이 되는 답변을 한국어로 제공해주세요. 급식이나 학사일정에 대한 질문이라면 위 홈페이지 링크를 안내해주세요.`,
            },
            {
              role: "user",
              content: message,
            },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
      })
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error("API Error:", errorData)
      
      // Too Many Requests 오류 처리
      if (response.status === 429) {
        return Response.json(
          { 
            response: "⚠️ API 요청 한도에 도달했습니다. 잠시 후 다시 시도해주세요.\n\n(일반적으로 1분 정도 기다리시면 다시 사용할 수 있습니다.)" 
          },
          { status: 429 }
        )
      }
      
      // Unauthorized 오류 처리
      if (response.status === 401) {
        return Response.json(
          { 
            response: "⚠️ API 키가 유효하지 않습니다. Groq API 키를 확인해주세요.\n\nGroq API 키 발급: https://console.groq.com/keys" 
          },
          { status: 401 }
        )
      }
      
      // Bad Request 오류 처리
      if (response.status === 400) {
        const errorMsg = errorData?.error?.message || "요청 형식이 잘못되었습니다."
        return Response.json(
          { 
            response: `⚠️ 요청 오류: ${errorMsg}\n\nGroq API 키가 올바른지 확인해주세요.` 
          },
          { status: 400 }
        )
      }
      
      return Response.json(
        { response: `AI 응답 중 오류가 발생했습니다: ${response.statusText}\n\n상세: ${JSON.stringify(errorData)}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    const aiResponse = data.choices?.[0]?.message?.content || "응답을 생성할 수 없습니다."

    return Response.json({ response: aiResponse })
  } catch (error) {
    console.error("AI Error:", error)
    return Response.json(
      { response: `AI 응답 중 오류가 발생했습니다: ${error instanceof Error ? error.message : "알 수 없는 오류"}` },
      { status: 500 }
    )
  }
}
