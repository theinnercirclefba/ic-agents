// Web Fixer agent, v1. READ-ONLY, no LLM. Crawls every URL in the sitemap and checks the things that quietly break SEO:
// status, redirects, canonical, noindex vs sitemap, title/description, H1, schema, og:image, speed, plus the second domain.
// Writes a daily note + status + state.json to OUT_DIR (the workflow commits them to the ic-brain vault). Alerts only when a count gets worse.
// Env: OUT_DIR, optional PAGESPEED_API_KEY, optional DISCORD_BOT_TOKEN (Dev-TIC, alerts only)
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.env.OUT_DIR || './out'; const SITE = 'https://theinnercirclefba.com'; const DEV_TIC = '1516535003196952656';
const today = new Date().toISOString().slice(0, 10); const now = new Date().toISOString();
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; IC-WebFixer/1.0)' };
const norm = s => (s || '').replace(/\/$/, '').toLowerCase();
const get = (h, re) => (h.match(re) || [])[1]?.replace(/&amp;/g, '&').trim();

const sm = await (await fetch(SITE + '/sitemap.xml', { headers: UA })).text();
const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const pages = [];
const queue = [...urls]; const worker = async () => {
  while (queue.length) {
    const u = queue.shift(); const t0 = Date.now();
    try {
      const r = await fetch(u, { redirect: 'manual', headers: UA }); const ms = Date.now() - t0; const loc = r.headers.get('location');
      if (r.status >= 300 && r.status < 400) { pages.push({ u, status: r.status, redirect: loc, ms }); continue; }
      const h = r.status === 200 ? await r.text() : '';
      const robots = (get(h, /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)/i) || '').toLowerCase();
      pages.push({
        u, status: r.status, ms, kb: Math.round(h.length / 1024),
        canonical: get(h, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)/i), noindex: /noindex/.test(robots),
        title: get(h, /<title>([\s\S]*?)<\/title>/i), desc: get(h, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i) || get(h, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description/i),
        h1: (h.match(/<h1[\s>]/gi) || []).length, ld: (h.match(/application\/ld\+json/g) || []).length, og: /property=["']og:image["']/.test(h),
        noalt: (h.match(/<img(?![^>]*\balt=)[^>]*>/g) || []).length,
      });
    } catch (e) { pages.push({ u, status: 0, err: e.message.slice(0, 60) }); }
  }
};
await Promise.all([worker(), worker(), worker(), worker()]);

const ok = pages.filter(p => p.status === 200);
const issues = {
  'Pages not returning 200': pages.filter(p => p.status !== 200).map(p => `${p.u.replace(SITE, '')} (${p.status}${p.redirect ? ' to ' + p.redirect : ''})`),
  'Wrong canonical (not itself)': ok.filter(p => !p.canonical || norm(p.canonical) !== norm(p.u)).map(p => `${p.u.replace(SITE, '') || '/'} -> ${(p.canonical || 'none').replace(SITE, '') || '/'}`),
  'noindex page listed in sitemap': ok.filter(p => p.noindex).map(p => p.u.replace(SITE, '')),
  'Missing title': ok.filter(p => !p.title).map(p => p.u.replace(SITE, '')),
  'Missing meta description': ok.filter(p => !p.desc).map(p => p.u.replace(SITE, '')),
  'Not exactly one H1': ok.filter(p => p.h1 !== 1).map(p => `${p.u.replace(SITE, '') || '/'} (${p.h1})`),
  'No structured data': ok.filter(p => p.ld === 0).map(p => p.u.replace(SITE, '')),
  'No og:image': ok.filter(p => !p.og).map(p => p.u.replace(SITE, '')),
  'Images without alt text': ok.filter(p => p.noalt > 0).map(p => `${p.u.replace(SITE, '')} (${p.noalt})`),
  'Slow (over 1.5s)': ok.filter(p => p.ms > 1500).map(p => `${p.u.replace(SITE, '')} (${p.ms}ms)`),
};
// duplicate titles
const byTitle = {}; ok.forEach(p => { if (p.title) (byTitle[p.title] ||= []).push(p.u); });
issues['Duplicate titles'] = Object.entries(byTitle).filter(([, a]) => a.length > 1).map(([t, a]) => `"${t.slice(0, 50)}" x${a.length}`);

