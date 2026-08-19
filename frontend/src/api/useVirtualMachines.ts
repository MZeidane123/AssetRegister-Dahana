import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from './client'
import type { VirtualMachine } from '@/types'

export function useVirtualMachines(hostId: number) {
  return useQuery<VirtualMachine[]>({
    queryKey: ['virtual-machines', hostId],
    queryFn: async () => {
      const res = await api.get(`/server-assets/${hostId}/virtual-machines`)
      return res.data
    },
    enabled: hostId > 0,
  })
}

export function useCreateVirtualMachine(hostId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<VirtualMachine>) => {
      const res = await api.post(`/server-assets/${hostId}/virtual-machines`, data)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['virtual-machines', hostId] }),
  })
}

export function useUpdateVirtualMachine(hostId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<VirtualMachine> }) => {
      const res = await api.put(`/server-assets/virtual-machines/${id}`, data)
      return res.data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['virtual-machines', hostId] }),
  })
}

export function useDeleteVirtualMachine(hostId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/server-assets/virtual-machines/${id}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['virtual-machines', hostId] }),
  })
}
