import { useQuery } from '@tanstack/react-query'
import { obtenerTurnos } from '../lib/api'
import { Phone, Clock, FileText, User } from 'lucide-react'

const COLORES_ESTADO = {
  confirmado: 'bg-green-100 text-green-700 border-green-200',
  pendiente:  'bg-yellow-100 text-yellow-700 border-yellow-200',
  cancelado:  'bg-red-100 text-red-600 border-red-200',
  completado: 'bg-blue-100 text-blue-700 border-blue-200',
}

const LABELS_ESTADO = {
  confirmado: 'Confirmado',
  pendiente:  'Pendiente',
  cancelado:  'Cancelado',
  completado: 'Completado',
}

function formatearFechaCompleta(fecha) {
  if (!fecha) return 'Sin fecha'
  const d = new Date(fecha)
  return d.toLocaleDateString('es-AR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function ListaTurnos() {
  const { data: turnos = [], isLoading, isError } = useQuery({
    queryKey: ['turnos'],
    queryFn: obtenerTurnos,
    refetchInterval: 5000,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-sm">Cargando turnos...</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center text-red-400">
          <p className="text-4xl mb-3">⚠️</p>
          <p className="font-medium">Error al cargar turnos</p>
        </div>
      </div>
    )
  }

  if (turnos.length === 0) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <div className="text-center">
          <p className="text-5xl mb-4">📅</p>
          <p className="font-medium text-gray-600">Sin turnos registrados</p>
          <p className="text-sm mt-1">Los turnos agendados por WhatsApp aparecerán acá</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3 overflow-y-auto" style={{ maxHeight: '600px' }}>
      {turnos.map((turno) => (
        <div
          key={turno.id}
          className="bg-white rounded-2xl border border-gray-200 p-4 hover:border-blue-200 transition-colors"
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {turno.nombre_paciente || 'Paciente sin nombre'}
                </p>
                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <Phone className="w-3 h-3" />
                  {turno.numero_telefono}
                </div>
              </div>
            </div>

            <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${COLORES_ESTADO[turno.estado] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
              {LABELS_ESTADO[turno.estado] || turno.estado}
            </span>
          </div>

          <div className="space-y-1.5 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="capitalize">{formatearFechaCompleta(turno.fecha_turno)}</span>
            </div>

            {turno.tipo_turno && (
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 text-center text-gray-400 flex-shrink-0">🦷</span>
                <span>{turno.tipo_turno}</span>
              </div>
            )}

            {turno.notas && (
              <div className="flex items-start gap-2">
                <FileText className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                <span className="text-gray-500 italic">{turno.notas}</span>
              </div>
            )}
          </div>

          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-400">Turno #{turno.id}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
