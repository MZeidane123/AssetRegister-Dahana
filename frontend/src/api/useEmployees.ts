import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import client from './client'
import { Employee } from '@/types'

export type EmployeeData = Employee

export function useEmployees(search?: string) {
  return useQuery({
    queryKey: ['employees', search],
    queryFn: async () => {
      const { data } = await client.get('/employees', {
        params: { search }
      })
      return data.data as Employee[]
    },
    staleTime: 2 * 60 * 1000,
  })
}

export function useCreateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: Partial<Employee>) => {
      const { data } = await client.post('/employees', payload)
      return data.data as Employee
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...payload }: Partial<Employee> & { id: number }) => {
      const { data } = await client.put(`/employees/${id}`, payload)
      return data.data as Employee
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await client.delete(`/employees/${id}`)
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}
