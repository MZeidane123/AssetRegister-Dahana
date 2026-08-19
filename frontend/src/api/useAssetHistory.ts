import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from './client'

export interface AssetHistory {
  id: number
  assetable_type: string
  assetable_id: number
  user_id: number | null
  user: { id: number; name: string } | null
  action: string
  date: string
  condition_before: string | null
  condition_after: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface CreateAssetHistoryPayload {
  asset_type: 'notebook' | 'physical' | 'server'
  asset_id: number
  user_id?: number | null
  action: string
  date: string
  condition_before?: string | null
  condition_after?: string | null
  notes?: string | null
}

export const useAssetHistories = (assetType: string, assetId: number) => {
  return useQuery({
    queryKey: ['asset-histories', assetType, assetId],
    queryFn: async () => {
      const { data } = await api.get<AssetHistory[]>('/asset-histories', {
        params: { asset_type: assetType, asset_id: assetId },
      })
      return data
    },
    enabled: !!assetId,
  })
}

export const useCreateAssetHistory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: CreateAssetHistoryPayload) => {
      const { data } = await api.post<AssetHistory>('/asset-histories', payload)
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['asset-histories', variables.asset_type, variables.asset_id],
      })
    },
  })
}
