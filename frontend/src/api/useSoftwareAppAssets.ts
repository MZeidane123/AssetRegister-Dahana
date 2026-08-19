import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import client from './client'
import type { SoftwareAppAsset, PaginatedResponse } from '@/types'

interface SoftwareAppAssetFilters {
  page?: number
  per_page?: number
  search?: string
  asset_status?: string
  sub_classification_id?: number
  location_id?: number
}

export function useSoftwareAppAssets(filters: SoftwareAppAssetFilters = {}) {
  return useQuery({
    queryKey: ['software-app-assets', filters],
    queryFn: async () => {
      const { data } = await client.get<PaginatedResponse<SoftwareAppAsset>>('/software-app-assets', { params: filters })
      return data
    },
  })
}

export function useSoftwareAppAsset(id: number) {
  return useQuery({
    queryKey: ['software-app-asset', id],
    queryFn: async () => {
      const { data } = await client.get<SoftwareAppAsset>(`/software-app-assets/${id}`)
      return data
    },
    enabled: !!id,
  })
}

export function useCreateSoftwareAppAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<SoftwareAppAsset>) => {
      const { data: result } = await client.post('/software-app-assets', data)
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['software-app-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateSoftwareAppAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<SoftwareAppAsset>) => {
      const { data: result } = await client.put(`/software-app-assets/${id}`, data)
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['software-app-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteSoftwareAppAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await client.delete(`/software-app-assets/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['software-app-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
