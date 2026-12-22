import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export const LANGUAGE_IDS = ["en", "es", "fr", "de", "pt", "it", "zh", "ja"] as const;
export type LanguageId = (typeof LANGUAGE_IDS)[number];

export interface LanguageDescriptor {
  id: LanguageId;
  nativeName: string;
  englishName: string;
}

export const LANGUAGES: Record<LanguageId, LanguageDescriptor> = {
  en: { id: "en", nativeName: "English", englishName: "English" },
  es: { id: "es", nativeName: "Español", englishName: "Spanish" },
  fr: { id: "fr", nativeName: "Français", englishName: "French" },
  de: { id: "de", nativeName: "Deutsch", englishName: "German" },
  pt: { id: "pt", nativeName: "Português", englishName: "Portuguese" },
  it: { id: "it", nativeName: "Italiano", englishName: "Italian" },
  zh: { id: "zh", nativeName: "中文", englishName: "Chinese" },
  ja: { id: "ja", nativeName: "日本語", englishName: "Japanese" },
};

const STORAGE_KEY = "specrails-web:language";
const DEFAULT_LANGUAGE: LanguageId = "en";

export function isLanguageId(value: unknown): value is LanguageId {
  return typeof value === "string" && (LANGUAGE_IDS as readonly string[]).includes(value);
}

/** What the frame of every page says; each page keeps its own copy beside it (`*-copy.ts`). */
export interface SiteCopy {
  nav: {
    product: string;
    docs: string;
    download: string;
    github: string;
    donate: string;
    sections: string;
    menu: string;
    resources: string;
  };
  language: {
    label: string;
    change: string;
  };
}

export const SITE_COPY: Record<LanguageId, SiteCopy> = {
  en: {
    nav: { product: "Product", docs: "Docs", download: "Download", github: "GitHub", donate: "Donate on Ko-fi", sections: "Sections", menu: "Menu", resources: "Resources" },
    language: { label: "Language", change: "Change language" },
  },
  es: {
    nav: { product: "Producto", docs: "Docs", download: "Descargar", github: "GitHub", donate: "Donar en Ko-fi", sections: "Secciones", menu: "Menú", resources: "Recursos" },
    language: { label: "Idioma", change: "Cambiar idioma" },
  },
  fr: {
    nav: { product: "Produit", docs: "Docs", download: "Télécharger", github: "GitHub", donate: "Faire un don sur Ko-fi", sections: "Sections", menu: "Menu", resources: "Ressources" },
    language: { label: "Langue", change: "Changer de langue" },
  },
  de: {
    nav: { product: "Produkt", docs: "Docs", download: "Download", github: "GitHub", donate: "Auf Ko-fi spenden", sections: "Bereiche", menu: "Menü", resources: "Ressourcen" },
    language: { label: "Sprache", change: "Sprache ändern" },
  },
  pt: {
    nav: { product: "Produto", docs: "Docs", download: "Baixar", github: "GitHub", donate: "Doar no Ko-fi", sections: "Seções", menu: "Menu", resources: "Recursos" },
    language: { label: "Idioma", change: "Alterar idioma" },
  },
  it: {
    nav: { product: "Prodotto", docs: "Docs", download: "Scarica", github: "GitHub", donate: "Dona su Ko-fi", sections: "Sezioni", menu: "Menu", resources: "Risorse" },
    language: { label: "Lingua", change: "Cambia lingua" },
  },
  zh: {
    nav: { product: "产品", docs: "文档", download: "下载", github: "GitHub", donate: "在 Ko-fi 上捐助", sections: "栏目", menu: "菜单", resources: "资源" },
    language: { label: "语言", change: "切换语言" },
  },
  ja: {
    nav: { product: "製品", docs: "Docs", download: "ダウンロード", github: "GitHub", donate: "Ko-fi で寄付する", sections: "セクション", menu: "メニュー", resources: "リソース" },
    language: { label: "言語", change: "言語を変更" },
  },
};

interface I18nContextValue {
  languageId: LanguageId;
  language: LanguageDescriptor;
  content: SiteCopy;
  setLanguage: (next: LanguageId) => void;
}

function detectBrowserLanguage(): LanguageId {
  if (typeof navigator === "undefined") return DEFAULT_LANGUAGE;
  const candidates =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];

  for (const tag of candidates) {
    const base = tag?.toLowerCase().split("-")[0];
    if (isLanguageId(base)) return base;
  }
  return DEFAULT_LANGUAGE;
}

function readInitialLanguage(): LanguageId {
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (isLanguageId(stored)) return stored;
    } catch {
      // Ignore storage failures and fall back to browser detection.
    }
  }
  return detectBrowserLanguage();
}

const fallbackContext: I18nContextValue = {
  languageId: DEFAULT_LANGUAGE,
  language: LANGUAGES[DEFAULT_LANGUAGE],
  content: SITE_COPY[DEFAULT_LANGUAGE],
  setLanguage: () => undefined,
};

const I18nContext = createContext<I18nContextValue>(fallbackContext);

export function I18nProvider({ children }: { children: ReactNode }): JSX.Element {
  const [languageId, setLanguageId] = useState<LanguageId>(() => readInitialLanguage());

  useEffect(() => {
    document.documentElement.lang = languageId;
  }, [languageId]);

  useEffect(() => {
    const sync = () => setLanguageId(readInitialLanguage());
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) sync();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const setLanguage = useCallback((next: LanguageId) => {
    setLanguageId(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Keep the runtime switch even if persistence is unavailable.
    }
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      languageId,
      language: LANGUAGES[languageId],
      content: SITE_COPY[languageId],
      setLanguage,
    }),
    [languageId, setLanguage],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
