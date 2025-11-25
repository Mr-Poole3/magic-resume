"use client";
import { useTranslations } from "next-intl";
import { Label } from "@/components/ui/label";
import DoubaoLogo from "@/components/ai/icon/IconDoubao";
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
import { Input } from "@/components/ui/input";

const AISettingsPage = () => {
  const {
    doubaoModelId,
    setDoubaoModelId,
    selectedModel,
    setSelectedModel
  } = useAIConfigStore();

  const t = useTranslations();

  const handleDoubaoModelChange = (value: string) => {
    setDoubaoModelId(value);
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
              <DoubaoLogo className="h-5 w-5 text-purple-500" />
              <span className="font-medium text-sm text-primary">
                {t("dashboard.settings.ai.doubao.title")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-2xl">
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl font-semibold flex items-center gap-2">
                <div className="shrink-0 text-purple-500">
                  <DoubaoLogo className="h-6 w-6" />
                </div>
                {t("dashboard.settings.ai.doubao.title")}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t("dashboard.settings.ai.doubao.description")}
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <Label className="text-base font-medium">
                  {t("dashboard.settings.ai.doubao.modelId") || "选择模型"}
                </Label>
                <Select 
                  value={doubaoModelId || AI_MODEL_CONFIGS.doubao.defaultModel} 
                  onValueChange={handleDoubaoModelChange}
                >
                  <SelectTrigger className={cn(
                    "h-11",
                    "bg-white dark:bg-gray-900",
                    "border-gray-200 dark:border-gray-800",
                    "focus:ring-2 focus:ring-primary/20"
                  )}>
                    <SelectValue placeholder="选择豆包模型" />
                  </SelectTrigger>
                  <SelectContent>
                    {AI_MODEL_CONFIGS.doubao.availableModels?.map((modelName) => (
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
                  密钥由服务器配置，无需设置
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
