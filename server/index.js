require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

if (!process.env.OPENAI_API_KEY) {
  console.error('❌ ERROR: OPENAI_API_KEY no está configurada en el archivo .env');
  process.exit(1);
}

const webhookRoutes = require('./routes/webhook');
const mensajesRoutes = require('./routes/mensajes');
const turnosRoutes = require('./routes/turnos');
const configuracionRoutes = require('./routes/configuracion');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:3001'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.use('/api/webhook', webhookRoutes);
app.use('/api/mensajes', mensajesRoutes);
app.use('/api/turnos', turnosRoutes);
app.use('/api/configuracion', configuracionRoutes);

const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientBuildPath));
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(clientBuildPath, 'index.html'), (err) => {
      if (err) res.status(200).json({ mensaje: 'API de Clínica Dental funcionando' });
    });
  }
});

// Inicializar DB antes de aceptar conexiones
async function arrancar() {
  try {
    console.log('[DB] Inicializando base de datos...');
    await require('./db').initDatabase();

    app.listen(PORT, () => {
      console.log('');
      console.log('🦷 Clínica Dental — Servidor iniciado');
      console.log(`📡 API: http://localhost:${PORT}/api`);
      console.log(`🔗 Webhook Twilio: http://localhost:${PORT}/api/webhook/whatsapp`);
      console.log('');
    });
  } catch (err) {
    console.error('❌ Error al iniciar el servidor:', err);
    process.exit(1);
  }
}

arrancar();
