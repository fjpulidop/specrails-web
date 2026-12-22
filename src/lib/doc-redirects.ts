/**
 * Guide pages that no longer exist, and the page that took their place. Desktop's guide was
 * rewritten around missions, Intent → Spec, building live or alone, and chains: an old link
 * lands on what replaced it rather than on "not found".
 */
export const DOC_REDIRECTS: Readonly<Record<string, string>> = {
  // Flow mode became Intent mode, which became defining an Intent that is saved as a Spec.
  'missions-flow-mode': 'missions-from-intent-to-spec',
  'missions-intent-mode': 'missions-from-intent-to-spec',
  'specs-add-spec-quick-mode': 'missions-from-intent-to-spec',
  'specs-add-spec-explore-mode': 'missions-from-intent-to-spec',
  'specs-drafts-and-contract-layer': 'specs-inside-a-spec',
  'specs-specs-and-the-backlog': 'specs-specs-and-the-board',
  'missions-review-and-delivery': 'building-verification-review-and-delivery',
  // Rails, jobs and loops gave way to Specs built live or alone, under their rules.
  'pipeline-rails-and-jobs': 'building-live-or-alone',
  'pipeline-batch-implement-and-multi-feature': 'building-live-or-alone',
  'pipeline-the-job-detail-view': 'building-live-or-alone',
  'pipeline-picking-an-engine-per-rail': 'building-live-or-alone',
  'pipeline-the-loop-builder': 'building-rules-and-limits',
  'pipeline-agent-safety-policy': 'building-agent-safety-policy',
  // One agent builds each Spec: the provider and model are chosen where it starts.
  'agents-meet-the-agents': 'integrations-ai-providers',
  'agents-profiles-and-the-balanced-default': 'integrations-ai-providers',
  'agents-customizing-models-per-agent': 'integrations-ai-providers',
  'agents-custom-agents-catalog': 'integrations-ai-providers',
  'integrations-agent-chat': 'missions-first-mission',
  'getting-started-search-inbox-and-live-board': 'getting-started-the-inbox',
  'getting-started-create-a-new-product': 'getting-started-adding-your-first-project',
  'insights-analytics-and-cost-tracking': 'insights-spend-and-limits',
  'settings-pipeline-telemetry-and-diagnostics': 'settings-telemetry-and-diagnostics',
  // Testing on a phone was removed from Desktop.
  'integrations-mobile-app-testing': '',
};

/** Where an old guide page now lives (`/docs` when nothing replaced it). */
export const docRedirectTarget = (slug: string): string => DOC_REDIRECTS[slug] ? `/docs/${DOC_REDIRECTS[slug]}` : '/docs';
