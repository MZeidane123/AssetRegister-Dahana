import { useQuery } from '@tanstack/react-query'
import client from './client'

interface AssetRegisterFilters {
  type?: string
  search?: string
  page?: number
  per_page?: number
}

export function useAssetRegister(filters: AssetRegisterFilters = {}) {
  return useQuery({
    queryKey: ['asset-register', filters],
    queryFn: async () => {
      const { data } = await client.get('/asset-register', { params: filters })
      return data
    },
  })
}
