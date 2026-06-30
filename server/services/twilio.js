/**
 * Genera una respuesta TwiML para Twilio WhatsApp
 * @param {string} mensaje - Texto a enviar al usuario
 * @returns {string} XML válido para TwiML
 */
function generarTwiML(mensaje) {
  // Escapar caracteres especiales XML
  const mensajeEscapado = mensaje
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message><Body>${mensajeEscapado}</Body></Message>
</Response>`;
}

module.exports = { generarTwiML };
