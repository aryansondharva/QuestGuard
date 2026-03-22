const fetch = require('node-fetch');

async function test() {
  const r = await fetch('https://www.linkedin.com/in/williamhgates/', {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  });
  const t = await r.text();
  const match = t.match(/<meta property="og:description" content="(.*?)"/i);
  console.log(match ? match[1] : 'No description found');
  const titleMatch = t.match(/<title>(.*?)<\/title>/);
  console.log(titleMatch ? titleMatch[1] : 'No title found');
}
test();
