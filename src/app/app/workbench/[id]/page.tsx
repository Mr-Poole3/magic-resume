"use client";

import { useState, useEffect, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, Edit2, Menu, PanelLeft, Minimize2 } from "lucide-react";
import { EditorHeader } from "@/components/editor/EditorHeader";
import { SidePanel } from "@/components/editor/SidePanel";
import { EditPanel } from "@/components/editor/EditPanel";
import PreviewPanel from "@/components/preview";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useWindowSize } from "@/hooks/useWindowSize";

// 根据屏幕尺寸定义不同的布局配置
const getLayoutConfig = (width: number) => {
  // 小屏幕 (md) - 1024px以下
  if (width < 1024) {
    return {
      DEFAULT: [20, 30, 50],
      SIDE_COLLAPSED: [0, 35, 65],
      EDIT_FOCUSED: [20, 80, 0],
      PREVIEW_FOCUSED: [15, 0, 85],
    };
  } 
  // 中等屏幕 (lg) - 1024px到1440px
  else if (width < 1440) {
    return {
      DEFAULT: [18, 30, 52],
      SIDE_COLLAPSED: [0, 40, 60],
      EDIT_FOCUSED: [20, 80, 0],
      PREVIEW_FOCUSED: [15, 0, 85],
    };
  } 
  // 大屏幕 (xl) - 1440px及以上
  else {
    return {
      DEFAULT: [15, 30, 55],
      SIDE_COLLAPSED: [0, 35, 65],
      EDIT_FOCUSED: [15, 85, 0],
      PREVIEW_FOCUSED: [10, 0, 90],
    };
  }
};

const DragHandle = ({ show = true }) => {
  if (!show) return null;

  return (
    <ResizableHandle className="relative w-1.5 group">
      <div
        className={cn(
          "absolute inset-y-0 left-1/2 w-1 -translate-x-1/2",
          "group-hover:bg-primary/20 group-data-[dragging=true]:bg-primary",
          "dark:bg-neutral-700/50 bg-gray-200"
        )}
      />
      <div
        className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
          "w-4 h-8 rounded-full opacity-0 group-hover:opacity-100",
          "flex items-center justify-center",
          "dark:bg-neutral-800 bg-gray-200"
        )}
      >
        <div className="w-0.5 h-4 bg-gray-400 rounded-full" />
      </div>
    </ResizableHandle>
  );
};

