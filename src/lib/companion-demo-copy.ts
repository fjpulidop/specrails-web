import type { LanguageId } from "@/lib/i18n";

/** Accessible names of the two apps of the Companion demo. */
export interface CompanionDemoCopy {
  phone: string;
  desktop: string;
}

export const COMPANION_DEMO_COPY: Record<LanguageId, CompanionDemoCopy> = {
  en: { phone: "the app on a phone", desktop: "paired with the phone" },
  es: { phone: "la app en un móvil", desktop: "vinculado con el móvil" },
  fr: { phone: "l’app sur un téléphone", desktop: "associé au téléphone" },
  de: { phone: "die App auf einem Handy", desktop: "mit dem Handy gekoppelt" },
  pt: { phone: "o app em um celular", desktop: "pareado com o celular" },
  it: { phone: "l’app su un telefono", desktop: "abbinato al telefono" },
  zh: { phone: "手机上的应用", desktop: "已与手机配对" },
  ja: { phone: "スマートフォン上のアプリ", desktop: "スマートフォンとペアリング済み" },
};
