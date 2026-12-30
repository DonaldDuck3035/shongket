"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { LocaleCode } from "@/lib/types";

export type ThemePreference = "system" | "light" | "dark";

interface AppPreferencesValue {
  theme: ThemePreference;
  resolvedTheme: "light" | "dark";
  setTheme: (next: ThemePreference) => void;
  locale: LocaleCode;
  setLocale: (next: LocaleCode) => void;
}

const PreferencesContext = createContext<AppPreferencesValue>({
  theme: "dark",
  resolvedTheme: "dark",
  setTheme: () => {},
  locale: "en",
  setLocale: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>("dark");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");
  const [locale, setLocaleState] = useState<LocaleCode>("en");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("shongket_theme") as ThemePreference | null;
      const savedLocale = localStorage.getItem("shongket_locale") as LocaleCode | null;
      queueMicrotask(() => {
        if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
          setThemeState(savedTheme);
        }
        if (savedLocale === "en" || savedLocale === "bn") {
          setLocaleState(savedLocale);
        }
      });
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const effective: "light" | "dark" =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
      setResolvedTheme(effective);
      document.documentElement.setAttribute("data-theme", effective);
      document.documentElement.classList.toggle("dark", effective === "dark");
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  const setTheme = (next: ThemePreference) => {
    setThemeState(next);
    try {
      localStorage.setItem("shongket_theme", next);
    } catch {
      // noop
    }
  };

  const setLocale = (next: LocaleCode) => {
    setLocaleState(next);
    try {
      localStorage.setItem("shongket_locale", next);
    } catch {
      // noop
    }
  };

  return (
    <PreferencesContext.Provider value={{ theme, resolvedTheme, setTheme, locale, setLocale }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
