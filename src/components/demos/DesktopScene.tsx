import { DesktopFrame, STAGE_HEIGHT, useDesktopDemo } from "@/components/demos/DesktopFrame";
import { DEMO_COPY, type DemoId } from "@/lib/demo-copy";
import { useI18n } from "@/lib/i18n";

/** One scene of the real app, alone on the stage. `tab` names it; `scene` is the app's own name for it when they differ. */
export function DesktopScene({ tab, scene = tab }: { tab: DemoId; scene?: string }) {
  const { languageId } = useI18n();
  return <DesktopFrame demo={useDesktopDemo(scene)} title={DEMO_COPY[languageId].tabs[tab].title} className={STAGE_HEIGHT} />;
}

export default DesktopScene;
