import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, Truck, RefreshCw, ShieldCheck, Star } from 'lucide-react'
import { productService } from '@/services/products'
import ProductCard from '@/components/product/ProductCard'
import Button from '@/components/ui/Button'
import './Home.css'

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
}

export default function Home() {
  const { data: featured } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productService.getFeatured(8),
  })

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: productService.getCategories,
  })

  return (
    <>
      <Helmet>
        <title>MYXTO — Ropa Premium con Identidad Propia</title>
        <meta name="description" content="Descubre MYXTO, ropa premium con diseño exclusivo. Camisetas, hoodies y accesorios para quienes se atreven a ser diferentes." />
      </Helmet>

      {/* === HERO === */}
      <section className="hero">
        <div className="hero__content">
          <motion.span
            className="hero__eyebrow"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Nueva Colección 2025
          </motion.span>
          <motion.h1
            className="hero__title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            Viste tu
            <br />
            <span className="hero__title-accent">identidad.</span>
          </motion.h1>
          <motion.p
            className="hero__subtitle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            Ropa premium diseñada para quienes no siguen tendencias,<br />
            las crean.
          </motion.p>
          <motion.div
            className="hero__ctas"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
          >
            <Link to="/tienda">
              <Button variant="accent" size="lg" icon={<ArrowRight size={18} />} iconPosition="right">
                Explorar colección
              </Button>
            </Link>
            <Link to="/tienda?is_featured=true">
              <Button variant="outline" size="lg">
                Destacados
              </Button>
            </Link>
          </motion.div>
        </div>
        <div className="hero__visual">
          <div className="hero__image-frame">
            <div className="hero__image-placeholder">
              <span>MYXTO</span>
              <span className="hero__placeholder-sub">SS25</span>
            </div>
          </div>
          <div className="hero__badge">
            <Star size={14} fill="currentColor" />
            <span>Premium Quality</span>
          </div>
        </div>
      </section>

      {/* === FEATURES STRIP === */}
      <section className="features-strip">
        <div className="container">
          <div className="features-strip__grid">
            {[
              { icon: <Truck size={20} />, title: 'Envío gratis', desc: 'En pedidos +$150.000' },
              { icon: <RefreshCw size={20} />, title: 'Devoluciones', desc: '30 días garantizados' },
              { icon: <ShieldCheck size={20} />, title: 'Pago seguro', desc: 'SSL + Wompi' },
              { icon: <Star size={20} />, title: 'Calidad premium', desc: '100% garantizado' },
            ].map((f) => (
              <div key={f.title} className="features-strip__item">
                <span className="features-strip__icon">{f.icon}</span>
                <div>
                  <strong>{f.title}</strong>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* === CATEGORÍAS === */}
      {categories?.length > 0 && (
        <section className="section categories-section">
          <div className="container">
            <motion.div
              className="section-header"
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="section-title">Categorías</h2>
              <Link to="/tienda" className="section-link">
                Ver todo <ArrowRight size={16} />
              </Link>
            </motion.div>
            <div className="categories-grid">
              {categories.slice(0, 4).map((cat, i) => (
                <motion.div
                  key={cat.id}
                  variants={fadeInUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <Link to={`/tienda?category_id=${cat.id}`} className="category-card">
                    <div className="category-card__image">
                      {cat.image_url ? (
                        <img src={cat.image_url} alt={cat.name} />
                      ) : (
                        <div className="category-card__placeholder">MX</div>
                      )}
                    </div>
                    <div className="category-card__label">
                      <span>{cat.name}</span>
                      <ArrowRight size={14} />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* === DESTACADOS === */}
      {featured?.length > 0 && (
        <section className="section featured-section">
          <div className="container">
            <motion.div
              className="section-header"
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="section-title">Productos Destacados</h2>
              <Link to="/tienda?is_featured=true" className="section-link">
                Ver todos <ArrowRight size={16} />
              </Link>
            </motion.div>
            <div className="products-grid">
              {featured.map((product, i) => (
                <motion.div
                  key={product.id}
                  variants={fadeInUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: (i % 4) * 0.1 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* === BANNER PROMO === */}
      <section className="promo-banner">
        <div className="container">
          <div className="promo-banner__inner">
            <div className="promo-banner__text">
              <span className="promo-banner__tag">Edición Limitada</span>
              <h2 className="promo-banner__title">Drop 001 — Disponible ahora</h2>
              <p className="promo-banner__desc">Solo 100 unidades. Una vez que se acaben, se acaban.</p>
              <Link to="/tienda?category=edicion-limitada">
                <Button variant="accent" size="md">
                  Ver Drop Limitado
                </Button>
              </Link>
            </div>
            <div className="promo-banner__visual">
              <div className="promo-banner__number">001</div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
