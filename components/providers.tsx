// file: components/providers.tsx

"use client";

import { SessionProvider } from "next-auth/react";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import en from "@/messages/en.json";
import mm from "@/messages/mm.json";

type Lang = "en" | "mm";
type Theme = "light" | "dark";

type ContextType = {
  lang: Lang;
  theme: Theme;
  setLang: (lang: Lang) => Promise<void>;
  setTheme: (theme: Theme) => Promise<void>;
  t: (key: string) => string;
};

const I18nContext = createContext<ContextType | null>(null);

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used inside Providers");
  }

  return context;
}

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setThemeState] = useState<Theme>("light");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadPreferences() {
      try {
        const res = await fetch("/api/preferences", {
          cache: "no-store",
        });

        if (res.ok) {
          const data = await res.json();

          const dbLang: Lang =
            data.languagePreference === "mm"
              ? "mm"
              : "en";

          const dbTheme: Theme =
            data.themePreference === "dark"
              ? "dark"
              : "light";

          setLangState(dbLang);
          setThemeState(dbTheme);

          localStorage.setItem("lang", dbLang);
          localStorage.setItem("theme", dbTheme);
        } else {
          const savedLang =
            (localStorage.getItem("lang") as Lang) || "en";

          const savedTheme =
            (localStorage.getItem("theme") as Theme) ||
            "light";

          setLangState(savedLang);
          setThemeState(savedTheme);
        }
      } catch {
        const savedLang =
          (localStorage.getItem("lang") as Lang) || "en";

        const savedTheme =
          (localStorage.getItem("theme") as Theme) ||
          "light";

        setLangState(savedLang);
        setThemeState(savedTheme);
      } finally {
        setLoaded(true);
      }
    }

    loadPreferences();
  }, []);

  useEffect(() => {
    if (!loaded) return;

    document.documentElement.lang = lang;

    document.documentElement.classList.toggle(
      "dark",
      theme === "dark"
    );

    document.body.classList.toggle(
      "mm",
      lang === "mm"
    );

    localStorage.setItem("lang", lang);
    localStorage.setItem("theme", theme);

    window.dispatchEvent(
      new CustomEvent("language-change", {
        detail: lang,
      })
    );
  }, [lang, theme, loaded]);

  async function savePreferences(
    nextLang: Lang,
    nextTheme: Theme
  ) {
    setLangState(nextLang);
    setThemeState(nextTheme);

    localStorage.setItem("lang", nextLang);
    localStorage.setItem("theme", nextTheme);

    try {
      await fetch("/api/preferences", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          languagePreference: nextLang,
          themePreference: nextTheme,
        }),
      });
    } catch (error) {
      console.error(error);
    }
  }

  const dict = lang === "mm" ? mm : en;

  const value = useMemo(
    () => ({
      lang,
      theme,

      setLang: async (nextLang: Lang) => {
        await savePreferences(nextLang, theme);
      },

      setTheme: async (nextTheme: Theme) => {
        await savePreferences(lang, nextTheme);
      },

      t: (key: string) =>
        dict[key as keyof typeof dict] || key,
    }),
    [dict, lang, theme]
  );

  return (
    <SessionProvider>
      <I18nContext.Provider value={value}>
        {children}
      </I18nContext.Provider>
    </SessionProvider>
  );
}