// second domain + robots + llms
const extra = [];
for (const u of ['https://the-inner-circle.uk/', SITE + '/robots.txt', SITE + '/llms.txt', 'https://the-inner-circle.uk/llms.txt']) {
  try { const r = await fetch(u, { headers: UA, redirect: 'manual' }); extra.push(`${u} -> ${r.status}`); } catch (e) { extra.push(`${u} -> error`); }
}
// PageSpeed (free quota is tiny without a key, so this often says unavailable)
let psi = 'unavailable (no result)';
try {
  const k = process.env.PAGESPEED_API_KEY ? `&key=${process.env.PAGESPEED_API_KEY}` : '';
  const r = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(SITE + '/')}&strategy=mobile&category=performance${k}`, { signal: AbortSignal.timeout(60000) });
  if (r.ok) { const j = await r.json(); const a = j.lighthouseResult?.audits || {}; psi = `mobile score ${Math.round((j.lighthouseResult?.categories?.performance?.score || 0) * 100)} | LCP ${a['largest-contentful-paint']?.displayValue} | CLS ${a['cumulative-layout-shift']?.displayValue} | TBT ${a['total-blocking-time']?.displayValue}`; }
  else psi = `unavailable (HTTP ${r.status}${r.status === 429 ? ': needs a PAGESPEED_API_KEY' : ''})`;
} catch (e) { psi = 'unavailable (' + e.message.slice(0, 40) + ')'; }

// state + alerts (only when a count gets worse)
const sf = path.join(OUT, 'Agents', 'Web-Fixer', 'state.json'); let prev = {}; try { prev = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch {}
const counts = Object.fromEntries(Object.entries(issues).map(([k, v]) => [k, v.length]));
const worse = Object.entries(counts).filter(([k, n]) => prev[k] != null && n > prev[k]).map(([k, n]) => `${k}: ${prev[k]} -> ${n}`);
const alerts = [...worse]; if (!pages.length || ok.length < urls.length * 0.8) alerts.push(`Only ${ok.length} of ${urls.length} sitemap pages returned 200`);
const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] || 0; };

const L = ['---', 'agent: web-fixer', 'date: ' + today, 'alerts: ' + alerts.length, '---', `# Web Fixer - ${today}`, '', alerts.length ? `**${alerts.length} thing(s) got worse**\n${alerts.map(a => '- ' + a).join('\n')}` : '**All clear** - nothing got worse since the last crawl.', '',
  `Crawled **${urls.length}** sitemap URLs (${ok.length} returned 200). Median response ${med(ok.map(p => p.ms))} ms.`, '', '## Issue counts (target 0 for the first four)'];
for (const [k, v] of Object.entries(issues)) L.push(`- ${k}: **${v.length}**${prev[k] != null ? ` (was ${prev[k]})` : ''}`);
L.push('', '## Detail');
for (const [k, v] of Object.entries(issues)) if (v.length) L.push(`### ${k}`, ...v.slice(0, 15).map(x => '- ' + x), v.length > 15 ? `- ...and ${v.length - 15} more` : '');
L.push('', '## Other checks', ...extra.map(e => '- ' + e), `- PageSpeed (homepage, mobile): ${psi}`, '', '_Fixes are opened as pull requests; Lewis merges._');
fs.mkdirSync(path.join(OUT, 'Agents', 'Web-Fixer', 'daily'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'Agents', 'Web-Fixer', 'daily', today + '.md'), L.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'Agents', 'Web-Fixer', 'status.md'), `# Web Fixer - status\n\nLast run: ${now}\nAlerts: ${alerts.length}\n\nSee daily/${today}.md\n`);
fs.writeFileSync(sf, JSON.stringify(counts));
console.log(L.join('\n'));
if (alerts.length && process.env.DISCORD_BOT_TOKEN) {
  try { await fetch(`https://discord.com/api/v10/channels/${DEV_TIC}/messages`, { method: 'POST', headers: { Authorization: 'Bot ' + process.env.DISCORD_BOT_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ content: `Web Fixer ${today}: ${alerts.length} SEO thing(s) got worse\n` + alerts.map(a => '- ' + a).join('\n').slice(0, 1500) }) }); } catch {}
}
