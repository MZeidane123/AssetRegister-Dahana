import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import client from './client'
import type { NotebookAsset, PaginatedResponse } from '@/types'

interface NotebookAssetFilters {
  page?: number
  per_page?: number
  search?: string
  status?: string
  vendor_id?: number
  user_name?: string
}

export function useNotebookAssets(filters: NotebookAssetFilters = {}) {
  return useQuery({
    queryKey: ['notebook-assets', filters],
    queryFn: async () => {
      const { data } = await client.get<PaginatedResponse<NotebookAsset>>('/notebook-assets', { params: filters })
      return data
    },
  })
}

export function useNotebookAsset(id: number) {
  return useQuery({
    queryKey: ['notebook-asset', id],
    queryFn: async () => {
      const { data } = await client.get<NotebookAsset>(`/notebook-assets/${id}`)
      return data
    },
    enabled: !!id,
  })
}

export function useCreateNotebookAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<NotebookAsset>) => {
      const { data: result } = await client.post('/notebook-assets', data)
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notebook-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateNotebookAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<NotebookAsset>) => {
      const { data: result } = await client.put(`/notebook-assets/${id}`, data)
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notebook-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteNotebookAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await client.delete(`/notebook-assets/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notebook-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useNotebookDeviceTypes() {
  return useQuery({
    queryKey: ['notebook-device-types'],
    queryFn: async () => {
      const { data } = await client.get<string[]>('/notebook-assets/device-types')
      return data
    },
  })
}

export function useBulkUpdateNotebookDates() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { device_type: string, activation_date?: string | null, contract_end_date?: string | null }) => {
      const { data } = await client.post('/notebook-assets/bulk-update-dates', payload)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notebook-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useSyncNotebookEmployees() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const { data } = await client.post('/notebook-assets/sync-employees')
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notebook-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}
