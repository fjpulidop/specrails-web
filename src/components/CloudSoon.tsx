import { CLOUD_COPY } from "@/lib/cloud-copy";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Beside the name of Specrails Cloud, wherever it is offered, while only those invited get in. */
export function CloudSoon({ className }: { className?: string }) {
  const { languageId } = useI18n();
  return (
    <span className={cn("inline-block shrink-0 whitespace-nowrap rounded-full border border-border bg-surface-2 px-2 py-0.5 align-middle text-xs font-medium leading-4 tracking-normal text-foreground", className)}>
      {CLOUD_COPY[languageId].soon}
    </span>
  );
}
