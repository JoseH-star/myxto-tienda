const USE_MOCK = true

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms))

const mockUser = {
  id: "mock-user-1",
  email: "demo@myxto.co",
  first_name: "Usuario",
  last_name: "Demo",
  role: "customer",
  is_active: true,
  is_verified: true,
  avatar_url: null,
  created_at: new Date().toISOString(),
}

export const authService = {
  register: async (data) => {
    if (USE_MOCK) {
      await delay()
      return { ...mockUser, email: data.email, first_name: data.first_name, last_name: data.last_name }
    }
    const { default: api } = await import('./api')
    const res = await api.post('/auth/register', data)
    return res.data
  },

  login: async (credentials) => {
    if (USE_MOCK) {
      await delay()
      if (credentials.email && credentials.password) {
        return { access_token: "mock-token-123", refresh_token: "mock-refresh-123", token_type: "bearer" }
      }
      throw new Error("Credenciales inválidas")
    }
    const { default: api } = await import('./api')
    const res = await api.post('/auth/login', credentials)
    return res.data
  },

  me: async (token) => {
    if (USE_MOCK) {
      await delay()
      return mockUser
    }
    const { default: api } = await import('./api')
    const res = await api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
    return res.data
  },

  refresh: async (refreshToken) => {
    if (USE_MOCK) {
      return { access_token: "mock-token-456", refresh_token: "mock-refresh-456" }
    }
    const { default: api } = await import('./api')
    const res = await api.post('/auth/refresh', { refresh_token: refreshToken })
    return res.data
  },

  forgotPassword: async (email) => {
    if (USE_MOCK) { await delay(); return { message: "Email enviado" } }
    const { default: api } = await import('./api')
    const res = await api.post('/auth/forgot-password', { email })
    return res.data
  },
}
