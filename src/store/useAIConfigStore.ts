import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AI_MODEL_CONFIGS } from "@/config/ai";

export type AIModelType = "deepseek";

interface AIConfigState {
  selectedModel: AIModelType;
  deepseekApiKey: string;
  deepseekModelId: string;
  setSelectedModel: (model: AIModelType) => void;
  setDeepseekApiKey: (apiKey: string) => void;
  setDeepseekModelId: (modelId: string) => void;
}

export const useAIConfigStore = create<AIConfigState>()(
  persist(
    (set, get) => ({
      selectedModel: "deepseek",
      deepseekApiKey: "",
      deepseekModelId: AI_MODEL_CONFIGS.deepseek.defaultModel || "DeepSeek-V3",
      setSelectedModel: (model: AIModelType) => {
        set({ selectedModel: model });
        if (model === "deepseek") {
          const currentState = get();
          if (!currentState.deepseekModelId) {
            set({ deepseekModelId: AI_MODEL_CONFIGS.deepseek.defaultModel || "DeepSeek-V3" });
          }
        }
      },
      setDeepseekApiKey: (apiKey: string) => set({ deepseekApiKey: apiKey }),
      setDeepseekModelId: (modelId: string) => set({ deepseekModelId: modelId }),
    }),
    {
      name: "ai-config-storage"
    }
  )
);
