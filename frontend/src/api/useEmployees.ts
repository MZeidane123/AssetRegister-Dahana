import { useQuery } from '@tanstack/react-query'
import client from './client'

export interface EmployeeData {
  id: number
  nip: string | null
  nik: string | null
  name: string
  email: string | null
  departement: string | null
  divisi: string | null
  job_position: string | null
}

export function useEmployees(search?: string) {
  return useQuery({
    queryKey: ['employees', search],
    queryFn: async () => {
      const { data } = await client.get('/employees', {
        params: { search }
      })
      return data.data as EmployeeData[]
    },
    staleTime: 5 * 60 * 1000,
  })
}
