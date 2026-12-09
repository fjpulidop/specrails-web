import type { ReplicaLoaders } from "@/components/demos/i18n/replica";
import en, { type ProvidersText } from "./en";

export const loaders: ReplicaLoaders<ProvidersText> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  it: () => import("./it"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
};

export { en };
export type { ProvidersText };
