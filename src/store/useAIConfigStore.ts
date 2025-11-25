import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AI_MODEL_CONFIGS } from "@/config/ai";

export type AIModelType = "doubao";

interface AIConfigState {
  selectedModel: AIModelType;
  doubaoModelId: string;
  setSelectedModel: (model: AIModelType) => void;
  setDoubaoModelId: (modelId: string) => void;
}

export const useAIConfigStore = create<AIConfigState>()(
  persist(
    (set, get) => ({
      selectedModel: "doubao",
      doubaoModelId: AI_MODEL_CONFIGS.doubao.defaultModel || "doubao-seed-1-6-flash-250828",
      setSelectedModel: (model: AIModelType) => {
        set({ selectedModel: model });
        if (model === "doubao") {
          const currentState = get();
          if (!currentState.doubaoModelId) {
            set({ doubaoModelId: AI_MODEL_CONFIGS.doubao.defaultModel || "doubao-seed-1-6-flash-250828" });
          }
        }
      },
      setDoubaoModelId: (modelId: string) => set({ doubaoModelId: modelId }),
    }),
    {
      name: "ai-config-storage"
    }
  )
);
