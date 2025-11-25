import { NextResponse } from "next/server";
import { AIModelType } from "@/store/useAIConfigStore";
import { AI_MODEL_CONFIGS } from "@/config/ai";

export async function POST(req: Request) {
  try {
    // 1. 获取原始请求体文本
    const rawBody = await req.text();
    
    // 2. 安全解析JSON（处理可能的转义字符）
    let body;
    try {
      body = JSON.parse(rawBody);
    } catch (e) {
      throw new Error(`非法JSON格式: ${e}`);
    }

    // 3. 对content字段进行二次解析（如果前端做了双重转义）
    let content;
    try {
      content = typeof body.content === 'string' ? JSON.parse(body.content) : body.content;
    } catch {
      content = body.content; // 如果未转义则直接使用
    }

    // 4. 验证必要字段
    if (!content || typeof content !== 'string') {
      throw new Error("content字段必须为有效字符串");
    }

    // 5. 清理内容中的非法字符（可选）
    // const sanitizedContent = content
    //   .replace(/<\/?[^>]+(>|$)/g, "") // 移除HTML标签
    //   .replace(/\n/g, "\\n"); // 转义换行符

    // 6. 调用AI处理
    const modelConfig = AI_MODEL_CONFIGS[body.modelType as AIModelType];
    const url = modelConfig.url(body.apiEndpoint);
    const effectiveApiKey = process.env.ARK_API_KEY || "";
    if (!effectiveApiKey) {
      return NextResponse.json({ error: "ARK_API_KEY is missing" }, { status: 500 });
    }
    
    const headers = modelConfig.headers(effectiveApiKey);
    
    // 根据模型类型和配置选择正确的模型ID
    const modelToUse = body.model || modelConfig.defaultModel;
    
    const requestBody = JSON.stringify({
      model: modelToUse,
      messages: [
        {
          role: "system",
          content: `你是专业简历优化顾问，现协助优化下述文本，提升其专业性与吸引力。
                    优化准则：
                    1. 采用专业术语与精准表达
                    2. 强化核心成就与技能的呈现
                    3. 保持内容简洁、逻辑清晰
                    4. 使用主动语态增强说服力
                    5. 确保原始信息完整无遗漏
                    6. 严格遵循输入格式要求
                    请直接输出优化后的文本，无需附加解释或其他内容。`
        },
        {
          role: "user",
          content: content // 使用从请求体中解析出的原始content
        }
      ]
    });
    console.log("[Polish] fetch url:", url);
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: requestBody
    });

    // 检查响应状态码
    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`[Polish] API Error: ${response.status}`, errorBody);
      throw new Error(`API request failed with status ${response.status}`);
    }

    const encoder = new TextEncoder();

    // 尝试读取整个响应体
    let responseBodyText = await response.text();

    

    try {
      const data = JSON.parse(responseBodyText);
      let assistantContent = data.choices?.[0]?.message?.content;

      

      if (assistantContent) {
        console.log("[Polish] Extracted content from full JSON:", assistantContent);
        // 将提取到的内容作为单个块发送
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(encoder.encode(assistantContent));
            controller.close();
          }
        });
        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream", // 保持SSE类型，即使只有一个数据块
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        });
      } else {
        console.error("[Polish] No content found in JSON response:", data);
        throw new Error("No content found in response");
      }
    } catch (e) {
      console.error("[Polish] Error parsing JSON response:", e, "Response text:", responseBodyText);
      throw new Error("Error parsing JSON response");
    }

  } catch (e) {
    console.error("API处理失败:", e);
    if (e instanceof Error) {
      console.error("[Polish] error stack:", e.stack);
    }
    return NextResponse.json(
      { error: "Failed to polish content" },
      { status: 500 }
    );
  }
}
