const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/configuracion — obtener config de la clínica
router.get('/', (req, res) => {
  try {
    const config = db.prepare('SELECT * FROM configuracion_clinica LIMIT 1').get();

    if (!config) {
      return res.status(404).json({ error: 'Configuración no encontrada' });
    }

    // Parsear servicios de JSON string a array
    try {
      config.servicios = JSON.parse(config.servicios || '[]');
    } catch {
      config.servicios = [];
    }

    res.json(config);
  } catch (error) {
    console.error('[Configuración] Error al obtener configuración:', error.message);
    res.status(500).json({ error: 'Error al obtener configuración', detalle: error.message });
  }
});

// PUT /api/configuracion — actualizar config de la clínica
router.put('/', (req, res) => {
  const { nombre_clinica, direccion, telefono, email, horarios, servicios, sobre_clinica } = req.body;

  // Validar que se recibió al menos un campo
  if (!nombre_clinica && !direccion && !telefono && !email && !horarios && !servicios && !sobre_clinica) {
    return res.status(400).json({ error: 'No se recibieron campos para actualizar' });
  }

  // Convertir servicios a JSON string si viene como array
  let serviciosJSON;
  if (Array.isArray(servicios)) {
    serviciosJSON = JSON.stringify(servicios);
  } else if (typeof servicios === 'string') {
    // Si viene como string separado por comas, convertir a array JSON
    const arr = servicios.split(',').map(s => s.trim()).filter(Boolean);
    serviciosJSON = JSON.stringify(arr);
  } else {
    serviciosJSON = servicios;
  }

  try {
    db.prepare(`
      UPDATE configuracion_clinica SET
        nombre_clinica = COALESCE(?, nombre_clinica),
        direccion = COALESCE(?, direccion),
        telefono = COALESCE(?, telefono),
        email = COALESCE(?, email),
        horarios = COALESCE(?, horarios),
        servicios = COALESCE(?, servicios),
        sobre_clinica = COALESCE(?, sobre_clinica)
      WHERE id = 1
    `).run(
      nombre_clinica || null,
      direccion || null,
      telefono || null,
      email || null,
      horarios || null,
      serviciosJSON || null,
      sobre_clinica || null
    );

    const configActualizada = db.prepare('SELECT * FROM configuracion_clinica LIMIT 1').get();

    try {
      configActualizada.servicios = JSON.parse(configActualizada.servicios || '[]');
    } catch {
      configActualizada.servicios = [];
    }

    console.log('[Configuración] Configuración actualizada correctamente');
    res.json({ mensaje: 'Configuración guardada exitosamente', config: configActualizada });
  } catch (error) {
    console.error('[Configuración] Error al actualizar configuración:', error.message);
    res.status(500).json({ error: 'Error al guardar configuración', detalle: error.message });
  }
});

module.exports = router;
