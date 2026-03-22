import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";
import * as cheerio from "cheerio";

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || !url.includes("linkedin.com/in/")) {
      return NextResponse.json(
        { error: "Please provide a valid LinkedIn profile URL" },
        { status: 400 }
      );
    }

    // Launch a headless browser
    const browser = await puppeteer.launch({
      headless: true, // Use headless=true by default or 'new' in recent puppeteer versions
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-blink-features=AutomationControlled'
      ]
    });

    const page = await browser.newPage();
    
    // Set a realistic User-Agent to avoid immediate blocks
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    await page.setExtraHTTPHeaders({
      'Accept-Language': 'en-US,en;q=0.9',
    });

    // Go to the profile URL
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Wait a brief moment for dynamic content
    await new Promise(r => setTimeout(r, 2000));

    // Get the page HTML
    const html = await page.content();
    await browser.close();

    const $ = cheerio.load(html);
    
    // Extract metadata
    const title = $('title').text().trim();
    const description = $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '';
    
    // Attempt rudimentary extraction from DOM elements
    // LinkedIn obfuscates heavily, but sometimes basic classes stay or innerText is enough
    let fullText = title + "\n" + description + "\n";
    
    // Try to get body text, filtering out scripts and styles
    $('script, style, noscript, nav, iframe').remove();
    const bodyText = $('body').text()
      .replace(/\s+/g, ' ')
      .replace(/<[^>]*>?/gm, '');

    // Combine extracted text
    fullText += bodyText;

    // Send this large blob of text to the client
    // Our existing extractLinkedInProfile engine will parse this string
    return NextResponse.json({ text: fullText });

  } catch (error: any) {
    console.error("Scraping error:", error);
    return NextResponse.json(
      { error: "Failed to scrape LinkedIn profile. Ensure the URL is public or try again later.", details: error.message },
      { status: 500 }
    );
  }
}
