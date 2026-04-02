import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { IssueCluster, OverviewStats, TrendData, ApiResponse } from '@/types'

interface ClusterQueryParams {
  page?: number
  limit?: number
  category?: string
  minCount?: number
}

export function useClusters(params: ClusterQueryParams = {}) {
  return useQuery({
    queryKey: ['clusters', params],
    queryFn: async () => {
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page.toString())
      if (params.limit) queryParams.append('limit', params.limit.toString())
      if (params.category) queryParams.append('category', params.category)
      if (params.minCount) queryParams.append('minCount', params.minCount.toString())

      const { data } = await apiClient.get<ApiResponse<IssueCluster[]>>(`/v1/clusters?${queryParams}`)
      return data
    },
  })
}

export function useCluster(id: string) {
  return useQuery({
    queryKey: ['cluster', id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<IssueCluster>>(`/v1/clusters/${id}`)
      return data
    },
    enabled: !!id,
  })
}

export function useClusterLogs(id: string, page: number = 1, limit: number = 20) {
  return useQuery({
    queryKey: ['cluster', id, 'logs', page, limit],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<any>>(`/v1/clusters/${id}/logs?page=${page}&limit=${limit}`)
      return data
    },
    enabled: !!id,
  })
}

export function useOverviewStats() {
  return useQuery({
    queryKey: ['stats', 'overview'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<OverviewStats>>('/v1/stats/overview')
      return data
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  })
}

export function useTrends(days: number = 7) {
  return useQuery({
    queryKey: ['stats', 'trends', days],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<TrendData[]>>(`/v1/stats/trends?days=${days}`)
      return data
    },
  })
}
