import { lazy } from "react";
import { DesktopScene } from "@/components/demos/DesktopScene";
import type { DemoId } from "@/lib/demo-copy";

// The scenes with something beside the window come on their own.
const McpScene = lazy(() => import("@/components/demos/McpScene"));
const CompanionScene = lazy(() => import("@/components/demos/CompanionScene"));

/** One scene of the landing's stage. */
export function StageScene({ id }: { id: DemoId }) {
  if (id === "mcp") return <McpScene />;
  if (id === "companion") return <CompanionScene />;
  return <DesktopScene tab={id} />;
}
