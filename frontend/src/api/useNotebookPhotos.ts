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

export interface NotebookPhotoResponse {
  resolved_photo: AssetPhoto | null
  item_photo: AssetPhoto | null
  type_photo: AssetPhoto | null
}

/**
 * Fetch the resolved photo for a specific notebook item.
 */
export function useNotebookItemPhoto(notebookId: number | undefined) {
  return useQuery({
    queryKey: ['notebook-photo', notebookId],
    queryFn: async () => {
      const { data } = await client.get<NotebookPhotoResponse>(
        `/notebook-assets/${notebookId}/photos`
      )
      return data
    },
    enabled: !!notebookId,
  })
}

/**
 * Upload a photo for a specific device type (bulk).
 */
export function useUploadDeviceTypePhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ deviceType, file }: { deviceType: string; file: File }) => {
      const formData = new FormData()
      formData.append('device_type', deviceType)
      formData.append('photo', file)
      const { data } = await client.post('/notebook-assets/photos/device-type', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notebook-photo'] })
      queryClient.invalidateQueries({ queryKey: ['notebook-assets'] })
    },
  })
}

/**
 * Upload a photo for a specific notebook item.
 */
export function useUploadItemPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ notebookId, file }: { notebookId: number; file: File }) => {
      const formData = new FormData()
      formData.append('photo', file)
      const { data } = await client.post(`/notebook-assets/${notebookId}/photos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notebook-photo'] })
      queryClient.invalidateQueries({ queryKey: ['notebook-assets'] })
    },
  })
}

/**
 * Delete a photo.
 */
export function useDeleteNotebookPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (photoId: number) => {
      await client.delete(`/notebook-assets/photos/${photoId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notebook-photo'] })
      queryClient.invalidateQueries({ queryKey: ['notebook-assets'] })
    },
  })
}
