// test_webhook_live.js
// Simula un DM real de Instagram al webhook de producción
const crypto = require('crypto');

const SECRET = '9515ae2f0fdb80c9e5e8181428d8feb9';
const WEBHOOK_URL = 'https://settingfly.com/api/webhooks/instagram';

// Payload que Meta mandaría para un DM real
// IMPORTANTE: entry.id debe ser el Instagram Business Account ID de @guruweb.com.ar
// Lo obtenemos de la DB - pero lo simulamos con un ID conocido
const body = JSON.stringify({
  object: "instagram",
  entry: [
    {
      id: "17841457795032436", // Instagram Business ID de @guruweb.com.ar (ajustar si es diferente)
      messaging: [
        {
          sender: { id: "9999888877776666" },
          recipient: { id: "17841457795032436" },
          timestamp: Date.now(),
          message: {
            mid: `mid.test.${Date.now()}`,
            text: "Hola quiero info del servicio"
          }
        }
      ]
    }
  ]
});

const sig = 'sha256=' + crypto.createHmac('sha256', SECRET).update(body, 'utf8').digest('hex');

console.log('Enviando webhook de prueba a:', WEBHOOK_URL);
console.log('Body:', body);
console.log('Signature:', sig);

fetch(WEBHOOK_URL, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Hub-Signature-256': sig
  },
  body
}).then(r => r.json()).then(data => {
  console.log('Respuesta:', data);
}).catch(e => console.error('Error:', e));
