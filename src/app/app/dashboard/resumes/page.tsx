"use client";
import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Plus, FileText, Settings, AlertCircle, Upload } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import dynamic from 'next/dynamic';
import type { Step, CallBackProps } from "react-joyride";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { getConfig, getFileHandle, verifyPermission } from "@/utils/fileSystem";
import { useResumeStore } from "@/store/useResumeStore";
import { initialResumeState } from "@/config/initialResumeData";

import { generateUUID } from "@/utils/uuid";

// 动态导入 Joyride 组件，禁用 SSR
const Joyride = dynamic(() => import('react-joyride'), { ssr: false });

const ResumesList = () => {
  return <ResumeWorkbench />;
};

const ResumeWorkbench = () => {
  const t = useTranslations();
  const {
    resumes,
    setActiveResume,
    updateResume,
    updateResumeFromFile,
    addResume,
    deleteResume,
    createResume
  } = useResumeStore();
  const router = useRouter();
  const [runTour, setRunTour] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // 用于确定是否显示引导
  useEffect(() => {
    setIsMounted(true);
    // 检查用户是否是第一次使用
    const hasCompletedTour = localStorage.getItem("hasCompletedTour");
    if (!hasCompletedTour) {
      // 稍微延迟启动引导，确保DOM已经完全加载
      setTimeout(() => {
        setRunTour(true);
      }, 1000);
    }
  }, []);

  // 定义引导步骤
  const steps: Step[] = [
    {
      target: ".resumes-header",
      content: "欢迎使用魔法简历！这是一个帮助你创建专业简历的工具。让我们开始简单的使用引导。",
      disableBeacon: true,
      placement: "bottom",
    },
    {
      target: "nav",
      content: "这是导航栏，你可以在这里快速切换不同的功能区域。",
      placement: "right",
    },
    {
      target: "a[href='/app/dashboard/resumes']",
      content: "在这里可以管理你的所有简历。",
      placement: "right",
    },
    {
      target: "a[href='/app/dashboard/templates']",
      content: "这里提供了多种精美的简历模板供你选择。",
      placement: "right",
    },
    {
      target: "a[href='/app/dashboard/settings']",
      content: "在设置中你可以自定义你的个人信息和偏好设置。",
      placement: "right",
    },
    {
      target: ".create-resume-button",
      content: "点击此按钮创建一个全新的简历。你可以从头开始设计你的专业简历。",
      placement: "bottom-end",
    },
    {
      target: ".import-resume-button",
      content: "如果你已经有JSON格式的简历数据，可以通过这里导入。",
      placement: "bottom-end",
    },
    {
      target: ".new-resume-card",
      content: "你也可以通过点击这个卡片来创建新简历。",
      placement: "right",
    },
    {
      target: ".resume-card",
      content: "创建后的简历会显示在这里。你可以编辑或删除它们。",
      placement: "left",
    }
  ];

  // 处理引导回调
  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status } = data;
    const finishedStatuses = ["finished", "skipped"];
    if (finishedStatuses.includes(status as string)) {
      // 保存引导已完成的状态
      localStorage.setItem("hasCompletedTour", "true");
      setRunTour(false);
    }
  };

  useEffect(() => {
    const syncResumesFromFiles = async () => {
      try {
        const handle = await getFileHandle("syncDirectory");
        if (!handle) return;

        const hasPermission = await verifyPermission(handle);
        if (!hasPermission) return;

        const dirHandle = handle as FileSystemDirectoryHandle;

        for await (const entry of (dirHandle as any).values()) {
          if (entry.kind === "file" && entry.name.endsWith(".json")) {
            try {
              const file = await entry.getFile();
              const content = await file.text();
              const resumeData = JSON.parse(content);
              updateResumeFromFile(resumeData);
            } catch (error) {
              console.error("Error reading resume file:", error);
            }
          }
        }
      } catch (error) {
        console.error("Error syncing resumes from files:", error);
      }
    };

    if (Object.keys(resumes).length === 0) {
      syncResumesFromFiles();
    }
  }, [resumes, updateResume]);

  const handleCreateResume = () => {
    const newId = createResume(null);
    setActiveResume(newId);
  };

  const handleImportJson = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const content = await file.text();
        const config = JSON.parse(content);

        const newResume = {
          ...initialResumeState,
          ...config,
          id: generateUUID(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        addResume(newResume);
        toast.success(t("dashboard.resumes.importSuccess"));
      } catch (error) {
        console.error("Import error:", error);
        toast.error(t("dashboard.resumes.importError"));
      }
    };

    input.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex-1 space-y-6"
    >
      {/* 引导组件 */}
      {isMounted && (
        <Joyride
          steps={steps}
          run={runTour}
          continuous
          showSkipButton
          callback={handleJoyrideCallback}
          styles={{
            options: {
              primaryColor: "#6366f1",
              zIndex: 1000,
            },
            buttonClose: {
              display: "none"
            },
            buttonNext: {
              backgroundColor: "#6366f1"
            },
            buttonBack: {
              color: "#6366f1"
            }
          }}
          locale={{
            back: "上一步",
            close: "关闭",
            last: "完成",
            next: "下一步",
            skip: "跳过",
          }}
        />
      )}
      
      <motion.div
        className="px-4 sm:px-6 flex items-center justify-between resumes-header"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
          {t("dashboard.resumes.myResume")}
        </h1>
        <div className="flex items-center space-x-2">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <Button
              onClick={() => {
                localStorage.removeItem("hasCompletedTour");
                setRunTour(true);
              }}
              variant="outline"
              className="hover:bg-gray-100 dark:border-primary/50 dark:hover:bg-primary/10"
            >
              <Settings className="mr-2 h-4 w-4" />
              重新查看引导
            </Button>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            className="import-resume-button"
          >
            <Button
              onClick={handleImportJson}
              variant="outline"
              className="hover:bg-gray-100 dark:border-primary/50 dark:hover:bg-primary/10"
            >
              <Upload className="mr-2 h-4 w-4" />
              {t("dashboard.resumes.import")}
            </Button>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            className="create-resume-button"
          >
            <Button
              onClick={handleCreateResume}
              variant="default"
              className="bg-gray-900 text-white hover:bg-gray-800 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t("dashboard.resumes.create")}
            </Button>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="flex-1 w-full p-3 sm:p-6"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={handleCreateResume}
            className="new-resume-card"
          >
            <Card
              className={cn(
                "relative border border-dashed cursor-pointer h-[260px] transition-all duration-200",
                "hover:border-gray-400 hover:bg-gray-50",
                "dark:hover:border-primary dark:hover:bg-primary/10"
              )}
            >
              <CardContent className="flex-1 pt-6 text-center flex flex-col items-center justify-center">
                <motion.div
                  className="mb-4 p-4 rounded-full bg-gray-100 dark:bg-primary/10"
                  whileHover={{ rotate: 90 }}
                  transition={{ duration: 0.2 }}
                >
                  <Plus className="h-8 w-8 text-gray-600 dark:text-primary" />
                </motion.div>
                <CardTitle className="text-xl text-gray-900 dark:text-gray-100">
                  {t("dashboard.resumes.newResume")}
                </CardTitle>
                <CardDescription className="mt-2 text-gray-600 dark:text-gray-400">
                  {t("dashboard.resumes.newResumeDescription")}
                </CardDescription>
              </CardContent>
            </Card>
          </motion.div>

          <AnimatePresence>
            {Object.entries(resumes).map(([id, resume], index) => (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.1
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="resume-card"
              >
                <Card
                  className={cn(
                    "group border transition-all duration-200 h-[260px] flex flex-col",
                    "hover:border-gray-400 hover:bg-gray-50",
                    "dark:hover:border-primary dark:hover:bg-primary/10"
                  )}
                >
                  <CardContent className="relative flex-1 pt-6 text-center flex flex-col items-center">
                    <motion.div
                      className="mb-4 p-4 rounded-full bg-gray-100 dark:bg-primary/10"
                      whileHover={{ rotate: 90 }}
                      transition={{ duration: 0.2 }}
                    >
                      <FileText className="h-8 w-8 text-gray-600 dark:text-primary" />
                    </motion.div>
                    <CardTitle className="text-xl line-clamp-1 text-gray-900 dark:text-gray-100">
                      {resume.title || "未命名简历"}
                    </CardTitle>
                    <CardDescription className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      {t("dashboard.resumes.created")}
                      <span className="ml-2">
                        {new Date(resume.createdAt).toLocaleDateString()}
                      </span>
                    </CardDescription>
                  </CardContent>
                  <CardFooter className="pt-0 pb-4 px-4">
                    <div className="grid grid-cols-2 gap-2 w-full">
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 17
                        }}
                      >
                        <Button
                          variant="outline"
                          className="w-full text-sm hover:bg-gray-100 dark:border-primary/50 dark:hover:bg-primary/10"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveResume(id);
                            router.push(`/app/workbench/${id}`);
                          }}
                        >
                          {t("common.edit")}
                        </Button>
                      </motion.div>
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 17
                        }}
                      >
                        <Button
                          variant="outline"
                          className="w-full text-sm text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-500 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteResume(resume);
                          }}
                        >
                          {t("common.delete")}
                        </Button>
                      </motion.div>
                    </div>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ResumesList;
