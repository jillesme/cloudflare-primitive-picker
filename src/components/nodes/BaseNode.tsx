import { Handle, Position, type NodeProps, type Node } from '@xyflow/react'
import { useGraphStore } from '../../store/useGraphStore'
import { categoryColors, type CategoryType } from '../../styles/theme'
import type { NodeDefinition, CloudflareNodeComponent } from '../../types'

// Placeholder icons for each category
const categoryIcons: Record<CategoryType, string> = {
  compute: '⚡',
  storage: '💾',
  ai: '🤖',
  media: '🎬',
  network: '🌐',
}

type CloudflareNodeData = {
  id: string
  name: string
  category: CategoryType
  description: string
  solves: string
  misconception: string
}

type CloudflareNodeType = Node<CloudflareNodeData, 'cloudflare'>

export function BaseNode({ data }: NodeProps<CloudflareNodeType>) {
  const {
    selectedNodes,
    hoveredNode,
    highlightedNodes,
    toggleNodeSelection,
    setHoveredNode,
    clearHighlights,
  } = useGraphStore()

  const nodeData = data as CloudflareNodeData
  const isSelected = selectedNodes.includes(nodeData.id)
  const isHovered = hoveredNode === nodeData.id
  const isHighlighted = highlightedNodes.includes(nodeData.id)
  const isDimmed = highlightedNodes.length > 0 && !isHighlighted
  const categoryColor = categoryColors[nodeData.category]

  const handleClick = () => {
    // Clear search highlights when manually selecting a node
    if (highlightedNodes.length > 0) {
      clearHighlights()
    }
    toggleNodeSelection(nodeData.id)
  }

  return (
    <div
      className={`cf-node ${isHighlighted ? 'cf-node--highlighted' : ''}`}
      style={{
        background: isHighlighted
          ? `linear-gradient(135deg, #FCD34D40 0%, #FEF3C7 100%)`
          : isSelected
            ? `${categoryColor}15`
            : '#FFFFFF',
        borderColor: isHighlighted
          ? '#F59E0B'
          : isSelected || isHovered
            ? categoryColor
            : '#DCCDBF',
        borderWidth: isHighlighted || isSelected || isHovered ? 2 : 1,
        borderStyle: 'solid',
        borderRadius: 8,
        padding: '12px 16px',
        minWidth: 140,
        cursor: 'pointer',
        boxShadow: isHighlighted
          ? '0 0 20px rgba(245, 158, 11, 0.4), 0 4px 12px rgba(0,0,0,0.1)'
          : isSelected
            ? `0 0 0 2px ${categoryColor}40`
            : isHovered
              ? '0 4px 12px rgba(0,0,0,0.1)'
              : '0 2px 4px rgba(0,0,0,0.05)',
        transition: 'all 0.2s ease',
        opacity: isDimmed ? 0.3 : 1,
        transform: isHighlighted ? 'scale(1.02)' : 'scale(1)',
      }}
      onClick={handleClick}
      onMouseEnter={() => setHoveredNode(nodeData.id)}
      onMouseLeave={() => setHoveredNode(null)}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: isHighlighted ? '#F59E0B' : categoryColor,
          border: 'none',
          width: 8,
          height: 8,
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 20 }}>{categoryIcons[nodeData.category]}</span>
        <div>
          <div
            style={{
              fontWeight: 600,
              fontSize: 14,
              color: '#2C1A14',
            }}
          >
            {nodeData.name}
          </div>
          <div
            style={{
              fontSize: 10,
              color: isHighlighted ? '#F59E0B' : categoryColor,
              textTransform: 'uppercase',
              fontWeight: 500,
              letterSpacing: '0.5px',
            }}
          >
            {nodeData.category}
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: isHighlighted ? '#F59E0B' : categoryColor,
          border: 'none',
          width: 8,
          height: 8,
        }}
      />
    </div>
  )
}

// Factory function to create node components with static properties
export function createNode(definition: NodeDefinition): CloudflareNodeComponent {
  const Component: CloudflareNodeComponent = Object.assign(
    function NodeComponent(_props: { connections?: CloudflareNodeComponent[] }) {
      // This is used declaratively in JSX, actual rendering is done by BaseNode
      return null
    },
    {
      id: definition.id,
      definition,
      defaultConnections: [] as CloudflareNodeComponent[],
    }
  )

  return Component
}
