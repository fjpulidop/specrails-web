import { Build, Tour } from "./Tour";
import { useTour } from "./useTour";

export default function RailsDemo() {
  const t = useTour();
  return (
    <Tour id="rails">
      <p className="text-sm text-muted-foreground">Spec #13 · Supervisor · {t("stopped")} · $3 / $3</p>
      <strong>Spec #14 · {t("goal")}</strong>
      <Build />
    </Tour>
  );
}
