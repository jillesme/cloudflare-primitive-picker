# CLAUDE.md - Cloudflare Product Graph

This document provides context for AI assistants working on this codebase.

## Project Overview

An interactive visualization of Cloudflare's developer platform primitives using React Flow. Users can explore how Cloudflare products connect, search for specific use cases, and get AI-powered architecture suggestions.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Graph Visualization**: @xyflow/react (React Flow v12)
- **State Management**: Zustand
- **Search**: Fuse.js (fuzzy matching)
- **Layout**: dagre (automatic graph layout)
- **Backend**: Cloudflare Workers
- **AI**: Workers AI with DeepSeek R1 model (`@cf/deepseek-ai/deepseek-r1-distill-qwen-32b`)

## Key Commands

```bash
pnpm run dev      # Start dev server (Vite + Workers)
pnpm run build    # Build for production
pnpm run deploy   # Deploy to Cloudflare
pnpm run cf-typegen  # Regenerate worker types after wrangler.jsonc changes
```

## Architecture Overview

### Declarative Node System

Nodes are declared in JSX with type-safe connections:

```tsx
<CloudflareGraph>
  <Workers connections={[KV, R2, D1, DurableObjects]} />
  <D1 connections={[Workers, Hyperdrive]} />
  <R2 connections={[Workers, Images, CDN]} />
</CloudflareGraph>
```

Each node component (e.g., `Workers`, `D1`) is created via `createNode()` factory and has static properties:
- `id`: Unique identifier (e.g., `'workers'`, `'d1'`)
- `definition`: Metadata (name, category, description, solves, misconception)
- `defaultConnections`: Default edges to other nodes

### State Management (Zustand)

Store location: `src/store/useGraphStore.ts`

Key state:
- `selectedNodes: string[]` - Up to 3 manually selected nodes
- `highlightedNodes: string[]` - Nodes highlighted from search
- `hoveredNode: string | null` - Currently hovered node

### Edge Filtering Logic

Located in `CloudflareGraph.tsx`:
- **Search mode** (highlightedNodes > 0): Only show edges between highlighted nodes
- **Single selection**: Show ALL edges connected to that node
- **Multi-selection** (2-3 nodes): Only show edges between selected nodes
- **No selection**: Show all edges

### Workers AI Integration

Endpoint: `POST /api/suggest`

Request:
```json
{ "prompt": "I want to build a todo app" }
```

Response:
```json
{
  "nodes": ["workers", "d1", "kv"],
  "title": "Todo App",
  "description": "Use Workers for API, D1 for database, KV for sessions"
}
```

The AI uses structured output with JSON schema to ensure it only returns valid node IDs.

## File Structure

```
src/
├── components/
│   ├── nodes/
│   │   ├── BaseNode.tsx          # Shared node component + createNode factory
│   │   ├── index.ts              # Barrel exports
│   │   ├── compute/              # Workers, Containers, DurableObjects, etc.
│   │   ├── storage/              # R2, D1, KV, Queues, Hyperdrive
│   │   ├── ai/                   # WorkersAI, AIGateway, Vectorize, AISearch
│   │   ├── media/                # Images, Stream, RealtimeKit, TurnSfu
│   │   └── network/              # DNS, CDN, WAF, LoadBalancing, etc.
│   │
│   ├── panels/
│   │   └── DetailPanel.tsx       # Right slide-out panel
│   │
│   ├── AnimatedEdge.tsx          # Custom edge with animation
│   ├── CloudflareGraph.tsx       # Main React Flow canvas
│   └── SearchBar.tsx             # Search + AI suggestion UI
│
├── data/
│   ├── nodeDefinitions.ts        # All 22 node metadata
│   └── useCases.ts               # Pre-defined use case combinations
│
├── store/
│   └── useGraphStore.ts          # Zustand store
│
├── styles/
│   └── theme.ts                  # Cloudflare color palette
│
├── types/
│   └── index.ts                  # TypeScript types
│
└── App.tsx                       # Main app with declarative graph

worker/
└── index.ts                      # Workers AI endpoint
```

## Node Categories & Colors

| Category | Color | Products |
|----------|-------|----------|
| Compute | `#E85E2E` (Orange) | Workers, Containers, DurableObjects, BrowserRendering, Workflows |
| Storage | `#3B82F6` (Blue) | R2, D1, KV, Queues, Hyperdrive |
| AI | `#8B5CF6` (Purple) | WorkersAI, AIGateway, Vectorize, AISearch |
| Media | `#10B981` (Green) | Images, Stream, RealtimeKit, TurnSfu |
| Network | `#F59E0B` (Amber) | DNS, CDN, WAF, LoadBalancing, RateLimiting, BotMitigation |

## Theme Colors (Cloudflare Brand)

```ts
text: '#2C1A14'        // Dark brown
primary: '#E85E2E'     // Burnt orange
background: '#FFFCF6'  // Cream
border: '#DCCDBF'      // Light taupe
buttonText: '#FFFFFF'  // White
highlighted: '#F59E0B' // Amber (for search highlights)
```

## Important Implementation Details

### Adding a New Node

1. Add definition to `src/data/nodeDefinitions.ts`
2. Create component in appropriate category folder (e.g., `src/components/nodes/compute/NewNode.tsx`)
3. Export from `src/components/nodes/index.ts`
4. Add to `CloudflareGraph` in `App.tsx` with connections
5. Add node ID to `VALID_NODE_IDS` in `worker/index.ts`

### Search Behavior

1. **Fuzzy search** (instant): Matches against pre-defined use cases and node names
2. **AI search** (on ✨ click or Cmd+Enter): Calls Workers AI for intelligent suggestions

### Visual States

Nodes have multiple visual states:
- **Default**: White background, taupe border
- **Hovered**: Category color border, subtle shadow
- **Selected**: Category color background tint, colored border
- **Highlighted** (search): Amber glow, pulse animation, slight scale
- **Dimmed**: 30% opacity when other nodes are highlighted

### Panel Behavior

- **Hover**: Shows node details (description, "what it solves", misconception)
- **Multi-select** (2+ nodes): Shows use case suggestions for the combination
- **AI suggestion**: Shows AI-generated architecture description

## TODOs / Future Improvements

- [ ] Search autocomplete dropdown
- [ ] Keyboard shortcut (Cmd+K) to focus search
- [ ] Click outside panel to close
- [ ] Workers AI fallback for novel combinations
- [ ] URL state persistence
- [ ] Mobile responsiveness
- [ ] Custom icons per product (replace emoji placeholders)

## Common Issues

### "Dynamic require of @dagrejs/graphlib is not supported"
Use `dagre` package instead of `@dagrejs/dagre` for Vite compatibility.

### Account selection error in dev
Add `account_id` to `wrangler.jsonc` or set `CLOUDFLARE_ACCOUNT_ID` env var.

### AI returns invalid JSON
The DeepSeek model returns `{ response: { ...actualData } }` where `response` is already an object, not a string. Don't call `JSON.parse()` on it.
