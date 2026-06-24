import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { Plus, Edit, Trash2, Eye } from 'lucide-react'
import { productService } from '@/services/products'
import { formatPrice } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import './Admin.css'

export default function AdminProducts() {
  const qc = useQueryClient()
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'products', page],
    queryFn: () => productService.getAll({ page, page_size: 20 }),
  })

  const deleteMutation = useMutation({
    mutationFn: productService.delete,
    onSuccess: () => {
      qc.invalidateQueries(['admin', 'products'])
      toast.success('Producto eliminado')
    },
    onError: () => toast.error('Error al eliminar'),
  })

  const handleDelete = (id, name) => {
    if (window.confirm(`¿Eliminar "${name}"?`)) {
      deleteMutation.mutate(id)
    }
  }

  return (
    <>
      <Helmet><title>Productos — Admin MYXTO</title></Helmet>

      <div className="admin-page">
        <div className="admin-page__header">
          <div>
            <h1 className="admin-page__title">Productos</h1>
            {data && <p className="admin-page__sub">{data.total} productos en total</p>}
          </div>
          <Button variant="accent" size="sm" icon={<Plus size={16} />}>
            Nuevo producto
          </Button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={5}>Cargando...</td></tr>
              ) : data?.items?.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product-cell">
                      <div className="admin-product-thumb">
                        {product.images?.[0] ? (
                          <img src={product.images[0].url} alt={product.name} />
                        ) : (
                          <span>MX</span>
                        )}
                      </div>
                      <div>
                        <strong>{product.name}</strong>
                        <span className="admin-table__muted">{product.sku || '—'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="admin-table__muted">{product.category?.name || '—'}</td>
                  <td>
                    {formatPrice(product.price)}
                    {product.compare_price && (
                      <span className="admin-table__muted"> / {formatPrice(product.compare_price)}</span>
                    )}
                  </td>
                  <td>
                    <span className={`admin-status-badge ${product.is_active ? 'active-badge' : 'inactive-badge'}`}>
                      {product.is_active ? 'Activo' : 'Inactivo'}
                    </span>
                    {product.is_featured && (
                      <span className="admin-status-badge featured-badge">Destacado</span>
                    )}
                  </td>
                  <td>
                    <div className="admin-table__actions">
                      <button className="admin-icon-btn" title="Ver">
                        <Eye size={15} />
                      </button>
                      <button className="admin-icon-btn" title="Editar">
                        <Edit size={15} />
                      </button>
                      <button
                        className="admin-icon-btn admin-icon-btn--danger"
                        title="Eliminar"
                        onClick={() => handleDelete(product.id, product.name)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && data.pages > 1 && (
          <div className="admin-pagination">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              Anterior
            </Button>
            <span>{page} / {data.pages}</span>
            <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>
              Siguiente
            </Button>
          </div>
        )}
      </div>
    </>
  )
}
