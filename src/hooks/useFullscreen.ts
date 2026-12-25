import { useCallback, useEffect, useState, type RefObject } from "react";

type FullDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void };
type FullElement = HTMLElement & { webkitRequestFullscreen?: () => void };

const current = () => document.fullscreenElement ?? (document as FullDocument).webkitFullscreenElement ?? null;

export interface Fullscreen {
  on: boolean;
  /** An iPhone only gives its full screen to a video: the element fills the window instead, and has to look like it. */
  filling: boolean;
  toggle: () => void;
  leave: () => void;
}

/** One element of the page, as big as the screen. */
export function useFullscreen(ref: RefObject<HTMLElement>): Fullscreen {
  const [shown, setShown] = useState(false);
  const [filling, setFilling] = useState(false);

  useEffect(() => {
    const changed = () => setShown(ref.current !== null && current() === ref.current);
    const events = ["fullscreenchange", "webkitfullscreenchange"];
    for (const event of events) document.addEventListener(event, changed);
    return () => {
      for (const event of events) document.removeEventListener(event, changed);
    };
  }, [ref]);

  const leave = useCallback(() => {
    setFilling(false);
    const page = document as FullDocument;
    if (page.fullscreenElement) void page.exitFullscreen().catch(() => undefined);
    else if (page.webkitFullscreenElement) page.webkitExitFullscreen?.();
  }, []);

  const toggle = useCallback(() => {
    const element = ref.current as FullElement | null;
    if (filling || current()) leave();
    else if (element?.requestFullscreen) void element.requestFullscreen().catch(() => setFilling(true));
    else if (element?.webkitRequestFullscreen) element.webkitRequestFullscreen();
    else setFilling(true);
  }, [filling, leave, ref]);

  // The page behind it stays where it was.
  useEffect(() => {
    if (!filling) return;
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = "hidden";
    const key = (event: KeyboardEvent) => event.key === "Escape" && setFilling(false);
    document.addEventListener("keydown", key);
    return () => {
      style.overflow = before;
      document.removeEventListener("keydown", key);
    };
  }, [filling]);

  return { on: shown || filling, filling, toggle, leave };
}
