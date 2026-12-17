"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Language = "en" | "bn";
export type ThemeMode = "light" | "dark";

interface PreferencesContextValue {
  lang: Language;
  theme: ThemeMode;
  toggleLang: () => void;
  toggleTheme: () => void;
  t: (en: string, bn: string) => string;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  lang: "en",
  theme: "light",
  toggleLang: () => {},
  toggleTheme: () => {},
  t: (en) => en,
});

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>("en");
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    const savedLang = window.localStorage.getItem("pb_lang");
    if (savedLang === "en" || savedLang === "bn") setLang(savedLang);
    const savedTheme = window.localStorage.getItem("pb_theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
      document.documentElement.classList.toggle("dark", savedTheme === "dark");
    }
  }, []);

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === "en" ? "bn" : "en";
      window.localStorage.setItem("pb_lang", next);
      return next;
    });
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      window.localStorage.setItem("pb_theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  };

  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  return (
    <PreferencesContext.Provider value={{ lang, theme, toggleLang, toggleTheme, t }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
