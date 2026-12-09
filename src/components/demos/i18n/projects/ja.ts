import type { ProjectsText } from "@/components/demos/i18n/projects/en";
import dialogs from "@/components/demos/i18n/projects/ja/dialogs";
import builder from "@/components/demos/i18n/projects/ja/builder";
import mission from "@/components/demos/i18n/projects/ja/mission";

const ja: ProjectsText = { ...dialogs, ...builder, ...mission };

export default ja;
