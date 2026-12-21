import { useRef } from "react";
import { DesktopFrame, STAGE_HEIGHT, useDesktopDemo, usePhoneDemo, type AppDemo } from "@/components/demos/DesktopFrame";
import { PhoneFrame } from "@/components/demos/PhoneFrame";
import { COMPANION_DEMO_COPY } from "@/lib/companion-demo-copy";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * The computer and the phone, both the real apps and paired with each other. A
 * paired phone talks to Desktop over its own channel; here the page is that
 * channel: it hands each frame to the other side as it came.
 */
const FRAME = "specrails-demo:phone";

export default function CompanionScene({ className }: { className?: string }) {
  const { languageId } = useI18n();
  const copy = COMPANION_DEMO_COPY[languageId];
  const phone = useRef<AppDemo>();
  const desktop = useDesktopDemo("companion", (message) => {
    if (message.type === FRAME) phone.current?.send(message);
  });
  phone.current = usePhoneDemo((message) => {
    if (message.type === FRAME) desktop.send(message);
  });

  return (
    <div className={cn("flex flex-col items-center gap-4 md:relative md:block", STAGE_HEIGHT, "max-md:h-auto", className)}>
      <DesktopFrame demo={desktop} title={copy.desktopLabel} className="h-[460px] w-full md:absolute md:bottom-6 md:left-[13%] md:right-0 md:top-0 md:h-auto md:w-auto" />
      <PhoneFrame demo={phone.current} title={copy.phoneLabel} className="w-[min(320px,86vw)] md:absolute md:bottom-0 md:left-0 md:z-10 md:h-[97%] md:w-auto" />
    </div>
  );
}
