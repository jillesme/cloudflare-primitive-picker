import type { UseCase } from '../types'

export const useCases: UseCase[] = [
  // 2-node combinations
  {
    id: 'workers-r2',
    nodes: ['workers', 'r2'],
    title: 'File Upload Application',
    description:
      'Use Workers to handle upload requests, validate files, and store them in R2 object storage. R2\'s zero egress fees make it perfect for serving files back to users.',
    example: 'Profile picture uploads, document storage, backup systems, static asset hosting',
    keywords: ['upload', 'file', 'storage', 'backup', 'images', 'documents', 'assets', 's3'],
  },
  {
    id: 'workers-d1',
    nodes: ['workers', 'd1'],
    title: 'Data-Driven Application',
    description:
      'Build full-stack applications with Workers handling API logic and D1 providing serverless SQL storage. Perfect for CRUD applications that need relational data.',
    example: 'Todo apps, blogs, e-commerce product catalogs, user management systems',
    keywords: ['database', 'sql', 'crud', 'api', 'backend', 'fullstack', 'data'],
  },
  {
    id: 'workers-kv',
    nodes: ['workers', 'kv'],
    title: 'Fast Configuration & Session Storage',
    description:
      'Store frequently-read, rarely-written data in KV for ultra-fast global access. Workers read from KV with single-digit millisecond latency.',
    example: 'Feature flags, A/B test configs, session tokens, URL redirects, localization strings',
    keywords: ['config', 'session', 'cache', 'fast', 'global', 'flags', 'redirect'],
  },
  {
    id: 'workers-durable-objects',
    nodes: ['workers', 'durable-objects'],
    title: 'Real-Time Collaboration',
    description:
      'Workers route requests to Durable Objects which maintain consistent state across all connected users. Perfect for apps where everyone needs to see the same thing.',
    example: 'Collaborative editors, multiplayer games, live cursors, shared whiteboards, chat rooms',
    keywords: ['realtime', 'collaboration', 'chat', 'multiplayer', 'sync', 'websocket', 'live'],
  },
  {
    id: 'workers-queues',
    nodes: ['workers', 'queues'],
    title: 'Background Job Processing',
    description:
      'Decouple your API from heavy processing. Workers quickly accept requests and push to Queues, which are processed asynchronously without blocking users.',
    example: 'Email sending, image processing, webhook delivery, data aggregation',
    keywords: ['async', 'background', 'jobs', 'queue', 'process', 'decouple', 'webhook'],
  },
  {
    id: 'workers-ai',
    nodes: ['workers', 'workers-ai'],
    title: 'AI-Powered API',
    description:
      'Build AI features directly into your application. Workers handle requests and call Workers AI for inference on Cloudflare\'s GPU network.',
    example: 'Chatbots, content generation, image classification, sentiment analysis, summarization',
    keywords: ['ai', 'llm', 'ml', 'inference', 'chatbot', 'generate', 'classify'],
  },
  {
    id: 'r2-cdn',
    nodes: ['r2', 'cdn'],
    title: 'Global Asset Delivery',
    description:
      'Store assets in R2 and serve them through CDN for blazing-fast global delivery. CDN caches at the edge so repeated requests never hit R2.',
    example: 'Image galleries, software downloads, video thumbnails, static websites',
    keywords: ['cdn', 'assets', 'static', 'fast', 'cache', 'global', 'delivery'],
  },
  {
    id: 'r2-images',
    nodes: ['r2', 'images'],
    title: 'Optimized Image Pipeline',
    description:
      'Store original images in R2 and use Images to resize, compress, and convert on-the-fly. Serve the perfect size for each device.',
    example: 'Responsive image galleries, user avatars, product photos, thumbnails',
    keywords: ['images', 'resize', 'optimize', 'responsive', 'thumbnails', 'webp', 'avif'],
  },
  {
    id: 'waf-workers',
    nodes: ['waf', 'workers'],
    title: 'Secure API Endpoint',
    description:
      'WAF blocks malicious requests before they reach your Workers, protecting against SQL injection, XSS, and other attacks.',
    example: 'Public APIs, authentication endpoints, payment processing, form submissions',
    keywords: ['security', 'waf', 'protect', 'firewall', 'api', 'safe'],
  },
  {
    id: 'dns-load-balancing',
    nodes: ['dns', 'load-balancing'],
    title: 'High Availability Setup',
    description:
      'DNS resolves to Load Balancing which distributes traffic across healthy origins. Automatic failover if a server goes down.',
    example: 'Multi-region deployments, disaster recovery, zero-downtime deploys',
    keywords: ['ha', 'availability', 'failover', 'redundant', 'uptime', 'reliable'],
  },

  // 3-node combinations
  {
    id: 'workers-ai-vectorize',
    nodes: ['workers', 'workers-ai', 'vectorize'],
    title: 'RAG Application (AI + Your Data)',
    description:
      'Build AI that knows your data. Workers orchestrate the flow: embed queries with Workers AI, search Vectorize for relevant docs, then generate answers.',
    example: 'Documentation chatbots, customer support AI, semantic search, knowledge bases',
    keywords: ['rag', 'ai', 'search', 'semantic', 'embeddings', 'chatbot', 'knowledge'],
  },
  {
    id: 'workers-ai-gateway-ai',
    nodes: ['workers', 'ai-gateway', 'workers-ai'],
    title: 'Cost-Controlled AI Application',
    description:
      'AI Gateway sits between your app and AI models, providing caching (save money on repeated queries), rate limiting, and analytics.',
    example: 'Production AI apps, cost-sensitive deployments, AI usage monitoring',
    keywords: ['ai', 'cost', 'cache', 'rate-limit', 'analytics', 'gateway', 'monitor'],
  },
  {
    id: 'workers-durable-objects-kv',
    nodes: ['workers', 'durable-objects', 'kv'],
    title: 'Real-Time App with Fast Reads',
    description:
      'Durable Objects handle real-time state coordination while KV serves fast reads for less-critical data like user profiles or settings.',
    example: 'Live dashboards, gaming leaderboards, collaborative tools with user profiles',
    keywords: ['realtime', 'fast', 'hybrid', 'state', 'profile', 'dashboard'],
  },
  {
    id: 'workers-d1-hyperdrive',
    nodes: ['workers', 'd1', 'hyperdrive'],
    title: 'Hybrid Database Architecture',
    description:
      'Use D1 for edge-native data and Hyperdrive to accelerate connections to your existing Postgres. Best of both worlds.',
    example: 'Migrating legacy apps, hybrid cloud setups, edge + central data',
    keywords: ['database', 'postgres', 'hybrid', 'migrate', 'legacy', 'sql'],
  },
  {
    id: 'workers-stream-r2',
    nodes: ['workers', 'stream', 'r2'],
    title: 'Video Platform',
    description:
      'Users upload to Workers, which stores raw files in R2 and triggers Stream for encoding. Stream handles adaptive bitrate delivery.',
    example: 'Video sharing apps, course platforms, user-generated content, live streaming',
    keywords: ['video', 'stream', 'upload', 'encode', 'media', 'youtube', 'platform'],
  },
  {
    id: 'workers-realtime-kit-durable-objects',
    nodes: ['workers', 'realtime-kit', 'durable-objects'],
    title: 'Video Calling Application',
    description:
      'RealtimeKit handles video/audio transport, Durable Objects manage room state and signaling, Workers orchestrate the application logic.',
    example: 'Video conferencing, telehealth, virtual classrooms, live interviews',
    keywords: ['video', 'call', 'webrtc', 'realtime', 'conference', 'zoom', 'meet'],
  },
  {
    id: 'waf-rate-limiting-bot-mitigation',
    nodes: ['waf', 'rate-limiting', 'bot-mitigation'],
    title: 'Full Security Stack',
    description:
      'Layer multiple security controls: WAF blocks exploits, Rate Limiting stops abuse, Bot Mitigation filters automated traffic.',
    example: 'E-commerce checkout, login pages, high-value APIs, ticket sales',
    keywords: ['security', 'protect', 'bot', 'abuse', 'ddos', 'secure', 'defense'],
  },
  {
    id: 'workers-queues-workflows',
    nodes: ['workers', 'queues', 'workflows'],
    title: 'Complex Background Processing',
    description:
      'Workers accept requests, Queues buffer them, Workflows orchestrate multi-step processing with retries and error handling.',
    example: 'Order processing, onboarding flows, data pipelines, scheduled reports',
    keywords: ['workflow', 'pipeline', 'process', 'orchestrate', 'retry', 'reliable'],
  },
  {
    id: 'vectorize-ai-search-workers',
    nodes: ['vectorize', 'ai-search', 'workers'],
    title: 'Intelligent Document Search',
    description:
      'AI Search provides turnkey search while Vectorize enables custom vector operations. Workers tie it together with your application logic.',
    example: 'Enterprise search, documentation sites, knowledge management, research tools',
    keywords: ['search', 'semantic', 'documents', 'find', 'knowledge', 'enterprise'],
  },
]

// Helper to find use cases for a set of selected nodes
export function findUseCasesForNodes(selectedNodeIds: string[]): UseCase[] {
  if (selectedNodeIds.length === 0) return []

  return useCases.filter((useCase) => {
    // Check if all selected nodes are in this use case
    const useCaseSet = new Set(useCase.nodes)
    return selectedNodeIds.every((id) => useCaseSet.has(id))
  })
}

// Helper to find best matching use case for exact node combination
export function findExactUseCase(selectedNodeIds: string[]): UseCase | null {
  const sorted = [...selectedNodeIds].sort().join(',')
  return (
    useCases.find((useCase) => {
      const useCaseSorted = [...useCase.nodes].sort().join(',')
      return useCaseSorted === sorted
    }) || null
  )
}
