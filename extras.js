'use strict';
/* Summaries, pregnancy week and size, contraction timer, hospital bag, appointments, notes, keepsake. */
const PARENT = { labor: 'baby', bag: 'baby', visits: 'baby', notes: 'baby', keep: 'baby' };
const HOUR = 3600000, MIN = 60000;
let period = 'day';

/* ---------- pregnancy week ---------- */
const daysBetween = (a, b) => Math.round((noon(b) - noon(a)) / 864e5);
function age(day) { // counted back from the due date, which is exactly 40 weeks
  if (!S.due) return null;
  const n = 280 - daysBetween(day, S.due);
  return n < 0 || n > 308 ? null : { w: Math.floor(n / 7), d: n % 7, left: daysBetween(day, S.due) };
}
const ageText = (day, t = T()) => { const a = age(day); return a ? t.age(a.w, a.d) : ''; };

/* Typical length in cm by completed week, 4 to 40. */
const LENGTH = [0.1, 0.2, 0.5, 1, 1.6, 2.3, 3, 4, 5, 7, 9, 10, 12, 13, 14, 15, 26, 27, 28, 29, 30, 35, 36, 37, 38, 39, 40, 41, 42, 44, 45, 46, 47, 49, 50, 51, 51];
/* Average weight in grams, used from week 15 (it runs too high before that): Hadlock 1991, ln(W) = 0.578 + 0.332 GA - 0.00354 GA^2. */
const weight = w => Math.exp(0.578 + 0.332 * w - 0.00354 * w * w);
const roundTo = (n, s) => Math.round(n / s) * s;
const weightText = w => { const g = weight(w); return g >= 1000 ? `${(g / 1000).toLocaleString(S.lang === 'hu' ? 'hu-HU' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg` : `${roundTo(g, g < 100 ? 5 : 10)} g`; };
/* First week, picture name, English, Hungarian. Matched to the typical size of the animal: by length up to week 17, by weight after that. The picture is img/size/<name>.webp. */
const SIZES = [
  [4, 'ladybird', 'a ladybird', 'katicabogár'], [7, 'bee', 'a bumblebee', 'poszméh'], [9, 'snail', 'a garden snail', 'kerti csiga'], [12, 'mouse', 'a harvest mouse', 'törpeegér'],
  [14, 'chick', 'a newly hatched chick', 'naposcsibe'], [16, 'hamster', 'a hamster', 'hörcsög'], [18, 'owl', 'a little owl', 'kuvik'], [20, 'squirrel', 'a red squirrel', 'mókus'],
  [22, 'chinchilla', 'a chinchilla', 'csincsilla'], [24, 'hedgehog', 'a hedgehog', 'sün'], [26, 'fox', 'a five-week-old fox cub', 'öthetes rókakölyök'], [28, 'penguin', 'a little penguin', 'törpepingvin'],
  [30, 'rabbit', 'a lop-eared rabbit', 'lógófülű nyuszi'], [32, 'kitten', 'a four-month-old kitten', 'négy hónapos kiscica'], [34, 'chihuahua', 'a chihuahua', 'csivava'], [36, 'golden', 'a five-week-old golden puppy', 'öthetes golden kiskutya'],
  [37, 'koala', 'a one-year-old koala', 'egyéves koala'], [38, 'otter', 'a small-clawed otter', 'kis vidra'], [39, 'lamb', 'a newborn lamb', 'újszülött bárány']];
const sizeOf = w => SIZES.filter(x => x[0] <= w).at(-1);

