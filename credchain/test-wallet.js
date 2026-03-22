const fetch = require('node-fetch');

async function test() {
  try {
    const r = await fetch('http://localhost:3000/api/verify/wallet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address: 'vitalik.eth', persona: 'student' })
    });
    const d = await r.json();
    console.log(JSON.stringify(d, null, 2));
  } catch (e) {
    console.error(e);
  }
}
test();
