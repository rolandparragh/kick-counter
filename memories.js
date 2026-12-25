'use strict';
/* Animal album, night sky, photos and the keepsake book. */
const met = () => { const a = age(today()); const w = S.birth ? 41 : a ? a.w : 0; return SIZES.filter(x => x[0] <= w); };
Object.assign(SCREENS, {
  album: t => { const m = met().length; return `${subTop(t.album)}<p class="note">${t.albumInfo(m, SIZES.length)}</p><div class="animals">${SIZES.map((x, i) => `<figure class="${i < m ? '' : 'later'}"><img src="img/size/${x[1]}.webp" alt=""><figcaption>${i < m ? x[S.lang === 'hu' ? 3 : 2].replace(/^an? /, '') : '?'}<small>${t.fromWeek(x[0])}</small></figcaption></figure>`).join('')}</div>`; },
  sky: t => `${subTop(t.sky(esc(S.baby)))}<div class="skybox"><canvas id="sky" class="canvas" width="1080" height="1400" role="img" aria-label="${t.skyInfo(S.kicks.length)}"></canvas>${lastKick() ? `<i class="newest" style="left:${starAt(lastKick()).x / 10.8}%;top:${starAt(lastKick()).y / 14}%"></i>` : ''}</div><p class="note">${t.skyText}</p><button class="sec" data-a="skyShare">${t.keepShare}</button>`,
  photos: t => `${subTop(t.photos)}<p class="note">${t.photosInfo}</p><button class="cta" data-a="photoAdd">${t.photoAdd}</button><input id="photo" type="file" accept="image/*" multiple hidden><div class="animals photos" id="shots"></div>`
});
const picture = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const fonts = () => Promise.all([document.fonts.load('700 60px Baloo', 'aő'), document.fonts.load('800 40px Nunito', 'aő'), document.fonts.load('500 40px Nunito', 'aő')]).catch(() => {});
const toBlob = (c, type, q) => new Promise(ok => c.toBlob(ok, type, q));

/* ---------- sky: each kick has its own fixed place ---------- */
function random(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function starAt(k) { const r = random(k.t / 1000 | 0); return { x: 40 + r() * 1000, y: 150 + r() * 780, r }; }
async function paintSky(c) {
  if (!c) return; const x = c.getContext('2d'), W = c.width, H = c.height, now = today(), [baby] = await Promise.all([picture('img/asleep.webp'), fonts()]);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#14152f'); g.addColorStop(.6, '#33285a'); g.addColorStop(1, '#8a5578'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (const k of S.kicks) {
    const { x: px, y: py, r } = starAt(k), gold = k.at.startsWith(now), size = [3, 4.5, 7][(k.s || 2) - 1] * (.7 + r() * .6) * (gold ? 1.7 : 1);
    x.fillStyle = gold ? '#ffd98a' : `rgba(255,250,235,${.55 + r() * .45})`; x.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? size * .42 : size * 1.7; x[i ? 'lineTo' : 'moveTo'](px + Math.cos(a) * d, py + Math.sin(a) * d); } x.fill();
  }
  if (baby) x.drawImage(baby, W / 2 - 330, H - 470, 660, 451);
  x.textAlign = 'center'; x.fillStyle = '#fff4e6'; x.font = '700 62px Baloo, sans-serif'; x.fillText(T().sky(S.baby), W / 2, 100, W - 80);
}

