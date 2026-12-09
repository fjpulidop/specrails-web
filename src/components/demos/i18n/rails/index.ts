import type { ReplicaLoaders } from "@/components/demos/i18n/replica";
import en, { type RailsText } from "./en";

export { en };
export type { RailsText };

export const loaders: ReplicaLoaders<RailsText> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  it: () => import("./it"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
};
