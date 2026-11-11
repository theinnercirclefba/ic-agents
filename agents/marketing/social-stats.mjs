// Social stats collector. READ-ONLY on our own accounts (Instagram Graph insights, YouTube Data API). No LLM.
// Writes a dated snapshot + a latest summary into the vault so we can see what actually earns reach, saves, shares and comments.
// Env: META_USER_TOKEN, META_IG_USER_ID, YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN, OUT_DIR (vault dir). Local runs fall back to ~/.claude/.secrets.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const sec = (env, file) => process.env[env] || (() => { try { return fs.readFileSync(path.join(os.homedir(), '.claude/.secrets', file), 'utf8').trim(); } catch { return ''; } })();
const OUT = process.env.OUT_DIR || './out'; const today = new Date().toISOString().slice(0, 10);
const med = a => { const s = a.filter(x => x != null).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const sum = a => a.reduce((x, y) => x + (y || 0), 0);
const out = { date: today, instagram: null, youtube: null, errors: [] };

// ---- Instagram
try {
  const tok = sec('META_USER_TOKEN', 'meta-user-token'), ig = sec('META_IG_USER_ID', 'meta-ig-user-id');
  const g = async p => (await fetch('https://graph.facebook.com/v21.0/' + p + (p.includes('?') ? '&' : '?') + 'access_token=' + tok, { signal: AbortSignal.timeout(30000) })).json();
  const acct = await g(ig + '?fields=username,followers_count,media_count');
  if (acct.error) throw new Error('ig account: ' + acct.error.message);
  const m = await g(ig + '/media?fields=id,media_product_type,media_type,timestamp,like_count,comments_count,caption,permalink&limit=50');
  const posts = [];
  for (const x of m.data || []) {
    const ins = await g(x.id + '/insights?metric=reach,saved,shares,views'); const v = {};
    (ins.data || []).forEach(i => v[i.name] = i.values?.[0]?.value);
    posts.push({ id: x.id, date: x.timestamp?.slice(0, 10), format: (x.media_product_type || '') + '/' + (x.media_type || ''), likes: x.like_count || 0, comments: x.comments_count || 0, reach: v.reach ?? null, views: v.views ?? null, saves: v.saved ?? null, shares: v.shares ?? null, hook: (x.caption || '').split('\n')[0].slice(0, 60), url: x.permalink });
  }
  out.instagram = { username: acct.username, followers: acct.followers_count, posts };
} catch (e) { out.errors.push(String(e.message).replace(/access_token=[^&\s]+/g, '')); }

// ---- YouTube (Data API: public stats of our own uploads)
try {
  const id = sec('YT_CLIENT_ID', 'youtube-oauth-client-id'), cs = sec('YT_CLIENT_SECRET', 'youtube-oauth-client-secret'), rt = sec('YT_REFRESH_TOKEN', 'youtube-refresh-token');
  if (id && cs && rt) {
    const tr = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: id, client_secret: cs, refresh_token: rt, grant_type: 'refresh_token' }) })).json();
    if (!tr.access_token) throw new Error('youtube token: ' + (tr.error_description || tr.error));
    const H = { Authorization: 'Bearer ' + tr.access_token };
    const ch = await (await fetch('https://www.googleapis.com/youtube/v3/channels?part=contentDetails,statistics&mine=true', { headers: H })).json();
    const c = ch.items?.[0]; if (!c) throw new Error('youtube: no channel (' + JSON.stringify(ch.error || {}).slice(0, 120) + ')');
    const up = c.contentDetails.relatedPlaylists.uploads;
    const pl = await (await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${up}`, { headers: H })).json();
    const ids = (pl.items || []).map(i => i.contentDetails.videoId).join(',');
    const vs = ids ? await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${ids}`, { headers: H })).json() : { items: [] };
    out.youtube = { subscribers: Number(c.statistics.subscriberCount), videos: (vs.items || []).map(v => ({ id: v.id, date: v.snippet.publishedAt.slice(0, 10), title: v.snippet.title.slice(0, 60), views: Number(v.statistics.viewCount || 0), likes: Number(v.statistics.likeCount || 0), comments: Number(v.statistics.commentCount || 0) })) };
  } else out.errors.push('youtube: credentials not set');
} catch (e) { out.errors.push(String(e.message)); }

// ---- write
const snapDir = path.join(OUT, 'Agents', 'Marketing', 'social', 'snapshots'); fs.mkdirSync(snapDir, { recursive: true });
fs.writeFileSync(path.join(snapDir, today + '.json'), JSON.stringify(out));
const L = ['---', 'type: social-stats', 'date: ' + today, '---', '# Social stats - ' + today, ''];
if (out.instagram) {
  const p = out.instagram.posts, last7 = p.filter(x => (Date.now() - new Date(x.date)) / 864e5 <= 7);
  L.push(`## Instagram @${out.instagram.username}: ${out.instagram.followers} followers`, `- Last ${p.length} posts: median reach ${med(p.map(x => x.reach))}, median views ${med(p.map(x => x.views))}; total saves ${sum(p.map(x => x.saves))}, shares ${sum(p.map(x => x.shares))}, comments ${sum(p.map(x => x.comments))}`,
    `- Last 7 days: ${last7.length} posts, reach ${sum(last7.map(x => x.reach))}, saves ${sum(last7.map(x => x.saves))}, shares ${sum(last7.map(x => x.shares))}, comments ${sum(last7.map(x => x.comments))}`, '', '### By format (all fetched posts)');
  const by = {}; p.forEach(x => (by[x.format] ||= []).push(x));
  for (const [f, a] of Object.entries(by)) L.push(`- ${f}: ${a.length} posts, median reach ${med(a.map(x => x.reach))}, saves ${sum(a.map(x => x.saves))}, shares ${sum(a.map(x => x.shares))}, comments ${sum(a.map(x => x.comments))}`);
  L.push('', '### By opening line (hook), top 5 by reach');
  const byH = {}; p.forEach(x => (byH[x.hook] ||= []).push(x.reach || 0));
  Object.entries(byH).map(([h, r]) => [h, r.length, med(r)]).sort((a, b) => b[2] - a[2]).slice(0, 5).forEach(([h, n, r]) => L.push(`- "${h}" x${n}: median reach ${r}`));
}
if (out.youtube) { const v = out.youtube.videos; L.push('', `## YouTube: ${out.youtube.subscribers} subscribers`, `- Last ${v.length} uploads: median views ${med(v.map(x => x.views))}, total likes ${sum(v.map(x => x.likes))}, comments ${sum(v.map(x => x.comments))}`); }
if (out.errors.length) L.push('', '## Could not collect', ...out.errors.map(e => '- ' + e));
fs.writeFileSync(path.join(OUT, 'Agents', 'Marketing', 'social', 'latest.md'), L.join('\n') + '\n');
console.log(L.join('\n')); process.exit(out.errors.some(e => /ig account|token/.test(e)) ? 2 : 0);
