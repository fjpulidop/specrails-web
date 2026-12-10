import dialogs from "@/components/demos/i18n/projects/en/dialogs";
import builder from "@/components/demos/i18n/projects/en/builder";
import mission from "@/components/demos/i18n/projects/en/mission";

/* The Projects scene in English: one flat table, split by area of the scene. */
const en = { ...dialogs, ...builder, ...mission };

export default en;
export type ProjectsText = typeof en;
