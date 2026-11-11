// Reputation and Citations agent, v1. READ-ONLY, no LLM. Weekly "are we findable?" tracker.
// Runs a fixed prompt set through a web search API, records where our domains rank (if at all) and which competitors and review sites
// own the results. Writes Agents/Reputation-and-Citations/{latest.md,daily/DATE.md,state.json} to OUT_DIR (the vault).
// Env: OUT_DIR, BRAVE_SEARCH_API_KEY (free tier ~2000 queries/month; without it the agent reports "needs a key" and exits cleanly).
// AI answer engines (ChatGPT, Perplexity, Gemini) are added when we have API keys for them; classic search is the baseline.
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.env.OUT_DIR || './out'; const KEY = process.env.BRAVE_SEARCH_API_KEY;
const today = new Date().toISOString().slice(0, 10);
const OURS = ['theinnercirclefba.com', 'the-inner-circle.uk'];
const COMPETITORS = ['profitsweep', 'allthingsarbitrage', 'livecops', 'aftermarketarbitrage', 'arbitrageclub', 'fulltimefba', 'sourcly', 'whop.com', 'ukfba', 'fbamastery'];
const REVIEW_SITES = ['trustpilot', 'reddit.com', 'youtube.com', 'entreresource', 'whopreviews', 'facebook.com', 'quora.com'];
const PROMPTS = [
  // brand
  'The Inner Circle FBA', 'Inner Circle FBA UK reviews', 'Lewis Hull Amazon FBA', 'theinnercirclefba.com',
  // category: community / leads
  'best UK Amazon FBA community', 'best UK Amazon FBA Discord', 'UK Amazon FBA mentorship', 'UK Amazon FBA leads service', 'UK online arbitrage leads',
  'UK Amazon A2A leads', 'Amazon FBA UK deal alerts discord', 'best Amazon FBA lead groups UK', 'is UK Amazon FBA worth it 2026',
  // tools
  'UK Amazon FBA profit calculator', 'Amazon UK FBA fee calculator', 'UK Amazon BSR sales estimator', 'Amazon UK catalogue scanner', 'Amazon UK ungate database',
  'UK Amazon repricer', 'Chrome extension Amazon UK profit',
  // questions
  'how to find profitable products Amazon UK online arbitrage', 'how much money do you need to start Amazon FBA UK', 'Amazon FBA UK Q4 2026 checklist',
  'Amazon UK FBA fees 2026', 'is Amazon retail arbitrage still worth it UK', 'how to get ungated Amazon UK', 'which UK retailers are best for Amazon arbitrage',
  'Amazon FBA UK wholesale suppliers', 'UK VAT for Amazon sellers online arbitrage',
];
if (!KEY) {
  const note = `---\nagent: reputation-and-citations\ndate: ${today}\nalerts: 0\n---\n# Reputation and Citations - ${today}\n\n**Not running yet:** needs a search API key (BRAVE_SEARCH_API_KEY, free tier). Prompt set is ready (${PROMPTS.length} prompts).\n`;
  fs.mkdirSync(path.join(OUT, 'Agents', 'Reputation-and-Citations'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'Agents', 'Reputation-and-Citations', 'status.md'), `# Reputation and Citations - status\n\nLast run: ${new Date().toISOString()}\nAlerts: 0\n\nWaiting for BRAVE_SEARCH_API_KEY.\n`);
  console.log(note); process.exit(0);
}
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const rows = [];
for (const q of PROMPTS) {
  let res = [];
  try {
    const r = await fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(q)}&country=gb&count=20`, { headers: { 'X-Subscription-Token': KEY, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
    if (r.status === 429) { await new Promise(x => setTimeout(x, 1500)); }
    if (r.ok) res = ((await r.json()).web?.results || []).map(x => x.url);
    else console.log('search HTTP', r.status, q);
  } catch (e) { console.log('search failed', q, e.message.slice(0, 50)); }
  const hosts = res.map(host); const rank = hosts.findIndex(h => OURS.some(o => h.endsWith(o)));
  rows.push({ q, n: res.length, rank: rank >= 0 ? rank + 1 : null, comp: [...new Set(res.filter(u => COMPETITORS.some(c => u.includes(c))).map(host))].slice(0, 3), rev: [...new Set(hosts.filter(h => REVIEW_SITES.some(s => h.includes(s))))].slice(0, 3), top: hosts.slice(0, 3) });
  await new Promise(x => setTimeout(x, 1100));   // free tier allows about 1 query a second
}
const answered = rows.filter(r => r.n > 0); const found = answered.filter(r => r.rank);
const sf = path.join(OUT, 'Agents', 'Reputation-and-Citations', 'state.json'); let prev = {}; try { prev = JSON.parse(fs.readFileSync(sf, 'utf8')); } catch {}
const alerts = []; if (prev.found != null && found.length < prev.found) alerts.push(`We now appear in ${found.length} tracked searches (was ${prev.found})`);
const L = ['---', 'agent: reputation-and-citations', 'date: ' + today, 'alerts: ' + alerts.length, '---', `# Reputation and Citations - ${today}`, '',
  alerts.length ? `**${alerts.length} thing(s) got worse**\n${alerts.map(a => '- ' + a).join('\n')}` : '**All clear** - nothing got worse.', '',
  `We appear in **${found.length} of ${answered.length}** tracked searches (UK results, top 20)${prev.found != null ? `; last run ${prev.found} of ${prev.answered}` : ''}.`, '', '| Search | Our rank | Competitors in results | Review/community sites | Top 3 results |', '|---|---|---|---|---|',
  ...rows.map(r => `| ${r.q} | ${r.rank ?? '-'} | ${r.comp.join(', ') || '-'} | ${r.rev.join(', ') || '-'} | ${r.top.join(', ')} |`), '',
  '_Classic web search only for now. AI answer engines (ChatGPT, Perplexity, Gemini) are added when API keys exist. Search results vary by location and time; trends matter more than single results._'];
fs.mkdirSync(path.join(OUT, 'Agents', 'Reputation-and-Citations', 'daily'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'Agents', 'Reputation-and-Citations', 'daily', today + '.md'), L.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'Agents', 'Reputation-and-Citations', 'latest.md'), L.join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'Agents', 'Reputation-and-Citations', 'status.md'), `# Reputation and Citations - status\n\nLast run: ${new Date().toISOString()}\nAlerts: ${alerts.length}\n\nSee daily/${today}.md\n`);
fs.writeFileSync(sf, JSON.stringify({ found: found.length, answered: answered.length, date: today }));
console.log(L.join('\n'));