/* ---------- reports, always in Hungarian ---------- */
const huDate = (day, o = { year: 'numeric', month: 'long', day: 'numeric' }) => noon(day).toLocaleDateString('hu-HU', o);
const huSpan = ms => { const m = Math.round(ms / MIN); return m < 60 ? `${m} perc` : `${Math.floor(m / 60)} óra ${m % 60} perc`; };
function range(p, day) { // first and last day of the day, Monday-to-Sunday week or calendar month
  if (p === 'day') return [day, day];
  if (p === 'week') { const a = shift(day, -((noon(day).getDay() + 6) % 7)); return [a, shift(a, 6)]; }
  const a = day.slice(0, 8) + '01', n = noon(a); n.setMonth(n.getMonth() + 1);
  return [a, shift(iso(n), -1)];
}
function stats(p, day) {
  const [from, to] = range(p, day), by = {}, days = [];
  for (const k of S.kicks) { const d = k.at.slice(0, 10); if (d >= from && d <= to) (by[d] ||= []).push(k); }
  for (let d = from; d <= to && d <= today(); d = shift(d, 1)) days.push({ d, k: by[d] || [], reached: (by[d] || [])[goalOf(d) - 1] });
  const kept = days.filter(x => x.k.length), full = kept.filter(x => x.d !== today());
  return { from, to, days, kept, total: kept.reduce((a, x) => a + x.k.length, 0), avg: full.length ? full.reduce((a, x) => a + x.k.length, 0) / full.length : null, hits: kept.filter(x => x.reached).length };
}
const huNumber = n => n.toLocaleString('hu-HU', { maximumFractionDigits: 1 });
function report(p, day) {
  const s = stats(p, day), out = [];
  const label = p === 'day' ? huDate(day) : p === 'week' ? `${huDate(s.from)} – ${huDate(s.to)}` : huDate(day, { year: 'numeric', month: 'long' });
  const name = p === 'day' ? 'Babamozgás-napló' : p === 'week' ? 'Heti babamozgás-napló' : 'Havi babamozgás-napló';
  const last = s.to > today() ? today() : s.to, a = ageText(last, TEXT.hu);
  out.push(`${p === 'day' ? 'Dátum' : 'Időszak'}: ${label}`, `Anya: ${S.mother}`, `Baba: ${S.baby}`);
  if (a) out.push(`Terhességi kor${p === 'day' ? '' : ` (${huDate(last, { month: 'long', day: 'numeric' })})`}: ${a}`);
  out.push('', `Összesen: ${s.total} rúgás`);
  if (p === 'day') {
    const { k, reached } = s.days[0], g = goalOf(day);
    out.push(`Napi cél: ${g}`);
    if (k.length) out.push(`Első rúgás: ${hm(k[0])}`, `Utolsó rúgás: ${hm(k.at(-1))}`);
    if (reached) out.push(`Idő az elsőtől a(z) ${g}. rúgásig: ${huSpan(reached.t - k[0].t)}`);
    if (k.length) out.push('', 'Időpontok:', ...k.map((x, i) => `${i + 1}. ${hm(x)}`));
  } else {
    out.push(`Napi átlag: ${s.avg === null ? '–' : huNumber(s.avg)} (a befejezett, feljegyzett napokból)`, `Feljegyzett napok: ${s.kept.length}`, `Cél elérve: ${s.hits} napon`, '', 'Naponta:');
    out.push(...s.days.map(x => `${huDate(x.d, { month: 'short', day: 'numeric', weekday: 'short' })}: ${x.k.length ? `${x.k.length} rúgás${x.reached ? `, cél (${goalOf(x.d)}) elérve ${hm(x.reached)}-kor` : ''}` : 'nincs feljegyzés'}${x.d === today() ? ' (a nap még tart)' : ''}`));
  }
  const notes = S.notes.filter(n => n.send && n.day >= s.from && n.day <= s.to);
  if (notes.length) out.push('', 'Jegyzetek és kérdések:', ...notes.map(n => `- ${p === 'day' ? '' : huDate(n.day, { month: 'short', day: 'numeric' }) + ' '}${n.text}`));
  out.push('', 'Az egy percen belüli ismételt rúgásokat nem számoljuk.');
  return { title: `${name} – ${S.baby} – ${label}`, body: out.join('\n'), file: `babamozgas-${p === 'month' ? day.slice(0, 7) : s.from}${p === 'week' ? '-het' : ''}.txt` };
}
const mailLink = r => `mailto:${encodeURIComponent(S.email).replace('%40', '@')}?subject=${encodeURIComponent(r.title)}&body=${encodeURIComponent(r.body.replace(/\n/g, '\r\n'))}`;
const periodText = () => { const [a, b] = range(period, sendDay); return period === 'day' ? longDay(sendDay) : period === 'week' ? `${dateText(a, { month: 'short', day: 'numeric' })} – ${dateText(b, { month: 'short', day: 'numeric' })}` : dateText(a, { year: 'numeric', month: 'long' }); };

