import type { ReplicaLoaders } from "@/components/demos/i18n/replica";
import en, { type LoopsText } from "./en";

export { en };
export type { LoopsText };

export const loaders: ReplicaLoaders<LoopsText> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  it: () => import("./it"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
};
