import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Calendar, Zap, CheckCircle, Clock, Bot, ChevronRight } from 'lucide-react'

// Hook para animaciones de entrada al hacer scroll
function useScrollAnimation() {
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in-up')
            entry.target.style.opacity = '1'
          }
        })
      },
      { threshold: 0.1 }
    )

    const elements = ref.current?.querySelectorAll('[data-animate]')
    elements?.forEach((el) => {
      el.style.opacity = '0'
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  return ref
}

export default function Landing() {
  const mainRef = useScrollAnimation()

  return (
    <div ref={mainRef} className="min-h-screen bg-white font-sans">
      {/* ─── Navbar ─────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🦷</span>
            <span className="font-semibold text-gray-900 text-lg">DentalIA</span>
          </div>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-800 transition-colors"
          >
            Dashboard <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </nav>

      {/* ─── Hero ───────────────────────────────────────────────────────────── */}
      <section className="pt-28 pb-20 px-4 sm:px-6 bg-gradient-to-br from-white via-blue-50 to-sky-100">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Disponible 24/7 por WhatsApp
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Tu Clínica Dental,{' '}
                <span className="text-blue-700">Siempre Disponible</span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed mb-8">
                Sarah, nuestra recepcionista con IA, atiende a tus pacientes por WhatsApp las 24 horas.
                Agendá turnos, cancelaciones y consultas de forma automática — sin esperas, sin llamadas.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/dashboard"
                  className="flex items-center justify-center gap-2 bg-blue-700 text-white px-6 py-4 rounded-2xl text-lg font-semibold hover:bg-blue-800 transition-all hover:scale-105 shadow-lg shadow-blue-200"
                >
                  Ir al Dashboard <ChevronRight className="w-5 h-5" />
                </Link>
                <a
                  href="#como-funciona"
                  className="flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 px-6 py-4 rounded-2xl text-lg font-semibold hover:border-blue-300 hover:text-blue-700 transition-colors"
                >
                  Cómo funciona
                </a>
              </div>
            </div>

            {/* Ilustración del hero */}
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                {/* Burbuja de chat simulada */}
                <div className="bg-white rounded-3xl shadow-2xl p-6 max-w-sm border border-gray-100">
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-xl">
                      🦷
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Clínica Dental Sonrisa</p>
                      <p className="text-xs text-green-600 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                        En línea
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-gray-100 rounded-2xl rounded-tl-sm p-3 max-w-[80%]">
                      <p className="text-sm text-gray-700">Hola! Quiero sacar un turno 😊</p>
                      <p className="text-xs text-gray-400 mt-1">10:23</p>
                    </div>

                    <div className="bg-blue-600 rounded-2xl rounded-tr-sm p-3 max-w-[80%] ml-auto text-right">
                      <p className="text-sm text-white">¡Hola! Soy Sarah 👋 Con gusto te ayudo. ¿Para qué servicio necesitás el turno y qué fecha te queda mejor?</p>
                      <p className="text-xs text-blue-200 mt-1">10:23</p>
                    </div>

                    <div className="bg-gray-100 rounded-2xl rounded-tl-sm p-3 max-w-[80%]">
                      <p className="text-sm text-gray-700">Limpieza dental, el martes a las 15hs</p>
                      <p className="text-xs text-gray-400 mt-1">10:24</p>
                    </div>

                    <div className="bg-blue-600 rounded-2xl rounded-tr-sm p-3 max-w-[80%] ml-auto text-right">
                      <p className="text-sm text-white">✅ ¡Perfecto! Tu turno quedó confirmado para el martes a las 15:00 hs. ¡Te esperamos!</p>
                      <p className="text-xs text-blue-200 mt-1">10:24</p>
                    </div>
                  </div>
                </div>

                {/* Decoraciones flotantes */}
                <div className="absolute -top-4 -right-4 bg-green-400 text-white rounded-2xl px-3 py-2 text-sm font-medium shadow-lg animate-bounce">
                  ✓ Confirmado
                </div>
                <div className="absolute -bottom-4 -left-4 bg-white border border-gray-100 rounded-2xl px-3 py-2 text-sm shadow-lg">
                  🤖 Sarah responde en segundos
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Características ─────────────────────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16" data-animate>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Todo lo que necesitás, automatizado
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Sarah maneja la recepción por vos, para que vos te enfoques en los pacientes
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Clock className="w-8 h-8 text-blue-600" />,
                bg: 'bg-blue-50',
                titulo: 'Disponible 24/7',
                desc: 'Tus pacientes pueden escribir a cualquier hora, incluso fines de semana y feriados. Sarah nunca descansa.'
              },
              {
                icon: <Calendar className="w-8 h-8 text-green-600" />,
                bg: 'bg-green-50',
                titulo: 'Turnos Automáticos',
                desc: 'Agendá, cancelá o reprogramá turnos directo desde WhatsApp. El calendario se actualiza en tiempo real.'
              },
              {
                icon: <Bot className="w-8 h-8 text-purple-600" />,
                bg: 'bg-purple-50',
                titulo: 'IA Inteligente',
                desc: 'Respuestas instantáneas y personalizadas con GPT-4o. Sarah recuerda el contexto de cada conversación.'
              }
            ].map((card, i) => (
              <div
                key={i}
                data-animate
                className={`${card.bg} rounded-3xl p-8 hover:scale-105 transition-transform duration-300`}
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <div className="mb-4">{card.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{card.titulo}</h3>
                <p className="text-gray-600 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Cómo Funciona ───────────────────────────────────────────────────── */}
      <section id="como-funciona" className="py-20 px-4 sm:px-6 bg-gradient-to-b from-sky-50 to-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16" data-animate>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Cómo funciona
            </h2>
            <p className="text-xl text-gray-600">
              En 3 simples pasos, tu paciente tiene su turno
            </p>
          </div>

          <div className="space-y-8">
            {[
              {
                paso: '01',
                titulo: 'El paciente escribe al WhatsApp de la clínica',
                desc: 'Cualquier consulta, pedido de turno o cancelación — todo por el mismo número de WhatsApp que ya conocen.',
                icon: <MessageCircle className="w-6 h-6 text-blue-600" />
              },
              {
                paso: '02',
                titulo: 'Sarah (la IA) lo atiende al instante',
                desc: 'En segundos, Sarah responde con empatía, consulta la disponibilidad y guía al paciente en el proceso.',
                icon: <Bot className="w-6 h-6 text-purple-600" />
              },
              {
                paso: '03',
                titulo: 'El turno queda confirmado automáticamente',
                desc: 'Se guarda en el sistema y aparece en el dashboard. El paciente recibe confirmación por WhatsApp.',
                icon: <CheckCircle className="w-6 h-6 text-green-600" />
              }
            ].map((item, i) => (
              <div key={i} data-animate className="flex gap-6 items-start" style={{ animationDelay: `${i * 200}ms` }}>
                <div className="flex-shrink-0 w-16 h-16 bg-blue-700 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
                  {item.paso}
                </div>
                <div className="pt-2">
                  <div className="flex items-center gap-2 mb-2">
                    {item.icon}
                    <h3 className="text-xl font-bold text-gray-900">{item.titulo}</h3>
                  </div>
                  <p className="text-gray-600 leading-relaxed text-lg">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center" data-animate>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 bg-blue-700 text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-blue-800 transition-all hover:scale-105 shadow-lg shadow-blue-200"
            >
              Acceder al Dashboard <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🦷</span>
            <span className="text-white font-semibold">Clínica Dental Sonrisa</span>
          </div>
          <p className="text-sm">Sistema de turnos con IA — Powered by GPT-4o + Twilio</p>
          <Link to="/dashboard" className="text-blue-400 hover:text-blue-300 text-sm transition-colors">
            Ir al Dashboard →
          </Link>
        </div>
      </footer>
    </div>
  )
}
