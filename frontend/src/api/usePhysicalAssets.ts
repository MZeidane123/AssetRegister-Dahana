import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import client from './client'
import type { PhysicalAsset, PaginatedResponse } from '@/types'

interface PhysicalAssetFilters {
  page?: number
  per_page?: number
  search?: string
  status?: string
  location_id?: number
  sub_classification_id?: number
  brand_id?: number
}

export function usePhysicalAssets(filters: PhysicalAssetFilters = {}) {
  return useQuery({
    queryKey: ['physical-assets', filters],
    queryFn: async () => {
      const { data } = await client.get<PaginatedResponse<PhysicalAsset>>('/physical-assets', { params: filters })
      return data
    },
  })
}

export function usePhysicalAsset(id: number) {
  return useQuery({
    queryKey: ['physical-asset', id],
    queryFn: async () => {
      const { data } = await client.get<PhysicalAsset>(`/physical-assets/${id}`)
      return data
    },
    enabled: !!id,
  })
}

export function useCreatePhysicalAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<PhysicalAsset>) => {
      const { data: result } = await client.post('/physical-assets', data)
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['physical-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useUpdatePhysicalAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<PhysicalAsset>) => {
      const { data: result } = await client.put(`/physical-assets/${id}`, data)
      return result
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['physical-assets'] })
      queryClient.invalidateQueries({ queryKey: ['physical-asset', variables.id] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useDeletePhysicalAsset() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await client.delete(`/physical-assets/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['physical-assets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })
}

export function useCheckUnique(field: string, value: string, excludeId?: number) {
  return useQuery({
    queryKey: ['unique-check', field, value, excludeId],
    queryFn: async () => {
      const { data } = await client.get('/physical-assets/unique-check', {
        params: { field, value },
      })
      return data.unique as boolean
    },
    enabled: !!value && value.length > 0,
  })
}

// Maintenance Schedules
export function useMaintenanceSchedules(assetId: number) {
  return useQuery({
    queryKey: ['maintenance-schedules', assetId],
    queryFn: async () => {
      const { data } = await client.get(`/physical-assets/${assetId}/maintenance-schedules`)
      return data
    },
    enabled: !!assetId,
  })
}

export function useCreateMaintenanceSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ assetId, ...data }: { assetId: number; maintenance_type: string; description?: string; scheduled_date: string; assigned_to?: string }) => {
      const { data: result } = await client.post(`/physical-assets/${assetId}/maintenance-schedules`, data)
      return result
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-schedules', variables.assetId] })
    },
  })
}

export function useDeleteMaintenanceSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ assetId, scheduleId }: { assetId: number; scheduleId: number }) => {
      await client.delete(`/physical-assets/${assetId}/maintenance-schedules/${scheduleId}`)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-schedules', variables.assetId] })
    },
  })
}

// Maintenance Logs
export function useMaintenanceLogs(assetId: number) {
  return useQuery({
    queryKey: ['maintenance-logs', assetId],
    queryFn: async () => {
      const { data } = await client.get(`/physical-assets/${assetId}/maintenance-logs`)
      return data
    },
    enabled: !!assetId,
  })
}

export function useCreateMaintenanceLog() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ assetId, ...data }: { assetId: number; action: string; notes?: string; cpu_usage?: number; ram_usage?: number; storage_usage?: number; patching_status?: string; performed_date: string; performed_by?: string }) => {
      const { data: result } = await client.post(`/physical-assets/${assetId}/maintenance-logs`, data)
      return result
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['maintenance-logs', variables.assetId] })
    },
  })
}

// Disposal
export function useDisposal() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ assetId, ...data }: { assetId: number; backup_completed: boolean; secure_wipe_completed: boolean; ga_handover_completed: boolean; disposal_date: string; disposed_by?: string; notes?: string }) => {
      const { data: result } = await client.post(`/physical-assets/${assetId}/disposal`, data)
      return result
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['physical-assets'] })
    },
  })
}
