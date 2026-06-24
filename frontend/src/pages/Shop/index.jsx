import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { SlidersHorizontal, X } from 'lucide-react'
import { productService } from '@/services/products'
import ProductCard from '@/components/product/ProductCard'
import Button from '@/components/ui/Button'
import './Shop.css'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [page, setPage] = useState(1)

  const filters = {
    search: searchParams.get('search') || undefined,
    category_id: searchParams.get('category_id') || undefined,
    min_price: searchParams.get('min_price') || undefined,
    max_price: searchParams.get('max_price') || undefined,
    is_featured: searchParams.get('is_featured') === 'true' ? true : undefined,
    page,
    page_size: 12,
  }

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productService.getAll(filters),
    keepPreviousData: true,
  })

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: productService.getCategories,
  })

  const activeFiltersCount = [filters.category_id, filters.min_price, filters.max_price, filters.search]
    .filter(Boolean).length

  const setFilter = (key, value) => {
    const p = new URLSearchParams(searchParams)
    if (value) p.set(key, value)
    else p.delete(key)
    setSearchParams(p)
    setPage(1)
  }

  const clearFilters = () => {
    setSearchParams({})
    setPage(1)
  }

  return (
    <>
      <Helmet>
        <title>Tienda — MYXTO</title>
      </Helmet>

      <div className="shop">
        <div className="shop__header container">
          <div>
            <h1 className="shop__title">Tienda</h1>
            {data && (
              <p className="shop__count">{data.total} producto{data.total !== 1 ? 's' : ''}</p>
            )}
          </div>
          <div className="shop__controls">
            {filters.search && (
              <span className="shop__search-tag">
                "{filters.search}"
                <button onClick={() => setFilter('search', '')}><X size={12} /></button>
              </span>
            )}
            <Button
              variant="outline"
              size="sm"
              icon={<SlidersHorizontal size={16} />}
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              Filtros {activeFiltersCount > 0 && `(${activeFiltersCount})`}
            </Button>
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Limpiar
              </Button>
            )}
          </div>
        </div>

        <div className="shop__body container">
          {/* SIDEBAR */}
          <aside className={`shop__sidebar ${filtersOpen ? 'shop__sidebar--open' : ''}`}>
            <div className="filter-section">
              <h3 className="filter-title">Categorías</h3>
              <div className="filter-options">
                <button
                  className={`filter-option ${!filters.category_id ? 'active' : ''}`}
                  onClick={() => setFilter('category_id', '')}
                >
                  Todos
                </button>
                {categories?.map((cat) => (
                  <button
                    key={cat.id}
                    className={`filter-option ${filters.category_id === cat.id ? 'active' : ''}`}
                    onClick={() => setFilter('category_id', filters.category_id === cat.id ? '' : cat.id)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-section">
              <h3 className="filter-title">Precio</h3>
              <div className="filter-price">
                <input
                  type="number"
                  placeholder="Mín"
                  value={filters.min_price || ''}
                  onChange={(e) => setFilter('min_price', e.target.value)}
                  className="filter-price-input"
                />
                <span>—</span>
                <input
                  type="number"
                  placeholder="Máx"
                  value={filters.max_price || ''}
                  onChange={(e) => setFilter('max_price', e.target.value)}
                  className="filter-price-input"
                />
              </div>
            </div>

            <div className="filter-section">
              <h3 className="filter-title">Tallas</h3>
              <div className="filter-sizes">
                {SIZES.map((size) => (
                  <button key={size} className="filter-size-btn">
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* PRODUCTS */}
          <div className="shop__products">
            {isLoading ? (
              <div className="shop__grid">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="product-skeleton">
                    <div className="skeleton" style={{ aspectRatio: '3/4' }} />
                    <div className="skeleton" style={{ height: 16, marginTop: 8 }} />
                    <div className="skeleton" style={{ height: 14, width: '60%' }} />
                  </div>
                ))}
              </div>
            ) : data?.items?.length === 0 ? (
              <div className="shop__empty">
                <p>No se encontraron productos con los filtros seleccionados.</p>
                <Button variant="outline" onClick={clearFilters}>Limpiar filtros</Button>
              </div>
            ) : (
              <>
                <div className="shop__grid">
                  {data?.items?.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {data && data.pages > 1 && (
                  <div className="shop__pagination">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      Anterior
                    </Button>
                    <span className="shop__page-info">
                      {page} / {data.pages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= data.pages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Siguiente
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
