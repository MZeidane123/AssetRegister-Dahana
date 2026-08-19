import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import client from './client'
import type { LicenseAsset, PaginatedResponse } from '@/types'

interface LicenseAssetFilters {
  page?: number
  per_page?: number
  search?: string
  status?: string
  vendor_id?: number
}

export function useLicenseAssets(filters: LicenseAssetFilters = {}) {
  return useQuery({
    queryKey: ['license-assets', filters],
    queryFn: async () => {
      const { data } = await client.get<PaginatedResponse<LicenseAsset>>('/license-assets', { params: filters })
      return data
    },
  })
}

export function useLicenseAsset(id: number) {
  return useQuery({
    queryKey: ['license-asset', id],
    queryFn: async () => {
      const { data } = await client.get<LicenseAsset>(`/license-assets/${id}`)
      return data
    },
    enabled: !!id,
  })
}

export function useCreateLicenseAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<LicenseAsset>) => {
      const { data: result } = await client.post('/license-assets', data)
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['license-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdateLicenseAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<LicenseAsset>) => {
      const { data: result } = await client.put(`/license-assets/${id}`, data)
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['license-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeleteLicenseAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await client.delete(`/license-assets/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['license-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useSeatUsage(id: number) {
  return useQuery({
    queryKey: ['license-seat-usage', id],
    queryFn: async () => {
      const { data } = await client.get<{
        total: number;
        location: string | null;
        status: string;
        allocations: {
          id: number;
          assigned_date: string;
          status: string;
          notes: string | null;
          asset_type: string;
          asset_id: number;
          asset_name: string;
          asset_tag: string;
          user_name: string;
        }[];
      }>(`/license-assets/${id}/seat-usage`)
      return data
    },
    enabled: !!id,
  })
}
