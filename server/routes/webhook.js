const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const db = require('../db');
const { procesarMensajeConIA } = require('../services/openai');
const { generarTwiML } = require('../services/twilio');

// Rate limiting: máx 30 requests por minuto por IP (protección básica)
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  keyGenerator: (req) => req.body?.From || req.ip,
  message: '<?xml version="1.0" encoding="UTF-8"?><Response><Message><Body>Demasiadas solicitudes. Por favor esperá un momento.</Body></Message></Response>',
  standardHeaders: true,
  legacyHeaders: false
});

// ─── POST /api/webhook/whatsapp ───────────────────────────────────────────────
router.post('/whatsapp', limiter, async (req, res) => {
  const timestamp = new Date().toISOString();

  try {
    // Twilio envía el body como application/x-www-form-urlencoded
    const mensajeTexto = req.body?.Body?.trim();
    const fromRaw = req.body?.From || '';

    // Limpiar prefijo "whatsapp:" del número
    const numeroTelefono = fromRaw.replace('whatsapp:', '');

    console.log(`[${timestamp}] Mensaje recibido de ${numeroTelefono}: "${mensajeTexto}"`);

    // Validar que tengamos los campos necesarios
    if (!mensajeTexto || !numeroTelefono) {
      console.warn(`[${timestamp}] Webhook recibido sin Body o From válidos`);
      res.setHeader('Content-Type', 'text/xml');
      return res.send(generarTwiML('Lo siento, no pude procesar tu mensaje.'));
    }

    // Guardar mensaje del usuario en la DB
    db.prepare(`
      INSERT INTO mensajes_whatsapp (numero_telefono, contenido_mensaje, remitente, tipo_mensaje)
      VALUES (?, ?, 'usuario', 'texto')
    `).run(numeroTelefono, mensajeTexto);

    // Obtener configuración de la clínica
    const config = db.prepare('SELECT * FROM configuracion_clinica LIMIT 1').get();

    // Obtener historial de los últimos 20 mensajes de este número para contexto
    const historial = db.prepare(`
      SELECT contenido_mensaje, remitente, recibido_en
      FROM mensajes_whatsapp
      WHERE numero_telefono = ?
      ORDER BY recibido_en DESC
      LIMIT 20
    `).all(numeroTelefono).reverse(); // Revertir para orden cronológico

    // Llamar al agente de IA
    const respuestaIA = await procesarMensajeConIA(mensajeTexto, numeroTelefono, config, historial);

    // Guardar respuesta de la IA
    db.prepare(`
      INSERT INTO mensajes_whatsapp (numero_telefono, contenido_mensaje, remitente, tipo_mensaje, procesado)
      VALUES (?, ?, 'asistente', 'texto', 1)
    `).run(numeroTelefono, respuestaIA);

    console.log(`[${timestamp}] Respuesta enviada a ${numeroTelefono}`);

    // Responder con TwiML
    res.setHeader('Content-Type', 'text/xml');
    res.send(generarTwiML(respuestaIA));

  } catch (error) {
    console.error(`[${timestamp}] Error en webhook:`, error.message, error.stack);

    // Intentar obtener teléfono de la clínica para el mensaje de error
    let telefonoClinica = '';
    try {
      const config = db.prepare('SELECT telefono FROM configuracion_clinica LIMIT 1').get();
      telefonoClinica = config?.telefono || '';
    } catch {}

    const mensajeError = telefonoClinica
      ? `Disculpá, estoy teniendo problemas técnicos. Intentá de nuevo en unos minutos o llamá al ${telefonoClinica}.`
      : 'Disculpá, estoy teniendo problemas técnicos. Intentá de nuevo en unos minutos.';

    res.setHeader('Content-Type', 'text/xml');
    res.send(generarTwiML(mensajeError));
  }
});

module.exports = router;
