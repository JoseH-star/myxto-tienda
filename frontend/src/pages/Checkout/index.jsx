import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Lock, CreditCard, Smartphone, Building } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { orderService } from '@/services/orders'
import { formatPrice } from '@/utils/formatters'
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

export default function Checkout() {
  const navigate = useNavigate()
  const { items, clearCart } = useCartStore()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const subtotal = items.reduce((s, i) => s + i.unit_price * i.quantity, 0)
  const tax = subtotal * 0.19
  const total = subtotal + tax

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { payment_method: 'pse' },
  })

  const selectedMethod = watch('payment_method')

  const onSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      const order = await orderService.create({
        shipping_address: {
          first_name: data.first_name,
          last_name: data.last_name,
          email: data.email,
          phone: data.phone,
          address_line1: data.address_line1,
          city: data.city,
          state: data.state,
          country: 'Colombia',
        },
      })

      const payment = await orderService.initPayment(
        order.id,
        data.payment_method,
        `${window.location.origin}/cuenta`
      )

      clearCart()
      toast.success('¡Pedido creado! Te redirigimos al pago.')
      navigate('/cuenta')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error al procesar el pedido')
    } finally {
      setIsSubmitting(false)
    }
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
                  <label>Email *</label>
                  <input {...register('email')} type="email" placeholder="juan@email.com" />
                  {errors.email && <span className="form-error">{errors.email.message}</span>}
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
                  <input {...register('address_line1')} placeholder="Cra 10 #20-30" />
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
                    <input
                      type="radio"
                      value={m.value}
                      {...register('payment_method')}
                      className="sr-only"
                    />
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
                Pagar {formatPrice(total)}
              </Button>

              <p className="checkout__secure">
                <Lock size={12} /> Pago 100% seguro con cifrado SSL
              </p>
            </div>
          </div>
        </form>
      </div>
    </>
  )
}
