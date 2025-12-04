export const cloudflareTheme = {
  colors: {
    // Core palette
    text: '#2C1A14',
    primary: '#E85E2E',
    background: '#FFFCF6',
    border: '#DCCDBF',
    buttonText: '#FFFFFF',

    // Category colors
    compute: '#E85E2E', // Burnt orange
    storage: '#3B82F6', // Blue
    ai: '#8B5CF6', // Purple
    media: '#10B981', // Green
    network: '#F59E0B', // Amber

    // State colors
    selected: '#E85E2E',
    highlighted: '#FCD34D',
    hover: '#FEF3C7',
  },
} as const

export type CategoryType = 'compute' | 'storage' | 'ai' | 'media' | 'network'

export const categoryColors: Record<CategoryType, string> = {
  compute: cloudflareTheme.colors.compute,
  storage: cloudflareTheme.colors.storage,
  ai: cloudflareTheme.colors.ai,
  media: cloudflareTheme.colors.media,
  network: cloudflareTheme.colors.network,
}

export const categoryLabels: Record<CategoryType, string> = {
  compute: 'Compute',
  storage: 'Storage',
  ai: 'AI',
  media: 'Media',
  network: 'Network',
}
