# Architecture Deep Dive

This document provides detailed architecture documentation for the Cloudflare Product Graph visualization.

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    React App                              │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │   │
│  │  │  SearchBar  │  │ DetailPanel │  │ CloudflareGraph │  │   │
│  │  │  (+ AI)     │  │ (slide-out) │  │ (React Flow)    │  │   │
│  │  └──────┬──────┘  └──────┬──────┘  └────────┬────────┘  │   │
│  │         │                │                   │           │   │
│  │         └────────────────┴───────────────────┘           │   │
│  │                          │                                │   │
│  │                   ┌──────┴──────┐                        │   │
│  │                   │   Zustand   │                        │   │
│  │                   │   Store     │                        │   │
│  │                   └─────────────┘                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                             │                                    │
└─────────────────────────────┼────────────────────────────────────┘
                              │ POST /api/suggest
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Cloudflare Edge                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   Workers Runtime                         │   │
│  │  ┌─────────────────┐      ┌─────────────────────────┐   │   │
│  │  │  worker/index.ts │ ──▶ │  Workers AI (DeepSeek)  │   │   │
│  │  │  /api/suggest    │      │  Structured JSON Output │   │   │
│  │  └─────────────────┘      └─────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. CloudflareGraph (Main Canvas)

The heart of the visualization. Responsibilities:
- Parse declarative JSX children into React Flow nodes/edges
- Apply dagre layout algorithm
- Filter edges based on selection/highlight state
- Render React Flow canvas with custom node/edge types

```tsx
// Declarative API
<CloudflareGraph direction="LR">
  <Workers connections={[KV, R2, D1]} />
  <D1 connections={[Hyperdrive]} />
</CloudflareGraph>

// Internal transformation
JSX Children → Node configs + Edge configs → Dagre layout → React Flow
```

**Key Logic: Edge Filtering**
```ts
const filteredEdges = useMemo(() => {
  // Search mode: only edges between highlighted
  if (highlightedNodes.length > 0) {
    return edges.filter(e => 
      highlightedSet.has(e.source) && highlightedSet.has(e.target)
    )
  }
  
  // Single selection: all edges connected to node
  if (selectedNodes.length === 1) {
    return edges.filter(e => 
      e.source === selectedId || e.target === selectedId
    )
  }
  
  // Multi-selection: only edges between selected
  if (selectedNodes.length > 1) {
    return edges.filter(e => 
      selectedSet.has(e.source) && selectedSet.has(e.target)
    )
  }
  
  // Default: all edges
  return edges
}, [edges, highlightedNodes, selectedNodes])
```

### 2. Node Components

Each node is created via factory pattern:

```ts
// BaseNode.tsx
export function createNode(definition: NodeDefinition): CloudflareNodeComponent {
  const Component = Object.assign(
    function NodeComponent(props) { return null }, // Placeholder for JSX
    {
      id: definition.id,
      definition,
      defaultConnections: [],
    }
  )
  return Component
}

// Usage: Workers.tsx
export const Workers = createNode(nodeDefinitions.workers)
```

**Why this pattern?**
- Static properties (`id`, `definition`) allow JSX parsing
- Type-safe connections: `<Workers connections={[D1, KV]} />` not strings
- Clean declarative API in App.tsx

### 3. State Management (Zustand)

Single store with clear responsibilities:

```ts
interface GraphState {
  // Selection state
  selectedNodes: string[]      // Max 3 for use-case lookup
  hoveredNode: string | null
  
  // Search state  
  highlightedNodes: string[]   // From fuzzy/AI search
  searchQuery: string
  
  // UI state
  detailPanelOpen: boolean
  
  // Actions
  selectNode: (id) => void
  toggleNodeSelection: (id) => void
  clearSelection: () => void
  setHoveredNode: (id) => void
  highlightNodesFromSearch: (ids) => void
  clearHighlights: () => void
}
```

**Selection Logic:**
- Max 3 nodes selected (for meaningful use-case combinations)
- Clicking a 4th node rotates out the oldest
- Clicking highlighted node clears highlights first

### 4. Search System

Two-tier search architecture:

```
User Input
    │
    ├──▶ [Instant] Fuse.js fuzzy search
    │         │
    │         ├── Search use cases (keywords, titles)
    │         └── Search node definitions (names, descriptions)
    │
    └──▶ [On ✨ click] Workers AI
              │
              └── POST /api/suggest
                      │
                      └── Returns structured { nodes, title, description }
```

**Fuzzy Search (Fuse.js):**
```ts
const useCaseFuse = new Fuse(useCases, {
  keys: ['title', 'description', 'keywords', 'example'],
  threshold: 0.4,
})

const nodeFuse = new Fuse(nodeDefinitions, {
  keys: ['name', 'description', 'solves'],
  threshold: 0.3,
})
```

### 5. Workers AI Integration

**Endpoint:** `POST /api/suggest`

