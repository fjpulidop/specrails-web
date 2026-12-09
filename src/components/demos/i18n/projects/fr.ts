import type { ProjectsText } from "@/components/demos/i18n/projects/en";
import dialogs from "@/components/demos/i18n/projects/fr/dialogs";
import builder from "@/components/demos/i18n/projects/fr/builder";
import mission from "@/components/demos/i18n/projects/fr/mission";

const fr: ProjectsText = { ...dialogs, ...builder, ...mission };

export default fr;
