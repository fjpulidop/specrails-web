import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** The width a Desktop window is laid out at before it is scaled to the stage. */
const APP_WIDTH = 1080;
/** Narrower stages (tablets, phones) use the app's own responsive layout. */
const MIN_WIDTH = 800;

/**
 * Draws the app as a Desktop window seen from a little further away: it is
 * laid out at the app's own width and scaled down to the room there is, so a
 * small stage shows a whole, well-proportioned window instead of a cramped one.
 * A transform (not `zoom`) keeps coordinates consistent across browsers; the
 * outer box takes the scaled height.
 */
export function StageScale({ children, from = MIN_WIDTH }: { children: ReactNode; from?: number }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ scale: number; width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const frame = outer.current;
    const content = inner.current;
    if (!frame || !content || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const room = frame.clientWidth;
      if (room < from || room >= APP_WIDTH) return setBox(null);
      const scale = room / APP_WIDTH;
      const height = Math.ceil(content.offsetHeight * scale);
      setBox((now) => (now && now.scale === scale && now.height === height ? now : { scale, width: APP_WIDTH, height }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(content);
    return () => observer.disconnect();
  }, [from]);

  const scale = box?.scale ?? 1;
  return (
    <div ref={outer} style={box ? { height: box.height } : undefined}>
      <div
        ref={inner}
        className="origin-top-left"
        style={
          {
            "--stage-h": `calc(var(--stage-fit, 35rem) / ${scale})`,
            ...(box ? { width: box.width, transform: `scale(${scale})` } : {}),
          } as CSSProperties
        }
      >
        {children}
      </div>
    </div>
  );
}

export default StageScale;