**Structured Output Schema:**
```ts
const SUGGESTION_SCHEMA = {
  type: 'object',
  properties: {
    nodes: {
      type: 'array',
      items: { type: 'string', enum: VALID_NODE_IDS },
      minItems: 1,
      maxItems: 5,
    },
    title: { type: 'string' },
    description: { type: 'string' },
  },
  required: ['nodes', 'title', 'description'],
}
```

**Prompt Engineering:**
- System prompt lists all products with brief descriptions
- Constrains output to valid node IDs only
- Requests 2-4 products for focused architectures

**Response Handling Gotcha:**
```ts
// DeepSeek returns { response: { ...data } } where response is OBJECT not string
if (typeof responseContent === 'object') {
  suggestion = responseContent  // Already parsed!
} else if (typeof responseContent === 'string') {
  suggestion = JSON.parse(responseContent)
}
```

## Data Flow

### Search → Highlight Flow
```
1. User types in SearchBar
2. handleSearch() calls Fuse.js
3. highlightNodesFromSearch() updates Zustand
4. CloudflareGraph re-renders with filtered edges
5. BaseNode components read highlightedNodes, apply visual state
```

### Selection → Panel Flow
```
1. User clicks node
2. toggleNodeSelection() updates Zustand
3. DetailPanel reads selectedNodes
4. If 2+ nodes: findUseCasesForNodes() finds matches
5. Panel shows use case or individual node info
```

### AI Search Flow
```
1. User clicks ✨ button (or Cmd+Enter)
2. handleAISearch() POSTs to /api/suggest
3. Worker calls env.AI.run() with structured output
4. Response parsed, validated against VALID_NODE_IDS
5. highlightNodesFromSearch() with AI-suggested nodes
6. SearchBar shows AI title + description
```

## Visual State Machine (Nodes)

```
                    ┌─────────────────┐
                    │    DEFAULT      │
                    │  (white, taupe) │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
         ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│     HOVERED     │ │    SELECTED     │ │   HIGHLIGHTED   │
│ (category border│ │ (category tint, │ │ (amber glow,    │
│  + shadow)      │ │  colored border)│ │  pulse, scale)  │
└─────────────────┘ └─────────────────┘ └─────────────────┘
                                                │
                                                ▼
                                       ┌─────────────────┐
                                       │     DIMMED      │
                                       │ (30% opacity)   │
                                       │ (non-highlighted│
                                       │  during search) │
                                       └─────────────────┘
```

## Layout Algorithm

Using dagre for automatic graph layout:

```ts
const g = new dagre.graphlib.Graph()

g.setGraph({
  rankdir: 'LR',    // Left to right
  nodesep: 80,      // Vertical spacing
  ranksep: 120,     // Horizontal spacing (between ranks)
  marginx: 50,
  marginy: 50,
})

// Set node sizes
nodes.forEach(n => g.setNode(n.id, { width: 160, height: 60 }))

// Set edges
edges.forEach(e => g.setEdge(e.source, e.target))

// Run layout
dagre.layout(g)

// Extract positions
nodes.map(n => ({
  ...n,
  position: { x: g.node(n.id).x - 80, y: g.node(n.id).y - 30 }
}))
```

## Use Case Data Structure

Pre-defined combinations for fuzzy matching:

```ts
interface UseCase {
  id: string
  nodes: string[]           // e.g., ['workers', 'r2']
  title: string             // e.g., 'File Upload Application'
  description: string       // How they work together
  example: string           // Real-world examples
  keywords: string[]        // For fuzzy matching
}
```

**Matching Logic:**
```ts
// Exact match: all selected nodes match use case nodes
function findExactUseCase(selectedNodeIds) {
  const sorted = [...selectedNodeIds].sort().join(',')
  return useCases.find(uc => 
    [...uc.nodes].sort().join(',') === sorted
  )
}

// Partial match: all selected are in use case
function findUseCasesForNodes(selectedNodeIds) {
  return useCases.filter(uc => {
    const useCaseSet = new Set(uc.nodes)
    return selectedNodeIds.every(id => useCaseSet.has(id))
  })
}
```

## Performance Considerations

1. **Memoization**: Heavy computations (layout, edge filtering) in `useMemo`
2. **Zustand selectors**: Components subscribe to specific state slices
3. **Edge updates**: Using `useState` + `useEffect` instead of full edge state
4. **Debounce**: Consider adding for search input (currently instant)

## Future Architecture Considerations

### URL State Persistence
```ts
// Potential implementation
const [searchParams, setSearchParams] = useSearchParams()
// Sync selectedNodes, searchQuery to URL
// ?selected=workers,d1&q=todo+app
```

### Code Splitting
```ts
// Lazy load panel components
const DetailPanel = lazy(() => import('./panels/DetailPanel'))
```

### Server-Side Caching
```ts
// Cache AI responses in KV
const cacheKey = `suggest:${hashPrompt(prompt)}`
const cached = await env.KV.get(cacheKey)
if (cached) return JSON.parse(cached)
```
