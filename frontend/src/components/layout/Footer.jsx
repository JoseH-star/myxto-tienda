import { Link } from 'react-router-dom'
import { Instagram, Twitter, Facebook, Mail } from 'lucide-react'
import './Footer.css'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer__top container">
        <div className="footer__brand">
          <span className="footer__logo">MYXTO</span>
          <p className="footer__tagline">
            Ropa con identidad propia.<br />
            Diseñada para quienes se atreven.
          </p>
          <div className="footer__social">
            <a href="#" aria-label="Instagram"><Instagram size={18} /></a>
            <a href="#" aria-label="Twitter"><Twitter size={18} /></a>
            <a href="#" aria-label="Facebook"><Facebook size={18} /></a>
            <a href="mailto:hola@myxto.co" aria-label="Email"><Mail size={18} /></a>
          </div>
        </div>

        <div className="footer__links">
          <div className="footer__col">
            <h4 className="footer__col-title">Tienda</h4>
            <Link to="/tienda">Todos los productos</Link>
            <Link to="/tienda?category=camisetas">Camisetas</Link>
            <Link to="/tienda?category=hoodies">Hoodies</Link>
            <Link to="/tienda?is_featured=true">Destacados</Link>
            <Link to="/tienda?category=edicion-limitada">Edición Limitada</Link>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-title">Ayuda</h4>
            <Link to="/contacto">Contacto</Link>
            <Link to="/contacto#envios">Envíos y devoluciones</Link>
            <Link to="/contacto#tallas">Guía de tallas</Link>
            <Link to="/contacto#faq">Preguntas frecuentes</Link>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-title">Cuenta</h4>
            <Link to="/cuenta/login">Iniciar sesión</Link>
            <Link to="/cuenta/registro">Crear cuenta</Link>
            <Link to="/cuenta">Mis pedidos</Link>
            <Link to="/cuenta">Mi perfil</Link>
          </div>
        </div>
      </div>

      <div className="footer__bottom container">
        <p>&copy; {year} MYXTO. Todos los derechos reservados.</p>
        <div className="footer__bottom-links">
          <a href="#">Privacidad</a>
          <a href="#">Términos</a>
          <a href="#">Cookies</a>
        </div>
      </div>
    </footer>
  )
}