const LayoutControls = memo(
  ({
    sidePanelCollapsed,
    editPanelCollapsed,
    previewPanelCollapsed,
    toggleSidePanel,
    toggleEditPanel,
    togglePreviewPanel,
  }: {
    sidePanelCollapsed: boolean;
    editPanelCollapsed: boolean;
    previewPanelCollapsed: boolean;
    toggleSidePanel: () => void;
    toggleEditPanel: () => void;
    togglePreviewPanel: () => void;
  }) => (
    <div
      className={cn(
        "absolute bottom-6 left-1/2 -translate-x-1/2",
        "flex items-center gap-2 z-10 p-2 rounded-full",
        "dark:bg-neutral-900/80 dark:border dark:border-neutral-800 bg-white/80 border border-gray-200",
        "backdrop-blur-sm shadow-lg"
      )}
    >
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={sidePanelCollapsed ? "secondary" : "ghost"}
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={toggleSidePanel}
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">
              {sidePanelCollapsed ? "展开侧边栏" : "收起侧边栏"}
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <div className={cn("h-5 w-px mx-1", "dark:bg-neutral-800 bg-gray-200")} />

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={editPanelCollapsed ? "secondary" : "ghost"}
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={toggleEditPanel}
            >
              {editPanelCollapsed ? (
                <Edit2 className="h-4 w-4" />
              ) : (
                <Minimize2 className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">
              {editPanelCollapsed ? "展开编辑面板" : "收起编辑面板"}
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={previewPanelCollapsed ? "secondary" : "ghost"}
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={togglePreviewPanel}
            >
              {previewPanelCollapsed ? (
                <Eye className="h-4 w-4" />
              ) : (
                <Minimize2 className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">
              {previewPanelCollapsed ? "展开预览面板" : "收起预览面板"}
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  )
);

LayoutControls.displayName = "LayoutControls";

export default function Home() {
  const { width } = useWindowSize();
  const [sidePanelCollapsed, setSidePanelCollapsed] = useState(false);
  const [editPanelCollapsed, setEditPanelCollapsed] = useState(false);
  const [previewPanelCollapsed, setPreviewPanelCollapsed] = useState(false);
  const [panelSizes, setPanelSizes] = useState<number[]>([]);
  
  // 根据屏幕宽度获取布局配置
  const layoutConfig = getLayoutConfig(width || 1440);

  // 在组件挂载时和窗口尺寸变化时设置初始面板尺寸
  useEffect(() => {
    setPanelSizes(layoutConfig.DEFAULT);
  }, [width]);

  const toggleSidePanel = () => {
    setSidePanelCollapsed(!sidePanelCollapsed);
  };

  const toggleEditPanel = () => {
    setEditPanelCollapsed(!editPanelCollapsed);
  };

  const togglePreviewPanel = () => {
    setPreviewPanelCollapsed(!previewPanelCollapsed);
  };

  const updateLayout = (sizes: number[]) => {
    setPanelSizes(sizes);
  };

  // 当面板状态变化时更新布局
  useEffect(() => {
    if (!width) return;
    
    let newSizes = [];

    // 根据当前折叠状态计算适当的尺寸
    if (sidePanelCollapsed && editPanelCollapsed && !previewPanelCollapsed) {
      // 只有预览面板可见
      newSizes = [0, 0, 100];
    } else if (sidePanelCollapsed && !editPanelCollapsed && previewPanelCollapsed) {
      // 只有编辑面板可见
      newSizes = [0, 100, 0];
    } else if (!sidePanelCollapsed && editPanelCollapsed && previewPanelCollapsed) {
      // 只有侧边栏面板可见
      newSizes = [100, 0, 0];
    } else if (sidePanelCollapsed && !editPanelCollapsed && !previewPanelCollapsed) {
      // 侧边栏折叠，编辑和预览可见
      newSizes = [0, ...layoutConfig.SIDE_COLLAPSED.slice(1)];
    } else if (!sidePanelCollapsed && editPanelCollapsed && !previewPanelCollapsed) {
      // 编辑面板折叠，侧边栏和预览可见
      newSizes = [layoutConfig.PREVIEW_FOCUSED[0], 0, 100 - layoutConfig.PREVIEW_FOCUSED[0]];
    } else if (!sidePanelCollapsed && !editPanelCollapsed && previewPanelCollapsed) {
      // 预览面板折叠，侧边栏和编辑可见
      newSizes = [layoutConfig.EDIT_FOCUSED[0], 100 - layoutConfig.EDIT_FOCUSED[0], 0];
    } else {
      // 全部可见
      newSizes = layoutConfig.DEFAULT;
    }

    // 确保总和为 100
    const total = newSizes.reduce((a, b) => a + b, 0);
    if (total < 100) {
      const lastNonZeroIndex = newSizes
        .map((size, index) => ({ size, index }))
        .filter(({ size }) => size > 0)
        .pop()?.index;

      if (lastNonZeroIndex !== undefined) {
        newSizes[lastNonZeroIndex] += 100 - total;
      }
    }
    
    updateLayout([...newSizes]);
  }, [sidePanelCollapsed, editPanelCollapsed, previewPanelCollapsed, width]);

  return (
    <main
      className={cn(
        "w-full min-h-screen overflow-hidden",
        "bg-white text-gray-900",
        "dark:bg-neutral-900 dark:text-neutral-200"
      )}
    >
      <EditorHeader />
      {/* 桌面端布局 */}
      <div className="hidden md:block h-[calc(100vh-64px)]">
        <ResizablePanelGroup
          key={panelSizes?.join("-")}
          direction="horizontal"
          className={cn(
            "h-full",
            "border border-gray-200 bg-white",
            "dark:border-neutral-800 dark:bg-neutral-900/50"
          )}
          onLayout={(sizes) => {
            // 只有当用户手动调整尺寸时才更新
            if (sizes.length === panelSizes.length) {
              // 保存用户调整后的比例
              updateLayout(sizes);
            }
          }}
          autoSaveId="resume-editor-layout"
        >
          {/* 侧边栏面板 */}
          {!sidePanelCollapsed && (
            <>
              <ResizablePanel
                id="side-panel"
                order={1}
                defaultSize={panelSizes?.[0] || 15}
                minSize={10}
                maxSize={25}
                className={cn(
                  "transition-all duration-200 ease-in-out",
                  "dark:bg-neutral-900 dark:border-r dark:border-neutral-800"
                )}
              >
                <div className="h-full overflow-y-auto">
                  <SidePanel />
                </div>
              </ResizablePanel>
              <DragHandle />
            </>
          )}

          {/* 编辑面板 */}
          {!editPanelCollapsed && (
            <>
              <ResizablePanel
                id="edit-panel"
                order={2}
                minSize={20}
                maxSize={60}
                defaultSize={panelSizes?.[1] || 30}
                className={cn(
                  "transition-all duration-200 ease-in-out",
                  "dark:bg-neutral-900 dark:border-r dark:border-neutral-800"
                )}
              >
                <div className="h-full overflow-y-auto">
                  <EditPanel />
                </div>
              </ResizablePanel>
              <DragHandle />
            </>
          )}
          {/* 预览面板 */}
          {!previewPanelCollapsed && (
            <ResizablePanel
              id="preview-panel"
              order={3}
              collapsible={false}
              defaultSize={panelSizes?.[2] || 55}
              minSize={40}
              className={cn(
                "bg-gray-100 transition-all duration-200 ease-in-out"
              )}
            >
              <div className="h-full overflow-y-auto px-4">
                <PreviewPanel
                  sidePanelCollapsed={sidePanelCollapsed}
                  editPanelCollapsed={editPanelCollapsed}
                  previewPanelCollapsed={previewPanelCollapsed}
                  toggleSidePanel={toggleSidePanel}
                  toggleEditPanel={toggleEditPanel}
                />
              </div>
            </ResizablePanel>
          )}
        </ResizablePanelGroup>
      </div>

      {/* 移动端布局 - 添加更好的移动端体验 */}
      <div className="md:hidden h-[calc(100vh-64px)]">
        <div className="flex flex-col h-full">
          {/* 移动端菜单按钮 */}
          <div className="flex justify-between items-center px-4 py-2 border-b dark:border-neutral-800">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={toggleSidePanel}
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div className="flex space-x-2">
              <Button
                variant={editPanelCollapsed ? "outline" : "default"}
                size="sm"
                className="h-8"
                onClick={toggleEditPanel}
              >
                编辑
              </Button>
              <Button
                variant={previewPanelCollapsed ? "outline" : "default"}
                size="sm"
                className="h-8"
                onClick={togglePreviewPanel}
              >
                预览
              </Button>
            </div>
          </div>
          
          {/* 移动端侧边栏(抽屉) */}
          <AnimatePresence>
            {!sidePanelCollapsed && (
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                className="fixed top-[104px] left-0 z-40 w-3/4 h-[calc(100vh-104px)] bg-white dark:bg-neutral-900 border-r dark:border-neutral-800 overflow-y-auto"
              >
                <SidePanel />
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* 移动端主要内容区域 */}
          <div className="flex-1 overflow-hidden">
            {!previewPanelCollapsed && (
              <div className={cn(
                "h-full overflow-y-auto px-3",
                editPanelCollapsed ? "block" : "hidden"
              )}>
                <PreviewPanel
                  sidePanelCollapsed={sidePanelCollapsed}
                  editPanelCollapsed={editPanelCollapsed}
                  previewPanelCollapsed={previewPanelCollapsed}
                  toggleSidePanel={toggleSidePanel}
                  toggleEditPanel={toggleEditPanel}
                />
              </div>
            )}
            
            {!editPanelCollapsed && (
              <div className={cn(
                "h-full overflow-y-auto", 
                previewPanelCollapsed ? "block" : "hidden"
              )}>
                <EditPanel />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 布局控制器 - 仅在桌面版显示 */}
      <div className="hidden md:block">
        <LayoutControls
          sidePanelCollapsed={sidePanelCollapsed}
          editPanelCollapsed={editPanelCollapsed}
          previewPanelCollapsed={previewPanelCollapsed}
          toggleSidePanel={toggleSidePanel}
          toggleEditPanel={toggleEditPanel}
          togglePreviewPanel={togglePreviewPanel}
        />
      </div>
    </main>
  );
}
