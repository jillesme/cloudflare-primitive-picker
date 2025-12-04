import { useGraphStore } from '../../store/useGraphStore'
import { nodeDefinitions } from '../../data/nodeDefinitions'
import { findUseCasesForNodes, findExactUseCase } from '../../data/useCases'
import { categoryColors, categoryLabels } from '../../styles/theme'

export function DetailPanel() {
  const { hoveredNode, selectedNodes, clearSelection } = useGraphStore()

  // Show info for hovered node, or first selected node
  const activeNodeId = hoveredNode || selectedNodes[0]
  const nodeData = activeNodeId ? nodeDefinitions[activeNodeId] : null

  // Find use cases for selected nodes
  const exactUseCase = selectedNodes.length >= 2 ? findExactUseCase(selectedNodes) : null
  const relatedUseCases = selectedNodes.length >= 2 ? findUseCasesForNodes(selectedNodes) : []

  const showUseCases = selectedNodes.length >= 2 && (exactUseCase || relatedUseCases.length > 0)

  if (!nodeData && !showUseCases) {
    return null
  }

  const categoryColor = nodeData ? categoryColors[nodeData.category] : '#E85E2E'

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: 400,
        height: '100%',
        background: '#FFFFFF',
        borderLeft: '1px solid #DCCDBF',
        boxShadow: '-4px 0 20px rgba(0, 0, 0, 0.1)',
        zIndex: 10,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideIn 0.2s ease-out',
      }}
    >
      {/* Use Case Section - shown when 2+ nodes selected */}
      {showUseCases && (
        <div
          style={{
            borderBottom: '1px solid #DCCDBF',
            background: 'linear-gradient(135deg, #E85E2E10 0%, #FFFFFF 100%)',
          }}
        >
          <div
            style={{
              padding: '16px 24px',
              borderBottom: '1px solid #DCCDBF',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#E85E2E',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: 4,
                }}
              >
                Selected Combination
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {selectedNodes.map((nodeId) => {
                  const node = nodeDefinitions[nodeId]
                  return (
                    <span
                      key={nodeId}
                      style={{
                        padding: '4px 10px',
                        background: categoryColors[node.category] + '20',
                        color: categoryColors[node.category],
                        borderRadius: 12,
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {node.name}
                    </span>
                  )
                })}
              </div>
            </div>
            <button
              onClick={clearSelection}
              style={{
                background: 'none',
                border: '1px solid #DCCDBF',
                borderRadius: 4,
                padding: '4px 8px',
                cursor: 'pointer',
                color: '#2C1A14',
                opacity: 0.6,
                fontSize: 11,
              }}
            >
              Clear
            </button>
          </div>

          {/* Exact use case match */}
          {exactUseCase && (
            <div style={{ padding: 24 }}>
              <h3
                style={{
                  margin: '0 0 8px 0',
                  fontSize: 18,
                  fontWeight: 700,
                  color: '#2C1A14',
                }}
              >
                {exactUseCase.title}
              </h3>
              <p
                style={{
                  margin: '0 0 16px 0',
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: '#2C1A14',
                  opacity: 0.85,
                }}
              >
                {exactUseCase.description}
              </p>
              <div
                style={{
                  padding: 12,
                  background: '#FFFCF6',
                  borderRadius: 8,
                  border: '1px solid #DCCDBF',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: '#2C1A14',
                    opacity: 0.5,
                    textTransform: 'uppercase',
                    marginBottom: 4,
                  }}
                >
                  Example Use Cases
                </div>
                <div style={{ fontSize: 13, color: '#2C1A14', opacity: 0.8 }}>
                  {exactUseCase.example}
                </div>
              </div>
            </div>
          )}

          {/* Related use cases (when no exact match) */}
          {!exactUseCase && relatedUseCases.length > 0 && (
            <div style={{ padding: 24 }}>
              <div
                style={{
                  fontSize: 12,
                  color: '#2C1A14',
                  opacity: 0.6,
                  marginBottom: 12,
                }}
              >
                These products can work together. Here are some patterns:
              </div>
              {relatedUseCases.slice(0, 3).map((useCase) => (
                <div
                  key={useCase.id}
                  style={{
                    padding: 12,
                    background: '#FFFCF6',
                    borderRadius: 8,
                    border: '1px solid #DCCDBF',
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: '#2C1A14',
                      marginBottom: 4,
                    }}
                  >
                    {useCase.title}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: '#2C1A14',
                      opacity: 0.7,
                      display: 'flex',
                      gap: 4,
                      flexWrap: 'wrap',
                    }}
                  >
                    {useCase.nodes.map((n) => nodeDefinitions[n]?.name).join(' + ')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Single node detail header */}
      {nodeData && (
        <>
          <div
            style={{
              padding: '20px 24px',
              borderBottom: '1px solid #DCCDBF',
              background: showUseCases
                ? '#FFFFFF'
                : `linear-gradient(135deg, ${categoryColor}10 0%, #FFFFFF 100%)`,
            }}
          >
            <div
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
            >
              <div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: categoryColor,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: 4,
                  }}
                >
                  {categoryLabels[nodeData.category]}
                </div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 24,
                    fontWeight: 700,
                    color: '#2C1A14',
                  }}
                >
                  {nodeData.name}
                </h2>
              </div>
            </div>
            <p
              style={{
                margin: '12px 0 0 0',
                fontSize: 14,
                color: '#2C1A14',
                opacity: 0.8,
              }}
            >
              {nodeData.description}
            </p>
          </div>

          {/* Content */}
          <div
            style={{
              flex: 1,
              overflow: 'auto',
              padding: 24,
            }}
          >
            {/* What it solves */}
            <div style={{ marginBottom: 24 }}>
              <h3
                style={{
                  margin: '0 0 12px 0',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#2C1A14',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#10B98120',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                  }}
                >
                  ✓
                </span>
                What it solves
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: '#2C1A14',
                  opacity: 0.85,
                }}
              >
                {nodeData.solves}
              </p>
            </div>

            {/* Misconception */}
            <div style={{ marginBottom: 24 }}>
              <h3
                style={{
                  margin: '0 0 12px 0',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#2C1A14',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#EF444420',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                  }}
                >
                  !
                </span>
                Common Misconception
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: '#2C1A14',
                  opacity: 0.85,
                }}
              >
                {nodeData.misconception}
              </p>
            </div>
          </div>
        </>
      )}

      {/* Footer hint */}
      <div
        style={{
          padding: '16px 24px',
          borderTop: '1px solid #DCCDBF',
          background: '#FFFCF6',
          fontSize: 12,
          color: '#2C1A14',
          opacity: 0.6,
        }}
      >
        {selectedNodes.length < 2
          ? 'Click nodes to select (max 3) and see how they work together'
          : `${3 - selectedNodes.length} more node${3 - selectedNodes.length !== 1 ? 's' : ''} can be added`}
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  )
}
