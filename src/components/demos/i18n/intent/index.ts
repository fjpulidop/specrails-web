import type { ReplicaLoaders } from "@/components/demos/i18n/replica";
import en, { type IntentText } from "@/components/demos/i18n/intent/en";

/** English ships with the scene (it is the landing's hero); every other language is its own chunk. */
export const loaders: ReplicaLoaders<IntentText> = {
  es: () => import("@/components/demos/i18n/intent/es"),
  fr: () => import("@/components/demos/i18n/intent/fr"),
  de: () => import("@/components/demos/i18n/intent/de"),
  pt: () => import("@/components/demos/i18n/intent/pt"),
  it: () => import("@/components/demos/i18n/intent/it"),
  zh: () => import("@/components/demos/i18n/intent/zh"),
  ja: () => import("@/components/demos/i18n/intent/ja"),
};

export { en };
export type { IntentText };
