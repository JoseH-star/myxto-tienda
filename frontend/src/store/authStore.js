import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authService } from '@/services/auth'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })
        try {
          const tokens = await authService.login({ email, password })
          const user = await authService.me(tokens.access_token)
          set({
            user,
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
            isLoading: false,
          })
          return user
        } catch (err) {
          set({ isLoading: false })
          throw err
        }
      },

      register: async (data) => {
        set({ isLoading: true })
        try {
          const user = await authService.register(data)
          const tokens = await authService.login({ email: data.email, password: data.password })
          set({
            user,
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
            isLoading: false,
          })
          return user
        } catch (err) {
          set({ isLoading: false })
          throw err
        }
      },

      logout: () => {
        set({ user: null, accessToken: null, refreshToken: null })
      },

      setUser: (user) => set({ user }),
      setTokens: (access, refresh) => set({ accessToken: access, refreshToken: refresh }),

      isAuthenticated: () => !!get().accessToken,
      isAdmin: () => ['admin', 'superadmin'].includes(get().user?.role),
    }),
    {
      name: 'myxto-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
)
