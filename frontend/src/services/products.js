import { mockProducts, mockCategories } from './mockData'

const USE_MOCK = true // Cambiar a false cuando el backend esté desplegado

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

export const productService = {
  getAll: async (params = {}) => {
    if (USE_MOCK) {
      await delay()
      let items = [...mockProducts]
      if (params.category_id) items = items.filter((p) => p.category?.id === params.category_id)
      if (params.search) items = items.filter((p) => p.name.toLowerCase().includes(params.search.toLowerCase()))
      if (params.min_price) items = items.filter((p) => p.price >= Number(params.min_price))
      if (params.max_price) items = items.filter((p) => p.price <= Number(params.max_price))
      if (params.is_featured) items = items.filter((p) => p.is_featured)
      const page = params.page || 1
      const page_size = params.page_size || 12
      const total = items.length
      const sliced = items.slice((page - 1) * page_size, page * page_size)
      return { items: sliced, total, page, page_size, pages: Math.ceil(total / page_size) }
    }
    const { default: api } = await import('./api')
    const res = await api.get('/products', { params })
    return res.data
  },

  getFeatured: async (limit = 8) => {
    if (USE_MOCK) {
      await delay()
      return mockProducts.filter((p) => p.is_featured).slice(0, limit)
    }
    const { default: api } = await import('./api')
    const res = await api.get('/products/featured', { params: { limit } })
    return res.data
  },

  getBySlug: async (slug) => {
    if (USE_MOCK) {
      await delay()
      const p = mockProducts.find((p) => p.slug === slug)
      if (!p) throw new Error('Not found')
      return p
    }
    const { default: api } = await import('./api')
    const res = await api.get(`/products/${slug}`)
    return res.data
  },

  getCategories: async () => {
    if (USE_MOCK) {
      await delay()
      return mockCategories
    }
    const { default: api } = await import('./api')
    const res = await api.get('/categories')
    return res.data
  },

  create: async (data) => {
    const { default: api } = await import('./api')
    const res = await api.post('/products', data)
    return res.data
  },

  update: async (id, data) => {
    const { default: api } = await import('./api')
    const res = await api.put(`/products/${id}`, data)
    return res.data
  },

  delete: async (id) => {
    const { default: api } = await import('./api')
    await api.delete(`/products/${id}`)
  },
}
