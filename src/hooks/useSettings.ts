import { useState, useEffect, useCallback } from "react";
import type { PasswordConfig } from "../utils/password";
import { DEFAULT_CONFIG } from "../utils/password";

const STORAGE_KEY = "password-generator-settings";

export function useSettings() {
  const [config, setConfig] = useState<PasswordConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return { ...DEFAULT_CONFIG };
  });

  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }, [config]);

  const updateConfig = useCallback((partial: Partial<PasswordConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetConfig = useCallback(() => {
    setConfig({ ...DEFAULT_CONFIG });
  }, []);

  return {
    config,
    updateConfig,
    resetConfig,
    showSettings,
    setShowSettings,
  };
}
