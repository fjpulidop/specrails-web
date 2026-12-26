import CompanionScene from "@/components/demos/CompanionScene";
import { DesktopScene } from "@/components/demos/DesktopScene";
import McpScene from "@/components/demos/McpScene";
import type { DemoId } from "@/lib/demo-copy";

/**
 * One scene of the landing's stage. The two that have something beside the window weigh very little, and come with the
 * page: asked for when they are opened, one that did not arrive could not be had again without loading the page.
 */
export function StageScene({ id }: { id: DemoId }) {
  if (id === "mcp") return <McpScene />;
  if (id === "companion") return <CompanionScene />;
  return <DesktopScene tab={id} />;
}
