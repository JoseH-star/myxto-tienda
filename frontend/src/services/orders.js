const USE_MOCK = true

const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms))

let mockOrders = []

const generateOrderNumber = () => {
  const hex = Math.random().toString(16).slice(2, 8).toUpperCase()
  return `MX${hex}`
}

export const orderService = {
  getAll: async () => {
    if (USE_MOCK) {
      await delay()
      return mockOrders
    }
    const { default: api } = await import('./api')
    const res = await api.get('/orders')
    return res.data
  },

  getById: async (id) => {
    if (USE_MOCK) {
      await delay()
      const order = mockOrders.find((o) => o.id === id)
      if (!order) throw new Error("Pedido no encontrado")
      return order
    }
    const { default: api } = await import('./api')
    const res = await api.get(`/orders/${id}`)
    return res.data
  },

  create: async (data) => {
    if (USE_MOCK) {
      await delay()
      const subtotal = data.items?.reduce((acc, i) => acc + i.unit_price * i.quantity, 0) || 0
      const tax = Math.round(subtotal * 0.19)
      const total = subtotal + tax + (data.shipping_cost || 0)
      const order = {
        id: `order-${Date.now()}`,
        order_number: generateOrderNumber(),
        status: "pending",
        subtotal,
        shipping_cost: data.shipping_cost || 0,
        discount: 0,
        tax,
        total,
        currency: "COP",
        shipping_address: data.shipping_address || {},
        items: data.items || [],
        created_at: new Date().toISOString(),
      }
      mockOrders = [order, ...mockOrders]
      return order
    }
    const { default: api } = await import('./api')
    const res = await api.post('/orders', data)
    return res.data
  },

  updateStatus: async (id, status, tracking_number) => {
    if (USE_MOCK) {
      await delay()
      mockOrders = mockOrders.map((o) => o.id === id ? { ...o, status } : o)
      return mockOrders.find((o) => o.id === id)
    }
    const { default: api } = await import('./api')
    const res = await api.put(`/orders/${id}/status`, { status, tracking_number })
    return res.data
  },

  initPayment: async (order_id, method, redirect_url) => {
    if (USE_MOCK) {
      await delay(600)
      return {
        payment_id: `pay-${Date.now()}`,
        order_id,
        method,
        status: "pending",
        wompi_data: {
          reference: `MX${Date.now()}`,
          amount_in_cents: 100000,
          currency: "COP",
          redirect_url: redirect_url || `${window.location.origin}/cuenta`,
        },
      }
    }
    const { default: api } = await import('./api')
    const res = await api.post('/payments/init', { order_id, method, redirect_url })
    return res.data
  },
}
