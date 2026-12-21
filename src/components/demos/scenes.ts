import { lazy, type ComponentType } from "react";
import type { DemoId } from "@/lib/demo-copy";

/** Load the shared player on demand. Only the active scene loads images. */
export const SCENE_LOADERS: Record<DemoId, () => Promise<{ default: ComponentType }>> = {
  intent: () => import("./DesktopTour").then(({ desktopScene }) => ({ default: desktopScene("intent") })),
  rails: () => import("./DesktopTour").then(({ desktopScene }) => ({ default: desktopScene("rails") })),
  loops: () => import("./DesktopTour").then(({ desktopScene }) => ({ default: desktopScene("loops") })),
  providers: () => import("./DesktopTour").then(({ desktopScene }) => ({ default: desktopScene("providers") })),
  observability: () => import("./DesktopTour").then(({ desktopScene }) => ({ default: desktopScene("observability") })),
  mcp: () => import("./DesktopTour").then(({ desktopScene }) => ({ default: desktopScene("mcp") })),
  projects: () => import("./DesktopTour").then(({ desktopScene }) => ({ default: desktopScene("projects") })),
};

export const SCENES: Record<DemoId, ComponentType> = {
  intent: lazy(SCENE_LOADERS.intent),
  rails: lazy(SCENE_LOADERS.rails),
  loops: lazy(SCENE_LOADERS.loops),
  providers: lazy(SCENE_LOADERS.providers),
  observability: lazy(SCENE_LOADERS.observability),
  mcp: lazy(SCENE_LOADERS.mcp),
  projects: lazy(SCENE_LOADERS.projects),
};

/** The scenes the landing shows on a phone, as a whole Desktop window (`/replica/:scene` in a frame). */
export const PHONE_SCENES = ["intent", "rails", "loops"] as const satisfies readonly DemoId[];
export type PhoneSceneId = (typeof PHONE_SCENES)[number];
export const isPhoneScene = (id: string | undefined): id is PhoneSceneId =>
  (PHONE_SCENES as readonly string[]).includes(id ?? "");
