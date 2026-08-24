import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import client from './client'

// Sub Classifications
export function useSubClassifications(category?: string) {
  return useQuery({
    queryKey: ['sub-classifications', category],
    queryFn: async () => {
      const params = category ? { params: { category } } : {}
      const { data } = await client.get('/master-data/sub-classifications', params)
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateSubClassification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: { category: string; name: string; description?: string }) => {
      const { data: result } = await client.post('/master-data/sub-classifications', data)
      return result
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sub-classifications'] }),
  })
}

export function useUpdateSubClassification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number; category?: string; name?: string; description?: string }) => {
      const { data: result } = await client.put(`/master-data/sub-classifications/${id}`, data)
      return result
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sub-classifications'] }),
  })
}

export function useDeleteSubClassification() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await client.delete(`/master-data/sub-classifications/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sub-classifications'] }),
  })
}

// Brands
export function useBrands() {
  return useQuery({
    queryKey: ['brands'],
    queryFn: async () => {
      const { data } = await client.get('/master-data/brands')
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateBrand() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const { data: result } = await client.post('/master-data/brands', data)
      return result
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['brands'] }),
  })
}

export function useUpdateBrand() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const { data: result } = await client.put(`/master-data/brands/${id}`, { name })
      return result
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['brands'] }),
  })
}

export function useDeleteBrand() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await client.delete(`/master-data/brands/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['brands'] }),
  })
}

// Locations
export function useLocations() {
  return useQuery({
    queryKey: ['locations'],
    queryFn: async () => {
      const { data } = await client.get('/master-data/locations')
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateLocation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const { data: result } = await client.post('/master-data/locations', data)
      return result
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['locations'] }),
  })
}

export function useUpdateLocation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const { data: result } = await client.put(`/master-data/locations/${id}`, { name })
      return result
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['locations'] }),
  })
}

export function useDeleteLocation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await client.delete(`/master-data/locations/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['locations'] }),
  })
}

// Vendors
export function useVendors() {
  return useQuery({
    queryKey: ['vendors'],
    queryFn: async () => {
      const { data } = await client.get('/master-data/vendors')
      return data
    },
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateVendor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const { data: result } = await client.post('/master-data/vendors', data)
      return result
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vendors'] }),
  })
}

export function useUpdateVendor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const { data: result } = await client.put(`/master-data/vendors/${id}`, { name })
      return result
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vendors'] }),
  })
}

export function useDeleteVendor() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      await client.delete(`/master-data/vendors/${id}`)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['vendors'] }),
  })
}
