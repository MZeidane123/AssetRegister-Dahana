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


// ─── Tech Stacks (current state) ────────────────────────────────────────────

export function useTechStacks(softwareId: number) {
  return useQuery({
    queryKey: ['software-tech-stacks', softwareId],
    queryFn: async () => {
      const { data } = await client.get(`/software-app-assets/${softwareId}/tech-stacks`)
      return data as import('@/types').SoftwareTechStack[]
    },
    enabled: !!softwareId,
  })
}

export function useCreateTechStack() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ softwareId, ...payload }: { softwareId: number } & Omit<import('@/types').SoftwareTechStack, 'id' | 'software_app_asset_id' | 'created_at' | 'updated_at'>) => {
      const { data } = await client.post(`/software-app-assets/${softwareId}/tech-stacks`, payload)
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['software-tech-stacks', variables.softwareId] })
      queryClient.invalidateQueries({ queryKey: ['software-tech-stack-logs', variables.softwareId] })
    },
  })
}

export function useUpdateTechStack() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ softwareId, techId, ...payload }: { softwareId: number; techId: number } & Partial<import('@/types').SoftwareTechStack>) => {
      const { data } = await client.put(`/software-app-assets/${softwareId}/tech-stacks/${techId}`, payload)
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['software-tech-stacks', variables.softwareId] })
      queryClient.invalidateQueries({ queryKey: ['software-tech-stack-logs', variables.softwareId] })
    },
  })
}

export function useDeleteTechStack() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ softwareId, techId }: { softwareId: number; techId: number }) => {
      await client.delete(`/software-app-assets/${softwareId}/tech-stacks/${techId}`)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['software-tech-stacks', variables.softwareId] })
      queryClient.invalidateQueries({ queryKey: ['software-tech-stack-logs', variables.softwareId] })
    },
  })
}

// ─── Tech Stack Logs (immutable - read only) ─────────────────────────────────

export function useTechStackLogs(softwareId: number) {
  return useQuery({
    queryKey: ['software-tech-stack-logs', softwareId],
    queryFn: async () => {
      const { data } = await client.get(`/software-app-assets/${softwareId}/tech-stack-logs`)
      return data as import('@/types').TechStackLog[]
    },
    enabled: !!softwareId,
  })
}
