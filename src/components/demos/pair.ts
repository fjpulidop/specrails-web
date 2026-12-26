import { useEffect, useRef, useState } from "react";
import { useDesktopDemo, usePhoneDemo, type AppDemo } from "@/components/demos/DesktopFrame";
import { walk } from "@/components/demos/phone-walk";
import type { StageWindow, Target } from "@/films/hands";

/*
 * The computer and the phone, both the real apps and paired with each other. A
 * paired phone talks to Desktop over its own channel; here the page is that
 * channel: it hands each frame to the other side as it came.
 */
const FRAME = "specrails-demo:phone";

export interface DemoPair {
  desktop: AppDemo;
  phone: AppDemo;
}

/** `mission`: the one the computer opens on. */
export function usePair(mission?: string): DemoPair {
  const other = useRef<AppDemo>();
  const desktop = useDesktopDemo("companion", (message) => {
    if (message.type === FRAME) other.current?.send(message);
  }, mission);
  const phone = usePhoneDemo((message) => {
    if (message.type === FRAME) desktop.send(message);
  });
  other.current = phone;
  return { desktop, phone };
}

/** Where to walk the phone to. */
export interface PhoneWalk {
  steps: readonly Target[];
}

/**
 * Walks the phone to a place once both apps are there, and says where the finger is meanwhile. A new `to` is a new walk.
 * Whoever touches the phone has it, and the walk is over. `onEnd`: it got there, or it is the visitor's.
 */
export function usePhoneWalk({ desktop, phone }: DemoPair, to: PhoneWalk | undefined, onEnd?: () => void): { x: number; y: number } | undefined {
  const [finger, setFinger] = useState<{ x: number; y: number }>();
  const { frame, ready } = phone;
  const paired = ready && desktop.ready;
  const ended = useRef(onEnd);
  ended.current = onEnd;

  useEffect(() => {
    const win = frame.current?.contentWindow as StageWindow | null | undefined;
    if (!to || !paired || !win) return;
    const stop = new AbortController();
    const taken = (event: Event) => {
      if (!event.isTrusted) return;
      stop.abort();
      ended.current?.();
    };
    win.addEventListener("pointerdown", taken, true);
    void walk(win, to.steps, { signal: stop.signal, finger: setFinger }).then(() => {
      win.removeEventListener("pointerdown", taken, true);
      if (!stop.signal.aborted) ended.current?.();
    });
    return () => {
      stop.abort();
      win.removeEventListener("pointerdown", taken, true);
    };
  }, [to, frame, paired]);

  return finger;
}
