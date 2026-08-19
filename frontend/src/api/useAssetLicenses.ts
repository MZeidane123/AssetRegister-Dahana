import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiClient from './client'
import { AssetLicense } from '../types'

export const useAssetLicenses = (assetType: string, assetId: number) => {
  const queryClient = useQueryClient()
  const queryKey = ['asset-licenses', assetType, assetId]

  const getLicenses = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await apiClient.get<AssetLicense[]>(`/${assetType}/${assetId}/licenses`)
      return response.data
    },
    enabled: !!assetId && !!assetType,
  })

  const storeLicense = useMutation({
    mutationFn: async (data: { license_asset_id: number; notes?: string }) => {
      const response = await apiClient.post<AssetLicense>(`/${assetType}/${assetId}/licenses`, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const deleteLicense = useMutation({
    mutationFn: async (licenseId: number) => {
      await apiClient.delete(`/${assetType}/${assetId}/licenses/${licenseId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  return {
    getLicenses,
    storeLicense,
    deleteLicense,
  }
}
