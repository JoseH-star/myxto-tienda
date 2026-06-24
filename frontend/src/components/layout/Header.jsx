import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ShoppingBag, User, Search, Menu, X, Sun, Moon } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { useThemeStore } from '@/store/themeStore'
import './Header.css'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const cartItems = useCartStore((s) => s.items)
  const openCart = useCartStore((s) => s.openCart)
  const user = useAuthStore((s) => s.user)
  const { theme, toggleTheme } = useThemeStore()

  const itemCount = cartItems.reduce((sum, i) => sum + i.quantity, 0)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/tienda?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  const navLinks = [
    { to: '/', label: 'Inicio' },
    { to: '/tienda', label: 'Tienda' },
    { to: '/contacto', label: 'Contacto' },
  ]

  return (
    <header className={`header ${scrolled ? 'header--scrolled' : ''}`}>
      <div className="header__inner container">
        <button
          className="header__mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menú"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link to="/" className="header__logo">
          MYXTO
        </Link>

        <nav className={`header__nav ${menuOpen ? 'header__nav--open' : ''}`}>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `header__nav-link ${isActive ? 'header__nav-link--active' : ''}`
              }
              onClick={() => setMenuOpen(false)}
              end={link.to === '/'}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header__actions">
          {searchOpen ? (
            <form onSubmit={handleSearch} className="header__search-form">
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="header__search-input"
              />
              <button type="button" onClick={() => setSearchOpen(false)}>
                <X size={18} />
              </button>
            </form>
          ) : (
            <button
              className="header__icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar"
            >
              <Search size={20} />
            </button>
          )}

          <button
            className="header__icon-btn"
            onClick={toggleTheme}
            aria-label="Cambiar tema"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <Link
            to={user ? '/cuenta' : '/cuenta/login'}
            className="header__icon-btn"
            aria-label="Mi cuenta"
          >
            <User size={20} />
          </Link>

          <button
            className="header__icon-btn header__cart-btn"
            onClick={openCart}
            aria-label="Carrito"
          >
            <ShoppingBag size={20} />
            {itemCount > 0 && (
              <span className="header__cart-badge">{itemCount}</span>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="header__overlay" onClick={() => setMenuOpen(false)} />
      )}
    </header>
  )
}
