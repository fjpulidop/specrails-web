import type { LanguageId } from "@/lib/i18n";

/** A quotation between straight marks, which stays as it is, or an apostrophe. */
const QUOTED_OR_APOSTROPHE = /(^|[^\p{L}\p{N}}'])'[^']*'(?!\p{L})|'/gu;

/**
 * A text of the guide as it is shown, here and in Desktop. It has in it what the keyboard has:
 * - a mark that goes apart from its word (the % of a number and, in French, `: ; ? !` and the quotation
 *   marks) has a plain space before it, and is shown with one where a line cannot break;
 * - the apostrophe is the straight one, or the curly one: it is always shown curly.
 */
export function shownMarks(language: LanguageId, text: string): string {
  return text
    .replace(language === "fr" ? / (?=[:;?!»%])|« /g : / (?=%)/g, (found) => found.replace(" ", "\u00a0"))
    .replace(QUOTED_OR_APOSTROPHE, (found) => (found === "'" ? "\u2019" : found));
}
