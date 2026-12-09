import { useEffect, useState } from "react";

/** A phone, upright or on its side: narrow, or a low touch screen. Tablets get the full layout. */
export const PHONE_QUERY = "(max-width: 767px), (pointer: coarse) and (max-height: 500px)";

export const isPhoneLayout = (): boolean =>
  typeof window !== "undefined" && Boolean(window.matchMedia?.(PHONE_QUERY)?.matches);

/** Known on the first render, so a phone never paints (or downloads) the desktop landing. */
export function usePhoneLayout(): boolean {
  const [phone, setPhone] = useState(isPhoneLayout);
  useEffect(() => {
    const query = window.matchMedia?.(PHONE_QUERY);
    if (!query) return;
    const onChange = () => setPhone(query.matches);
    onChange();
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);
  return phone;
}
