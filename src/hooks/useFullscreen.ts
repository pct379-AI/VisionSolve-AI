import { useState, useEffect, useCallback } from "react";

export function useFullscreen() {
  const [isNativeFullscreen, setIsNativeFullscreen] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return Boolean(document.fullscreenElement || (document as any).webkitFullscreenElement);
  });
  const [isExpandedMode, setIsExpandedMode] = useState<boolean>(false);

  useEffect(() => {
    const syncFullscreen = () => {
      const active = Boolean(
        document.fullscreenElement || (document as any).webkitFullscreenElement
      );
      setIsNativeFullscreen(active);
      if (!active) {
        setIsExpandedMode(false);
      }
    };

    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("webkitfullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("webkitfullscreenchange", syncFullscreen);
    };
  }, []);

  const enterFullscreen = useCallback(async () => {
    const el = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        setIsExpandedMode(true);
        return true;
      }
      if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        setIsExpandedMode(true);
        return true;
      }
    } catch {
      // Fallback to expanded full-viewport workspace mode if iframe blocks native fullscreen
    }
    setIsExpandedMode(true);
    return false;
  }, []);

  const exitFullscreen = useCallback(async () => {
    const doc = document as Document & {
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    try {
      if (doc.fullscreenElement && doc.exitFullscreen) {
        await doc.exitFullscreen();
      } else if ((doc as any).webkitFullscreenElement && doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
    } catch {
      // Ignore native exit errors
    }
    setIsNativeFullscreen(false);
    setIsExpandedMode(false);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const currentlyActive = isNativeFullscreen || isExpandedMode;
    if (currentlyActive) {
      await exitFullscreen();
      return false;
    } else {
      await enterFullscreen();
      return true;
    }
  }, [isNativeFullscreen, isExpandedMode, enterFullscreen, exitFullscreen]);

  const isFullscreen = isNativeFullscreen || isExpandedMode;

  return {
    isFullscreen,
    isNativeFullscreen,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen
  };
}
