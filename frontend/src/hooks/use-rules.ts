import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@/lib/api-client'
import type { RuleConfig, ApiResponse } from '@/types'

interface RuleQueryParams {
  page?: number
  limit?: number
  type?: string
  category?: string
  enabled?: boolean
}

interface CreateRuleInput {
  name: string
  type: 'keyword' | 'regex' | 'field'
  pattern: string
  category: string
  priority?: number
  enabled?: boolean
}

interface UpdateRuleInput {
  name?: string
  type?: 'keyword' | 'regex' | 'field'
  pattern?: string
  category?: string
  priority?: number
  enabled?: boolean
}

export function useRules(params: RuleQueryParams = {}) {
  return useQuery({
    queryKey: ['rules', params],
    queryFn: async () => {
      const queryParams = new URLSearchParams()
      if (params.page) queryParams.append('page', params.page.toString())
      if (params.limit) queryParams.append('limit', params.limit.toString())
      if (params.type) queryParams.append('type', params.type)
      if (params.category) queryParams.append('category', params.category)
      if (params.enabled !== undefined) queryParams.append('enabled', params.enabled.toString())

      const { data } = await apiClient.get<ApiResponse<RuleConfig[]>>(`/v1/rules?${queryParams}`)
      return data
    },
  })
}

export function useRule(id: string) {
  return useQuery({
    queryKey: ['rule', id],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiResponse<RuleConfig>>(`/v1/rules/${id}`)
      return data
    },
    enabled: !!id,
  })
}

export function useCreateRule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: CreateRuleInput) => {
      const { data } = await apiClient.post<ApiResponse<RuleConfig>>('/v1/rules', input)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rules'] })
    },
  })
}

export function useUpdateRule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: UpdateRuleInput }) => {
      const { data } = await apiClient.put<ApiResponse<RuleConfig>>(`/v1/rules/${id}`, input)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rules'] })
    },
  })
}

export function useDeleteRule() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete<ApiResponse<void>>(`/v1/rules/${id}`)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rules'] })
    },
  })
}
