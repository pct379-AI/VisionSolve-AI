import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { safeStorage } from "../utils/safeStorage";

export type CyberTheme = "cyber_dark" | "matrix" | "deep_ocean" | "high_contrast";

export interface UserPreferences {
  theme: CyberTheme;
  soundEnabled: boolean;
  soundVolume: number; // 0 to 1
  activeView: string;
  activeToolTab: string;
  isDocked: boolean;
  filterStatus: "all" | "solved" | "unsolved";
  filterCategory: string;
  filterDifficulty: string;
  filterSearch: string;
  heatmapCollapsed: boolean;
  heatmapView: "timeline" | "vectors";
  autoSaveEnabled: boolean;
  lastSavedAt: string;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "cyber_dark",
  soundEnabled: true,
  soundVolume: 0.8,
  activeView: "challenges",
  activeToolTab: "all",
  isDocked: true,
  filterStatus: "all",
  filterCategory: "Tất cả",
  filterDifficulty: "Tất cả",
  filterSearch: "",
  heatmapCollapsed: false,
  heatmapView: "timeline",
  autoSaveEnabled: true,
  lastSavedAt: new Date().toISOString()
};

const PREFERENCES_STORAGE_KEY = "cyberlab_user_preferences_v2";

interface PreferencesContextType {
  preferences: UserPreferences;
  updatePreferences: (updates: Partial<UserPreferences>) => void;
  setTheme: (theme: CyberTheme) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setActiveViewPref: (view: string) => void;
  setActiveToolTabPref: (tab: string) => void;
  setIsDockedPref: (docked: boolean) => void;
  setHeatmapCollapsedPref: (collapsed: boolean) => void;
  setHeatmapViewPref: (view: "timeline" | "vectors") => void;
  resetPreferences: () => void;
  isSavedSynced: boolean;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = safeStorage.getItem(PREFERENCES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...DEFAULT_PREFERENCES, ...parsed };
      }
    } catch (e) {
      console.warn("Could not parse saved preferences from safeStorage:", e);
    }
    return DEFAULT_PREFERENCES;
  });

  const [isSavedSynced, setIsSavedSynced] = useState<boolean>(true);

  // Apply theme to DOM documentElement / body
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", preferences.theme);
    
    // Remove previous theme classes
    root.classList.remove("theme-cyber-dark", "theme-matrix", "theme-deep-ocean", "theme-high-contrast");
    
    // Add current theme class
    if (preferences.theme === "matrix") {
      root.classList.add("theme-matrix");
    } else if (preferences.theme === "deep_ocean") {
      root.classList.add("theme-deep-ocean");
    } else if (preferences.theme === "high_contrast") {
      root.classList.add("theme-high-contrast");
    } else {
      root.classList.add("theme-cyber-dark");
    }
  }, [preferences.theme]);

  // Save to localStorage automatically whenever preferences change
  const updatePreferences = useCallback((updates: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const updated: UserPreferences = {
        ...prev,
        ...updates,
        lastSavedAt: new Date().toISOString()
      };
      try {
        safeStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(updated));
        // Keep sound key in sync for direct access
        if (updates.soundEnabled !== undefined) {
          safeStorage.setItem("cyberlab_toast_sound", String(updates.soundEnabled));
        }
      } catch (err) {
        console.error("Error saving preferences to browser:", err);
      }
      return updated;
    });

    setIsSavedSynced(false);
    const timer = setTimeout(() => setIsSavedSynced(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const setTheme = useCallback((theme: CyberTheme) => {
    updatePreferences({ theme });
  }, [updatePreferences]);

  const setSoundEnabled = useCallback((soundEnabled: boolean) => {
    updatePreferences({ soundEnabled });
  }, [updatePreferences]);

  const setActiveViewPref = useCallback((activeView: string) => {
    updatePreferences({ activeView });
  }, [updatePreferences]);

  const setActiveToolTabPref = useCallback((activeToolTab: string) => {
    updatePreferences({ activeToolTab });
  }, [updatePreferences]);

  const setIsDockedPref = useCallback((isDocked: boolean) => {
    updatePreferences({ isDocked });
  }, [updatePreferences]);

  const setHeatmapCollapsedPref = useCallback((heatmapCollapsed: boolean) => {
    updatePreferences({ heatmapCollapsed });
  }, [updatePreferences]);

  const setHeatmapViewPref = useCallback((heatmapView: "timeline" | "vectors") => {
    updatePreferences({ heatmapView });
  }, [updatePreferences]);

  const resetPreferences = useCallback(() => {
    try {
      safeStorage.removeItem(PREFERENCES_STORAGE_KEY);
    } catch (e) {
      console.warn("Could not remove preferences:", e);
    }
    setPreferences(DEFAULT_PREFERENCES);
    setIsSavedSynced(true);
  }, []);

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        updatePreferences,
        setTheme,
        setSoundEnabled,
        setActiveViewPref,
        setActiveToolTabPref,
        setIsDockedPref,
        setHeatmapCollapsedPref,
        setHeatmapViewPref,
        resetPreferences,
        isSavedSynced
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return context;
};
