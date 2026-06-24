import { Link } from 'react-router-dom'
import { ShoppingBag, Heart } from 'lucide-react'
import { useState } from 'react'
import { useCartStore } from '@/store/cartStore'
import { formatPrice, discountPercent } from '@/utils/formatters'
import toast from 'react-hot-toast'
import './ProductCard.css'

export default function ProductCard({ product }) {
  const [wishlist, setWishlist] = useState(false)
  const [imageIndex, setImageIndex] = useState(0)
  const addItem = useCartStore((s) => s.addItem)

  const primaryImage = product.images?.find((img) => img.is_primary) || product.images?.[0]
  const secondaryImage = product.images?.[1]
  const discount = discountPercent(product.price, product.compare_price)

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product)
    toast.success(`${product.name} agregado al carrito`)
  }

  return (
    <Link to={`/tienda/${product.slug}`} className="product-card">
      <div
        className="product-card__image-wrap"
        onMouseEnter={() => secondaryImage && setImageIndex(1)}
        onMouseLeave={() => setImageIndex(0)}
      >
        {product.images?.length > 0 ? (
          <img
            src={product.images[imageIndex]?.url || primaryImage?.url}
            alt={product.name}
            className="product-card__image"
            loading="lazy"
          />
        ) : (
          <div className="product-card__image-placeholder">
            <span>MYXTO</span>
          </div>
        )}

        {discount && (
          <span className="product-card__badge product-card__badge--sale">-{discount}%</span>
        )}

        {product.is_featured && !discount && (
          <span className="product-card__badge product-card__badge--featured">Destacado</span>
        )}

        <div className="product-card__actions">
          <button
            className={`product-card__wishlist ${wishlist ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setWishlist(!wishlist)
            }}
            aria-label="Agregar a favoritos"
          >
            <Heart size={16} fill={wishlist ? 'currentColor' : 'none'} />
          </button>

          <button
            className="product-card__add-to-cart"
            onClick={handleAddToCart}
            aria-label="Agregar al carrito"
          >
            <ShoppingBag size={16} />
            <span>Agregar</span>
          </button>
        </div>
      </div>

      <div className="product-card__info">
        <h3 className="product-card__name">{product.name}</h3>
        {product.category && (
          <span className="product-card__category">{product.category.name}</span>
        )}
        <div className="product-card__pricing">
          <span className="product-card__price">{formatPrice(product.price)}</span>
          {product.compare_price && (
            <span className="product-card__compare">{formatPrice(product.compare_price)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
