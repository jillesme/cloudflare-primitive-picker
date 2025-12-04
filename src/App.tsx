import './App.css'
import { CloudflareGraph } from './components/CloudflareGraph'
import { DetailPanel } from './components/panels/DetailPanel'
import { SearchBar } from './components/SearchBar'
import { useUrlSync } from './store/useGraphStore'
import { nodeDefinitionsArray } from './data/nodeDefinitions'

// Compute
import { Workers } from './components/nodes/compute/Workers'
import { Containers } from './components/nodes/compute/Containers'
import { DurableObjects } from './components/nodes/compute/DurableObjects'
import { BrowserRendering } from './components/nodes/compute/BrowserRendering'
import { Workflows } from './components/nodes/compute/Workflows'

// Storage
import { R2 } from './components/nodes/storage/R2'
import { Hyperdrive } from './components/nodes/storage/Hyperdrive'
import { D1 } from './components/nodes/storage/D1'
import { KV } from './components/nodes/storage/KV'
import { Queues } from './components/nodes/storage/Queues'

// AI
import { WorkersAI } from './components/nodes/ai/WorkersAI'
import { AIGateway } from './components/nodes/ai/AIGateway'
import { Vectorize } from './components/nodes/ai/Vectorize'
import { AISearch } from './components/nodes/ai/AISearch'

// Media
import { Images } from './components/nodes/media/Images'
import { Stream } from './components/nodes/media/Stream'
import { RealtimeKit } from './components/nodes/media/RealtimeKit'
import { TurnSfu } from './components/nodes/media/TurnSfu'

// Network
import { DNS } from './components/nodes/network/DNS'
import { CDN } from './components/nodes/network/CDN'
import { WAF } from './components/nodes/network/WAF'
import { LoadBalancing } from './components/nodes/network/LoadBalancing'
import { RateLimiting } from './components/nodes/network/RateLimiting'
import { BotMitigation } from './components/nodes/network/BotMitigation'

// Valid node IDs for URL validation
const validNodeIds = nodeDefinitionsArray.map((n) => n.id)

function App() {
  // Sync URL state with store
  useUrlSync(validNodeIds)

  return (
    <div className="app-container">
      <SearchBar />
      <DetailPanel />
      <CloudflareGraph>
        {/* Compute - Workers is the central compute primitive */}
        <Workers connections={[KV, R2, D1, DurableObjects, Queues, WorkersAI, AIGateway]} />
        <Containers connections={[R2, Hyperdrive, D1]} />
        <DurableObjects connections={[Workers, KV]} />
        <BrowserRendering connections={[Workers, R2]} />
        <Workflows connections={[Workers, Queues, D1, KV]} />

        {/* Storage */}
        <R2 connections={[Workers, Images, CDN]} />
        <D1 connections={[Workers, Hyperdrive]} />
        <KV connections={[Workers]} />
        <Queues connections={[Workers, Workflows]} />
        <Hyperdrive connections={[Workers, D1]} />

        {/* AI */}
        <WorkersAI connections={[Workers, Vectorize]} />
        <AIGateway connections={[Workers, WorkersAI]} />
        <Vectorize connections={[WorkersAI, D1, AISearch]} />
        <AISearch connections={[Workers, Vectorize]} />

        {/* Media */}
        <Images connections={[R2, CDN]} />
        <Stream connections={[R2, Workers]} />
        <RealtimeKit connections={[Workers, TurnSfu, DurableObjects]} />
        <TurnSfu connections={[RealtimeKit]} />

        {/* Network - Security & Delivery layer */}
        <DNS connections={[LoadBalancing, CDN]} />
        <CDN connections={[Workers, R2, Images]} />
        <WAF connections={[Workers, RateLimiting, BotMitigation]} />
        <LoadBalancing connections={[Workers, DNS]} />
        <RateLimiting connections={[Workers, WAF]} />
        <BotMitigation connections={[WAF, Workers]} />
      </CloudflareGraph>
    </div>
  )
}

export default App
