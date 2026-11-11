// Posts generated content. Instagram + Facebook go DIRECT through Meta's Graph API (same method as the laptop scripts' meta-direct);
// TikTok + YouTube (not Meta) go through upload-post. Never reposts a lead.
//   node post.mjs <dir>   Env: META_USER_TOKEN, META_IG_USER_ID, META_PAGE_ID, UPLOAD_POST_API_KEY, VAULT_DIR, POST_LIVE=1,
//                         and for photo posts: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, BUCKET_NAME
import fs from 'node:fs'; import path from 'node:path';
const dir = process.argv[2]; const V = process.env.VAULT_DIR || './vault'; const LIVE = process.env.POST_LIVE === '1';
const mf = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const kind = mf.kind; const isReel = kind === 'teardown';
const usedPath = path.join(V, 'Agents', 'Marketing', 'queue', 'used-leads.json');
const used = fs.existsSync(usedPath) ? JSON.parse(fs.readFileSync(usedPath, 'utf8')) : [];
for (const l of mf.leads) {
  if (used.includes(l.id)) { console.error('lead', l.id, 'already posted, refusing'); process.exit(2); }
  const age = (Date.now() - new Date(l.posted_at)) / 864e5;
  if (age < 3 || l.roi < 0.25 || l.roi > 1.5) { console.error('lead fails final gate, refusing'); process.exit(2); }
}
const age0 = Math.round((Date.now() - new Date(mf.leads[0].posted_at)) / 864e5);
const body = isReel
  ? `${mf.captions[0]}\n\nThis lead is ${age0} days old: prices move, so always check live before buying. Free Amazon UK lead every day, link in bio.`
  : `${mf.captions[0]}\n\nThese leads are ${age0}+ days old: prices move, so always check live before buying. Comment LEADS and we will send you a free sample.`;
const caption = `${body}\n\n${mf.hashtags}`.slice(0, 2150);
console.log('kind:', kind, '\ncaption:\n' + caption);
const files = isReel
  ? [path.join(dir, 'reel.mp4')]
  : fs.readdirSync(dir).filter(f => /^slide-\d+\.jpg$/.test(f)).sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6))).map(f => path.join(dir, f));
if (!files.length || !files.every(f => fs.existsSync(f))) { console.error('media missing'); process.exit(2); }
if (!LIVE) { console.log('DRY RUN (POST_LIVE not 1): not posting', files.length, 'file(s)'); process.exit(0); }

const GRAPH = 'https://graph.facebook.com/v21.0';
const tok = process.env.META_USER_TOKEN, igId = process.env.META_IG_USER_ID, pageId = process.env.META_PAGE_ID;
const graph = async (method, p, params = {}, token = tok) => {
  const url = `${GRAPH}/${p}`; const q = new URLSearchParams({ ...params, access_token: token });
  const res = method === 'GET' ? await fetch(`${url}?${q}`) : await fetch(url, { method, body: q });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || j.error) throw new Error(`Graph ${method} ${p}: ${j.error?.message || res.status}`);
  return j;
};
const waitFinished = async id => {
  for (let i = 0; i < 60; i++) {
    const { status_code: s } = await graph('GET', id, { fields: 'status_code' });
    if (s === 'FINISHED') return;
    if (s === 'ERROR' || s === 'EXPIRED') throw new Error('IG processing ' + s);
    await new Promise(r => setTimeout(r, 5000));
  }
  throw new Error('IG processing timed out');
};
const upBin = async (uri, file, token) => {
  const buf = fs.readFileSync(file);
  const r = await fetch(uri, { method: 'POST', headers: { Authorization: `OAuth ${token}`, offset: '0', file_size: String(buf.length) }, body: buf });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false || j.error) throw new Error('upload failed ' + JSON.stringify(j).slice(0, 200));
};
const results = [];
const attempt = async (name, fn) => {
  try { const r = await fn(); results.push({ platform: name, ok: true, ...r }); console.log(name, 'OK', JSON.stringify(r)); }
  catch (e) { results.push({ platform: name, ok: false, error: e.message }); console.log(name, 'FAILED', e.message); }
};

// ---- public URLs for photos (Instagram needs URLs): Tigris presigned
const urls = [];
if (!isReel) {
  const { S3Client, PutObjectCommand, GetObjectCommand } = await import('@aws-sdk/client-s3');
  const { getSignedUrl } = await import('@aws-sdk/s3-request-presigner');
  const s3 = new S3Client({ region: 'auto', endpoint: process.env.AWS_ENDPOINT_URL_S3 });
  for (const f of files) {
    const Key = `social/${path.basename(dir)}/${path.basename(f)}`;
    await s3.send(new PutObjectCommand({ Bucket: process.env.BUCKET_NAME, Key, Body: fs.readFileSync(f), ContentType: 'image/jpeg' }));
    urls.push(await getSignedUrl(s3, new GetObjectCommand({ Bucket: process.env.BUCKET_NAME, Key }), { expiresIn: 7200 }));
  }
}

