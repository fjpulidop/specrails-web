import { useEffect, useState } from "react";
import { useI18n, type LanguageId } from "@/lib/i18n";

/*
 * The replicas speak the site's language, with the strings the real app shows
 * in that language (taken from the Desktop client's locale files). English
 * ships with each replica; the other languages are separate chunks fetched
 * when the visitor's language needs them, and English shows until they land.
 */
export type ReplicaLoaders<T> = Partial<Record<Exclude<LanguageId, "en">, () => Promise<{ default: T }>>>;

const cache = new WeakMap<object, Map<LanguageId, unknown>>();

export function useReplicaText<T extends object>(en: T, loaders: ReplicaLoaders<T>): T {
  const { languageId } = useI18n();
  const known = cache.get(loaders)?.get(languageId) as T | undefined;
  const [loaded, setLoaded] = useState<{ language: LanguageId; text: T } | null>(
    known ? { language: languageId, text: known } : null,
  );

  useEffect(() => {
    if (languageId === "en") return;
    const hit = cache.get(loaders)?.get(languageId) as T | undefined;
    if (hit) {
      setLoaded({ language: languageId, text: hit });
      return;
    }
    const load = loaders[languageId];
    if (!load) return;
    let alive = true;
    void load()
      .then((module) => {
        // A translation may lag behind English: missing keys fall back to it.
        const text = { ...en, ...module.default };
        const byLanguage = cache.get(loaders) ?? new Map<LanguageId, unknown>();
        byLanguage.set(languageId, text);
        cache.set(loaders, byLanguage);
        if (alive) setLoaded({ language: languageId, text });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [languageId, loaders, en]);

  return languageId !== "en" && loaded?.language === languageId ? loaded.text : en;
}

/** Fills `{{name}}` placeholders, as the app's own strings use them. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
