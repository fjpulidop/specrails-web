import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { useI18n } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { currentTheme, setTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Light / dark button: shows the theme a click takes you to. */
export function ThemeToggle({ className, iconClassName }: { className?: string; iconClassName?: string }) {
  const theme = useTheme();
  const { languageId } = useI18n();
  const label = PRODUCT_COPY[languageId].theme;
  const Icon = theme === "dark" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => setTheme(currentTheme() === "dark" ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground",
        className,
      )}
    >
      <Icon className={cn("h-4 w-4", iconClassName)} aria-hidden="true" />
    </button>
  );
}
