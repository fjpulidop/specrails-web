import { DesktopFrame, STAGE_HEIGHT } from "@/components/demos/DesktopFrame";
import { PhoneFrame } from "@/components/demos/PhoneFrame";
import { usePair } from "@/components/demos/pair";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The stage's scene of the pair: the computer, and the phone in front of it. */
export default function CompanionScene() {
  const { languageId } = useI18n();
  const copy = COMPANION_DEMO_COPY[languageId];
  const { desktop, phone } = usePair();

  return (
    <div className={cn("flex flex-col items-center gap-4 md:relative md:block", STAGE_HEIGHT, "max-md:h-auto")}>
      <DesktopFrame demo={desktop} title={copy.desktop} className="h-[460px] w-full md:absolute md:bottom-6 md:left-[13%] md:right-0 md:top-0 md:h-auto md:w-auto" />
      <PhoneFrame demo={phone} title={copy.phone} className="w-[min(320px,86vw)] md:absolute md:bottom-0 md:left-0 md:z-10 md:h-[97%] md:w-auto" />
    </div>
  );
}
