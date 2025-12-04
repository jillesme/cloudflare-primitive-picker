import { BaseEdge, getSmoothStepPath, type EdgeProps } from '@xyflow/react'
import { useGraphStore } from '../store/useGraphStore'

export function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  source,
  target,
  style = {},
  markerEnd,
}: EdgeProps) {
  const { selectedNodes, highlightedNodes } = useGraphStore()

  const isActive =
    selectedNodes.includes(source) ||
    selectedNodes.includes(target) ||
    highlightedNodes.includes(source) ||
    highlightedNodes.includes(target)

  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 16,
  })

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: isActive ? '#E85E2E' : '#DCCDBF',
          strokeWidth: isActive ? 2 : 1,
          transition: 'stroke 0.2s ease, stroke-width 0.2s ease',
        }}
      />
      {isActive && (
        <circle r="4" fill="#E85E2E">
          <animateMotion dur="1.5s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
    </>
  )
}
