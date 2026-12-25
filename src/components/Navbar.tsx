import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Github,
  Coffee,
  Menu,
  ArrowDown,
} from "lucide-react";
import { DocsDropdown } from "@/components/DocsDropdown";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import {
  Sheet,
  SheetContent,
  SheetClose,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import SpecrailsLogo from "@/components/SpecrailsLogo";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { VIDEOS_COPY } from "@/lib/videos-copy";

// openspec: hero-redesign-hub-primary

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { content, languageId } = useI18n();
  const copy = PRODUCT_COPY[languageId];
  const { nav } = content;

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    handler();
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const navLinkClass =
    "text-sm text-muted-foreground hover:text-foreground transition-colors";

  const sectionLinks: { label: string; href: string; route?: boolean }[] = [
    { label: nav.product, href: "/#product" },
    { label: copy.workflow, href: "/#specs" },
    { label: VIDEOS_COPY[languageId].nav, href: "/learn", route: true },
    { label: "Companion", href: "/#companion" },
    { label: "Cloud", href: "/cloud", route: true },
  ];

  return (
    <nav
      data-site-nav=""
      aria-label={copy.navigation}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-background/80 backdrop-blur-xl border-b border-border/20 shadow-sm"
          : "bg-background/90 border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8 xl:px-0">
        {/* Logo — the Specrails mark (always visible). */}
        <Link
          to="/"
          data-logo="nav"
          className="flex items-center"
          aria-label="Specrails"
          onClick={(event) => {
            // Already on the landing page (maybe at a section, /#companion):
            // glide back to the top instead of reloading it.
            if (location.pathname !== "/") return;
            event.preventDefault();
            if (location.hash) history.replaceState(history.state, "", "/");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <SpecrailsLogo height={28} animated />
        </Link>

        {/* Desktop nav — tidy groups + single gradient CTA */}
        <div className="hidden lg:flex items-center gap-1 xl:gap-2">
          {/* Product story */}
          {sectionLinks.map((l) =>
            l.route ? (
              <Link key={l.href} to={l.href} className={cn(navLinkClass, "whitespace-nowrap px-1.5 xl:px-2")}>
                {l.label}
              </Link>
            ) : (
              <a key={l.href} href={l.href} className={cn(navLinkClass, "whitespace-nowrap px-1.5 xl:px-2")}>
                {l.label}
              </a>
            ),
          )}

          {/* Group 3: docs */}
          <DocsDropdown />

          {/* divider */}
          <span className="mx-1 h-4 w-px bg-border/50" aria-hidden="true" />

          {/* Group 4: utilities (icon-only) */}
          <LanguageSwitcher />
          <ThemeToggle />
          <a
            href="https://ko-fi.com/D1D81Y002C"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={nav.donate}
            title={nav.donate}
            className="flex items-center justify-center w-11 h-11 rounded-lg text-muted-foreground hover:text-brand-violet transition-colors"
          >
            <Coffee className="w-5 h-5" />
          </a>
          <a
            href="https://github.com/fjpulidop/specrails-desktop"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={nav.github}
            className="flex items-center justify-center w-11 h-11 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
          >
            <Github className="w-5 h-5" />
          </a>

          {/* Group 5: the ONE primary CTA */}
          <Button
            asChild
            size="sm"
            className="ml-1 h-10 rounded-lg bg-foreground px-4 text-sm text-background hover:bg-foreground/90"
          >
            <Link to="/download">{nav.download}</Link>
          </Button>
        </div>

        {/* Mobile: language, theme + hamburger */}
        <div className="flex lg:hidden items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={copy.menu}
                className="w-11 h-11 text-muted-foreground hover:text-foreground"
              >
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[88vw] max-w-sm p-0 flex flex-col bg-surface-0"
            >
              <SheetTitle className="px-6 pt-6 pb-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                {nav.menu}
              </SheetTitle>

              <nav aria-label={copy.menu} className="flex-1 overflow-y-auto px-3 pb-4">
                {/* Sections */}
                <div className="px-3 pt-4 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {nav.sections}
                </div>
                {sectionLinks.map((l) => (
                  <SheetClose asChild key={l.href}>
                    {l.route ? (
                      <Link
                        to={l.href}
                        className="flex items-center rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-surface-2 transition-colors"
                      >
                        {l.label}
                      </Link>
                    ) : (
                      <a
                        href={l.href}
                        className="flex items-center rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-surface-2 transition-colors"
                      >
                        {l.label}
                      </a>
                    )}
                  </SheetClose>
                ))}

                {/* Docs */}
                <div className="px-3 pt-5 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {nav.resources}
                </div>
                <SheetClose asChild>
                  <Link
                    to="/docs"
                    className="flex items-center gap-2 rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-surface-2 transition-colors"
                  >
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                    {nav.docs}
                  </Link>
                </SheetClose>
                <a
                  href="https://github.com/fjpulidop/specrails-desktop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-surface-2 transition-colors"
                >
                  <Github className="w-5 h-5" />
                  {nav.github}
                </a>
                <a
                  href="https://ko-fi.com/D1D81Y002C"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg px-3 py-3 text-base font-medium text-foreground hover:bg-surface-2 transition-colors"
                >
                  <Coffee className="w-5 h-5" />
                  {nav.donate}
                </a>
              </nav>

              {/* Footer: the download CTA */}
              <div className="border-t border-border/30 px-6 py-5 flex items-center gap-3">
                <SheetClose asChild>
                  <Button
                    asChild
                    className="flex-1 h-11 rounded-full bg-foreground text-background hover:bg-foreground/90"
                  >
                    <Link to="/download">
                      {nav.download}
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
