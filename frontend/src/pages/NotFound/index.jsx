import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import Button from '@/components/ui/Button'
import './NotFound.css'

export default function NotFound() {
  return (
    <>
      <Helmet><title>404 — MYXTO</title></Helmet>
      <div className="not-found">
        <span className="not-found__code">404</span>
        <h1 className="not-found__title">Página no encontrada</h1>
        <p className="not-found__desc">
          La página que buscas no existe o fue movida.
        </p>
        <Link to="/">
          <Button variant="primary" size="lg">Volver al inicio</Button>
        </Link>
      </div>
    </>
  )
}
