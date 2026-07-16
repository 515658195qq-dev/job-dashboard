import axios from 'axios';
import * as cheerio from 'cheerio';
import { randomUUID } from 'crypto';
import type { Job } from './types';

export async function scrapeJobUrl(url: string): Promise<Job | null> {
  let html: string;
  try {
    const res = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      timeout: 12000,
    });
    html = res.data as string;
  } catch {
    return null;
  }

  const $ = cheerio.load(html);
  $('script, style, nav, footer, header, [class*="cookie"], [class*="banner"]').remove();

  const title =
    $('h1').first().text().trim() ||
    $('meta[property="og:title"]').attr('content') ||
    $('title').text().replace(/\s*[-|].*$/, '').trim() ||
    'Unknown Title';

  const company =
    $('[class*="company-name"], [class*="employer-name"], [data-company]').first().text().trim() ||
    $('meta[property="og:site_name"]').attr('content') ||
    (() => {
      try { return new URL(url).hostname.replace('www.', '').split('.')[0]; } catch { return 'Unknown Company'; }
    })();

  const location =
    $('[class*="location"]:not([class*="nav"])').first().text().trim().slice(0, 100) ||
    'United States';

  const salary =
    $('[class*="salary"], [class*="compensation"], [class*="pay-range"]').first().text().trim().slice(0, 100) ||
    null;

  const bodyText = $('body').text().replace(/\s+/g, ' ').trim();
  if (bodyText.length < 100) return null;

  return {
    id: randomUUID(),
    title: title.slice(0, 200),
    company: company.slice(0, 100),
    location: location.slice(0, 100),
    salary: salary ? salary.slice(0, 100) : null,
    url,
    description: bodyText.slice(0, 6000),
    source: 'manual',
    raw_data: null,
    created_at: new Date().toISOString(),
  };
}
