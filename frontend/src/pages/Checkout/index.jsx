import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lock, CreditCard, Smartphone, Building, CheckCircle, Package, Mail } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCartStore } from '@/store/cartStore'
import { formatPrice, formatDate } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import './Checkout.css'

const schema = z.object({
  first_name: z.string().min(2, 'Nombre requerido'),
  last_name: z.string().min(2, 'Apellido requerido'),
  email: z.string().email('Email inválido'),
  phone: z.string().min(7, 'Teléfono requerido'),
  address_line1: z.string().min(5, 'Dirección requerida'),
  city: z.string().min(2, 'Ciudad requerida'),
  state: z.string().min(2, 'Departamento requerido'),
  payment_method: z.enum(['pse', 'nequi', 'daviplata', 'credit_card', 'debit_card']),
})

const PAYMENT_METHODS = [
  { value: 'pse', label: 'PSE', icon: <Building size={18} />, desc: 'Débito bancario en línea' },
  { value: 'nequi', label: 'Nequi', icon: <Smartphone size={18} />, desc: 'Paga con tu cuenta Nequi' },
  { value: 'daviplata', label: 'Daviplata', icon: <Smartphone size={18} />, desc: 'Paga con Daviplata' },
  { value: 'credit_card', label: 'Tarjeta de crédito', icon: <CreditCard size={18} />, desc: 'Visa, Mastercard, Amex' },
  { value: 'debit_card', label: 'Tarjeta débito', icon: <CreditCard size={18} />, desc: 'Débito con tus tarjetas' },
]

const generateOrderNumber = () => {
  const hex = Math.random().toString(16).slice(2, 8).toUpperCase()
  return `MX${hex}`
}

