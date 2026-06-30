const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/mensajes — últimos 50 mensajes ordenados por fecha descendente
router.get('/', (req, res) => {
  try {
    const mensajes = db.prepare(`
      SELECT id, numero_telefono, contenido_mensaje, remitente, tipo_mensaje, procesado, recibido_en
      FROM mensajes_whatsapp
      ORDER BY recibido_en DESC
      LIMIT 50
    `).all();

    res.json(mensajes);
  } catch (error) {
    console.error('[Mensajes] Error al obtener mensajes:', error.message);
    res.status(500).json({ error: 'Error al obtener mensajes', detalle: error.message });
  }
});

module.exports = router;
