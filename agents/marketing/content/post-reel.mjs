// Posts the rendered teardown reel through upload-post (same service/account as the laptop scripts). Never reposts a lead.
//   node post-reel.mjs <dir-with-reel.mp4-and-manifest.json>      Env: UPLOAD_POST_API_KEY, VAULT_DIR, POST_LIVE=1 (otherwise dry run)
import fs from 'node:fs'; import path from 'node:path';
const dir = process.argv[2]; const V = process.env.VAULT_DIR || './vault';
const mf = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8')); const mp4 = path.join(dir, 'reel.mp4');
if (!fs.existsSync(mp4)) { console.error('no reel.mp4, nothing to post'); process.exit(2); }
const usedPath = path.join(V, 'Agents', 'Marketing', 'queue', 'used-leads.json');
const used = fs.existsSync(usedPath) ? JSON.parse(fs.readFileSync(usedPath, 'utf8')) : [];
const lead = mf.leads[0];
if (used.includes(lead.id)) { console.error('lead already posted, refusing'); process.exit(2); }
const age = Math.round((Date.now() - new Date(lead.posted_at)) / 864e5);
if (age < 3 || lead.roi < 0.25 || lead.roi > 1.5) { console.error('lead fails final gate, refusing'); process.exit(2); }
const body = `${mf.captions[0]}\n\nThis lead is ${age} days old: prices move, so always check live before buying. Free Amazon UK lead every day, link in bio.`;
const tags = mf.hashtags;
const cap = { title: `${body}\n\n${tags}`.slice(0, 2150), yt: `${mf.captions[1]} #shorts`.slice(0, 95), fb: `${mf.captions[0]}`.slice(0, 250) };
console.log('caption:\n' + cap.title);
if (process.env.POST_LIVE !== '1') { console.log('DRY RUN (POST_LIVE not set): not posting'); process.exit(0); }
const key = process.env.UPLOAD_POST_API_KEY; if (!key) { console.error('UPLOAD_POST_API_KEY missing'); process.exit(1); }
const fd = new FormData();
fd.append('user', 'TheInnerCircle');
for (const p of ['instagram', 'tiktok', 'youtube', 'facebook']) fd.append('platform[]', p);
fd.append('video', new Blob([fs.readFileSync(mp4)], { type: 'video/mp4' }), 'teardown.mp4');
fd.append('title', cap.title); fd.append('description', cap.title);
fd.append('instagram_title', cap.title); fd.append('tiktok_title', cap.title.slice(0, 2150)); fd.append('youtube_title', cap.yt); fd.append('youtube_description', cap.title); fd.append('facebook_title', cap.fb);
fd.append('privacyStatus', 'public'); fd.append('categoryId', '22'); fd.append('selfDeclaredMadeForKids', 'false');
fd.append('privacy_level', 'PUBLIC_TO_EVERYONE'); fd.append('post_mode', 'DIRECT_POST');
fd.append('thumb_offset', '5000'); fd.append('cover_timestamp', '5000');
const r = await fetch('https://api.upload-post.com/api/upload', { method: 'POST', headers: { Authorization: `Apikey ${key}` }, body: fd });
const txt = await r.text(); console.log('upload-post', r.status, txt.slice(0, 600));
fs.writeFileSync(path.join(dir, 'post-result.json'), JSON.stringify({ at: new Date().toISOString(), status: r.status, body: txt.slice(0, 2000), lead: lead.id }));
if (r.ok) { fs.mkdirSync(path.dirname(usedPath), { recursive: true }); fs.writeFileSync(usedPath, JSON.stringify([...used, lead.id].slice(-500))); }
process.exit(r.ok ? 0 : 1);