export default function Checkout() {
  const navigate = useNavigate()
  const { items, clearCart } = useCartStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const subtotal = items.reduce((s, i) => s + i.unit_price * i.quantity, 0)
  const tax = Math.round(subtotal * 0.19)
  const total = subtotal + tax

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { payment_method: 'pse' },
  })

  const selectedMethod = watch('payment_method')

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      await new Promise((r) => setTimeout(r, 1200))
      const order = {
        order_number: generateOrderNumber(),
        status: 'pending',
        email: data.email,
        customer_name: `${data.first_name} ${data.last_name}`,
        phone: data.phone,
        payment_method: PAYMENT_METHODS.find((m) => m.value === data.payment_method)?.label,
        shipping_address: `${data.address_line1}, ${data.city}, ${data.state}`,
        items: [...items],
        subtotal,
        tax,
        total,
        created_at: new Date().toISOString(),
      }
      clearCart()
      setConfirmedOrder(order)
    } catch {
      toast.error('Error al procesar el pedido. Intenta de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (confirmedOrder) {
    return <OrderConfirmation order={confirmedOrder} onBack={() => navigate('/tienda')} />
  }

  if (items.length === 0) {
    navigate('/carrito')
    return null
  }

  return (
    <>
      <Helmet><title>Checkout — MYXTO</title></Helmet>

      <div className="checkout container">
        <h1 className="checkout__title">Finalizar compra</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="checkout__grid">
          <div className="checkout__form">

            <section className="checkout__section">
              <h2 className="checkout__section-title">Información de contacto</h2>
              <div className="form-grid">
                <div className="form-field">
                  <label>Nombre *</label>
                  <input {...register('first_name')} placeholder="Juan" />
                  {errors.first_name && <span className="form-error">{errors.first_name.message}</span>}
                </div>
                <div className="form-field">
                  <label>Apellido *</label>
                  <input {...register('last_name')} placeholder="García" />
                  {errors.last_name && <span className="form-error">{errors.last_name.message}</span>}
                </div>
                <div className="form-field">
                  <label>Correo electrónico *</label>
                  <input {...register('email')} type="email" placeholder="juan@email.com" />
                  {errors.email && <span className="form-error">{errors.email.message}</span>}
                  <span className="form-hint">
                    <Mail size={11} /> Te enviamos el comprobante de pago a este correo
                  </span>
                </div>
                <div className="form-field">
                  <label>Teléfono *</label>
                  <input {...register('phone')} placeholder="3001234567" />
                  {errors.phone && <span className="form-error">{errors.phone.message}</span>}
                </div>
              </div>
            </section>

            <section className="checkout__section">
              <h2 className="checkout__section-title">Dirección de envío</h2>
              <div className="form-grid">
                <div className="form-field form-field--full">
                  <label>Dirección *</label>
                  <input {...register('address_line1')} placeholder="Cra 10 #20-30 Apto 301" />
                  {errors.address_line1 && <span className="form-error">{errors.address_line1.message}</span>}
                </div>
                <div className="form-field">
                  <label>Ciudad *</label>
                  <input {...register('city')} placeholder="Bogotá" />
                  {errors.city && <span className="form-error">{errors.city.message}</span>}
                </div>
                <div className="form-field">
                  <label>Departamento *</label>
                  <input {...register('state')} placeholder="Cundinamarca" />
                  {errors.state && <span className="form-error">{errors.state.message}</span>}
                </div>
              </div>
            </section>

            <section className="checkout__section">
              <h2 className="checkout__section-title">Método de pago</h2>
              <div className="payment-methods-grid">
                {PAYMENT_METHODS.map((m) => (
                  <label
                    key={m.value}
                    className={`payment-method-card ${selectedMethod === m.value ? 'active' : ''}`}
                  >
                    <input type="radio" value={m.value} {...register('payment_method')} className="sr-only" />
                    <span className="payment-method-icon">{m.icon}</span>
                    <div>
                      <strong>{m.label}</strong>
                      <span>{m.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </section>

          </div>

          <div className="checkout__sidebar">
            <div className="checkout__order-summary">
              <h2 className="checkout__section-title">Tu pedido</h2>

              <div className="checkout__items">
                {items.map((item) => (
                  <div key={item.key} className="checkout__item">
                    <div className="checkout__item-image">
                      {item.product.images?.[0] ? (
                        <img src={item.product.images[0].url} alt={item.product.name} />
                      ) : (
                        <div className="checkout__item-ph">MX</div>
                      )}
                      <span className="checkout__item-qty">{item.quantity}</span>
                    </div>
                    <div className="checkout__item-details">
                      <span>{item.product.name}</span>
                      {item.variant && (
                        <small>{[item.variant.size, item.variant.color].filter(Boolean).join(' · ')}</small>
                      )}
                    </div>
                    <span className="checkout__item-price">{formatPrice(item.unit_price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="checkout__totals">
                <div className="checkout__total-line">
                  <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
                </div>
                <div className="checkout__total-line">
                  <span>IVA (19%)</span><span>{formatPrice(tax)}</span>
                </div>
                <div className="checkout__total-line checkout__total-line--total">
                  <span>Total</span><span>{formatPrice(total)}</span>
                </div>
              </div>

              <Button
                type="submit"
                variant="accent"
                size="lg"
                fullWidth
                loading={isSubmitting}
                icon={<Lock size={16} />}
              >
                {isSubmitting ? 'Procesando...' : `Pagar ${formatPrice(total)}`}
              </Button>

              <p className="checkout__secure">
                <Lock size={12} /> Pago 100% seguro · Sin necesidad de crear cuenta
              </p>
            </div>
          </div>
        </form>
      </div>
    </>
  )
}

function OrderConfirmation({ order, onBack }) {
  return (
    <motion.div
      className="order-confirm container"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Helmet><title>Pedido confirmado — MYXTO</title></Helmet>

      <div className="order-confirm__card">
        <div className="order-confirm__icon">
          <CheckCircle size={48} strokeWidth={1.5} />
        </div>

        <h1 className="order-confirm__title">¡Pedido recibido!</h1>
        <p className="order-confirm__subtitle">
          Hemos enviado el comprobante de pago a <strong>{order.email}</strong>
        </p>

        <div className="order-confirm__number">
          <span>Número de pedido</span>
          <strong>{order.order_number}</strong>
        </div>

        <div className="order-confirm__details">
          <div className="order-confirm__row">
            <span>Cliente</span>
            <span>{order.customer_name}</span>
          </div>
          <div className="order-confirm__row">
            <span>Teléfono</span>
            <span>{order.phone}</span>
          </div>
          <div className="order-confirm__row">
            <span>Método de pago</span>
            <span>{order.payment_method}</span>
          </div>
          <div className="order-confirm__row">
            <span>Envío a</span>
            <span>{order.shipping_address}</span>
          </div>
          <div className="order-confirm__row">
            <span>Fecha</span>
            <span>{formatDate(order.created_at)}</span>
          </div>
        </div>

        <div className="order-confirm__items">
          <h3><Package size={14} /> Productos</h3>
          {order.items.map((item) => (
            <div key={item.key} className="order-confirm__item">
              <div className="order-confirm__item-ph">MX</div>
              <div className="order-confirm__item-info">
                <span>{item.product.name}</span>
                {item.variant && (
                  <small>{[item.variant.size, item.variant.color].filter(Boolean).join(' · ')}</small>
                )}
              </div>
              <div className="order-confirm__item-right">
                <span>x{item.quantity}</span>
                <strong>{formatPrice(item.unit_price * item.quantity)}</strong>
              </div>
            </div>
          ))}
        </div>

        <div className="order-confirm__totals">
          <div className="order-confirm__total-line">
            <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="order-confirm__total-line">
            <span>IVA (19%)</span><span>{formatPrice(order.tax)}</span>
          </div>
          <div className="order-confirm__total-line order-confirm__total-line--total">
            <span>Total pagado</span><span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <div className="order-confirm__email-note">
          <Mail size={14} />
          <p>Recibirás un correo en <strong>{order.email}</strong> con todos los detalles y el seguimiento de tu pedido.</p>
        </div>

        <Button variant="outline" size="lg" fullWidth onClick={onBack}>
          Seguir comprando
        </Button>
      </div>
    </motion.div>
  )
}
