import { useState, useEffect } from 'react';

interface WindowSize {
  width: number | undefined;
  height: number | undefined;
}

export function useWindowSize(): WindowSize {
  // 初始化状态为undefined，避免SSR时导致的水合错误
  const [windowSize, setWindowSize] = useState<WindowSize>({
    width: undefined,
    height: undefined,
  });

  useEffect(() => {
    // 只在客户端运行
    if (typeof window === 'undefined') {
      return;
    }

    // 处理窗口尺寸变化的函数
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    // 添加事件监听器
    window.addEventListener('resize', handleResize);
    
    // 立即调用一次获取初始尺寸
    handleResize();

    // 清理事件监听
    return () => window.removeEventListener('resize', handleResize);
  }, []); // 空依赖数组确保effect只运行一次

  return windowSize;
} 