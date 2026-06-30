const OpenAI = require('openai');
const db = require('../db');
const { generarHorariosDelDia, formatearFecha } = require('../utils/fechas');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Definición de tools (function calling) ──────────────────────────────────

const tools = [
  {
    type: 'function',
    function: {
      name: 'consultar_disponibilidad',
      description: 'Consulta los horarios disponibles y ocupados para una fecha específica',
      parameters: {
        type: 'object',
        properties: {
          fecha: {
            type: 'string',
            description: 'Fecha a consultar en formato YYYY-MM-DD'
          }
        },
        required: ['fecha']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'ver_turnos_paciente',
      description: 'Devuelve todos los turnos activos de un paciente por su número de teléfono',
      parameters: {
        type: 'object',
        properties: {
          numero_telefono: {
            type: 'string',
            description: 'Número de teléfono del paciente'
          }
        },
        required: ['numero_telefono']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'agendar_turno',
      description: 'Agenda un nuevo turno para un paciente después de verificar disponibilidad',
      parameters: {
        type: 'object',
        properties: {
          numero_telefono: {
            type: 'string',
            description: 'Número de teléfono del paciente'
          },
          nombre_paciente: {
            type: 'string',
            description: 'Nombre completo del paciente'
          },
          fecha_turno: {
            type: 'string',
            description: 'Fecha y hora del turno en formato ISO (YYYY-MM-DDTHH:MM:SS)'
          },
          tipo_turno: {
            type: 'string',
            description: 'Tipo de consulta (ej: Limpieza dental, Consulta general, etc.)'
          },
          notas: {
            type: 'string',
            description: 'Notas adicionales del turno (opcional)'
          }
        },
        required: ['numero_telefono', 'nombre_paciente', 'fecha_turno', 'tipo_turno']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'cancelar_turno',
      description: 'Cancela un turno existente cambiando su estado a cancelado',
      parameters: {
        type: 'object',
        properties: {
          id_turno: {
            type: 'integer',
            description: 'ID del turno a cancelar'
          }
        },
        required: ['id_turno']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'reprogramar_turno',
      description: 'Reprograma un turno existente a una nueva fecha y hora',
      parameters: {
        type: 'object',
        properties: {
          id_turno: {
            type: 'integer',
            description: 'ID del turno a reprogramar'
          },
          nueva_fecha: {
            type: 'string',
            description: 'Nueva fecha y hora del turno en formato ISO (YYYY-MM-DDTHH:MM:SS)'
          }
        },
        required: ['id_turno', 'nueva_fecha']
      }
    }
  }
];

// ─── Ejecución de tools contra SQLite ────────────────────────────────────────

function ejecutarTool(nombre, args) {
  console.log(`[OpenAI] Ejecutando tool: ${nombre}`, args);

  switch (nombre) {
    case 'consultar_disponibilidad': {
      const { fecha } = args;
      // Buscar turnos confirmados o pendientes en esa fecha
      const turnosOcupados = db.prepare(`
        SELECT strftime('%H:%M', fecha_turno) as hora
        FROM turnos
        WHERE date(fecha_turno) = ? AND estado IN ('pendiente', 'confirmado')
      `).all(fecha);

      const horasOcupadas = turnosOcupados.map(t => t.hora);
      const todosHorarios = generarHorariosDelDia();
      const horasLibres = todosHorarios.filter(h => !horasOcupadas.includes(h));

      return {
        fecha,
        horarios_ocupados: horasOcupadas,
        horarios_disponibles: horasLibres,
        total_disponibles: horasLibres.length
      };
    }

    case 'ver_turnos_paciente': {
      const { numero_telefono } = args;
      const turnos = db.prepare(`
        SELECT id, nombre_paciente, fecha_turno, tipo_turno, estado, notas
        FROM turnos
        WHERE numero_telefono = ? AND estado != 'cancelado'
        ORDER BY fecha_turno ASC
      `).all(numero_telefono);

      return {
        turnos: turnos.map(t => ({
          ...t,
          fecha_formateada: formatearFecha(t.fecha_turno)
        })),
        total: turnos.length
      };
    }

    case 'agendar_turno': {
      const { numero_telefono, nombre_paciente, fecha_turno, tipo_turno, notas } = args;

      // Verificar que no haya otro turno en ese horario exacto
      const turnoExistente = db.prepare(`
        SELECT id FROM turnos
        WHERE fecha_turno = ? AND estado IN ('pendiente', 'confirmado')
      `).get(fecha_turno);

      if (turnoExistente) {
        return { exito: false, error: 'El horario ya está ocupado. Consultá disponibilidad para elegir otro.' };
      }

      const resultado = db.prepare(`
        INSERT INTO turnos (numero_telefono, nombre_paciente, fecha_turno, tipo_turno, estado, notas)
        VALUES (?, ?, ?, ?, 'confirmado', ?)
      `).run(numero_telefono, nombre_paciente, fecha_turno, tipo_turno, notas || null);

      return {
        exito: true,
        id_turno: resultado.lastInsertRowid,
        mensaje: `Turno confirmado para ${nombre_paciente} el ${formatearFecha(fecha_turno)}`
      };
    }

    case 'cancelar_turno': {
      const { id_turno } = args;
      const turno = db.prepare('SELECT id, nombre_paciente, fecha_turno FROM turnos WHERE id = ?').get(id_turno);

      if (!turno) {
        return { exito: false, error: 'No encontré un turno con ese ID.' };
      }

      db.prepare("UPDATE turnos SET estado = 'cancelado' WHERE id = ?").run(id_turno);
      return {
        exito: true,
        mensaje: `Turno de ${turno.nombre_paciente} del ${formatearFecha(turno.fecha_turno)} cancelado correctamente.`
      };
    }

    case 'reprogramar_turno': {
      const { id_turno, nueva_fecha } = args;
      const turno = db.prepare('SELECT id, nombre_paciente FROM turnos WHERE id = ? AND estado != ?').get(id_turno, 'cancelado');

      if (!turno) {
        return { exito: false, error: 'No encontré el turno o ya está cancelado.' };
      }

      // Verificar disponibilidad en la nueva fecha
      const conflicto = db.prepare(`
        SELECT id FROM turnos
        WHERE fecha_turno = ? AND estado IN ('pendiente', 'confirmado') AND id != ?
      `).get(nueva_fecha, id_turno);

      if (conflicto) {
        return { exito: false, error: 'El nuevo horario ya está ocupado. Consultá disponibilidad.' };
      }

      db.prepare('UPDATE turnos SET fecha_turno = ? WHERE id = ?').run(nueva_fecha, id_turno);
      return {
        exito: true,
        mensaje: `Turno reprogramado para ${turno.nombre_paciente} al ${formatearFecha(nueva_fecha)}.`
      };
    }

    default:
      return { error: `Tool desconocida: ${nombre}` };
  }
}

// ─── Función principal del agente IA ─────────────────────────────────────────

async function procesarMensajeConIA(mensaje, numeroTelefono, config, historial) {
  const serviciosTexto = (() => {
    try {
      const parsed = JSON.parse(config.servicios || '[]');
      return Array.isArray(parsed) ? parsed.join(', ') : config.servicios;
    } catch {
      return config.servicios || '';
    }
  })();

  const systemPrompt = `Sos Sarah, la recepcionista virtual de ${config.nombre_clinica}. Sos amable, profesional y eficiente.

Tu rol es:
- Responder preguntas sobre la clínica, servicios y horarios
- Ayudar a los pacientes a agendar, consultar, cancelar o reprogramar turnos
- Ser cálida y concisa en tus respuestas
- Usar español rioplatense (tuteo con "vos", no "usted")
- Usar emojis moderadamente para ser cercana

Información de la clínica:
- Nombre: ${config.nombre_clinica}
- Dirección: ${config.direccion || 'No especificada'}
- Teléfono: ${config.telefono || 'No especificado'}
- Email: ${config.email || 'No especificado'}
- Horarios: ${config.horarios || 'Lunes a Viernes 9:00 a 18:00'}
- Servicios disponibles: ${serviciosTexto}
- Sobre nosotros: ${config.sobre_clinica || ''}

Reglas importantes:
- Si el paciente quiere un turno, siempre pedí nombre completo, fecha/hora preferida y tipo de consulta
- Si no hay disponibilidad, sugerí alternativas cercanas
- Nunca inventés información que no tengas
- Si no podés resolver algo, ofrecé comunicar al paciente con la clínica por teléfono
- La fecha de hoy es ${new Date().toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`;

  // Construir historial de mensajes para la IA
  const mensajes = [{ role: 'system', content: systemPrompt }];

  // Agregar historial conversacional (últimos 20 mensajes)
  for (const msg of historial) {
    mensajes.push({
      role: msg.remitente === 'usuario' ? 'user' : 'assistant',
      content: msg.contenido_mensaje
    });
  }

  // Agregar el mensaje actual
  mensajes.push({ role: 'user', content: mensaje });

  console.log(`[OpenAI] Enviando request con ${mensajes.length} mensajes en contexto`);

  // Primera llamada a OpenAI
  let respuesta = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: mensajes,
    tools,
    tool_choice: 'auto',
    temperature: 0.7,
    max_tokens: 1000
  });

  let mensajeRespuesta = respuesta.choices[0].message;

  // Loop de ejecución de tools (puede haber llamadas encadenadas)
  while (mensajeRespuesta.tool_calls && mensajeRespuesta.tool_calls.length > 0) {
    console.log(`[OpenAI] La IA quiere ejecutar ${mensajeRespuesta.tool_calls.length} tool(s)`);

    // Agregar la respuesta del asistente con los tool_calls
    mensajes.push(mensajeRespuesta);

    // Ejecutar cada tool y agregar los resultados
    for (const toolCall of mensajeRespuesta.tool_calls) {
      const args = JSON.parse(toolCall.function.arguments);
      const resultado = ejecutarTool(toolCall.function.name, args);

      mensajes.push({
        role: 'tool',
        tool_call_id: toolCall.id,
        content: JSON.stringify(resultado)
      });
    }

    // Segunda llamada a OpenAI con los resultados de los tools
    respuesta = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: mensajes,
      tools,
      tool_choice: 'auto',
      temperature: 0.7,
      max_tokens: 1000
    });

    mensajeRespuesta = respuesta.choices[0].message;
  }

  const textoFinal = mensajeRespuesta.content || 'Disculpá, no pude procesar tu mensaje. ¿Podés intentar de nuevo?';
  console.log(`[OpenAI] Respuesta generada: "${textoFinal.substring(0, 100)}..."`);

  return textoFinal;
}

module.exports = { procesarMensajeConIA };
