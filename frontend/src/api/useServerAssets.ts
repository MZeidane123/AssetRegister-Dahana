import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from './client'
import { ServerAsset } from '../types'

export const useServerAssets = (params?: { 
  search?: string
  status?: string
  is_virtual?: boolean
  parent_id?: number
  page?: number 
  per_page?: number
}) => {
  return useQuery({
    queryKey: ['server-assets', params],
    queryFn: async () => {
      const response = await apiClient.get('/server-assets', { params })
      return response.data
    },
  })
}

export const useServerAsset = (id: number) => {
  return useQuery({
    queryKey: ['server-assets', id],
    queryFn: async () => {
      const response = await apiClient.get(`/server-assets/${id}`)
      return response.data as ServerAsset
    },
    enabled: !!id,
  })
}

export const useCreateServerAsset = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<ServerAsset>) => {
      const response = await apiClient.post('/server-assets', data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['server-assets'] })
    },
  })
}

export const useUpdateServerAsset = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<ServerAsset> }) => {
      const response = await apiClient.put(`/server-assets/${id}`, data)
      return response.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['server-assets'] })
      queryClient.invalidateQueries({ queryKey: ['server-assets', variables.id] })
    },
  })
}

export const useDeleteServerAsset = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await apiClient.delete(`/server-assets/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['server-assets'] })
    },
  })
}

export const useServerMaintenanceLogs = (assetId: number) => {
  return useQuery({
    queryKey: ['server-maintenance-logs', assetId],
    queryFn: async () => {
      const response = await apiClient.get(`/server-assets/${assetId}/maintenance-logs`)
      return response.data
    },
    enabled: !!assetId,
  })
}

export const useCreateServerMaintenanceLog = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ assetId, data }: { assetId: number; data: any }) => {
      const response = await apiClient.post(`/server-assets/${assetId}/maintenance-logs`, data)
      return response.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['server-maintenance-logs', variables.assetId] })
    },
  })
}

export function useServerMaintenanceSchedules(assetId: number) {
  return useQuery({
    queryKey: ['server-maintenance-schedules', assetId],
    queryFn: async () => {
      const response = await apiClient.get(`/server-assets/${assetId}/maintenance-schedules`)
      return response.data
    },
    enabled: !!assetId,
  })
}

export function useCreateServerMaintenanceSchedule() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ assetId, ...data }: { assetId: number; maintenance_type: string; description?: string; scheduled_date: string; assigned_to?: string }) => {
      const response = await apiClient.post(`/server-assets/${assetId}/maintenance-schedules`, data)
      return response.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['server-maintenance-schedules', variables.assetId] })
    },
  })
}
