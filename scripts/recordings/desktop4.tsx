import './src/globals.css'
import { initI18n } from './src/lib/i18n'
import { createRoot } from 'react-dom/client'
import { AgentRuntimeSelector } from './src/features/missions/components/AgentRuntimeSelector'
import { SubscriptionUsageFooter } from './src/features/subscription-usage/components/SubscriptionUsageFooter'
import { SpecPanel } from './src/features/specs/components/spec-panel/SpecPanel'

await initI18n()
const noop = () => {}
const providers = ['Claude Code','Codex','Gemini','Kimi','Local'].map((label,i) => ({label,value:['claude','codex','gemini','kimi','local-demo'][i]}))
createRoot(document.querySelector('#sample-root')).render(location.search === '?board'
  ? <SpecPanel projectId="sample" specId={12} />
  : <div className="flex items-center justify-between">
    <AgentRuntimeSelector provider="claude" providers={providers} models={[{value:'sonnet',label:'Sonnet'}]} model="sonnet"
      efforts={['medium','high']} effort="high" defaultEffort="medium" status="ready" customModelAliases={false}
      onProvider={noop} onModel={noop} onEffort={noop}/>
    <SubscriptionUsageFooter/>
  </div>)
