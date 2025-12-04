import type { NodeDefinition } from '../types'

export const nodeDefinitions: Record<string, NodeDefinition> = {
  // === COMPUTE ===
  workers: {
    id: 'workers',
    name: 'Workers',
    category: 'compute',
    description: 'Run code (JavaScript/Wasm) at the edge',
    solves:
      'Allows you to run code (JavaScript/Wasm) at the "edge" (servers closest to the user) to modify requests, redirect traffic, or build full APIs without managing servers.',
    misconception:
      'It is not for heavy, long-running background tasks (like video rendering) due to CPU time limits; it is designed for millisecond-level request handling.',
  },
  containers: {
    id: 'containers',
    name: 'Containers',
    category: 'compute',
    description: 'Deploy Docker containers to the edge',
    solves:
      'Allows you to deploy standard Docker containers to the edge, enabling you to use any programming language or library (not just the ones Workers supports) closer to your users.',
    misconception:
      'It is not a persistent Virtual Private Server (VPS) like an AWS EC2 instance. These containers are often ephemeral (start/stop based on demand) and aren\'t meant for hosting a legacy monolithic database.',
  },
  'durable-objects': {
    id: 'durable-objects',
    name: 'Durable Objects',
    category: 'compute',
    description: 'Strong consistency for stateful edge applications',
    solves:
      'Provides strong consistency and coordination for stateful applications at the edge. Perfect for real-time collaborative apps (like Google Docs) or chat rooms where all users need to see the same state instantly.',
    misconception:
      'It is not a traditional relational database (SQL) for querying historical data; it is an object-based storage system best for active, real-time state.',
  },
  'browser-rendering': {
    id: 'browser-rendering',
    name: 'Browser Rendering',
    category: 'compute',
    description: 'Programmatic headless browser control',
    solves:
      'Allows you to programmatically control a headless web browser (Puppeteer) to take screenshots, generate PDFs, or test websites without managing a fleet of fragile browser servers.',
    misconception:
      'It is not a remote desktop solution or a tool for users to browse the web anonymously; it is strictly an automation API for developers.',
  },
  workflows: {
    id: 'workflows',
    name: 'Workflows',
    category: 'compute',
    description: 'Multi-step async background processes',
    solves:
      'Manages multi-step, asynchronous background processes (like "email user, wait 2 days, check if they clicked") ensuring they complete even if there are failures or retries needed.',
    misconception:
      'It is not a real-time event processor; it is designed for durability and reliability over time rather than sub-millisecond instant execution.',
  },

  // === STORAGE ===
  r2: {
    id: 'r2',
    name: 'R2',
    category: 'storage',
    description: 'Object storage without egress fees',
    solves:
      'Stores large amounts of unstructured data (images, backups, logs) similar to AWS S3, but without charging "egress fees" (fees to take your data out).',
    misconception:
      'It is not a block storage drive (like a hard drive attached to a computer) for running an operating system; it is object storage accessed via API.',
  },
  hyperdrive: {
    id: 'hyperdrive',
    name: 'Hyperdrive',
    category: 'storage',
    description: 'Accelerate existing databases',
    solves:
      'Accelerates existing centralized databases (like Postgres) by pooling connections and caching data at the edge, making a database in Virginia feel fast to a user in Tokyo.',
    misconception:
      'It is not a database itself; it is a performance layer that sits between your application and your existing database.',
  },
  d1: {
    id: 'd1',
    name: 'D1',
    category: 'storage',
    description: 'Serverless SQL database at the edge',
    solves:
      'Provides a native, serverless SQL database (based on SQLite) that lives at the edge, allowing you to build data-driven apps without managing a database server.',
    misconception:
      'It is not designed for massive data warehousing (like Snowflake) or heavy analytics workloads; it is optimized for high-read, transactional application data.',
  },
  kv: {
    id: 'kv',
    name: 'KV',
    category: 'storage',
    description: 'Ultra-fast global key-value storage',
    solves:
      'Ultra-fast, global storage for small snippets of data that are read frequently but written rarely (e.g., user session tokens, configuration flags, redirects).',
    misconception:
      'It is not a database with complex querying capabilities; you cannot ask "give me all users who signed up yesterday." You can only ask "give me the value for Key X."',
  },
  queues: {
    id: 'queues',
    name: 'Queues',
    category: 'storage',
    description: 'Decouple systems with message buffering',
    solves:
      'Decouples different parts of your system by buffering messages. If your API receives 10,000 requests, Queues can hold them and let your database process them slowly to prevent a crash.',
    misconception:
      'It is not a permanent storage archive; messages are meant to be consumed and deleted, not stored forever.',
  },

  // === AI ===
  'workers-ai': {
    id: 'workers-ai',
    name: 'Workers AI',
    category: 'ai',
    description: 'AI inference on Cloudflare GPUs',
    solves:
      "Runs AI inference (like generating text with Llama or classifying images) directly on Cloudflare's global network of GPUs, close to the user.",
    misconception:
      'It is not for training massive foundation models (like creating GPT-4 from scratch); it is for using (inferencing) existing models.',
  },
  'ai-gateway': {
    id: 'ai-gateway',
    name: 'AI Gateway',
    category: 'ai',
    description: 'Proxy for AI providers with analytics',
    solves:
      'Acts as a proxy between your app and AI providers (like OpenAI), giving you analytics, caching (to save money), and rate limiting to control costs.',
    misconception:
      'It is not an LLM itself; if OpenAI goes down, AI Gateway cannot generate text for you unless it has a cached response.',
  },
  vectorize: {
    id: 'vectorize',
    name: 'Vectorize',
    category: 'ai',
    description: 'Vector database for RAG applications',
    solves:
      'Stores "vectors" (mathematical representations of text/images) efficiently, which is required for building RAG (Retrieval Augmented Generation) so AIs can "remember" your specific documents.',
    misconception:
      'It is not a standard text search engine; it finds semantic similarity (concepts) rather than exact keyword matches.',
  },
  'ai-search': {
    id: 'ai-search',
    name: 'AI Search',
    category: 'ai',
    description: 'Out-of-the-box document search engine',
    solves:
      'Provides an "out-of-the-box" search engine for your documents or website, automatically handling the complex pipeline of indexing, embedding, and retrieval.',
    misconception:
      'It is not a general web crawler (like Google) that searches the whole internet; it is scoped strictly to the data you feed it.',
  },

  // === MEDIA ===
  images: {
    id: 'images',
    name: 'Images',
    category: 'media',
    description: 'Automatic image optimization',
    solves:
      'Automatically resizes, compresses, and converts images to modern formats (AVIF/WebP) to make websites load faster without manual editing.',
    misconception:
      'It is not a creative design tool (like Photoshop) or a generative AI image creator; it is an infrastructure optimization tool.',
  },
  stream: {
    id: 'stream',
    name: 'Stream',
    category: 'media',
    description: 'Video uploading, encoding, and playback',
    solves:
      "Handles video uploading, encoding, and playback (adaptive streaming) globally, so you don't have to build a complex video backend like YouTube's.",
    misconception:
      'It is not a content creation platform or a video editor; it is the hosting and delivery infrastructure.',
  },
  'realtime-kit': {
    id: 'realtime-kit',
    name: 'RealtimeKit',
    category: 'media',
    description: 'SDKs for real-time audio/video calling',
    solves:
      'Provides the infrastructure (SDKs) to build real-time audio and video calling features into your app without managing low-level WebRTC servers.',
    misconception:
      'It is not a standalone app like Zoom or Microsoft Teams; it is a developer toolset to build those apps.',
  },
  'turn-sfu': {
    id: 'turn-sfu',
    name: 'TURN / SFU',
    category: 'media',
    description: 'WebRTC connectivity infrastructure',
    solves:
      'Solves the connectivity issues in WebRTC (video chat) where firewalls block direct peer-to-peer connections. It relays the traffic to ensure the call connects.',
    misconception:
      'It does not handle the application logic (like "who is calling whom"); it purely handles the plumbing of moving media bytes across difficult networks.',
  },

  // === NETWORK ===
  dns: {
    id: 'dns',
    name: 'DNS',
    category: 'network',
    description: 'Fast and secure domain name resolution',
    solves:
      'Translates human domain names (google.com) into IP addresses extremely fast and securely, preventing DNS spoofing attacks.',
    misconception:
      'It does not host your actual website content; it is just the "phone book" that points users to where the website lives.',
  },
  cdn: {
    id: 'cdn',
    name: 'CDN',
    category: 'network',
    description: 'Global static content caching',
    solves:
      'Caches static content (images, CSS, JS) in data centers all over the world so users download them from a server nearby rather than your main server.',
    misconception:
      'It cannot speed up poor backend code or slow database queries; it only speeds up the delivery of the files after they are generated.',
  },
  waf: {
    id: 'waf',
    name: 'WAF',
    category: 'network',
    description: 'Web Application Firewall',
    solves:
      'Blocks common hacking attempts (like SQL Injection or Cross-Site Scripting) at the edge before they ever reach your server.',
    misconception:
      'It does not fix the vulnerabilities in your code; it just puts a shield in front of them. If the shield is bypassed, the bug still exists.',
  },
  'load-balancing': {
    id: 'load-balancing',
    name: 'Load Balancing',
    category: 'network',
    description: 'Distribute traffic across servers',
    solves:
      'Distributes incoming traffic across multiple servers to prevent any single server from crashing and redirects traffic away from unhealthy servers.',
    misconception:
      'It does not automatically create new servers for you (Auto-Scaling); it only manages traffic for the servers you already have.',
  },
  'rate-limiting': {
    id: 'rate-limiting',
    name: 'Rate Limiting',
    category: 'network',
    description: 'Prevent API spam and abuse',
    solves:
      'Prevents users or bots from spamming your API with too many requests in a short time (e.g., stopping password guessing attacks).',
    misconception:
      'It does not distinguish between "good" and "bad" intent perfectly; a legitimate super-user might get blocked if the limits are set too aggressively.',
  },
  'bot-mitigation': {
    id: 'bot-mitigation',
    name: 'Bot Mitigation',
    category: 'network',
    description: 'Block automated scripts and scrapers',
    solves:
      'Uses behavioral analysis to identify and block automated scripts (scrapers, scalpers) while letting real humans through.',
    misconception:
      'It is never 100% perfect; sophisticated bots can sometimes mimic humans, and very rare human behaviors might occasionally be flagged as bots (false positives).',
  },
}

// Helper to get all definitions as an array
export const nodeDefinitionsArray = Object.values(nodeDefinitions)

// Helper to get definitions by category
export function getNodesByCategory(category: string): NodeDefinition[] {
  return nodeDefinitionsArray.filter((node) => node.category === category)
}
