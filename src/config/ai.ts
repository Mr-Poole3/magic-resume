import { AIModelType } from "@/store/useAIConfigStore";

export interface AIModelConfig {
  url: (endpoint?: string) => string;
  requiresModelId: boolean;
  defaultModel?: string;
  availableModels?: string[];
  headers: (apiKey: string) => Record<string, string>;
  useFixedApiKey?: boolean;
  fixedApiKey?: string;
}

export const AI_MODEL_CONFIGS: Record<AIModelType, AIModelConfig> = {
  doubao: {
    url: (endpoint?: string) => `${endpoint || "https://ark.cn-beijing.volces.com/api/v3"}/chat/completions`,
    requiresModelId: true,
    availableModels: ["doubao-seed-1-6-flash-250828"],
    defaultModel: "doubao-seed-1-6-flash-250828",
    headers: (apiKey: string) => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    }),
  }
};
