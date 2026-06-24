import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ShoppingBag, Trash2, Minus, Plus, ArrowRight } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { formatPrice } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import './Cart.css'

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart } = useCartStore()
  const subtotal = items.reduce((s, i) => s + i.unit_price * i.quantity, 0)
  const tax = subtotal * 0.19
  const total = subtotal + tax

  return (
    <>
      <Helmet><title>Carrito — MYXTO</title></Helmet>

      <div className="cart-page container">
        <h1 className="cart-page__title">Carrito de compras</h1>

        {items.length === 0 ? (
          <div className="cart-page__empty">
            <ShoppingBag size={64} strokeWidth={1} />
            <h2>Tu carrito está vacío</h2>
            <p>Explora nuestra colección y agrega productos.</p>
            <Link to="/tienda"><Button variant="primary" size="lg">Ir a la tienda</Button></Link>
          </div>
        ) : (
          <div className="cart-page__grid">
            <div className="cart-page__items">
              <div className="cart-page__items-header">
                <span>Producto</span>
                <span>Precio</span>
                <span>Cantidad</span>
                <span>Total</span>
              </div>

              {items.map((item) => (
                <div key={item.key} className="cart-row">
                  <div className="cart-row__product">
                    <div className="cart-row__image">
                      {item.product.images?.[0] ? (
                        <img src={item.product.images[0].url} alt={item.product.name} />
                      ) : (
                        <div className="cart-row__img-ph">MX</div>
                      )}
                    </div>
                    <div className="cart-row__details">
                      <Link to={`/tienda/${item.product.slug}`} className="cart-row__name">
                        {item.product.name}
                      </Link>
                      {item.variant && (
                        <span className="cart-row__variant">
                          {[item.variant.size, item.variant.color].filter(Boolean).join(' · ')}
                        </span>
                      )}
                      <button className="cart-row__remove" onClick={() => removeItem(item.key)}>
                        <Trash2 size={14} /> Eliminar
                      </button>
                    </div>
                  </div>

                  <span className="cart-row__price">{formatPrice(item.unit_price)}</span>

                  <div className="cart-row__qty">
                    <button onClick={() => updateQuantity(item.key, item.quantity - 1)}>
                      <Minus size={14} />
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.key, item.quantity + 1)}>
                      <Plus size={14} />
                    </button>
                  </div>

                  <span className="cart-row__total">{formatPrice(item.unit_price * item.quantity)}</span>
                </div>
              ))}

              <div className="cart-page__actions">
                <button className="cart-page__clear" onClick={clearCart}>
                  <Trash2 size={14} /> Vaciar carrito
                </button>
                <Link to="/tienda">
                  <Button variant="ghost" size="sm">Seguir comprando</Button>
                </Link>
              </div>
            </div>

            <div className="cart-summary">
              <h2 className="cart-summary__title">Resumen del pedido</h2>

              <div className="cart-summary__lines">
                <div className="cart-summary__line">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="cart-summary__line">
                  <span>IVA (19%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                <div className="cart-summary__line">
                  <span>Envío</span>
                  <span className="text-accent">Calculado en checkout</span>
                </div>
              </div>

              <div className="cart-summary__total">
                <span>Total estimado</span>
                <span>{formatPrice(total)}</span>
              </div>

              <Link to="/checkout">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  icon={<ArrowRight size={18} />}
                  iconPosition="right"
                >
                  Proceder al pago
                </Button>
              </Link>

              <div className="cart-summary__payment-icons">
                <span>Pagos seguros con</span>
                <div className="payment-methods">
                  <span className="payment-badge">PSE</span>
                  <span className="payment-badge">Nequi</span>
                  <span className="payment-badge">Daviplata</span>
                  <span className="payment-badge">Visa</span>
                  <span className="payment-badge">MC</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
