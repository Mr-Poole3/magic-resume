import { NextResponse } from "next/server";
import { AIModelType } from "@/store/useAIConfigStore";
import { AI_MODEL_CONFIGS } from "@/config/ai";

// 过滤掉DeepSeek-R1返回内容中的<think>标签内容
function filterThinkContent(content: string): string {
  // 查找并移除<think>...</think>标签内的内容
  return content.replace(/<think>([\s\S]*?)<\/think>/g, '').trim();
}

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
    
    // 如果是DeepSeek模型且配置了固定API密钥，则使用固定密钥
    const effectiveApiKey = body.modelType === "deepseek" && modelConfig.useFixedApiKey
      ? modelConfig.fixedApiKey
      : body.apiKey;
    
    const headers = modelConfig.headers(effectiveApiKey);
    
    // 根据模型类型和配置选择正确的模型ID
    const modelToUse = 
      body.modelType === "deepseek" && body.model 
        ? body.model // 使用用户选择的DeepSeek模型
        : modelConfig.defaultModel;
    
    const requestBody = JSON.stringify({
      model: modelToUse,
      messages: [
        {
          role: "system",
          content: `你是一个专业的简历优化助手。请帮助优化以下文本，使其更加专业和有吸引力。\n              \n              优化原则：\n              1. 使用更专业的词汇和表达方式\n              2. 突出关键成就和技能\n              3. 保持简洁清晰\n              4. 使用主动语气\n              5. 保持原有信息的完整性\n              6. 保留我输入的格式\n              \n              请直接返回优化后的文本，不要包含任何解释或其他内容。`
        },
        {
          role: "user",
          content: content // 使用从请求体中解析出的原始content
        }
      ]
    });
    console.log("[Polish] fetch url:", url);
    console.log("[Polish] fetch headers:", headers);
    console.log("[Polish] fetch body:", requestBody);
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
    console.log("[Polish] Full response body:", responseBodyText);

    // 如果是DeepSeek-R1模型，过滤<think>标签内容
    if (body.modelType === "deepseek" && modelToUse === "DeepSeek-R1") {
      responseBodyText = filterThinkContent(responseBodyText);
      console.log("[Polish] Filtered response body:", responseBodyText);
    }

    try {
      const data = JSON.parse(responseBodyText);
      let assistantContent = data.choices?.[0]?.message?.content;

      // 如果是DeepSeek-R1模型，过滤内容中可能的<think>标签
      if (body.modelType === "deepseek" && modelToUse === "DeepSeek-R1" && assistantContent) {
        assistantContent = filterThinkContent(assistantContent);
      }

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
