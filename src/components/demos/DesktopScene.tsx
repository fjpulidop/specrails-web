import { DesktopFrame, STAGE_HEIGHT, useDesktopDemo } from "@/components/demos/DesktopFrame";
import { DEMO_COPY, type DemoId } from "@/lib/demo-copy";
import { useI18n } from "@/lib/i18n";

/** One scene of the real app, alone on the stage. The app gives its scenes the names of the tabs. */
export function DesktopScene({ tab }: { tab: DemoId }) {
  const { languageId } = useI18n();
  return <DesktopFrame demo={useDesktopDemo(tab)} title={DEMO_COPY[languageId].tabs[tab].title} className={STAGE_HEIGHT} />;
}
