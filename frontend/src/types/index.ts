// Log metadata types
export interface LogMetadata {
  id: string
  fileName: string
  filePath: string
  fileSize: number
  deviceModel: string | null
  deviceSn: string | null
  osVersion: string | null
  resetTime: string | null
  resetType: string | null
  status: 'pending' | 'processing' | 'success' | 'failed'
  errorMessage: string | null
  createdAt: string
  updatedAt: string
  analysisResult?: AnalysisResult
}

// Rule config types
export interface RuleConfig {
  id: string
  name: string
  type: 'keyword' | 'regex' | 'field'
  pattern: string
  category: string
  priority: number
  enabled: boolean
  createdAt: string
  updatedAt: string
}

// Analysis result types
export interface AnalysisResult {
  id: string
  logId: string
  rootCause: string | null
  clusterId: string | null
  similarCount: number
  errorTags: string[]
  matchedRules: string[]
  context: Record<string, any> | null
  createdAt: string
  logMetadata?: LogMetadata
}

// Issue cluster types
export interface IssueCluster {
  id: string
  fingerprint: string
  category: string
  description: string
  count: number
  firstSeen: string
  lastSeen: string
  affectedVersions: string[]
  affectedDevices: string[]
  createdAt: string
  updatedAt: string
}

// Statistics types
export interface OverviewStats {
  logs: {
    total: number
    pending: number
    processing: number
    success: number
    failed: number
  }
  rules: {
    total: number
    enabled: number
  }
  clusters: {
    total: number
  }
  storage: {
    totalSize: number
    totalSizeFormatted: string
  }
  categoryDistribution: Array<{
    category: string
    count: number
    instances: number
  }>
  recentLogs: LogMetadata[]
}

export interface TrendData {
  date: string
  uploads: number
  success: number
  failed: number
}

// Pagination types
export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

// API response types
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  pagination?: Pagination
}