/* ---------- photos, kept in a separate store because they are large ---------- */
const store = (mode, f) => new Promise((ok, no) => {
  const o = indexedDB.open('kick-counter-photos', 1); o.onupgradeneeded = () => o.result.createObjectStore('photos', { keyPath: 'id' }); o.onerror = () => no(o.error);
  o.onsuccess = () => { const db = o.result, tx = db.transaction('photos', mode), q = f(tx.objectStore('photos')); tx.oncomplete = () => { db.close(); ok(q.result); }; tx.onerror = tx.onabort = () => { db.close(); no(tx.error); }; };
});
const photos = async () => { try { return (await store('readonly', s => s.getAll())).sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : a.id - b.id); } catch { return []; } };
const photoFile = p => new File([p.data], `photo-${p.day}-${p.id}.jpg`, { type: 'image/jpeg' });
let links = [];
async function showPhotos() {
  const all = await photos(), box = $('shots'); if (!box) return;
  links.forEach(URL.revokeObjectURL); links = [];
  box.innerHTML = all.map(p => { const u = URL.createObjectURL(photoFile(p)); links.push(u); const a = age(p.day); return `<figure><img src="${u}" alt=""><figcaption>${dateText(p.day, SMALL)}${a && !afterBirth(p.day) ? `<small>${T().weekTitle(a.w)}</small>` : ''}<button data-a="photoDel" data-id="${p.id}">${T().del}</button></figcaption></figure>`; }).join('') || `<p class="note">${T().photoNone}</p>`;
  if (all.length) box.insertAdjacentHTML('beforeend', `<button class="sec wide" data-a="photoSave">${T().photoSave}</button>`);
}
document.addEventListener('change', async e => {
  if (e.target.id !== 'photo') return;
  const files = [...e.target.files]; e.target.value = '';
  for (const f of files) {
    const u = URL.createObjectURL(f), i = await picture(u); URL.revokeObjectURL(u);
    try {
      const k = Math.min(1, 1400 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      const named = f.name.match(/^photo-(\d{4}-\d\d-\d\d)-/), taken = new Date(f.lastModified), day = named ? named[1] : iso(taken) <= today() ? iso(taken) : today(), data = await (await toBlob(c, 'image/jpeg', .84)).arrayBuffer(), have = await photos();
      await store('readwrite', s => s.put({ id: nextId(have), day, data }));
    } catch { toast(T().photoFail); }
  }
  showPhotos();
});

/* ---------- a small PDF writer: one JPEG per page ---------- */
function makePdf(pages, w, h) {
  const enc = new TextEncoder(), parts = [], at = []; let n = 0;
  const add = p => { const b = typeof p === 'string' ? enc.encode(p) : p; parts.push(b); n += b.length; }, obj = (i, ...body) => { at[i] = n; add(`${i} 0 obj\n`); body.forEach(add); add('\nendobj\n'); };
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  pages.forEach((jpg, i) => { const a = 3 + i * 3, draw = 'q 595 0 0 842 0 0 cm /I Do Q';
    obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`);
    obj(a + 1, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream');
    obj(a + 2, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`); });
  const start = n, count = 3 + pages.length * 3;
  add(`xref\n0 ${count}\n0000000000 65535 f \n${Array.from({ length: count - 1 }, (_, i) => `${String(at[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${count}/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
async function makeBook() {
  await fonts();
  const t = T(), W = 1240, H = 1754, c = document.createElement('canvas'), x = c.getContext('2d'), pages = []; c.width = W; c.height = H;
  const fresh = (a = '#fff3f1', b = '#def6f4') => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#123a40'; x.textAlign = 'center'; };
  const done = async () => pages.push(new Uint8Array(await (await toBlob(c, 'image/jpeg', .86)).arrayBuffer()));
  const say = (s, y, size, font = 'Baloo', weight = 700) => { do x.font = `${weight} ${size}px ${font}, sans-serif`; while (x.measureText(s).width > W - 160 && (size -= 4) > 20); x.fillText(s, W / 2, y); };
  const wrap = (s, width) => s.split('\n').flatMap(p => { const out = []; let l = ''; for (let word of p.split(' ')) { while (x.measureText(word).width > width) { let k = word.length; while (k > 1 && x.measureText(word.slice(0, k)).width > width) k--; if (l) { out.push(l); l = ''; } out.push(word.slice(0, k)); word = word.slice(k); } const n = l ? l + ' ' + word : word; if (x.measureText(n).width > width && l) { out.push(l); l = word; } else l = n; } out.push(l); return out; });
  async function text(title, items) { // items: [heading, body]
    if (!items.length) return;
    let y = 0; const top = () => { fresh(); say(title, 150, 70); y = 250; x.textAlign = 'left'; };
    top();
    for (const [h, b] of items) {
      x.font = '500 34px Nunito, sans-serif'; const ls = b ? wrap(b, W - 240) : [];
      if (y > 300 && y + 60 + Math.min(ls.length, 4) * 48 > H - 100) { await done(); top(); }
      x.fillStyle = '#0a7f88'; x.font = '700 38px Baloo, sans-serif'; x.fillText(h, 120, y, W - 240); y += 52; x.fillStyle = '#123a40';
      for (const l of ls) { if (y > H - 90) { await done(); top(); } x.font = '500 34px Nunito, sans-serif'; x.fillText(l, 120, y); y += 48; }
      y += 34;
    }
    await done();
  }
  const [bundle, awake] = await Promise.all([picture('img/kick.webp'), picture('img/awake.webp')]);
  fresh('#ffdfe0', '#a5ecea'); say(t.bookTitle(S.baby), 300, 110); if (bundle) x.drawImage(bundle, W / 2 - 300, 420, 600, 1000);
  say(S.birth ? dateText(S.birth.day, LONG) : dateText(today(), LONG), 1580, 52, 'Nunito', 800); if (S.birth && (S.birth.g || S.birth.cm)) say([S.birth.time, S.birth.g && `${S.birth.g} g`, S.birth.cm && `${S.birth.cm} cm`].filter(Boolean).join('  ·  '), 1660, 44, 'Nunito', 800); await done();
  if (S.kicks.length) {
    fresh(); say(t.keepHead(S.baby), 180, 80); say(S.kicks.length.toLocaleString(S.lang === 'hu' ? 'hu-HU' : 'en-GB'), 470, 280); say(t.kicksTotal, 560, 56); if (awake) x.drawImage(awake, 270, 600, 700, 479);
    const by = {}; for (const k of S.kicks) { const a = age(k.at.slice(0, 10)); if (a) by[a.w] = (by[a.w] || 0) + 1; }
    const ws = Object.keys(by).map(Number), lo = Math.min(...ws), hi = Math.max(...ws);
    if (ws.length) { say(t.perWeek, 1170, 44); const n = hi - lo + 1, bw = Math.min(90, 1000 / n), max = Math.max(...Object.values(by)); for (let w = lo; w <= hi; w++) { const px = W / 2 - n * bw / 2 + (w - lo) * bw, v = by[w] || 0, bh = v / max * 330; x.fillStyle = '#ff9aaa'; x.beginPath(); x.roundRect(px + bw * .12, 1580 - bh, bw * .76, bh, 10); x.fill(); x.fillStyle = '#123a40'; x.font = '800 26px Nunito, sans-serif'; x.fillText(w, px + bw / 2, 1620); } }
    await done();
    const s = document.createElement('canvas'); s.width = 1080; s.height = 1400; await paintSky(s); fresh('#14152f', '#8a5578'); x.drawImage(s, 80, 177); await done();
  }
  const animals = met(); if (S.due && animals.length) { fresh(); say(t.album, 140, 70); for (const [i, a] of animals.entries()) { const im = await picture(`img/size/${a[1]}.webp`), px = 90 + i % 4 * 270, py = 190 + Math.floor(i / 4) * 305; if (im) x.drawImage(im, px, py, 250, 227); x.font = '800 27px Nunito, sans-serif'; x.fillText(t.fromWeek(a[0]), px + 125, py + 262); } await done(); }
  const a = age(today()), last = S.birth ? Math.min(41, age(S.birth.day)?.w ?? 41) : Math.min(41, a?.w ?? 0), first = S.kicks.length ? Math.max(16, age(S.kicks[0].at.slice(0, 10))?.w ?? 16) : 16;
  if (S.due) await text(t.wLetter(S.baby), Object.keys(WEEKS).map(Number).filter(w => w >= first && w <= last).map(w => [t.weekTitle(w), WEEKS[w][S.lang === 'hu' ? 5 : 2]]));
  await text(t.loveBox, S.love.filter(m => m.seen).sort((p, q) => p.day < q.day ? -1 : 1).map(m => [dateText(m.day, LONG), m.text]));
  await text(t.firsts, [...S.firsts].sort((p, q) => p.day < q.day ? -1 : 1).map(f => [f.text, dateText(f.day, LONG)]));
  const shots = await photos();
  for (let i = 0; i < shots.length; i += 4) {
    fresh(); say(t.photos, 140, 70);
    for (const [j, p] of shots.slice(i, i + 4).entries()) { const u = URL.createObjectURL(photoFile(p)), im = await picture(u); URL.revokeObjectURL(u); if (!im) continue; const k = Math.min(520 / im.width, 640 / im.height), w = im.width * k, h = im.height * k, cx = 340 + j % 2 * 560, cy = 540 + Math.floor(j / 2) * 760; x.drawImage(im, cx - w / 2, cy - h / 2, w, h); x.font = '800 30px Nunito, sans-serif'; x.fillText(dateText(p.day, LONG), cx, cy + h / 2 + 45); }
    await done();
  }
  return makePdf(pages, W, H);
}
let book = null;
Object.assign(ACT, {
  skyShare: async () => shareFile('sky.png', 'image/png', await toBlob($('sky'), 'image/png'), T().sky(S.baby)),
  photoAdd: () => $('photo').click(),
  async photoSave() { const files = (await photos()).map(photoFile); if (navigator.canShare?.({ files })) try { await navigator.share({ files }); } catch (e) { if (e.name !== 'AbortError') toast(T().noShare); } else toast(T().noShare); },
  async photoDel(b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = T().photoSure; return; } await store('readwrite', s => s.delete(Number(b.dataset.id))); showPhotos(); },
  // Two taps on purpose: the iPhone only opens the share menu directly after a tap, and the book takes a moment.
  async book(b) {
    if (book) { const f = book; return shareFile('keepsake.pdf', 'application/pdf', f, T().keepBook); }
    b.disabled = true; b.textContent = T().bookWait;
    try { book = await makeBook(); } catch (e) { console.error(e); }
    b.disabled = false; b.textContent = book ? T().bookSave : T().bookMake; toast(book ? T().bookReady : T().noShare);
  }
});
const plainHush = hush; hush = function () { plainHush(); book = null; };

/* ---------- start ---------- */
setInterval(tick, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
addEventListener('storage', e => { if (e.key === KEY) { S = load(); draw(readForm()); } });
draw();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
