import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Helmet } from 'react-helmet-async'
import { useAuthStore } from '@/store/authStore'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import './Account.css'

const schema = z.object({
  first_name: z.string().min(2, 'Nombre requerido'),
  last_name: z.string().min(2, 'Apellido requerido'),
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres'),
  confirm_password: z.string(),
  phone: z.string().optional(),
}).refine((d) => d.password === d.confirm_password, {
  message: 'Las contraseñas no coinciden',
  path: ['confirm_password'],
})

export default function Register() {
  const navigate = useNavigate()
  const { register: signup, isLoading } = useAuthStore()

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    try {
      await signup({
        email: data.email,
        password: data.password,
        first_name: data.first_name,
        last_name: data.last_name,
        phone: data.phone,
      })
      toast.success('¡Cuenta creada exitosamente!')
      navigate('/cuenta')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error al crear la cuenta')
    }
  }

  return (
    <>
      <Helmet><title>Crear cuenta — MYXTO</title></Helmet>

      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-card__header">
            <span className="auth-card__logo">MYXTO</span>
            <h1 className="auth-card__title">Crea tu cuenta</h1>
            <p className="auth-card__sub">Únete a la comunidad MYXTO</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="auth-form__row">
              <div className="form-field">
                <label>Nombre *</label>
                <input {...register('first_name')} placeholder="Juan" />
                {errors.first_name && <span className="form-error">{errors.first_name.message}</span>}
              </div>
              <div className="form-field">
                <label>Apellido *</label>
                <input {...register('last_name')} placeholder="García" />
                {errors.last_name && <span className="form-error">{errors.last_name.message}</span>}
              </div>
            </div>

            <div className="form-field">
              <label>Email *</label>
              <input {...register('email')} type="email" placeholder="tu@email.com" />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-field">
              <label>Teléfono</label>
              <input {...register('phone')} placeholder="3001234567" />
            </div>

            <div className="form-field">
              <label>Contraseña *</label>
              <input {...register('password')} type="password" placeholder="Mínimo 8 caracteres" />
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>

            <div className="form-field">
              <label>Confirmar contraseña *</label>
              <input {...register('confirm_password')} type="password" placeholder="Repite tu contraseña" />
              {errors.confirm_password && <span className="form-error">{errors.confirm_password.message}</span>}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth loading={isLoading}>
              Crear cuenta
            </Button>
          </form>

          <p className="auth-card__switch">
            ¿Ya tienes cuenta?{' '}
            <Link to="/cuenta/login">Iniciar sesión</Link>
          </p>
        </div>
      </div>
    </>
  )
}