// ---- Instagram (direct)
await attempt('instagram', async () => {
  if (isReel) {
    const { id: cid, uri } = await graph('POST', `${igId}/media`, { media_type: 'REELS', upload_type: 'resumable', caption, share_to_feed: 'true', thumb_offset: '4000' });
    await upBin(uri || `https://rupload.facebook.com/ig-api-upload/v21.0/${cid}`, files[0], tok);
    await waitFinished(cid);
    const { id } = await graph('POST', `${igId}/media_publish`, { creation_id: cid });
    const { permalink } = await graph('GET', id, { fields: 'permalink' });
    return { url: permalink };
  }
  const kids = [];
  for (const u of urls) kids.push((await graph('POST', `${igId}/media`, { image_url: u, is_carousel_item: 'true' })).id);
  for (const k of kids) await waitFinished(k);
  const { id: cid } = await graph('POST', `${igId}/media`, { media_type: 'CAROUSEL', children: kids.join(','), caption });
  await waitFinished(cid);
  const { id } = await graph('POST', `${igId}/media_publish`, { creation_id: cid });
  const { permalink } = await graph('GET', id, { fields: 'permalink' });
  return { url: permalink };
});

// ---- Facebook Page (direct)
await attempt('facebook', async () => {
  const { access_token: pt } = await graph('GET', pageId, { fields: 'access_token' });
  if (isReel) {
    const { video_id: vid, upload_url } = await graph('POST', `${pageId}/video_reels`, { upload_phase: 'start' }, pt);
    await upBin(upload_url || `https://rupload.facebook.com/video-upload/v21.0/${vid}`, files[0], pt);
    await graph('POST', `${pageId}/video_reels`, { upload_phase: 'finish', video_id: vid, video_state: 'PUBLISHED', description: caption }, pt);
    return { url: `https://www.facebook.com/reel/${vid}` };
  }
  const ids = [];
  for (const u of urls) ids.push((await graph('POST', `${pageId}/photos`, { url: u, published: 'false' }, pt)).id);
  const p = { message: caption };
  ids.forEach((id, i) => { p[`attached_media[${i}]`] = JSON.stringify({ media_fbid: id }); });
  const r = await graph('POST', `${pageId}/feed`, p, pt);
  return { url: `https://www.facebook.com/${r.id}` };
});

// ---- TikTok (+ YouTube for reels) via upload-post
await attempt(isReel ? 'tiktok+youtube' : 'tiktok', async () => {
  const key = process.env.UPLOAD_POST_API_KEY; if (!key) throw new Error('UPLOAD_POST_API_KEY missing');
  const fd = new FormData(); fd.append('user', 'TheInnerCircle');
  if (isReel) {
    ['tiktok', 'youtube'].forEach(p => fd.append('platform[]', p));
    fd.append('video', new Blob([fs.readFileSync(files[0])], { type: 'video/mp4' }), 'teardown.mp4');
    fd.append('title', caption); fd.append('description', caption); fd.append('tiktok_title', caption);
    fd.append('youtube_title', `${mf.captions[1]} #shorts`.slice(0, 95)); fd.append('youtube_description', caption);
    fd.append('privacyStatus', 'public'); fd.append('categoryId', '22'); fd.append('selfDeclaredMadeForKids', 'false');
    fd.append('privacy_level', 'PUBLIC_TO_EVERYONE'); fd.append('post_mode', 'DIRECT_POST'); fd.append('thumb_offset', '4000'); fd.append('cover_timestamp', '4000');
    const r = await fetch('https://api.upload-post.com/api/upload', { method: 'POST', headers: { Authorization: `Apikey ${key}` }, body: fd });
    const t = await r.text(); if (!r.ok) throw new Error(r.status + ' ' + t.slice(0, 200));
    return { request: JSON.parse(t).request_id };
  }
  fd.append('platform[]', 'tiktok');
  files.forEach(f => fd.append('photos[]', new Blob([fs.readFileSync(f)], { type: 'image/jpeg' }), path.basename(f)));
  fd.append('title', caption.slice(0, 90)); fd.append('description', caption); fd.append('tiktok_title', caption.slice(0, 90));
  fd.append('privacy_level', 'PUBLIC_TO_EVERYONE'); fd.append('post_mode', 'DIRECT_POST'); fd.append('auto_add_music', 'true');
  const r = await fetch('https://api.upload-post.com/api/upload_photos', { method: 'POST', headers: { Authorization: `Apikey ${key}` }, body: fd });
  const t = await r.text(); if (!r.ok) throw new Error(r.status + ' ' + t.slice(0, 200));
  return { request: JSON.parse(t).request_id };
});

fs.writeFileSync(path.join(dir, 'post-result.json'), JSON.stringify({ at: new Date().toISOString(), kind, results }));
const metaOk = results.some(r => r.ok && (r.platform === 'instagram' || r.platform === 'facebook'));
if (metaOk) { fs.mkdirSync(path.dirname(usedPath), { recursive: true }); fs.writeFileSync(usedPath, JSON.stringify([...used, ...mf.leads.map(l => l.id)].slice(-500))); }
process.exit(results.every(r => r.ok) || metaOk ? 0 : 1);
