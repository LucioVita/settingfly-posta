const crypto = require('crypto');

const SECRET = '9515ae2f0fdb80c9e5e8181428d8feb9';
const WEBHOOK_URL = 'https://settingfly.com/api/webhooks/instagram';
const IG_BUSINESS_ID = '17841457795032436'; // ID real de @guruweb.com.ar

const body = JSON.stringify({
  object: "instagram",
  entry: [{
    id: IG_BUSINESS_ID,
    messaging: [{
      sender: { id: "9999888877776666" },
      recipient: { id: IG_BUSINESS_ID },
      timestamp: Date.now(),
      message: {
        mid: `mid.test.${Date.now()}`,
        text: "Hola quiero info del servicio"
      }
    }]
  }]
});

const sig = 'sha256=' + crypto.createHmac('sha256', SECRET).update(body, 'utf8').digest('hex');

console.log('Enviando webhook simulado...');

fetch(WEBHOOK_URL, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Hub-Signature-256': sig },
  body
}).then(r => r.json()).then(data => {
  console.log('Respuesta:', JSON.stringify(data));
  console.log('\nAhora revisá: https://settingfly.com/api/debug/igaccount');
  console.log('convCount debería ser 1 (espera 5 segundos para que procese)');
}).catch(e => console.error('Error:', e.message));
