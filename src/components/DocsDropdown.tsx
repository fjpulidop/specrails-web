import { Link } from 'react-router-dom';
import { ChevronDown, ArrowUpRight } from 'lucide-react';
import { getDocBySlug } from '@/lib/docs-registry';
import { getDocsCopy } from '@/lib/docs-copy';
import { useI18n } from '@/lib/i18n';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
const journeys = ['getting-started', 'missions-first-mission', 'building-verification-review-and-delivery', 'integrations-mobile-companion'];
export function DocsDropdown() {
  const {languageId, content} = useI18n(); const copy = getDocsCopy(languageId);
  return <DropdownMenu>
    <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground data-[state=open]:text-foreground">
      {content.nav.docs}<ChevronDown className="h-3 w-3" aria-hidden="true" />
    </DropdownMenuTrigger>
    {/* Same surface, offset and rhythm as the language menu (LanguageSwitcher):
        both menus open with their top edges on one line under the navbar. */}
    <DropdownMenuContent align="end" sideOffset={12} className="flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-1 rounded-xl border border-border/50 bg-popover p-1.5 shadow-xl">
      {journeys.map(slug => {
        const doc = getDocBySlug(slug, languageId)!;
        return <DropdownMenuItem key={slug} asChild className="min-h-11 cursor-pointer rounded-lg px-3 py-2.5 focus:bg-surface-2">
          <Link to={`/docs/${slug}`} className="block"><span className="block text-sm font-medium" lang={doc.contentLanguage}>{doc.title}</span>
          {doc.isFallback && <span className="mt-1 block text-xs text-muted-foreground">{copy.english}</span>}</Link>
        </DropdownMenuItem>;
      })}
      <DropdownMenuSeparator />
      <DropdownMenuItem asChild className="min-h-11 cursor-pointer rounded-lg px-3 py-2.5 focus:bg-surface-2"><Link to="/docs" className="flex items-center justify-between text-brand-cyan">{copy.overview}<ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link></DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>;
}