/* ---------- small helpers ---------- */
const clock = ms => { const s = Math.max(0, Math.round(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`; };
const nextId = arr => Math.max(Date.now(), ...arr.map(x => x.id + 1));
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const nowMinute = () => stamp(new Date()).slice(0, 16);
const whenText = w => `${dateText(w.slice(0, 10), { weekday: 'short', month: 'short', day: 'numeric' })}, ${w.slice(11)}`;
const subTop = title => `<div class="top"><button class="round" data-a="tab" data-v="baby" aria-label="${T().back}">${ICON.back}</button><h1 style="margin-right:auto">${title}</h1></div>`;
const removeBtn = (key, id) => `<button class="x" data-a="remove" data-k="${key}" data-id="${id}" aria-label="${T().del}">${ICON.del}</button>`;
const backupDue = () => { const from = S.backupAt || S.kicks[0]?.t; return !!from && Date.now() - from > 7 * 864e5 && Date.now() > S.backupLater; };

function activeTimes(t) {
  const from = shift(today(), -13), n = Array(12).fill(0);
  for (const k of S.kicks) if (k.at.slice(0, 10) >= from) n[Math.floor(k.at.slice(11, 13) / 2)]++;
  const max = Math.max(...n), top = n.indexOf(max), enough = n.reduce((a, b) => a + b, 0) >= 20;
  return `<section class="g"><h3>${t.active}</h3>${enough ? `<div class="hours">${n.map((x, i) => `<div><i class="${x === max ? 'top' : ''}" style="height:${x / max * 64}px"></i>${i % 3 ? '&nbsp;' : pad(i * 2)}</div>`).join('')}</div><p>${t.activeTop(pad(top * 2), pad(top * 2 + 2))}</p>` : `<p style="margin-top:4px">${t.activeFew}</p>`}</section>`;
}

/* ---------- screens ---------- */
Object.assign(SCREENS, {
  send: t => {
    const r = report(period, sendDay), s = stats(period, sendDay);
    return `<div class="top"><h1>${t.sum}</h1></div><div class="seg three">${['day', 'week', 'month'].map((p, i) => `<button data-a="period" data-p="${p}" aria-pressed="${p === period}">${t.periods[i]}</button>`).join('')}</div>
<div class="pick"><button class="round" data-a="move" data-n="-1" aria-label="${t.prevP}">${ICON.back}</button><span id="day">${periodText()}</span><button class="round" data-a="move" data-n="1" aria-label="${t.nextP}" ${s.to >= today() ? 'disabled' : ''}>${ICON.fwd}</button></div>
${period === 'day' ? `<div class="env"><span class="n">${t.ready}</span>${ENVELOPE}</div>` : `<div class="tri"><div class="g">${t.total}<span class="n">${s.total}</span></div><div class="g">${t.average}<span class="n">${s.avg === null ? '–' : s.avg.toLocaleString(S.lang === 'hu' ? 'hu-HU' : 'en-GB', { maximumFractionDigits: 1 })}</span></div><div class="g">${t.goalDays}<span class="n">${s.hits}/${s.kept.length}</span></div></div>`}
<button class="cta" data-a="mail">${t.mail}</button><button class="sec" data-a="share">${t.share}</button><article class="g mail" lang="hu"><strong>${esc(r.title)}</strong><pre id="body">${esc(r.body)}</pre></article>`;
  },
  baby: t => {
    const a = age(today()), w = a && Math.min(40, a.w), z = w >= 4 ? sizeOf(w) : null, len = z && LENGTH[w - 4];
    const next = S.visits.filter(v => v.when >= nowMinute()).sort((x, y) => x.when < y.when ? -1 : 1)[0];
    const packed = S.bag.filter(b => b.done).length;
    const tile = (v, title, sub) => `<button class="g tile ${v}" data-a="tab" data-v="${v}"><b>${title}</b><span>${sub}</span></button>`;
    return `<div class="top"><h1>${esc(S.baby)}</h1></div>${a ? `<section class="hero size"><img src="img/${z ? 'size/' + z[1] : 'asleep'}.webp" alt=""><h2>${t.age(a.w, a.d)}</h2><b>${t.toGo(a.left)}</b>${z ? `<p>${(w < 6 ? t.smaller : w < 18 ? t.size : t.asHeavy)(S.lang === 'hu' ? z[3] : z[2])}</p>` : ''}<div class="prog"><i style="width:${Math.min(100, (280 - a.left) / 2.8)}%"></i></div></section>
${z ? `<div class="two"><div class="g">${t.long}<span class="n">${len < 1 ? `${(len * 10).toFixed(0)} mm` : `${len.toLocaleString(S.lang === 'hu' ? 'hu-HU' : 'en-GB')} cm`}</span></div><div class="g">${t.heavy}<span class="n">${w < 10 ? t.tiny : w < 15 ? t.light : weightText(w)}</span></div></div><p class="note" style="margin-top:8px">${t.avg}</p>` : ''}`
      : `<form class="g" data-f="due" novalidate><h2>${t.askDue}</h2><p style="margin:4px 0 10px">${t.askDueInfo}</p><label>${t.due}<input id="due" type="date" value="${S.due}"></label><button class="cta" style="margin:0">${t.save}</button></form>`}
<div class="tiles">${tile('labor', t.labor, S.labor.at(-1)?.end === null ? t.laborRun : S.labor.length ? whenText(S.labor.at(-1).at.slice(0, 16)) : '–')}${tile('bag', t.bag, t.bagDone(packed, S.bag.length))}${tile('visits', t.visits, next ? `${whenText(next.when)}` : t.visitNone)}${tile('notes', t.notes, S.notes.length ? esc(S.notes.at(-1).text.slice(0, 40)) : t.noteNone)}${tile('keep', t.keep, t.keepHead(esc(S.baby)))}</div>`;
  },
  labor: t => {
    const run = S.labor.at(-1)?.end === null, recent = S.labor.filter(c => c.end !== null && Date.now() - c.id < HOUR), l = S.labor.slice(-40);
    const gaps = recent.slice(1).map((c, i) => c.id - recent[i].id), len = mean(recent.map(c => c.end - c.id)), gap = mean(gaps);
    return `${subTop(t.labor)}<button class="lab ${run ? 'run' : ''}" id="lab" data-a="lab"><span class="n" id="labt">${run ? clock(Date.now() - S.labor.at(-1).id) : t.laborStart}</span>${run ? `<b>${t.laborStop}</b>` : ''}</button>
<div class="tri"><div class="g">${t.laborHour}<span class="n">${recent.length}</span></div><div class="g">${t.laborLen}<span class="n">${len === null ? '–' : clock(len)}</span></div><div class="g">${t.laborGap}<span class="n">${gap === null ? '–' : clock(gap)}</span></div></div>
<p class="note care">${t.laborCare}</p><section class="g">${l.length ? l.map((c, i) => `<div class="li"><span class="n">${hm(c)}</span><span class="grow">${i && c.id - l[i - 1].id < 6 * HOUR ? t.every(clock(c.id - l[i - 1].id)) : dateText(c.at.slice(0, 10), { month: 'short', day: 'numeric' })}</span><b>${c.end === null ? t.laborRun : clock(c.end - c.id)}</b></div>`).reverse().join('') : `<p>${t.laborNone}</p>`}</section>${l.length ? `<button class="sec" data-a="remove" data-k="labor" data-id="${l.at(-1).id}">${t.laborDel}</button>` : ''}`;
  },
  bag: t => `${subTop(t.bag)}<p class="note">${t.bagDone(S.bag.filter(b => b.done).length, S.bag.length)}. ${t.bagCare}</p><section class="g">${S.bag.map(b => `<div class="li"><button class="chk" role="checkbox" aria-checked="${b.done}" data-a="pack" data-id="${b.id}"><i></i><span>${b.key ? t.things[b.key] : esc(b.text)}</span></button>${removeBtn('bag', b.id)}</div>`).join('')}</section>
<form class="g" data-f="bag"><label>${t.bagAdd}<input id="bag-text" maxlength="100" autocomplete="off"></label><button class="cta" style="margin:0">${t.add}</button></form>`,
  visits: t => {
    const now = nowMinute(), all = [...S.visits].sort((a, b) => a.when < b.when ? -1 : 1), row = v => `<div class="li"><span class="grow"><b>${esc(v.text)}</b><br>${whenText(v.when)}</span>${removeBtn('visits', v.id)}</div>`;
    const next = all.filter(v => v.when >= now), old = all.filter(v => v.when < now).reverse();
    return `${subTop(t.visits)}<section class="g">${next.map(row).join('') || `<p>${t.visitNone}</p>`}</section><form class="g" data-f="visits" novalidate><label>${t.visitWhat}<input id="v-text" maxlength="200" autocomplete="off"></label><label>${t.visitWhen}<input id="v-when" type="datetime-local"></label><button class="cta" style="margin:0">${t.add}</button></form>${old.length ? `<section class="g"><h3>${t.past}</h3>${old.map(row).join('')}</section>` : ''}`;
  },
  notes: t => `${subTop(t.notes)}<form class="g" data-f="notes"><label>${t.noteNew}<textarea id="n-text" rows="3" maxlength="1000"></textarea></label><label class="tick"><input id="n-send" type="checkbox" checked> ${t.noteSend}</label><button class="cta" style="margin:0">${t.add}</button></form><section class="g">${S.notes.map(n => `<div class="li"><span class="grow"><b>${esc(n.text)}</b><br>${longDay(n.day)}${n.send ? '' : `, ${t.noteOut}`}</span>${removeBtn('notes', n.id)}</div>`).reverse().join('') || `<p>${t.noteNone}</p>`}</section>`,
  keep: t => `${subTop(t.keep)}${S.kicks.length ? `<canvas id="card" width="1080" height="1350" role="img" aria-label="${esc(t.keepHead(S.baby))}: ${S.kicks.length}"></canvas><button class="cta" data-a="keepsake">${t.keepShare}</button>` : `<div class="g"><p>${t.keepNone}</p></div>`}`
});

async function paintKeepsake() {
  const c = $('card'); if (!c) return;
  const t = T(), x = c.getContext('2d'), img = new Image(); img.src = 'img/awake.webp';
  try { await Promise.all([img.decode(), document.fonts.load('700 60px Baloo', 'aő'), document.fonts.load('800 40px Nunito', 'aő')]); } catch {}
  const g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#ffdfe0'); g.addColorStop(.5, '#ffc4cc'); g.addColorStop(1, '#a5ecea');
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1350); x.textAlign = 'center'; x.fillStyle = '#123a40';
  const put = (s, y, font, size) => { do x.font = `${font.replace('$', size)}`; while (x.measureText(s).width > 960 && (size -= 4) > 20); x.fillText(s, 540, y); };
  put(t.keepHead(S.baby), 150, '700 $px Baloo, sans-serif', 84);
  put(S.kicks.length.toLocaleString(S.lang === 'hu' ? 'hu-HU' : 'en-GB'), 410, '700 $px Baloo, sans-serif', 270);
  put(t.keepTimes, 500, '700 $px Baloo, sans-serif', 60);
  if (img.naturalWidth) x.drawImage(img, 165, 540, 750, 513);
  const count = {}; for (const k of S.kicks) { const d = k.at.slice(0, 10); count[d] = (count[d] || 0) + 1; }
  const [best, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0], long = d => dateText(d, { year: 'numeric', month: 'long', day: 'numeric' });
  put(`${t.keepFirst}: ${long(S.kicks[0].at.slice(0, 10))}`, 1165, '800 $px Nunito, sans-serif', 40);
  put(`${t.keepBest}: ${long(best)} (${n})`, 1235, '800 $px Nunito, sans-serif', 40);
}
function laborTick() { const c = S.labor.at(-1); if (c?.end === null && $('labt')) $('labt').textContent = clock(Date.now() - c.id); }

/* ---------- actions ---------- */
const plainDraw = draw;
draw = function (form) { plainDraw(form); if (screen() === 'keep') paintKeepsake(); };
let removed = null;
Object.assign(ACT, {
  period(b) { period = b.dataset.p; draw(); },
  move(b) { const n = Number(b.dataset.n), [a, z] = range(period, sendDay), d = n < 0 ? shift(a, -1) : shift(z, 1); if (d <= today()) sendDay = d; draw(); },
  mail() { location.href = mailLink(report(period, sendDay)); },
  share() { const r = report(period, sendDay); return shareFile(r.file, 'text/plain', '\ufeff' + r.body.replace(/\n/g, '\r\n'), r.title); },
  lab() {
    const d = new Date();
    commit(n => { const c = n.labor.at(-1); if (c?.end === null) c.end = Math.max(c.id, d.getTime()); else n.labor.push({ id: nextId(n.labor), at: stamp(d), end: null }); }); draw();
  },
  pack(b) { commit(n => { const x = n.bag.find(i => i.id === Number(b.dataset.id)); if (x) x.done = !x.done; }); draw(); },
  remove(b) {
    const key = b.dataset.k, id = Number(b.dataset.id); let item;
    if (commit(n => { item = n[key].find(x => x.id === id); n[key] = n[key].filter(x => x.id !== id); }) && item) { removed = { key, item }; draw(); toast(T().deleted, `<button data-a="putBack">${T().putBack}</button>`); }
  },
  putBack() { const r = removed; removed = null; $('toast').hidden = true; if (r && commit(n => { n[r.key].push(r.item); n[r.key].sort((a, b) => a.id - b.id); })) draw(); },
  keepsake: () => new Promise(ok => $('card').toBlob(async b => { await shareFile('keepsake.png', 'image/png', b, T().keep); ok(); }, 'image/png'))
});
Object.assign(FORM, {
  due() { const v = $('due').value; if (DAY.test(v) && commit(n => { n.due = v; })) { draw(); if (!age(today())) { commit(n => { n.due = ''; }); draw(); toast(T().badDue); } } },
  bag() { const text = str($('bag-text').value, 100); if (text && commit(n => n.bag.push({ id: nextId(n.bag), key: '', text, done: false }))) draw(); },
  visits() { const text = str($('v-text').value, 200), when = $('v-when').value.slice(0, 16); if (text && when && commit(n => n.visits.push({ id: nextId(n.visits), when, text }))) draw(); },
  notes() { const text = str($('n-text').value, 1000), send = $('n-send').checked; if (text && commit(n => n.notes.push({ id: nextId(n.notes), day: today(), text, send }))) draw(); }
});

/* ---------- start ---------- */
setInterval(tick, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
addEventListener('storage', e => { if (e.key === KEY) { S = load(); draw(readForm()); } });
draw();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
