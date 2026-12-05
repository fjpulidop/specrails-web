import Navbar from "@/components/Navbar";
import FooterSection from "@/components/FooterSection";
import CompanionSection from "@/components/CompanionSection";
import { useI18n } from "@/lib/i18n";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { useSeo } from "@/hooks/useSeo";

export default function CompanionPage() {
  const { languageId } = useI18n();
  const c = PRODUCT_COPY[languageId];
  useSeo({
    title: `Specrails Companion — ${c.companionTitle}`,
    description: c.companionBody,
    canonical: "https://specrails.dev/companion",
  });
  return (
    <>
      <Navbar />
      <main>
        <CompanionSection standalone />
      </main>
      <FooterSection />
    </>
  );
}
