import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import client from './client'

export interface AssetPhoto {
  id: number
  asset_type: string
  asset_id: number | null
  device_type: string | null
  file_path: string
  file_name: string
  mime_type: string
  url: string | null
  created_at: string
  updated_at: string
}

interface ItemPhotoResponse {
  resolved_photo: AssetPhoto | null
  item_photo: AssetPhoto | null
  type_photo: AssetPhoto | null
}

export function usePhysicalItemPhoto(id: number) {
  return useQuery({
    queryKey: ['physical-item-photo', id],
    queryFn: async () => {
      const { data } = await client.get<ItemPhotoResponse>(`/physical-assets/${id}/photos`)
      return data
    },
    enabled: !!id,
  })
}

export function useUploadPhysicalItemPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ assetId, file }: { assetId: number; file: File }) => {
      const formData = new FormData()
      formData.append('photo', file)
      const { data } = await client.post(`/physical-assets/${assetId}/photos`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['physical-item-photo', variables.assetId] })
      queryClient.invalidateQueries({ queryKey: ['physical-assets'] })
      queryClient.invalidateQueries({ queryKey: ['physical-asset', variables.assetId] })
    },
  })
}

export function useDeletePhysicalPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (photoId: number) => {
      // Reusing the generic notebook-assets delete endpoint since it doesn't matter for deletion
      // (The backend route is technically under notebook-assets prefix but it deletes any photo by ID)
      const { data } = await client.delete(`/notebook-assets/photos/${photoId}`)
      return data
    },
    onSuccess: () => {
      // Invalidate everything to be safe
      queryClient.invalidateQueries({ queryKey: ['physical-item-photo'] })
      queryClient.invalidateQueries({ queryKey: ['physical-assets'] })
    },
  })
}
