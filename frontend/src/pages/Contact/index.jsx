import { Helmet } from 'react-helmet-async'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { MapPin, Mail, Phone, Clock } from 'lucide-react'
import Button from '@/components/ui/Button'
import toast from 'react-hot-toast'
import './Contact.css'

const schema = z.object({
  name: z.string().min(2, 'Nombre requerido'),
  email: z.string().email('Email inválido'),
  subject: z.string().min(3, 'Asunto requerido'),
  message: z.string().min(10, 'Mensaje demasiado corto'),
})

export default function Contact() {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    await new Promise((r) => setTimeout(r, 1000))
    toast.success('Mensaje enviado. Te responderemos pronto.')
    reset()
  }

  return (
    <>
      <Helmet><title>Contacto — MYXTO</title></Helmet>

      <div className="contact-page">
        <div className="contact-hero">
          <div className="container">
            <h1 className="contact-hero__title">Hablemos</h1>
            <p className="contact-hero__sub">
              ¿Tienes alguna pregunta? Estamos aquí para ayudarte.
            </p>
          </div>
        </div>

        <div className="container contact-grid">
          <form onSubmit={handleSubmit(onSubmit)} className="contact-form">
            <h2 className="contact-form__title">Envíanos un mensaje</h2>

            <div className="form-field">
              <label>Nombre *</label>
              <input {...register('name')} placeholder="Tu nombre" />
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>

            <div className="form-field">
              <label>Email *</label>
              <input {...register('email')} type="email" placeholder="tu@email.com" />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>

            <div className="form-field">
              <label>Asunto *</label>
              <input {...register('subject')} placeholder="¿En qué podemos ayudarte?" />
              {errors.subject && <span className="form-error">{errors.subject.message}</span>}
            </div>

            <div className="form-field">
              <label>Mensaje *</label>
              <textarea {...register('message')} rows={6} placeholder="Cuéntanos más..." />
              {errors.message && <span className="form-error">{errors.message.message}</span>}
            </div>

            <Button type="submit" variant="primary" size="lg" loading={isSubmitting}>
              Enviar mensaje
            </Button>
          </form>

          <div className="contact-info">
            <h2 className="contact-info__title">Información de contacto</h2>

            <div className="contact-info__items">
              {[
                { icon: <Mail size={20} />, label: 'Email', value: 'hola@myxto.co' },
                { icon: <Phone size={20} />, label: 'Teléfono', value: '+57 300 123 4567' },
                { icon: <MapPin size={20} />, label: 'Ubicación', value: 'Bogotá, Colombia' },
                { icon: <Clock size={20} />, label: 'Horario', value: 'Lun – Vie: 9am – 6pm' },
              ].map((item) => (
                <div key={item.label} className="contact-info__item">
                  <span className="contact-info__icon">{item.icon}</span>
                  <div>
                    <strong>{item.label}</strong>
                    <p>{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="contact-info__faq">
              <h3>Preguntas frecuentes</h3>
              {[
                { q: '¿Cuánto tarda el envío?', a: 'Entre 2–5 días hábiles a nivel nacional.' },
                { q: '¿Puedo cambiar mi talla?', a: 'Sí, tienes 30 días para hacer cambios o devoluciones.' },
                { q: '¿Qué métodos de pago aceptan?', a: 'PSE, Nequi, Daviplata, tarjetas Visa y Mastercard.' },
              ].map((faq) => (
                <div key={faq.q} className="faq-item">
                  <strong>{faq.q}</strong>
                  <p>{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
