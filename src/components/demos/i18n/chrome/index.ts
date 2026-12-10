import type { ReplicaLoaders } from "@/components/demos/i18n/replica";
import en, { type ChromeText } from "./en";

export { en };
export type { ChromeText };

export const loaders: ReplicaLoaders<ChromeText> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  it: () => import("./it"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
};
