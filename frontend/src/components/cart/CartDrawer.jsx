import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { X, ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCartStore } from '@/store/cartStore'
import { formatPrice } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import './CartDrawer.css'

export default function CartDrawer() {
  const { isOpen, closeCart, items, removeItem, updateQuantity } = useCartStore()
  const total = items.reduce((s, i) => s + i.unit_price * i.quantity, 0)

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="cart-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeCart}
          />
          <motion.aside
            className="cart-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div className="cart-drawer__header">
              <div className="cart-drawer__title">
                <ShoppingBag size={20} />
                <span>Mi Carrito</span>
                {items.length > 0 && (
                  <span className="cart-drawer__count">{items.reduce((s, i) => s + i.quantity, 0)}</span>
                )}
              </div>
              <button onClick={closeCart} className="cart-drawer__close">
                <X size={20} />
              </button>
            </div>

            <div className="cart-drawer__body">
              {items.length === 0 ? (
                <div className="cart-drawer__empty">
                  <ShoppingBag size={48} strokeWidth={1} />
                  <p>Tu carrito está vacío</p>
                  <Button onClick={closeCart} variant="outline" size="sm">
                    Seguir comprando
                  </Button>
                </div>
              ) : (
                <div className="cart-drawer__items">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.key}
                        className="cart-item"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="cart-item__image">
                          {item.product.images?.[0] ? (
                            <img src={item.product.images[0].url} alt={item.product.name} />
                          ) : (
                            <div className="cart-item__img-placeholder">MX</div>
                          )}
                        </div>

                        <div className="cart-item__details">
                          <div className="cart-item__top">
                            <span className="cart-item__name">{item.product.name}</span>
                            <button
                              className="cart-item__remove"
                              onClick={() => removeItem(item.key)}
                              aria-label="Eliminar"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>

                          {item.variant && (
                            <span className="cart-item__variant">
                              {item.variant.size && `Talla: ${item.variant.size}`}
                              {item.variant.size && item.variant.color && ' · '}
                              {item.variant.color && `Color: ${item.variant.color}`}
                            </span>
                          )}

                          <div className="cart-item__bottom">
                            <div className="cart-item__qty">
                              <button
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                aria-label="Disminuir"
                              >
                                <Minus size={12} />
                              </button>
                              <span>{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                aria-label="Aumentar"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                            <span className="cart-item__price">
                              {formatPrice(item.unit_price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="cart-drawer__footer">
                <div className="cart-drawer__subtotal">
                  <span>Subtotal</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <p className="cart-drawer__note">Envío calculado en el checkout</p>
                <Link to="/checkout" onClick={closeCart}>
                  <Button variant="primary" size="lg" fullWidth>
                    Proceder al pago
                  </Button>
                </Link>
                <Link to="/carrito" onClick={closeCart}>
                  <Button variant="ghost" size="sm" fullWidth>
                    Ver carrito completo
                  </Button>
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
