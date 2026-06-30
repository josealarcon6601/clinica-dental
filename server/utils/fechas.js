// Helpers de fecha en español para usar en todo el proyecto

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/**
 * Formatea una fecha ISO a string legible en español
 * Ejemplo: "2026-03-22T14:30:00" → "22 de marzo de 2026, 14:30"
 */
function formatearFecha(fecha) {
  if (!fecha) return 'Sin fecha';
  const d = new Date(fecha);
  const dia = d.getDate();
  const mes = MESES[d.getMonth()];
  const anio = d.getFullYear();
  const horas = String(d.getHours()).padStart(2, '0');
  const minutos = String(d.getMinutes()).padStart(2, '0');
  return `${dia} de ${mes} de ${anio}, ${horas}:${minutos}`;
}

/**
 * Formatea solo la hora de una fecha ISO
 * Ejemplo: "2026-03-22T14:30:00" → "14:30"
 */
function formatearHora(fecha) {
  if (!fecha) return '';
  const d = new Date(fecha);
  const horas = String(d.getHours()).padStart(2, '0');
  const minutos = String(d.getMinutes()).padStart(2, '0');
  return `${horas}:${minutos}`;
}

/**
 * Convierte una fecha a formato YYYY-MM-DD para comparar con SQLite
 */
function fechaAISO(fecha) {
  const d = new Date(fecha);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Genera todos los horarios disponibles en un día (9:00 a 18:00, cada 30 min)
 */
function generarHorariosDelDia() {
  const horarios = [];
  for (let hora = 9; hora < 18; hora++) {
    horarios.push(`${String(hora).padStart(2, '0')}:00`);
    horarios.push(`${String(hora).padStart(2, '0')}:30`);
  }
  return horarios;
}

/**
 * Formatea timestamp corto para logs y mensajes del dashboard
 * Ejemplo: "22 Mar, 14:30"
 */
function formatearTimestampCorto(fecha) {
  if (!fecha) return '';
  const d = new Date(fecha);
  const dia = d.getDate();
  const mes = MESES[d.getMonth()].slice(0, 3);
  const mesCapitalizado = mes.charAt(0).toUpperCase() + mes.slice(1);
  const horas = String(d.getHours()).padStart(2, '0');
  const minutos = String(d.getMinutes()).padStart(2, '0');
  return `${dia} ${mesCapitalizado}, ${horas}:${minutos}`;
}

module.exports = {
  formatearFecha,
  formatearHora,
  fechaAISO,
  generarHorariosDelDia,
  formatearTimestampCorto,
  MESES,
  DIAS
};
