import type { ProjectsText } from "@/components/demos/i18n/projects/en";
import dialogs from "@/components/demos/i18n/projects/zh/dialogs";
import builder from "@/components/demos/i18n/projects/zh/builder";
import mission from "@/components/demos/i18n/projects/zh/mission";

const zh: ProjectsText = { ...dialogs, ...builder, ...mission };

export default zh;
