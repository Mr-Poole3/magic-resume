"use client";
import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import DeepSeekLogo from "@/components/ai/icon/IconDeepseek";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { useAIConfigStore } from "@/store/useAIConfigStore";
import { cn } from "@/lib/utils";
import { AI_MODEL_CONFIGS } from "@/config/ai";

const AISettingsPage = () => {
  const {
    deepseekApiKey,
    deepseekModelId,
    setDeepseekApiKey,
    setDeepseekModelId,
    selectedModel,
    setSelectedModel
  } = useAIConfigStore();

  const t = useTranslations();

  const handleDeepseekModelChange = (value: string) => {
    setDeepseekModelId(value);
  };

  return (
    <div className="mx-auto py-4 px-4">
      <div className="flex gap-8">
        <div className="w-64 space-y-6">
          <div>
            <Label className="text-sm mb-2 block text-muted-foreground">
              {t("dashboard.settings.ai.currentModel")}
            </Label>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10">
              <DeepSeekLogo className="h-5 w-5 text-purple-500" />
              <span className="font-medium text-sm text-primary">
                {t("dashboard.settings.ai.deepseek.title")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-2xl">
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <div className="shrink-0 text-purple-500">
                  <DeepSeekLogo className="h-6 w-6" />
                </div>
                {t("dashboard.settings.ai.deepseek.title")}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t("dashboard.settings.ai.deepseek.description")}
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <Label className="text-base font-medium">
                  {t("dashboard.settings.ai.deepseek.modelId") || "选择模型"}
                </Label>
                <Select 
                  value={deepseekModelId || AI_MODEL_CONFIGS.deepseek.defaultModel} 
                  onValueChange={handleDeepseekModelChange}
                >
                  <SelectTrigger className={cn(
                    "h-11",
                    "bg-white dark:bg-gray-900",
                    "border-gray-200 dark:border-gray-800",
                    "focus:ring-2 focus:ring-primary/20"
                  )}>
                    <SelectValue placeholder="选择DeepSeek模型" />
                  </SelectTrigger>
                  <SelectContent>
                    {AI_MODEL_CONFIGS.deepseek.availableModels?.map((modelName) => (
                      <SelectItem key={modelName} value={modelName}>
                        {modelName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium text-green-700 dark:text-green-400">
                    配置完成
                  </span>
                </div>
                <p className="text-xs text-green-600 dark:text-green-500 mt-1">
                  DeepSeek 已使用内置 API 密钥配置，无需额外设置
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISettingsPage;
