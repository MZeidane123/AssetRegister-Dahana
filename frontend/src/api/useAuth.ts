import { useMutation, useQuery } from '@tanstack/react-query'
import client from './client'
import { useAuthStore } from '@/stores/authStore'
import type { LoginResponse, User } from '@/types'

export function useLogin() {
  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const { data } = await client.post<LoginResponse>('/login', credentials)
      return data
    },
    onSuccess: (data) => {
      useAuthStore.getState().setAuth(data.user, data.token)
    },
  })
}

export function useCurrentUser() {
  const token = useAuthStore((state) => state.token)
  return useQuery({
    queryKey: ['current-user'],
    queryFn: async () => {
      const { data } = await client.get<User>('/user')
      useAuthStore.getState().setUser(data)
      return data
    },
    enabled: !!token,
  })
}
