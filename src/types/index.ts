import type { Node, Edge } from '@xyflow/react'
import type { CategoryType } from '../styles/theme'

export interface NodeDefinition {
  id: string
  name: string
  category: CategoryType
  description: string
  solves: string
  misconception: string
}

export type CloudflareNodeData = {
  id: string
  name: string
  category: CategoryType
  description: string
  solves: string
  misconception: string
  isSelected?: boolean
  isHovered?: boolean
  isHighlighted?: boolean
  [key: string]: unknown
}

export type CloudflareNode = Node<CloudflareNodeData>
export type CloudflareEdge = Edge

export interface CloudflareNodeComponent extends React.FC<{ connections?: CloudflareNodeComponent[] }> {
  id: string
  definition: NodeDefinition
  defaultConnections: CloudflareNodeComponent[]
}

export interface UseCase {
  id: string
  nodes: string[]
  title: string
  description: string
  example: string
  keywords: string[]
}
