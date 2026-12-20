import { useI18n } from "@/lib/i18n";
import { tour } from "./tour-copy";

export function useTour() {
  const { languageId } = useI18n();
  return (key: keyof typeof tour) => tour[key][languageId];
}
