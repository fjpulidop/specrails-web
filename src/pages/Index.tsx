import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSeo } from "@/hooks/useSeo";
import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import LandingStage from "@/components/LandingStage";
import MobileLanding from "@/components/MobileLanding";
import { usePhoneLayout } from "@/hooks/usePhoneLayout";
import { CloudSection } from "@/components/CloudSection";
import CompanionSection from "@/components/CompanionSection";
import { DocumentationShowcase, ProductIndex } from "@/components/ProductLanding";
import { PHONE_SCENES } from "@/lib/demo-copy";
import { useI18n } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";

export default function Index() {
  const { hash } = useLocation();
  const phone = usePhoneLayout();
  const { languageId } = useI18n();
  const c = PRODUCT_COPY[languageId];
  useSeo({
    title: `Specrails — ${c.title} ${c.accent}`,
    description: c.intro,
    canonical: "https://specrails.dev/",
  });
  useEffect(() => {
    if (!/^#[a-zA-Z][\w-]*$/.test(hash)) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const go = (behavior: ScrollBehavior) =>
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior });
    go(reduce ? "instant" : "smooth");
    // Sections above the target can grow after the
    // first paint; settle on the anchor again once the layout has caught up.
    const settle = window.setTimeout(() => go("instant"), 700);
    return () => window.clearTimeout(settle);
  }, [hash]);
  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-surface-2 focus:px-4 focus:py-2"
      >
        {c.skip}
      </a>
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="px-5 outline-none sm:px-8"
      >
        {phone ? (
          <MobileLanding />
        ) : (
          <>
            <LandingStage />
            <CompanionSection />
          </>
        )}
        <CloudSection />
        <ProductIndex scenes={phone ? PHONE_SCENES : undefined} />
        <DocumentationShowcase />
      </main>
      <FooterSection />
    </div>
  );
}
