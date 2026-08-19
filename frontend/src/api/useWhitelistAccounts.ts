import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from './client'
import { WhitelistAccount } from '../types'

export const useWhitelistAccounts = (assetType: string, assetId: number) => {
  const queryClient = useQueryClient()
  const queryKey = ['whitelist-accounts', assetType, assetId]

  const getAccounts = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await apiClient.get<WhitelistAccount[]>(`/${assetType}/${assetId}/whitelist-accounts`)
      return response.data
    },
    enabled: !!assetId && !!assetType,
  })

  const storeAccount = useMutation({
    mutationFn: async (data: { account_type: string; account_name: string; notes?: string }) => {
      const response = await apiClient.post<WhitelistAccount>(`/${assetType}/${assetId}/whitelist-accounts`, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const updateAccount = useMutation({
    mutationFn: async (payload: { id: number; data: { account_type: string; account_name: string; notes?: string } }) => {
      const response = await apiClient.put<WhitelistAccount>(`/${assetType}/${assetId}/whitelist-accounts/${payload.id}`, payload.data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const deleteAccount = useMutation({
    mutationFn: async (accountId: number) => {
      await apiClient.delete(`/${assetType}/${assetId}/whitelist-accounts/${accountId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  return {
    getAccounts,
    storeAccount,
    updateAccount,
    deleteAccount,
  }
}
