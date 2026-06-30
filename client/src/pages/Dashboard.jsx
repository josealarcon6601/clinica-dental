import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageSquare, Calendar, Settings, ArrowLeft } from 'lucide-react'
import TabMensajes from '../components/TabMensajes'
import TabTurnos from '../components/TabTurnos'
import TabConfiguracion from '../components/TabConfiguracion'

const TABS = [
  { id: 'mensajes', label: 'Mensajes', icon: MessageSquare },
  { id: 'turnos', label: 'Turnos', icon: Calendar },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
]

export default function Dashboard() {
  const [tabActiva, setTabActiva] = useState('mensajes')

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <span className="text-xl">🦷</span>
            <div>
              <h1 className="font-bold text-gray-900 text-lg leading-tight">Panel de Control</h1>
              <p className="text-gray-500 text-xs">Clínica Dental Sonrisa</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Sistema activo
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <nav className="flex gap-1" aria-label="Pestañas">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTabActiva(id)}
                className={`flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors ${
                  tabActiva === id
                    ? 'border-blue-700 text-blue-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Contenido de la pestaña activa */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {tabActiva === 'mensajes' && <TabMensajes />}
        {tabActiva === 'turnos' && <TabTurnos />}
        {tabActiva === 'configuracion' && <TabConfiguracion />}
      </main>
    </div>
  )
}
