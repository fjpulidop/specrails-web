import type { ReplicaLoaders } from "@/components/demos/i18n/replica";
import en, { type McpText } from "./en";

export const loaders: ReplicaLoaders<McpText> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  it: () => import("./it"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
};

export { en };
export type { McpText };
