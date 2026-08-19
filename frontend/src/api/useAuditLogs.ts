import { useQuery } from '@tanstack/react-query'
import client from './client'

interface AuditLogParams {
  page?: number
  per_page?: number
  log_name?: string
  causer_id?: string | number
  subject_type?: string
  subject_id?: number
  event?: string
  start_date?: string
  end_date?: string
  year?: number
  month?: number
}

export function useAuditLogs(params: AuditLogParams = {}) {
  return useQuery({
    queryKey: ['audit-logs', params],
    queryFn: async () => {
      const { data } = await client.get('/audit-log', { params })
      return data
    },
  })
}
