import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { I18nProvider, useI18n } from "@/lib/i18n";
import Index from "./pages/Index.tsx";
import { PageSplitTransition } from "@/components/PageSplitTransition";
import { PageStart } from "@/components/PageStart";
import { DOC_REDIRECTS, docRedirectTarget } from "@/lib/doc-redirects";

// Index stays eager (the landing). Everything else is route-split so the docs
// markdown/highlight stack and subpage code stay off the initial bundle.
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const loadDocsLayout = () => import("./pages/DocsLayout.tsx");
const DocsLayout = lazy(loadDocsLayout);
const loadDocPage = () => import("./pages/DocPage.tsx");
const DocPage = lazy(loadDocPage);
const loadDocsIndex = () => import("./pages/DocsIndex.tsx");
const DocsIndex = lazy(loadDocsIndex);
const loadDownloadPage = () => import("./pages/DownloadPage.tsx");
const DownloadPage = lazy(loadDownloadPage);
const loadPrivacyPage = () => import("./pages/PrivacyPage.tsx");
const PrivacyPage = lazy(loadPrivacyPage);
const loadCompanionPage = () => import("./pages/CompanionPage.tsx");
const CompanionPage = lazy(loadCompanionPage);
const loadCloudPage = () => import("./pages/CloudPage.tsx");
const CloudPage = lazy(loadCloudPage);
const loadVideosPage = () => import("./pages/VideosPage.tsx");
const VideosPage = lazy(loadVideosPage);

/** Loads a page's code ahead of the page-split transition into it. */
function preloadPage(pathname: string): Promise<unknown> {
  if (pathname === "/download") return loadDownloadPage();
  if (pathname === "/companion") return loadCompanionPage();
  if (pathname === "/cloud") return loadCloudPage();
  if (pathname === "/privacy") return loadPrivacyPage();
  if (pathname === "/learn" || pathname === "/videos") return loadVideosPage();
  if (pathname === "/docs") return Promise.all([loadDocsLayout(), loadDocsIndex()]);
  if (pathname.startsWith("/docs/")) return Promise.all([loadDocsLayout(), loadDocPage()]);
  return Promise.resolve();
}

function RouteLoading() {
  const { languageId } = useI18n();
  const label = {
    en: "Loading…", es: "Cargando…", fr: "Chargement…", de: "Wird geladen…",
    pt: "A carregar…", it: "Caricamento…", zh: "正在加载…", ja: "読み込み中…",
  }[languageId];
  return <div role="status" className="grid min-h-screen place-content-center gap-3 bg-background text-center"><span className="font-mono text-sm text-foreground">specrails</span><span className="text-sm text-muted-foreground">{label}</span></div>;
}

const App = () => (
  <I18nProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
          <PageSplitTransition preload={preloadPage} />
          <Suspense fallback={<RouteLoading />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/docs" element={<DocsLayout />}>
              <Route index element={<DocsIndex />} />
              <Route path=":slug" element={<DocPage />} />
            </Route>
            <Route path="/agents" element={<Navigate to="/" replace />} />
            {/* specrails-core is Desktop's built-in engine, not a separate product: old /core links land on the guide's start. */}
            <Route path="/core" element={<Navigate to="/docs/getting-started" replace />} />
            {/* Guide pages that no longer exist land on the page that replaced them. */}
            {Object.keys(DOC_REDIRECTS).map((slug) => <Route key={slug} path={`/docs/${slug}`} element={<Navigate to={docRedirectTarget(slug)} replace />} />)}
            <Route path="/desktop" element={<Navigate to="/" replace />} />
            <Route path="/download" element={<DownloadPage />} />
            <Route path="/companion" element={<CompanionPage />} />
            <Route path="/cloud" element={<CloudPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            {/* Learn: the Specrails video series. /videos was its first name. */}
            <Route path="/learn" element={<VideosPage />} />
            <Route path="/videos" element={<Navigate to="/learn" replace />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <PageStart />
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </I18nProvider>
);

export default App;
