const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/turnos — todos los turnos ordenados por fecha
router.get('/', (req, res) => {
  try {
    const turnos = db.prepare(`
      SELECT id, numero_telefono, nombre_paciente, fecha_turno, tipo_turno, estado, notas, creado_en, actualizado_en
      FROM turnos
      ORDER BY fecha_turno DESC
    `).all();

    res.json(turnos);
  } catch (error) {
    console.error('[Turnos] Error al obtener turnos:', error.message);
    res.status(500).json({ error: 'Error al obtener turnos', detalle: error.message });
  }
});

// GET /api/turnos/:fecha — turnos de una fecha específica (formato YYYY-MM-DD)
router.get('/:fecha', (req, res) => {
  const { fecha } = req.params;

  // Validar formato de fecha
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return res.status(400).json({ error: 'Formato de fecha inválido. Usar YYYY-MM-DD' });
  }

  try {
    const turnos = db.prepare(`
      SELECT id, numero_telefono, nombre_paciente, fecha_turno, tipo_turno, estado, notas
      FROM turnos
      WHERE date(fecha_turno) = ?
      ORDER BY fecha_turno ASC
    `).all(fecha);

    res.json(turnos);
  } catch (error) {
    console.error('[Turnos] Error al obtener turnos por fecha:', error.message);
    res.status(500).json({ error: 'Error al obtener turnos', detalle: error.message });
  }
});

module.exports = router;
