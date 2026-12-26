import type { LanguageId } from "@/lib/i18n";

/**
 * A line does not begin with a mark that goes apart from its word: the % of a number and, in French,
 * `: ; ? !` and the quotation marks. The guide has a plain space there; Desktop shows it, and so does
 * the site, with one where a line cannot break.
 */
export function keepMarks(language: LanguageId, text: string): string {
  return text.replace(language === "fr" ? / (?=[:;?!»%])|« /g : / (?=%)/g, (found) => found.replace(" ", "\u00a0"));
}
