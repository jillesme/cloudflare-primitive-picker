import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import Fuse from 'fuse.js'
import { useGraphStore } from '../store/useGraphStore'
import { nodeDefinitions, nodeDefinitionsArray } from '../data/nodeDefinitions'
import { useCases } from '../data/useCases'

// Create Fuse instances for fuzzy search
const nodeFuse = new Fuse(nodeDefinitionsArray, {
  keys: ['name', 'description', 'solves', 'keywords'],
  threshold: 0.4,
  includeScore: true,
})

const useCaseFuse = new Fuse(useCases, {
  keys: ['title', 'description', 'keywords', 'example'],
  threshold: 0.4,
  includeScore: true,
})

interface AISuggestion {
  nodes: string[]
  title: string
  description: string
}

export function SearchBar() {
  const [query, setQuery] = useState(() => {
    // Initialize from URL if present
    const params = new URLSearchParams(window.location.search)
    return params.get('q') || ''
  })
  const [isFocused, setIsFocused] = useState(false)
  const [isLoadingAI, setIsLoadingAI] = useState(false)
  const [aiSuggestion, setAiSuggestion] = useState<AISuggestion | null>(null)
  const [aiError, setAiError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Global Cmd+K keyboard shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Run initial search if query is from URL
  useEffect(() => {
    if (query) {
      handleSearch(query)
    }
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const {
    highlightNodesFromSearch,
    clearHighlights,
    selectNode,
    clearSelection,
    highlightedNodes,
    setSearchQuery,
  } = useGraphStore()

  // Fuzzy search (instant, as you type)
  const handleSearch = useCallback(
    (searchQuery: string) => {
      setQuery(searchQuery)
      setSearchQuery(searchQuery) // Update store for URL sync
      setAiSuggestion(null) // Clear AI suggestion when typing
      setAiError(null)

      if (!searchQuery.trim()) {
        clearHighlights()
        return
      }

      // Search use cases first (for prompts like "I want to build an upload app")
      const useCaseResults = useCaseFuse.search(searchQuery)

      if (useCaseResults.length > 0) {
        // Get unique nodes from top matching use cases
        const matchedNodes = new Set<string>()
        useCaseResults.slice(0, 3).forEach((result) => {
          result.item.nodes.forEach((nodeId) => matchedNodes.add(nodeId))
        })
        highlightNodesFromSearch(Array.from(matchedNodes))
        return
      }

      // Fall back to direct node search
      const nodeResults = nodeFuse.search(searchQuery)
      if (nodeResults.length > 0) {
        const matchedNodeIds = nodeResults.slice(0, 5).map((result) => result.item.id)
        highlightNodesFromSearch(matchedNodeIds)
      } else {
        clearHighlights()
      }
    },
    [highlightNodesFromSearch, clearHighlights, setSearchQuery]
  )

  // AI-powered search (on button click)
  const handleAISearch = useCallback(async () => {
    if (!query.trim() || isLoadingAI) return

    setIsLoadingAI(true)
    setAiError(null)
    setAiSuggestion(null)

    try {
      const response = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: query }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to get suggestion')
      }

      const suggestion: AISuggestion = await response.json()
      setAiSuggestion(suggestion)
      highlightNodesFromSearch(suggestion.nodes)
    } catch (error) {
      console.error('AI search error:', error)
      setAiError(error instanceof Error ? error.message : 'Failed to get AI suggestion')
    } finally {
      setIsLoadingAI(false)
    }
  }, [query, isLoadingAI, highlightNodesFromSearch])

  // Handle selecting the highlighted nodes
  const handleSelectHighlighted = useCallback(() => {
    const currentHighlighted = useGraphStore.getState().highlightedNodes
    if (currentHighlighted.length > 0) {
      clearSelection()
      // Select up to 3 nodes
      currentHighlighted.slice(0, 3).forEach((nodeId) => {
        selectNode(nodeId)
      })
      setQuery('')
      setSearchQuery('')
      setAiSuggestion(null)
      clearHighlights()
    }
  }, [selectNode, clearSelection, clearHighlights, setSearchQuery])

  // Get preview of what would be selected
  const previewNodes = useMemo(() => {
    return highlightedNodes.slice(0, 5).map((id) => nodeDefinitions[id]?.name).filter(Boolean)
  }, [highlightedNodes])

  return (
    <div
      style={{
        position: 'absolute',
        top: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 20,
        width: '100%',
        maxWidth: 560,
        padding: '0 20px',
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 12,
          boxShadow: isFocused
            ? '0 4px 20px rgba(0, 0, 0, 0.15), 0 0 0 2px #E85E2E40'
            : '0 2px 12px rgba(0, 0, 0, 0.1)',
          border: '1px solid #DCCDBF',
          overflow: 'hidden',
          transition: 'box-shadow 0.2s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 16px' }}>
          {/* Search icon */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isFocused ? '#E85E2E' : '#2C1A14'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ opacity: isFocused ? 1 : 0.4, transition: 'all 0.2s', flexShrink: 0 }}
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (e.metaKey || e.ctrlKey) {
                  // Cmd/Ctrl + Enter = AI search
                  handleAISearch()
                } else {
                  handleSelectHighlighted()
                }
              }
              if (e.key === 'Escape') {
                setQuery('')
                setSearchQuery('')
                setAiSuggestion(null)
                clearHighlights()
                ;(e.target as HTMLInputElement).blur()
              }
            }}
            placeholder="What do you want to build?"
            style={{
              flex: 1,
              padding: '14px 12px',
              border: 'none',
              outline: 'none',
              fontSize: 14,
              color: '#2C1A14',
              background: 'transparent',
            }}
          />

          {query && !isLoadingAI && (
            <button
              onClick={() => {
                setQuery('')
                setSearchQuery('')
                setAiSuggestion(null)
                clearHighlights()
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 4,
                cursor: 'pointer',
                color: '#2C1A14',
                opacity: 0.4,
                fontSize: 18,
                lineHeight: 1,
                flexShrink: 0,
              }}
            >
              ×
            </button>
          )}

          {/* Sparkles AI button */}
          <button
            onClick={handleAISearch}
            disabled={!query.trim() || isLoadingAI}
            title="Get AI suggestion (Cmd+Enter)"
            style={{
              background: isLoadingAI
                ? '#E85E2E'
                : query.trim()
                  ? 'linear-gradient(135deg, #E85E2E 0%, #F59E0B 100%)'
                  : '#DCCDBF',
              border: 'none',
              borderRadius: 8,
              padding: '8px 12px',
              cursor: query.trim() && !isLoadingAI ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginLeft: 8,
              transition: 'all 0.2s ease',
              opacity: query.trim() ? 1 : 0.5,
              flexShrink: 0,
            }}
          >
            {isLoadingAI ? (
              <div
                style={{
                  width: 16,
                  height: 16,
                  border: '2px solid #FFFFFF40',
                  borderTopColor: '#FFFFFF',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                }}
              />
            ) : (
              <span style={{ fontSize: 16 }}>✨</span>
            )}
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: '#FFFFFF',
              }}
            >
              AI
            </span>
          </button>
        </div>

        {/* AI Suggestion result */}
        {aiSuggestion && (
          <div
            style={{
              padding: '16px',
              borderTop: '1px solid #DCCDBF',
              background: 'linear-gradient(135deg, #FEF3C720 0%, #FFFCF6 100%)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 12,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#F59E0B',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: 4,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span>✨</span> AI Suggestion
                </div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: '#2C1A14',
                  }}
                >
                  {aiSuggestion.title}
                </div>
              </div>
              <button
                onClick={handleSelectHighlighted}
                style={{
                  padding: '8px 14px',
                  background: '#E85E2E',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                Select These
              </button>
            </div>

            <p
              style={{
                margin: '0 0 12px 0',
                fontSize: 13,
                lineHeight: 1.5,
                color: '#2C1A14',
                opacity: 0.8,
              }}
            >
              {aiSuggestion.description}
            </p>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {aiSuggestion.nodes.map((nodeId) => {
                const node = nodeDefinitions[nodeId]
                return (
                  <span
                    key={nodeId}
                    style={{
                      padding: '4px 10px',
                      background: '#E85E2E20',
                      color: '#E85E2E',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {node?.name || nodeId}
                  </span>
                )
              })}
            </div>
          </div>
        )}

        {/* AI Error */}
        {aiError && (
          <div
            style={{
              padding: '12px 16px',
              borderTop: '1px solid #DCCDBF',
              background: '#FEE2E2',
              fontSize: 12,
              color: '#DC2626',
            }}
          >
            {aiError}
          </div>
        )}

        {/* Fuzzy search preview (when no AI suggestion) */}
        {!aiSuggestion && query && previewNodes.length > 0 && (
          <div
            style={{
              padding: '12px 16px',
              borderTop: '1px solid #DCCDBF',
              background: '#FFFCF6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
              <span style={{ fontSize: 12, color: '#2C1A14', opacity: 0.6 }}>Quick match:</span>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {previewNodes.map((name) => (
                  <span
                    key={name}
                    style={{
                      padding: '3px 8px',
                      background: '#DCCDBF40',
                      color: '#2C1A14',
                      borderRadius: 10,
                      fontSize: 11,
                      fontWeight: 500,
                    }}
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={handleSelectHighlighted}
              style={{
                padding: '6px 12px',
                background: '#2C1A14',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Select
            </button>
          </div>
        )}

        {/* No results message */}
        {!aiSuggestion && query && previewNodes.length === 0 && !isLoadingAI && (
          <div
            style={{
              padding: '12px 16px',
              borderTop: '1px solid #DCCDBF',
              background: '#FFFCF6',
              fontSize: 12,
              color: '#2C1A14',
              opacity: 0.6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span>No quick matches. Try the AI button for smarter suggestions.</span>
            <span style={{ fontSize: 11, opacity: 0.5 }}>✨</span>
          </div>
        )}
      </div>

      {/* Keyboard hints */}
      {isFocused && (
        <div
          style={{
            marginTop: 8,
            textAlign: 'center',
            fontSize: 11,
            color: '#2C1A14',
            opacity: 0.5,
            display: 'flex',
            justifyContent: 'center',
            gap: 16,
          }}
        >
          {query ? (
            <>
              <span>
                <kbd style={{ padding: '2px 6px', background: '#DCCDBF40', borderRadius: 4 }}>
                  Enter
                </kbd>{' '}
                select
              </span>
              <span>
                <kbd style={{ padding: '2px 6px', background: '#DCCDBF40', borderRadius: 4 }}>
                  ⌘+Enter
                </kbd>{' '}
                AI search
              </span>
              <span>
                <kbd style={{ padding: '2px 6px', background: '#DCCDBF40', borderRadius: 4 }}>Esc</kbd>{' '}
                clear
              </span>
            </>
          ) : (
            <span>
              <kbd style={{ padding: '2px 6px', background: '#DCCDBF40', borderRadius: 4 }}>⌘K</kbd>{' '}
              to focus from anywhere
            </span>
          )}
        </div>
      )}

      {/* TODO: Add autocomplete dropdown */}

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
