"use client";

import React from "react";

import { tweakcnThemes } from "@/config/theme-data";
import { useThemeManager } from "@/hooks/use-theme-manager";

const DEFAULT_TWEAKCN_THEME = "cosmic-night";

export function ThemePresetSync() {
  const { isDarkMode, applyTheme, applyTweakcnTheme } = useThemeManager();

  React.useEffect(() => {
    const root = document.documentElement;
    const source = root.dataset.themeSource;
    const themeKey = root.dataset.themeKey;

    if (source === "shadcn" && themeKey) {
      applyTheme(themeKey, isDarkMode);
      return;
    }

    if (source === "tweakcn" && themeKey) {
      const selectedPreset = tweakcnThemes.find(
        (theme) => theme.value === themeKey,
      )?.preset;
      if (selectedPreset) {
        applyTweakcnTheme(selectedPreset, isDarkMode, { themeKey });
        return;
      }
    }

    const defaultPreset = tweakcnThemes.find(
      (theme) => theme.value === DEFAULT_TWEAKCN_THEME,
    )?.preset;
    if (!defaultPreset) {
      return;
    }

    applyTweakcnTheme(defaultPreset, isDarkMode, {
      themeKey: DEFAULT_TWEAKCN_THEME,
    });
  }, [applyTheme, applyTweakcnTheme, isDarkMode]);

  return null;
}
