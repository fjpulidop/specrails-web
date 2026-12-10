import type { ReplicaLoaders } from "@/components/demos/i18n/replica";
import en, { type ObservabilityText } from "./en";

export { en };
export type { ObservabilityText };

export const loaders: ReplicaLoaders<ObservabilityText> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  it: () => import("./it"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
};
