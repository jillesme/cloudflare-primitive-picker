import { create } from 'zustand'
import { useEffect, useRef } from 'react'

interface GraphState {
  // Selection (max 3 nodes for use-case lookup)
  selectedNodes: string[]
  hoveredNode: string | null

  // Highlighting (from search)
  highlightedNodes: string[]
  searchQuery: string

  // Panel state
  detailPanelOpen: boolean

  // Actions
  selectNode: (nodeId: string) => void
  deselectNode: (nodeId: string) => void
  toggleNodeSelection: (nodeId: string) => void
  clearSelection: () => void
  setHoveredNode: (nodeId: string | null) => void
  setSearchQuery: (query: string) => void
  highlightNodesFromSearch: (nodeIds: string[]) => void
  clearHighlights: () => void
  setDetailPanelOpen: (open: boolean) => void
  setSelectedNodes: (nodeIds: string[]) => void
}

export const useGraphStore = create<GraphState>((set, get) => ({
  // Initial state
  selectedNodes: [],
  hoveredNode: null,
  highlightedNodes: [],
  searchQuery: '',
  detailPanelOpen: false,

  // Actions
  selectNode: (nodeId: string) => {
    const { selectedNodes } = get()
    if (selectedNodes.includes(nodeId)) return
    // Max 3 nodes for multi-select use-case lookup
    if (selectedNodes.length >= 3) {
      set({ selectedNodes: [...selectedNodes.slice(1), nodeId] })
    } else {
      set({ selectedNodes: [...selectedNodes, nodeId] })
    }
  },

  deselectNode: (nodeId: string) => {
    set((state) => ({
      selectedNodes: state.selectedNodes.filter((id) => id !== nodeId),
    }))
  },

  toggleNodeSelection: (nodeId: string) => {
    const { selectedNodes, selectNode, deselectNode } = get()
    if (selectedNodes.includes(nodeId)) {
      deselectNode(nodeId)
    } else {
      selectNode(nodeId)
    }
  },

  clearSelection: () => {
    set({ selectedNodes: [] })
  },

  setHoveredNode: (nodeId: string | null) => {
    set({ hoveredNode: nodeId, detailPanelOpen: nodeId !== null })
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query })
  },

  highlightNodesFromSearch: (nodeIds: string[]) => {
    set({ highlightedNodes: nodeIds })
  },

  clearHighlights: () => {
    set({ highlightedNodes: [], searchQuery: '' })
  },

  setDetailPanelOpen: (open: boolean) => {
    set({ detailPanelOpen: open })
  },

  setSelectedNodes: (nodeIds: string[]) => {
    set({ selectedNodes: nodeIds.slice(0, 3) }) // Max 3 nodes
  },
}))

// Helper to sync URL with store state
function updateUrlFromState(selectedNodes: string[], searchQuery: string) {
  const params = new URLSearchParams()
  if (selectedNodes.length > 0) {
    params.set('selected', selectedNodes.join(','))
  }
  if (searchQuery) {
    params.set('q', searchQuery)
  }
  const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname
  window.history.replaceState({}, '', newUrl)
}

// Hook to sync URL state with store
export function useUrlSync(validNodeIds: string[]) {
  const isInitialized = useRef(false)
  const { selectedNodes, searchQuery, setSelectedNodes, setSearchQuery, highlightNodesFromSearch } =
    useGraphStore()

  // On mount: read URL and populate store
  useEffect(() => {
    if (isInitialized.current) return
    isInitialized.current = true

    const params = new URLSearchParams(window.location.search)
    const selectedParam = params.get('selected')
    const queryParam = params.get('q')

    if (selectedParam) {
      const nodeIds = selectedParam.split(',').filter((id) => validNodeIds.includes(id))
      if (nodeIds.length > 0) {
        setSelectedNodes(nodeIds)
      }
    }

    if (queryParam) {
      setSearchQuery(queryParam)
      // Note: The SearchBar will handle highlighting based on the query
    }
  }, [validNodeIds, setSelectedNodes, setSearchQuery, highlightNodesFromSearch])

  // On state change: update URL
  useEffect(() => {
    if (!isInitialized.current) return
    updateUrlFromState(selectedNodes, searchQuery)
  }, [selectedNodes, searchQuery])
}
