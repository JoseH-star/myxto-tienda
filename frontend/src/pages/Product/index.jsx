import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { ShoppingBag, Heart, ChevronLeft, Minus, Plus, Share2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { productService } from '@/services/products'
import { useCartStore } from '@/store/cartStore'
import { formatPrice, discountPercent } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import './Product.css'

export default function ProductDetail() {
  const { slug } = useParams()
  const addItem = useCartStore((s) => s.addItem)

  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [wishlist, setWishlist] = useState(false)

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productService.getBySlug(slug),
  })

  if (isLoading) {
    return (
      <div className="container product-loading">
        <div className="skeleton" style={{ aspectRatio: '1', borderRadius: 12 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="skeleton" style={{ height: 40, width: '80%' }} />
          <div className="skeleton" style={{ height: 24, width: '40%' }} />
          <div className="skeleton" style={{ height: 100 }} />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container product-not-found">
        <h2>Producto no encontrado</h2>
        <Link to="/tienda"><Button variant="outline">Volver a la tienda</Button></Link>
      </div>
    )
  }

  const sizes = [...new Set(product.variants?.map((v) => v.size).filter(Boolean))]
  const colors = product.variants
    ?.filter((v, i, arr) => arr.findIndex((x) => x.color === v.color) === i && v.color)
    .map((v) => ({ color: v.color, color_hex: v.color_hex }))

  const selectedVariant = product.variants?.find(
    (v) => v.size === selectedSize && v.color === selectedColor
  )

  const discount = discountPercent(product.price, product.compare_price)

  const handleAddToCart = () => {
    if (sizes.length > 0 && !selectedSize) {
      toast.error('Por favor selecciona una talla')
      return
    }
    if (colors.length > 0 && !selectedColor) {
      toast.error('Por favor selecciona un color')
      return
    }
    addItem(product, selectedVariant, quantity)
    toast.success('Agregado al carrito')
  }

  return (
    <>
      <Helmet>
        <title>{product.name} — MYXTO</title>
        <meta name="description" content={product.short_description || product.description} />
      </Helmet>

      <div className="product-detail container">
        <Link to="/tienda" className="product-detail__back">
          <ChevronLeft size={16} /> Volver a la tienda
        </Link>

        <div className="product-detail__grid">
          {/* GALLERY */}
          <div className="product-gallery">
            <div className="product-gallery__main">
              <motion.img
                key={selectedImage}
                src={product.images?.[selectedImage]?.url}
                alt={product.name}
                className="product-gallery__main-img"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
              {discount && (
                <span className="product-gallery__badge">-{discount}%</span>
              )}
            </div>
            {product.images?.length > 1 && (
              <div className="product-gallery__thumbs">
                {product.images.map((img, i) => (
                  <button
                    key={img.id}
                    className={`product-gallery__thumb ${selectedImage === i ? 'active' : ''}`}
                    onClick={() => setSelectedImage(i)}
                  >
                    <img src={img.url} alt={`Vista ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* INFO */}
          <div className="product-info">
            {product.category && (
              <Link to={`/tienda?category_id=${product.category.id}`} className="product-info__category">
                {product.category.name}
              </Link>
            )}

            <h1 className="product-info__title">{product.name}</h1>

            <div className="product-info__pricing">
              <span className="product-info__price">{formatPrice(product.price)}</span>
              {product.compare_price && (
                <span className="product-info__compare">{formatPrice(product.compare_price)}</span>
              )}
            </div>

            {product.short_description && (
              <p className="product-info__short-desc">{product.short_description}</p>
            )}

            {/* COLORES */}
            {colors.length > 0 && (
              <div className="product-option">
                <span className="product-option__label">
                  Color: <strong>{selectedColor || 'Selecciona'}</strong>
                </span>
                <div className="product-colors">
                  {colors.map(({ color, color_hex }) => (
                    <button
                      key={color}
                      className={`product-color-btn ${selectedColor === color ? 'active' : ''}`}
                      style={{ '--swatch-color': color_hex || '#ccc' }}
                      onClick={() => setSelectedColor(color)}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* TALLAS */}
            {sizes.length > 0 && (
              <div className="product-option">
                <div className="product-option__header">
                  <span className="product-option__label">
                    Talla: <strong>{selectedSize || 'Selecciona'}</strong>
                  </span>
                  <button className="product-option__guide">Guía de tallas</button>
                </div>
                <div className="product-sizes">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      className={`product-size-btn ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CANTIDAD */}
            <div className="product-option">
              <span className="product-option__label">Cantidad</span>
              <div className="product-qty">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                  <Minus size={16} />
                </button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity((q) => q + 1)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="product-actions">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                icon={<ShoppingBag size={18} />}
                onClick={handleAddToCart}
              >
                Agregar al carrito
              </Button>
              <button
                className={`product-wishlist ${wishlist ? 'active' : ''}`}
                onClick={() => setWishlist(!wishlist)}
                aria-label="Favoritos"
              >
                <Heart size={20} fill={wishlist ? 'currentColor' : 'none'} />
              </button>
              <button className="product-share" aria-label="Compartir">
                <Share2 size={20} />
              </button>
            </div>

            {/* DESCRIPCIÓN */}
            {product.description && (
              <div className="product-description">
                <h3>Descripción</h3>
                <p>{product.description}</p>
              </div>
            )}

            {/* TAGS */}
            {product.tags?.length > 0 && (
              <div className="product-tags">
                {product.tags.map((tag) => (
                  <span key={tag} className="product-tag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
