import { DesktopFrame, STAGE_HEIGHT } from "@/components/demos/DesktopFrame";
import { PhoneFrame } from "@/components/demos/PhoneFrame";
import { usePair, usePhoneWalk, type PhoneWalk } from "@/components/demos/pair";
import { MOMENT_WALKS } from "@/components/demos/phone-walk";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * The stage's scene of the pair: the computer, and the phone in front of it. Both
 * open on the mission that waits for an answer, so it can be given on either and
 * be seen to arrive on the other.
 */
const MISSION = "demo-mission-55";
const TO_THE_MISSION: PhoneWalk = { steps: MOMENT_WALKS[1] };

export default function CompanionScene() {
  const { languageId } = useI18n();
  const copy = COMPANION_DEMO_COPY[languageId];
  const pair = usePair(MISSION);
  const finger = usePhoneWalk(pair, TO_THE_MISSION);

  return (
    <div className={cn("flex flex-col items-center gap-4 md:relative md:block", STAGE_HEIGHT, "max-md:h-auto")}>
      <DesktopFrame demo={pair.desktop} title={copy.desktop} className="h-[460px] w-full md:absolute md:bottom-6 md:left-[13%] md:right-0 md:top-0 md:h-auto md:w-auto" />
      <PhoneFrame demo={pair.phone} title={copy.phone} finger={finger} className="w-[min(320px,86vw)] md:absolute md:bottom-0 md:left-0 md:z-10 md:h-[97%] md:w-auto" />
    </div>
  );
}
