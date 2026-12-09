import type { ReplicaLoaders } from "@/components/demos/i18n/replica";
import en, { type ProjectsText } from "@/components/demos/i18n/projects/en";

export const loaders: ReplicaLoaders<ProjectsText> = {
  es: () => import("./es"),
  fr: () => import("./fr"),
  de: () => import("./de"),
  pt: () => import("./pt"),
  it: () => import("./it"),
  zh: () => import("./zh"),
  ja: () => import("./ja"),
};

export { en };
export type { ProjectsText };
