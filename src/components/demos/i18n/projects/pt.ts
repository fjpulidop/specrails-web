import type { ProjectsText } from "@/components/demos/i18n/projects/en";
import dialogs from "@/components/demos/i18n/projects/pt/dialogs";
import builder from "@/components/demos/i18n/projects/pt/builder";
import mission from "@/components/demos/i18n/projects/pt/mission";

const pt: ProjectsText = { ...dialogs, ...builder, ...mission };

export default pt;
