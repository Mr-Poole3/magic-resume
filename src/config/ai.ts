import { AIModelType } from "@/store/useAIConfigStore";

export interface AIModelConfig {
  url: (endpoint: string) => string;
  requiresModelId: boolean;
  defaultModel?: string;
  availableModels?: string[];
  headers: (apiKey: string) => Record<string, string>;
  useFixedApiKey?: boolean;
  fixedApiKey?: string;
}

export const AI_MODEL_CONFIGS: Record<AIModelType, AIModelConfig> = {
  deepseek: {
    url: (endpoint: string) => "https://ds.yovole.com/api/chat/completions",
    requiresModelId: true,
    availableModels: ["DeepSeek-V3", "DeepSeek-R1"],
    defaultModel: "DeepSeek-V3",
    useFixedApiKey: true,
    fixedApiKey: "sk-833480880d9d417fbcc7ce125ca7d78b",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey || AI_MODEL_CONFIGS.deepseek.fixedApiKey}`,
    }),
  }
};
