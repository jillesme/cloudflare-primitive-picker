import React, { useMemo, useEffect, useState } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  type Node,
  type Edge,
} from '@xyflow/react'
import dagre from 'dagre'
import '@xyflow/react/dist/style.css'

import { BaseNode } from './nodes/BaseNode'
import { AnimatedEdge } from './AnimatedEdge'
import { useGraphStore } from '../store/useGraphStore'
import type { CloudflareNodeComponent } from '../types'

// Node types for React Flow
const nodeTypes = {
  cloudflare: BaseNode,
}

// Edge types for React Flow
const edgeTypes = {
  animated: AnimatedEdge,
}

// Dagre layout helper
function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  direction: 'TB' | 'LR' = 'LR'
): { nodes: Node[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}))

  g.setGraph({
    rankdir: direction,
    nodesep: 80,
    ranksep: 120,
    marginx: 50,
    marginy: 50,
  })

  nodes.forEach((node) => {
    g.setNode(node.id, { width: 160, height: 60 })
  })

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target)
  })

  dagre.layout(g)

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = g.node(node.id)
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - 80,
        y: nodeWithPosition.y - 30,
      },
    }
  })

  return { nodes: layoutedNodes, edges }
}

interface CloudflareGraphProps {
  children: React.ReactNode
  direction?: 'TB' | 'LR'
}

export function CloudflareGraph({ children, direction = 'LR' }: CloudflareGraphProps) {
  const { highlightedNodes, selectedNodes, clearSelection, setHoveredNode } = useGraphStore()

  // Parse children to extract nodes and edges
  const layoutedElements = useMemo(() => {
    const nodeConfigs: Node[] = []
    const edgeConfigs: Edge[] = []
    const seenEdges = new Set<string>()

    React.Children.forEach(children, (child) => {
      if (React.isValidElement(child)) {
        const nodeType = child.type as CloudflareNodeComponent

        // Check if it's a valid node component with id and definition
        if (nodeType?.id && nodeType?.definition) {
          const connections =
            (child.props as { connections?: CloudflareNodeComponent[] }).connections ||
            nodeType.defaultConnections ||
            []

          // Add node
          nodeConfigs.push({
            id: nodeType.id,
            type: 'cloudflare',
            data: {
              ...nodeType.definition,
            },
            position: { x: 0, y: 0 }, // Will be set by dagre
          })

          // Add edges for connections
          connections.forEach((target: CloudflareNodeComponent) => {
            if (target?.id) {
              const edgeId = `${nodeType.id}-${target.id}`
              // Avoid duplicate edges
              if (!seenEdges.has(edgeId)) {
                seenEdges.add(edgeId)
                edgeConfigs.push({
                  id: edgeId,
                  source: nodeType.id,
                  target: target.id,
                  type: 'animated',
                })
              }
            }
          })
        }
      }
    })

    // Apply dagre layout
    return getLayoutedElements(nodeConfigs, edgeConfigs, direction)
  }, [children, direction])

  // Filter edges based on highlighted/selected nodes
  const filteredEdges = useMemo(() => {
    // Search mode: only show edges between highlighted nodes
    if (highlightedNodes.length > 0) {
      const highlightedSet = new Set(highlightedNodes)
      return layoutedElements.edges.filter(
        (edge) => highlightedSet.has(edge.source) && highlightedSet.has(edge.target)
      )
    }

    // No selection: show all edges
    if (selectedNodes.length === 0) {
      return layoutedElements.edges
    }

    // Single node selected: show all edges connected to that node
    if (selectedNodes.length === 1) {
      const selectedId = selectedNodes[0]
      return layoutedElements.edges.filter(
        (edge) => edge.source === selectedId || edge.target === selectedId
      )
    }

    // Multiple nodes selected (2-3): only show edges between selected nodes
    const selectedSet = new Set(selectedNodes)
    return layoutedElements.edges.filter(
      (edge) => selectedSet.has(edge.source) && selectedSet.has(edge.target)
    )
  }, [layoutedElements.edges, highlightedNodes, selectedNodes])

  const [nodes, , onNodesChange] = useNodesState(layoutedElements.nodes)
  const [edges, setEdges] = useState<Edge[]>(filteredEdges)

  // Update edges when filtered edges change
  useEffect(() => {
    setEdges(filteredEdges)
  }, [filteredEdges])

  return (
    <div style={{ width: '100%', height: '100%' }}>
        <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onPaneClick={() => {
          // Clear selection when clicking on the background
          clearSelection()
          setHoveredNode(null)
        }}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
        style={{ background: '#FFFCF6' }}
      >
        <Background color="#DCCDBF" gap={20} size={1} />
        <Controls
          style={{
            background: '#FFFFFF',
            border: '1px solid #DCCDBF',
            borderRadius: 8,
          }}
        />
      </ReactFlow>
    </div>
  )
}
