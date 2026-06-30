import { useQuery } from '@tanstack/react-query'
import { obtenerMensajes } from '../lib/api'
import { Phone, Bot, MessageCircle } from 'lucide-react'

function formatearTimestamp(fecha) {
  if (!fecha) return ''
  const d = new Date(fecha)
  const meses = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
  const dia = d.getDate()
  const mes = meses[d.getMonth()]
  const horas = String(d.getHours()).padStart(2, '0')
  const mins = String(d.getMinutes()).padStart(2, '0')
  return `${dia} ${mes}, ${horas}:${mins}`
}

export default function TabMensajes() {
  const { data: mensajes = [], isLoading, isError } = useQuery({
    queryKey: ['mensajes'],
    queryFn: obtenerMensajes,
    refetchInterval: 5000,
  })

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
            <MessageCircle className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Mensajes Recientes</h2>
            <p className="text-sm text-gray-500">
              {mensajes.length} mensaje{mensajes.length !== 1 ? 's' : ''} — actualización cada 5s
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
          En vivo
        </div>
      </div>

      {/* Área de mensajes con scroll */}
      <div className="overflow-y-auto" style={{ height: '600px' }}>
        {isLoading && (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-sm">Cargando mensajes...</p>
            </div>
          </div>
        )}

        {isError && (
          <div className="flex items-center justify-center h-full text-red-400">
            <div className="text-center">
              <p className="text-4xl mb-3">⚠️</p>
              <p className="font-medium">Error al cargar mensajes</p>
              <p className="text-sm text-gray-400 mt-1">Verificá que el servidor esté corriendo</p>
            </div>
          </div>
        )}

        {!isLoading && !isError && mensajes.length === 0 && (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="text-center">
              <p className="text-5xl mb-4">💬</p>
              <p className="font-medium text-gray-600">Sin mensajes todavía</p>
              <p className="text-sm mt-1">Los mensajes de WhatsApp aparecerán acá</p>
            </div>
          </div>
        )}

        {!isLoading && mensajes.length > 0 && (
          <div className="p-4 space-y-3">
            {mensajes.map((msg) => {
              const esUsuario = msg.remitente === 'usuario'

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${esUsuario ? 'flex-row' : 'flex-row-reverse'}`}
                >
                  {/* Avatar */}
                  <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${
                    esUsuario ? 'bg-gray-100' : 'bg-blue-100'
                  }`}>
                    {esUsuario
                      ? <Phone className="w-4 h-4 text-gray-500" />
                      : <Bot className="w-4 h-4 text-blue-600" />
                    }
                  </div>

                  {/* Burbuja */}
                  <div className={`max-w-[70%] ${esUsuario ? '' : 'items-end flex flex-col'}`}>
                    {/* Info de cabecera */}
                    <div className={`flex items-center gap-2 mb-1 ${esUsuario ? '' : 'flex-row-reverse'}`}>
                      <span className="text-xs text-gray-400">{msg.numero_telefono}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        esUsuario
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {esUsuario ? 'Usuario' : 'Sarah'}
                      </span>
                    </div>

                    {/* Contenido */}
                    <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      esUsuario
                        ? 'bg-gray-100 text-gray-800 rounded-tl-sm'
                        : 'bg-blue-50 text-gray-800 rounded-tr-sm'
                    }`}>
                      {msg.contenido_mensaje}
                    </div>

                    {/* Timestamp */}
                    <p className={`text-xs text-gray-400 mt-1 ${esUsuario ? '' : 'text-right'}`}>
                      {formatearTimestamp(msg.recibido_en)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
