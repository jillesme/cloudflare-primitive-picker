// Valid node IDs that the AI can select from
const VALID_NODE_IDS = [
  'workers',
  'containers',
  'durable-objects',
  'browser-rendering',
  'workflows',
  'r2',
  'hyperdrive',
  'd1',
  'kv',
  'queues',
  'workers-ai',
  'ai-gateway',
  'vectorize',
  'ai-search',
  'images',
  'stream',
  'realtime-kit',
  'turn-sfu',
  'dns',
  'cdn',
  'waf',
  'load-balancing',
  'rate-limiting',
  'bot-mitigation',
] as const

// Node descriptions for the AI prompt
const NODE_DESCRIPTIONS = `
Available Cloudflare products (use these exact IDs):

COMPUTE:
- workers: Serverless JavaScript/WASM at the edge for APIs and request handling
- containers: Docker containers at the edge for any language/library
- durable-objects: Stateful coordination for real-time collaborative apps
- browser-rendering: Headless browser automation (Puppeteer) for screenshots/PDFs
- workflows: Multi-step async background processes with retries

STORAGE:
- r2: Object storage (like S3) without egress fees for files/images/backups
- hyperdrive: Accelerates existing Postgres databases from the edge
- d1: Serverless SQLite database at the edge
- kv: Ultra-fast key-value storage for config/sessions/flags
- queues: Message queue for decoupling and background processing

AI:
- workers-ai: Run AI inference (LLMs, image models) on Cloudflare GPUs
- ai-gateway: Proxy for AI providers with caching and rate limiting
- vectorize: Vector database for RAG and semantic search
- ai-search: Out-of-the-box document search engine

MEDIA:
- images: Automatic image resizing/optimization/format conversion
- stream: Video upload, encoding, and adaptive streaming
- realtime-kit: SDKs for building video/audio calling apps
- turn-sfu: WebRTC relay for firewall traversal

NETWORK:
- dns: Fast secure DNS resolution
- cdn: Global static content caching
- waf: Web Application Firewall blocking SQL injection/XSS
- load-balancing: Traffic distribution across servers
- rate-limiting: Prevent API spam and abuse
- bot-mitigation: Block automated scripts and scrapers
`

// JSON Schema for structured output
const SUGGESTION_SCHEMA = {
  type: 'object',
  properties: {
    nodes: {
      type: 'array',
      items: {
        type: 'string',
        enum: VALID_NODE_IDS,
      },
      minItems: 1,
      maxItems: 5,
      description: 'Array of Cloudflare product IDs that would be used to build this application',
    },
    title: {
      type: 'string',
      description: 'Short title for this architecture (2-5 words)',
    },
    description: {
      type: 'string',
      description:
        'Brief explanation of how these products work together to solve the problem (1-2 sentences)',
    },
  },
  required: ['nodes', 'title', 'description'],
}

interface SuggestRequest {
  prompt: string
}

interface SuggestResponse {
  nodes: string[]
  title: string
  description: string
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    // Handle AI suggestion endpoint
    if (url.pathname === '/api/suggest' && request.method === 'POST') {
      try {
        const body = (await request.json()) as SuggestRequest
        const { prompt } = body

        if (!prompt || typeof prompt !== 'string') {
          return Response.json({ error: 'Missing or invalid prompt' }, { status: 400 })
        }

        const systemPrompt = `You are an expert Cloudflare solutions architect. Given a user's description of what they want to build, suggest the most appropriate Cloudflare products to use.

${NODE_DESCRIPTIONS}

Rules:
1. Only use the exact product IDs listed above
2. Suggest 2-4 products that work well together
3. Focus on the core products needed, not every possible product
4. Consider typical architecture patterns
5. Be concise in your description`

        const userPrompt = `What Cloudflare products should I use to build: ${prompt}`

        const response = await env.AI.run('@cf/deepseek-ai/deepseek-r1-distill-qwen-32b', {
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'suggestion',
              strict: true,
              schema: SUGGESTION_SCHEMA,
            },
          },
        })

        // Parse the response
        let suggestion: SuggestResponse

        if (typeof response === 'object' && response !== null) {
          // Check if it has a 'response' property
          if ('response' in response) {
            const responseContent = (response as { response: unknown }).response
            
            // The response might be a string (needs parsing) or already an object
            if (typeof responseContent === 'string') {
              suggestion = JSON.parse(responseContent)
            } else if (typeof responseContent === 'object' && responseContent !== null) {
              suggestion = responseContent as SuggestResponse
            } else {
              throw new Error(`Unexpected response content type: ${typeof responseContent}`)
            }
          } else if ('nodes' in response) {
            // Already the suggestion object directly
            suggestion = response as unknown as SuggestResponse
          } else {
            throw new Error(`Unknown response structure: ${JSON.stringify(response)}`)
          }
        } else {
          throw new Error(`Unexpected response type: ${typeof response}`)
        }
        
        // Validate that all nodes are valid
        const validNodes = suggestion.nodes.filter((node) =>
          VALID_NODE_IDS.includes(node as (typeof VALID_NODE_IDS)[number])
        )

        if (validNodes.length === 0) {
          return Response.json(
            { error: 'AI returned no valid nodes', raw: suggestion },
            { status: 500 }
          )
        }

        return Response.json({
          nodes: validNodes,
          title: suggestion.title,
          description: suggestion.description,
        } satisfies SuggestResponse)
      } catch (error) {
        console.error('AI suggestion error:', error)
        return Response.json(
          { error: 'Failed to generate suggestion', details: String(error) },
          { status: 500 }
        )
      }
    }

    // Default API response
    if (url.pathname.startsWith('/api/')) {
      return Response.json({
        name: 'Cloudflare Product Graph API',
        endpoints: {
          '/api/suggest': 'POST - Get AI-powered product suggestions',
        },
      })
    }

    return new Response(null, { status: 404 })
  },
} satisfies ExportedHandler<Env>
