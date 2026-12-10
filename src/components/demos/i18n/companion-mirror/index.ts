import type { ReplicaLoaders } from "@/components/demos/i18n/replica";
import en, { type CompanionMirrorText } from "./en";

export { en };
export type { CompanionMirrorText };

export const loaders: ReplicaLoaders<CompanionMirrorText> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  it: () => import("./it"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
};
