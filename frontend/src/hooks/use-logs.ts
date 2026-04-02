import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { LogMetadata, ApiResponse, Pagination } from '@/types'

interface LogQueryParams {
  page?: number
  limit?: number
  status?: string
  deviceModel?: string
  osVersion?: string
}

export function useLogs(params: LogQueryParams = {}) {
  return useQuery({
    queryKey: ['logs', params],
    queryFn: async () => {
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page.toString())
      if (params.limit) queryParams.append('limit', params.limit.toString())
      if (params.status) queryParams.append('status', params.status)
      if (params.deviceModel) queryParams.append('deviceModel', params.deviceModel)
      if (params.osVersion) queryParams.append('osVersion', params.osVersion)

      const { data } = await apiClient.get<ApiResponse<LogMetadata[]>>(`/v1/logs?${queryParams}`)
      return data
    },
  })
}

export function useLog(id: string) {
  return useQuery({
    queryKey: ['log', id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<LogMetadata>>(`/v1/logs/${id}`)
      return data
    },
    enabled: !!id,
  })
}

export function useLogAnalysisResult(logId: string) {
  return useQuery({
    queryKey: ['log', logId, 'result'],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<any>>(`/v1/logs/${logId}/result`)
      return data
    },
    enabled: !!logId,
  })
}

export function useUploadLog() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await apiClient.post<ApiResponse<LogMetadata>>('/v1/logs/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logs'] })
    },
  })
}

export function useDeleteLog() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<ApiResponse<void>>(`/v1/logs/${id}`)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logs'] })
    },
  })
}
