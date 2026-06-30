# 🦷 Sistema de Turnos para Clínica Dental con WhatsApp + IA

Agente IA que actúa como recepcionista virtual por WhatsApp (vía Twilio) con dashboard web de administración.

## Stack

- **Backend**: Node.js + Express
- **Base de datos**: SQLite (autocontenida, sin configuración)
- **Frontend**: React + Vite + Tailwind CSS
- **WhatsApp**: Twilio Sandbox
- **IA**: OpenAI GPT-4o con function calling

---

## Instalación

### 1. Clonar e instalar dependencias

```bash
cd clinica-dental
npm run setup
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env` y agregar tu API key de OpenAI:

```
OPENAI_API_KEY=sk-proj-...
PORT=3001
```

### 3. Levantar el proyecto

```bash
npm run dev
```

Esto inicia:
- **Backend** en `http://localhost:3001`
- **Frontend** en `http://localhost:5173`

---

## Configurar Twilio

### Requisito: exponer el servidor localmente

En desarrollo, Twilio necesita una URL pública para enviar mensajes. Usá **ngrok**:

```bash
npx ngrok http 3001
```

Ngrok te dará una URL pública como `https://abc123.ngrok.io`.

### Configurar el Sandbox de WhatsApp en Twilio

1. Entrá a [Twilio Console](https://console.twilio.com) → **Messaging** → **WhatsApp** → **Sandbox**
2. En **"When a message comes in"**, pegá:
   ```
   https://TU-URL-NGROK.ngrok.io/api/webhook/whatsapp
   ```
3. Asegurate de que el método sea **HTTP POST**
4. Guardá los cambios

### Conectar tu WhatsApp al Sandbox

En la misma página del Sandbox verás un código para enviar por WhatsApp (ej: `join word-word`). Enviá ese mensaje al número de Twilio desde tu WhatsApp para activar la conexión.

---

## Configurar la clínica

1. Abrí `http://localhost:5173/dashboard`
2. Andá a la pestaña **Configuración**
3. Completá los datos de la clínica (nombre, dirección, horarios, servicios)
4. Hacé clic en **Guardar Cambios**

Sarah (la IA) usará estos datos para responder a los pacientes.

---

## Build para producción

```bash
npm run build
npm start
```

En producción, el servidor Express sirve el frontend compilado. Solo necesitás un proceso en el puerto `3001`.

---

## Endpoints API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/webhook/whatsapp` | Webhook de Twilio (recibe mensajes) |
| `GET`  | `/api/mensajes` | Últimos 50 mensajes |
| `GET`  | `/api/turnos` | Todos los turnos |
| `GET`  | `/api/turnos/:fecha` | Turnos de una fecha (YYYY-MM-DD) |
| `GET`  | `/api/configuracion` | Config de la clínica |
| `PUT`  | `/api/configuracion` | Actualizar config |

---

## Capacidades de Sarah (la IA)

Sarah puede:
- Responder preguntas sobre la clínica, horarios y servicios
- **Consultar disponibilidad** de turnos por fecha
- **Agendar turnos** con nombre, fecha, hora y tipo de consulta
- **Ver turnos** de un paciente
- **Cancelar turnos** existentes
- **Reprogramar turnos** a una nueva fecha/hora

---

## Estructura del proyecto

```
clinica-dental/
├── server/
│   ├── index.js              ← Express server
│   ├── db.js                 ← SQLite + esquema
│   ├── routes/
│   │   ├── webhook.js        ← Twilio WhatsApp
│   │   ├── mensajes.js
│   │   ├── turnos.js
│   │   └── configuracion.js
│   ├── services/
│   │   ├── openai.js         ← Agente IA con function calling
│   │   └── twilio.js
│   └── utils/
│       └── fechas.js
├── client/
│   └── src/
│       ├── pages/
│       │   ├── Landing.jsx
│       │   └── Dashboard.jsx
│       └── components/
│           ├── TabMensajes.jsx
│           ├── TabTurnos.jsx
│           ├── TabConfiguracion.jsx
│           ├── CalendarioTurnos.jsx
│           └── ListaTurnos.jsx
├── clinica.db               ← Se crea automáticamente
└── .env                     ← Variables de entorno
```
