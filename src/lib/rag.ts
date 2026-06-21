import * as cheerio from 'cheerio';

interface ScrapedChunk {
  text: string;
  url: string;
  score: number;
}

async function fetchAndExtract(url: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    
    if (!res.ok) return '';
    const html = await res.text();
    
    const $ = cheerio.load(html);
    $('script, style, nav, footer, header, aside, .ad, .cookie-banner').remove();
    
    const paragraphs: string[] = [];
    $('p, h1, h2, h3, h4, h5, h6, li').each((_, el) => {
      const t = $(el).text().replace(/\s+/g, ' ').replace(/(cookie|accept|privacy|subscribe)/gi, '').trim();
      if (t.length > 50) paragraphs.push(t);
    });
    
    let text = paragraphs.join(' ').replace(/\s+/g, ' ').trim();
    return text.slice(0, 10000);
  } catch (error) {
    console.error(`Failed to fetch ${url}:`, error);
    return '';
  }
}

function chunkText(text: string, url: string): {text: string, url: string}[] {
  const words = text.split(' ');
  const chunks = [];
  const chunkSize = 400;
  const overlap = 50;
  
  for (let i = 0; i < words.length; i += (chunkSize - overlap)) {
    const chunk = words.slice(i, i + chunkSize).join(' ');
    if (chunk.length > 100) {
      chunks.push({ text: chunk, url });
    }
  }
  return chunks;
}

function rankChunks(chunks: {text: string, url: string}[], query: string): ScrapedChunk[] {
  const queryWords = query.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  
  const scored = chunks.map(chunk => {
    let score = 0;
    const chunkLower = chunk.text.toLowerCase();
    queryWords.forEach(word => {
      if (chunkLower.includes(word)) score += 1;
    });
    return { ...chunk, score };
  });
  
  return scored.sort((a, b) => b.score - a.score).slice(0, 5);
}

export async function runRAG(query: string): Promise<string> {
  try {
    const serperKey = process.env.SERPER_API_KEY;
    if (!serperKey) {
      console.warn('SERPER_API_KEY not configured, skipping RAG');
      return '';
    }

    const res = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': serperKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ q: query })
    });
    
    const searchResults = await res.json();
    if (!searchResults.organic || searchResults.organic.length === 0) return '';
    
    const urls = searchResults.organic.slice(0, 3).map((r: any) => r.link);
    
    const pages = await Promise.allSettled(
      urls.slice(0, 2).map((url: string) => fetchAndExtract(url))
    );
    
    let allChunks: {text: string, url: string}[] = [];
    
    pages.forEach((p, idx) => {
      if (p.status === 'fulfilled' && p.value) {
        allChunks = [...allChunks, ...chunkText(p.value, urls[idx])];
      }
    });
    
    if (allChunks.length === 0) return '';
    
    const topChunks = rankChunks(allChunks, query);
    
    let context = topChunks.map((c, i) => `SOURCE ${i + 1} (from ${c.url}):\n${c.text}`).join('\n\n');
    
    return context.slice(0, 4000);
  } catch (error) {
    console.error('RAG Pipeline Error:', error);
    return '';
  }
}
