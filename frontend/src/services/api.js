import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('myxto-auth')
  if (stored) {
    const { state } = JSON.parse(stored)
    if (state?.accessToken) {
      config.headers.Authorization = `Bearer ${state.accessToken}`
    }
  }
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const stored = localStorage.getItem('myxto-auth')
        if (stored) {
          const { state } = JSON.parse(stored)
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
            refresh_token: state.refreshToken,
          })
          const newState = { ...state, accessToken: data.access_token, refreshToken: data.refresh_token }
          localStorage.setItem('myxto-auth', JSON.stringify({ state: newState }))
          original.headers.Authorization = `Bearer ${data.access_token}`
          return api(original)
        }
      } catch {
        localStorage.removeItem('myxto-auth')
        window.location.href = '/cuenta/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
