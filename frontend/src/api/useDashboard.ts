import { useQuery } from '@tanstack/react-query'
import client from './client'

export interface DashboardData {
  totals: {
    physical: number
    license: number
    notebook: number
    software: number
    grand_total: number
  }
  status_distribution: Record<string, Record<string, number>>
  risk_distribution: Record<string, Record<string, number>>
  category_distribution: {
    physical: Record<string, number>
    notebook: Record<string, number>
    license: { name: string; count: number }[]
    software: { name: string; value: string }[]
  }
  expiring: {
    license: number
    notebook: number
  }
  recent_assets: Record<string, any[]>
}

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data } = await client.get<DashboardData>('/dashboard')
      return data
    },
    staleTime: 30000,
    refetchInterval: 60000,
  })
}
