import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Helmet } from 'react-helmet-async'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import './Account.css'

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isLoading } = useAuthStore()
  const from = location.state?.from?.pathname || '/cuenta'

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    try {
      await login(data.email, data.password)
      toast.success('¡Bienvenido de nuevo!')
      navigate(from, { replace: true })
    } catch {
      toast.error('Email o contraseña incorrectos')
    }
  }

  return (
    <>
      <Helmet><title>Iniciar sesión — MYXTO</title></Helmet>

      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-card__header">
            <span className="auth-card__logo">MYXTO</span>
            <h1 className="auth-card__title">Bienvenido de nuevo</h1>
            <p className="auth-card__sub">Ingresa a tu cuenta para continuar</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="form-field">
              <label>Email</label>
              <input {...register('email')} type="email" placeholder="tu@email.com" />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-field">
              <div className="form-field__header">
                <label>Contraseña</label>
                <Link to="/cuenta/forgot-password" className="auth-form__forgot">
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <input {...register('password')} type="password" placeholder="••••••••" />
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={isLoading}>
              Iniciar sesión
            </Button>
          </form>

          <p className="auth-card__switch">
            ¿No tienes cuenta?{' '}
            <Link to="/cuenta/registro">Crear cuenta</Link>
          </p>
        </div>
      </div>
    </>
  )
}
