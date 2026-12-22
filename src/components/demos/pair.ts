import { useRef } from "react";
import { useDesktopDemo, usePhoneDemo, type AppDemo } from "@/components/demos/DesktopFrame";

/*
 * The computer and the phone, both the real apps and paired with each other. A
 * paired phone talks to Desktop over its own channel; here the page is that
 * channel: it hands each frame to the other side as it came.
 */
const FRAME = "specrails-demo:phone";

export function usePair(): { desktop: AppDemo; phone: AppDemo } {
  const other = useRef<AppDemo>();
  const desktop = useDesktopDemo("companion", (message) => {
    if (message.type === FRAME) other.current?.send(message);
  });
  const phone = usePhoneDemo((message) => {
    if (message.type === FRAME) desktop.send(message);
  });
  other.current = phone;
  return { desktop, phone };
}
