import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { obtenerConfiguracion, guardarConfiguracion } from '../lib/api'
import { toast } from 'sonner'
import { Copy, Check, Save, Settings, Link, BookOpen } from 'lucide-react'

export default function TabConfiguracion() {
  const queryClient = useQueryClient()
  const [copiado, setCopiado] = useState(false)
  const [formulario, setFormulario] = useState({
    nombre_clinica: '',
    direccion: '',
    telefono: '',
    email: '',
    horarios: '',
    servicios: '',
    sobre_clinica: ''
  })

  // URL del webhook — usa la URL actual de la ventana
  const webhookUrl = `${window.location.protocol}//${window.location.hostname}:3001/api/webhook/whatsapp`

  const { data: config, isLoading } = useQuery({
    queryKey: ['configuracion'],
    queryFn: obtenerConfiguracion,
  })

  // Cuando carga la config, llenar el formulario
  useEffect(() => {
    if (config) {
      setFormulario({
        nombre_clinica: config.nombre_clinica || '',
        direccion: config.direccion || '',
        telefono: config.telefono || '',
        email: config.email || '',
        horarios: config.horarios || '',
        servicios: Array.isArray(config.servicios) ? config.servicios.join(', ') : '',
        sobre_clinica: config.sobre_clinica || ''
      })
    }
  }, [config])

  const mutacion = useMutation({
    mutationFn: guardarConfiguracion,
    onSuccess: () => {
      toast.success('Configuración guardada exitosamente')
      queryClient.invalidateQueries({ queryKey: ['configuracion'] })
    },
    onError: (error) => {
      toast.error(`Error al guardar: ${error.message}`)
    }
  })

  function handleCambio(campo, valor) {
    setFormulario(prev => ({ ...prev, [campo]: valor }))
  }

  function handleGuardar(e) {
    e.preventDefault()
    mutacion.mutate(formulario)
  }

  async function copiarWebhook() {
    try {
      await navigator.clipboard.writeText(webhookUrl)
      setCopiado(true)
      toast.success('URL copiada al portapapeles')
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      toast.error('No se pudo copiar al portapapeles')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* ─── Sección Webhook ──────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
            <Link className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">URL del Webhook</h2>
            <p className="text-sm text-gray-500">Pegá esta URL en la configuración de Twilio</p>
          </div>
        </div>

        {/* URL + botón copiar */}
        <div className="flex gap-3 mb-6">
          <code className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 font-mono overflow-x-auto">
            {webhookUrl}
          </code>
          <button
            onClick={copiarWebhook}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all flex-shrink-0 ${
              copiado
                ? 'bg-green-100 text-green-700 border border-green-200'
                : 'bg-blue-700 text-white hover:bg-blue-800'
            }`}
          >
            {copiado ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiado ? 'Copiado' : 'Copiar'}
          </button>
        </div>

        {/* Instrucciones Twilio */}
        <div className="bg-blue-50 rounded-xl p-5 border border-blue-100">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <h3 className="font-semibold text-blue-900 text-sm">Cómo configurar Twilio</h3>
          </div>
          <ol className="space-y-2 text-sm text-blue-800">
            <li className="flex gap-2">
              <span className="flex-shrink-0 font-bold">1.</span>
              Entrá a <strong>Twilio Console</strong> → Messaging → WhatsApp Sandbox
            </li>
            <li className="flex gap-2">
              <span className="flex-shrink-0 font-bold">2.</span>
              En el campo <strong>"When a message comes in"</strong>, pegá la URL de arriba
            </li>
            <li className="flex gap-2">
              <span className="flex-shrink-0 font-bold">3.</span>
              Asegurate de que el método esté en <strong>HTTP POST</strong>
            </li>
            <li className="flex gap-2">
              <span className="flex-shrink-0 font-bold">4.</span>
              Hacé clic en <strong>Save</strong> y listo 🎉
            </li>
          </ol>
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800">
              <strong>💡 Nota:</strong> Si estás en desarrollo local, necesitás exponer el servidor con una herramienta como{' '}
              <strong>ngrok</strong> o <strong>localtunnel</strong> para que Twilio pueda enviar mensajes.
              Ejemplo: <code className="bg-yellow-100 px-1 rounded">ngrok http 3001</code>
            </p>
          </div>
        </div>
      </div>

      {/* ─── Formulario de configuración ──────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
            <Settings className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Datos de la Clínica</h2>
            <p className="text-sm text-gray-500">Esta información la usa Sarah para atender a los pacientes</p>
          </div>
        </div>

        <form onSubmit={handleGuardar} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Nombre de la clínica
              </label>
              <input
                type="text"
                value={formulario.nombre_clinica}
                onChange={e => handleCambio('nombre_clinica', e.target.value)}
                placeholder="Clínica Dental Sonrisa"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Teléfono
              </label>
              <input
                type="text"
                value={formulario.telefono}
                onChange={e => handleCambio('telefono', e.target.value)}
                placeholder="+54 11 4567-8901"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Dirección
              </label>
              <input
                type="text"
                value={formulario.direccion}
                onChange={e => handleCambio('direccion', e.target.value)}
                placeholder="Av. Libertador 1234, Buenos Aires"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={formulario.email}
                onChange={e => handleCambio('email', e.target.value)}
                placeholder="turnos@clinica.com"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Horarios de atención
            </label>
            <textarea
              value={formulario.horarios}
              onChange={e => handleCambio('horarios', e.target.value)}
              placeholder="Lunes a Viernes: 9:00 a 18:00 hs | Sábados: 9:00 a 13:00 hs"
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Servicios disponibles
            </label>
            <textarea
              value={formulario.servicios}
              onChange={e => handleCambio('servicios', e.target.value)}
              placeholder="Limpieza dental, Blanqueamiento, Ortodoncia, Implantes dentales"
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">Separalos con comas</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Sobre la clínica
            </label>
            <textarea
              value={formulario.sobre_clinica}
              onChange={e => handleCambio('sobre_clinica', e.target.value)}
              placeholder="Descripción de la clínica, especialidades, años de experiencia..."
              rows={4}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={mutacion.isPending}
              className="flex items-center gap-2 bg-blue-700 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {mutacion.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Guardar Cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
