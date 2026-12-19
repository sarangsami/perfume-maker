import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import en from "@/data/en.json";
import fa from "@/data/fa.json";

export type Language = "en" | "fa";
export const i18n = createInstance();
void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, fa: { translation: fa } },
  lng: "en",
  fallbackLng: "en",
  initAsync: false,
  interpolation: { escapeValue: false },
});

const key = "perfume-maker.language";

export function savedLanguage() {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "fa" || saved === "en") return saved;
  } catch {
    // Some WebViews disable storage.
  }
  return null;
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(key, language);
  } catch {
    // The selection still applies for the current session.
  }
}
