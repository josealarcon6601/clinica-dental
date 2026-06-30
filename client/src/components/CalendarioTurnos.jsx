import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { obtenerTurnos, obtenerTurnosPorFecha } from '../lib/api'
import { ChevronLeft, ChevronRight, Phone, User } from 'lucide-react'

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const DIAS_SEMANA = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']

const COLORES_ESTADO = {
  confirmado: 'bg-green-100 text-green-700 border-green-200',
  pendiente:  'bg-yellow-100 text-yellow-700 border-yellow-200',
  cancelado:  'bg-red-100 text-red-600 border-red-200',
  completado: 'bg-blue-100 text-blue-700 border-blue-200',
}

function fechaAString(fecha) {
  const y = fecha.getFullYear()
  const m = String(fecha.getMonth() + 1).padStart(2, '0')
  const d = String(fecha.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatearHora(fechaStr) {
  if (!fechaStr) return ''
  const d = new Date(fechaStr)
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

export default function CalendarioTurnos() {
  const hoy = new Date()
  const [mesActual, setMesActual] = useState(new Date(hoy.getFullYear(), hoy.getMonth(), 1))
  const [diaSeleccionado, setDiaSeleccionado] = useState(fechaAString(hoy))

  // Todos los turnos para saber qué días tienen
  const { data: todosTurnos = [] } = useQuery({
    queryKey: ['turnos'],
    queryFn: obtenerTurnos,
    refetchInterval: 5000,
  })

  // Turnos del día seleccionado
  const { data: turnosDia = [], isLoading: cargandoDia } = useQuery({
    queryKey: ['turnos-dia', diaSeleccionado],
    queryFn: () => obtenerTurnosPorFecha(diaSeleccionado),
    refetchInterval: 5000,
    enabled: !!diaSeleccionado,
  })

  // Calcular días del mes para el calendario
  const diasConTurnos = new Set(
    todosTurnos
      .filter(t => t.estado !== 'cancelado')
      .map(t => t.fecha_turno ? t.fecha_turno.slice(0, 10) : null)
      .filter(Boolean)
  )

  const primerDiaMes = new Date(mesActual.getFullYear(), mesActual.getMonth(), 1)
  const ultimoDiaMes = new Date(mesActual.getFullYear(), mesActual.getMonth() + 1, 0)
  const offset = primerDiaMes.getDay() // día de la semana en que empieza el mes

  const diasCalendario = []

  // Días vacíos antes del primer día
  for (let i = 0; i < offset; i++) {
    diasCalendario.push(null)
  }

  // Días del mes
  for (let d = 1; d <= ultimoDiaMes.getDate(); d++) {
    diasCalendario.push(new Date(mesActual.getFullYear(), mesActual.getMonth(), d))
  }

  function mesAnterior() {
    setMesActual(new Date(mesActual.getFullYear(), mesActual.getMonth() - 1, 1))
  }

  function mesSiguiente() {
    setMesActual(new Date(mesActual.getFullYear(), mesActual.getMonth() + 1, 1))
  }

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      {/* Calendario */}
      <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-200 p-5">
        {/* Cabecera del mes */}
        <div className="flex items-center justify-between mb-5">
          <button onClick={mesAnterior} className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors">
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <h3 className="font-semibold text-gray-900">
            {MESES[mesActual.getMonth()]} {mesActual.getFullYear()}
          </h3>
          <button onClick={mesSiguiente} className="w-8 h-8 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors">
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        {/* Días de la semana */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {DIAS_SEMANA.map(d => (
            <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
          ))}
        </div>

        {/* Grilla de días */}
        <div className="grid grid-cols-7 gap-1">
          {diasCalendario.map((dia, idx) => {
            if (!dia) {
              return <div key={`empty-${idx}`} />
            }

            const fechaStr = fechaAString(dia)
            const tieneTurnos = diasConTurnos.has(fechaStr)
            const esSeleccionado = fechaStr === diaSeleccionado
            const esHoy = fechaStr === fechaAString(new Date())

            return (
              <button
                key={fechaStr}
                onClick={() => setDiaSeleccionado(fechaStr)}
                className={`relative aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-medium transition-all ${
                  esSeleccionado
                    ? 'bg-blue-700 text-white shadow-md shadow-blue-200'
                    : esHoy
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                {dia.getDate()}
                {tieneTurnos && (
                  <span className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                    esSeleccionado ? 'bg-blue-200' : 'bg-blue-500'
                  }`} />
                )}
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            Días con turnos
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 bg-blue-700 rounded-full"></span>
            Día seleccionado
          </div>
        </div>
      </div>

      {/* Panel de turnos del día */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-1">
          Turnos del día
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          {diaSeleccionado
            ? new Date(diaSeleccionado + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
            : 'Seleccioná un día'}
        </p>

        {cargandoDia && (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
        )}

        {!cargandoDia && turnosDia.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-3">📭</p>
            <p className="text-sm font-medium text-gray-500">Sin turnos este día</p>
          </div>
        )}

        {!cargandoDia && turnosDia.length > 0 && (
          <div className="space-y-3 overflow-y-auto" style={{ maxHeight: '380px' }}>
            {turnosDia.map((turno) => (
              <div key={turno.id} className="border border-gray-100 rounded-xl p-3 hover:border-blue-100 transition-colors">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        {turno.nombre_paciente || 'Sin nombre'}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Phone className="w-3 h-3" />
                        {turno.numero_telefono}
                      </div>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-blue-700 flex-shrink-0">
                    {formatearHora(turno.fecha_turno)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-600">{turno.tipo_turno || 'Consulta'}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                    COLORES_ESTADO[turno.estado] || 'bg-gray-100 text-gray-600 border-gray-200'
                  }`}>
                    {turno.estado}
                  </span>
                </div>

                {turno.notas && (
                  <p className="text-xs text-gray-400 italic mt-1.5">{turno.notas}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
