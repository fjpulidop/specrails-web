import type { ProjectsText } from "@/components/demos/i18n/projects/en";
import dialogs from "@/components/demos/i18n/projects/de/dialogs";
import builder from "@/components/demos/i18n/projects/de/builder";
import mission from "@/components/demos/i18n/projects/de/mission";

const de: ProjectsText = { ...dialogs, ...builder, ...mission };

export default de;
