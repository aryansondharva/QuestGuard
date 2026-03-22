const puppeteer = require('puppeteer');
const cheerio = require('cheerio');

async function test() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
  await page.goto('https://www.google.com/search?q=site:linkedin.com/in/aryan-sondharva');
  
  const text = await page.evaluate(() => document.body.innerText);
  console.log(text.substring(0, 500));
  await browser.close();
}
test();
