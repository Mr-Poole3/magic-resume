import { NextRequest, NextResponse } from "next/server";
import { AIModelType } from "@/store/useAIConfigStore";
import { AI_MODEL_CONFIGS } from "@/config/ai";

// 过滤掉DeepSeek-R1返回内容中的<think>标签内容
function filterThinkContent(content: string): string {
  // 查找并移除<think>...</think>标签内的内容
  return content.replace(/<think>([\s\S]*?)<\/think>/g, '').trim();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { apiKey, model, content, modelType } = body;

    const modelConfig = AI_MODEL_CONFIGS[modelType as AIModelType];
    if (!modelConfig) {
      throw new Error("Invalid model type");
    }

    const url = modelConfig.url(modelConfig.requiresModelId ? body.apiEndpoint : undefined);

    // 如果是DeepSeek模型且配置了固定API密钥，则使用固定密钥
    const effectiveApiKey = modelType === "deepseek" && modelConfig.useFixedApiKey
      ? modelConfig.fixedApiKey
      : apiKey;

    const externalApiRequestBody = {
      model: modelConfig.requiresModelId 
        ? (modelType === "deepseek" ? model : model) // DeepSeek使用传入的model参数
        : modelConfig.defaultModel,
      // response_format: { // 暂时移除此字段进行测试
      //   type: "json_object"
      // },
      messages: [
        {
          role: "system",
            content: `你是一个专业的中文简历错别字检查助手。请完整检查以下文本，不要遗漏，以下是要求：
              1.所有考虑中文语境下的语法组词错误，包括拼写错误，语境用词错误，专业术语错误。
              2.验证是否有遗漏文字未检查
              3.对每个发现的问题，请按JSON格式返回

              以下是示例格式：
              {
                "errors": [
                  {
                    "text": "错误的文本",
                    "message": "详细的错误说明",
                    "type": "spelling"或"grammar",
                    "suggestions": ["建议修改1", "建议修改2"]
                  }
                ]
              }

              请确保返回的格式可以正常解析`
        },
        {
          role: "user",
          content: content
        }
      ]
    };

    console.log("[Grammar API] Fetching URL:", url);
    const constructedHeaders = modelConfig.headers(effectiveApiKey);
    console.log("[Grammar API] Fetching Headers:", constructedHeaders);
    console.log("[Grammar API] Fetching Body:", JSON.stringify(externalApiRequestBody, null, 2));

    const response = await fetch(url, {
      method: "POST",
      headers: constructedHeaders,
      body: JSON.stringify(externalApiRequestBody)
    });

    console.log(`[Grammar API] External API response status: ${response.status}`);
    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`[Grammar API] External API error: ${response.status}`, errorBody);
      throw new Error(`External API request failed with status ${response.status}`);
    }

    let responseText = await response.text();
    console.log("[Grammar API] Raw response text:", responseText);

    // 如果是DeepSeek-R1模型，过滤<think>标签内容
    if (modelType === "deepseek" && model === "DeepSeek-R1") {
      responseText = filterThinkContent(responseText);
      console.log("[Grammar API] Filtered response text:", responseText);
    }

    // 清理 Markdown 代码块标记
    if (responseText.startsWith("```json")) {
      responseText = responseText.substring(7); // 移除 "```json\n"
      if (responseText.endsWith("```")) {
        responseText = responseText.substring(0, responseText.length - 3);
      }
    }
    responseText = responseText.trim(); // 清理前后可能存在的空格或换行

    console.log("[Grammar API] Cleaned response text for JSON parsing:", responseText);
    try {
      const data = JSON.parse(responseText); // 解析外层JSON

      if (data.choices && data.choices.length > 0 && data.choices[0].message && data.choices[0].message.content) {
        let nestedContentString = data.choices[0].message.content;
        console.log("[Grammar API] Original nested content string:", nestedContentString);

        // 对内嵌的 content 字符串进行 Markdown 清理
        if (typeof nestedContentString === 'string' && nestedContentString.startsWith("```json")) {
          nestedContentString = nestedContentString.substring(nestedContentString.indexOf('{')); // 从第一个 { 开始
          nestedContentString = nestedContentString.substring(0, nestedContentString.lastIndexOf('}') + 1); // 到最后一个 } 结束
        }
        nestedContentString = nestedContentString.trim();
        console.log("[Grammar API] Cleaned nested content string for JSON parsing:", nestedContentString);

        try {
          const parsedJsonContent = JSON.parse(nestedContentString);
          // 修改原始 data 对象，使其 message.content 是解析后的 JSON 对象
          data.choices[0].message.content = parsedJsonContent;
          console.log("[Grammar API] Successfully parsed nested content into JSON object.");
        } catch (nestedError) {
          console.error("[Grammar API] Failed to parse cleaned nested content string as JSON:", nestedError, "String was:", nestedContentString);
          // 如果内嵌内容解析失败，可以选择是抛出错误，还是将原始（可能未完全清理的）字符串发回，或返回特定错误结构
          // 为了简单起见，我们这里暂时还是把包含解析后（或尝试解析）的 data 发回去，让前端处理
          // 或者，如果严格要求 content 是 JSON 对象，这里应该抛异常
        }
      }
      return NextResponse.json(data);
    } catch (e) {
      console.error("[Grammar API] Failed to parse cleaned JSON:", e, "Cleaned text was:", responseText);
      throw new Error("Failed to parse AI response as JSON after cleaning Markdown.");
    }

  } catch (error) {
    console.error("Error in grammar check:", error);
    return NextResponse.json(
      { error: "Failed to check grammar" },
      { status: 500 }
    );
  }
}
