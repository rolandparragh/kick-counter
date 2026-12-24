'use strict';
/* Kick counter. Everything is kept on this phone (localStorage); nothing is sent anywhere.
   A kick is {t: milliseconds, at: 'YYYY-MM-DDTHH:MM:SS' local time when it was recorded}.
   Keeping the local time means travelling to another time zone never moves old kicks. */
const KEY = 'kick-counter:data', LOCK = 60000, GOAL = 20;

const TEXT = {
  en: {
    hello: n => `Hello, ${n}`, kicked: b => `${b} kicked`, of: g => `of ${g} today`, done: g => `today, goal of ${g} reached`,
    kick: 'Kick!', next: 'until the next kick', undo: 'Undo last kick', undone: 'Last kick removed', last: 'Last kick', yest: 'Yesterday',
    log: 'All kicks', week: 'Last 7 days', today: 'Today', first: 'first kick', after: m => `${m} min after previous`, none: 'No kicks yet today.',
    sum: 'Daily summary', ready: 'Ready for the doctor', mail: 'Open in Mail', share: 'Share as a file', prev: 'Previous day', nextDay: 'Next day',
    set: 'Settings', mother: "Mother's name", baby: "Baby's name", goal: 'Daily kick goal', email: 'Send summaries to (optional)', save: 'Save', saved: 'Saved',
    welcome: 'Welcome', intro: 'Three quick things before the first kick.', start: 'Start counting', need: 'Please fill in both names and a goal from 1 to 200.', badMail: 'Please check the email address.',
    backup: 'Backup', backupInfo: 'Kicks are stored only on this phone. Deleting the app icon deletes them, so save a backup now and then.', doBackup: 'Save a backup', restore: 'Restore a backup',
    restored: n => `Backup restored. New kicks added: ${n}`, badFile: 'This is not a kick counter backup.',
    care: 'This app only counts. If the baby moves less or differently than usual, call your doctor or midwife straight away, whatever the number is.',
    noSave: 'The phone could not save this. Please check free storage.', noShare: 'Sharing is not available here.',
    inst: 'Add to your Home Screen', instInfo: 'Then it opens like an app and works without internet.',
    steps: ['Tap <b>Share</b> in Safari. If you cannot see it, tap <b>•••</b> first.', 'Choose <b>Add to Home Screen</b>, then <b>Add</b>.', 'Open the new icon once while you are online.'], skip: 'Continue in the browser',
    minus: 'Less', plus: 'More', tabs: ['Count', 'Kicks', 'Summary'], lang: 'Language'
  },
  hu: {
    hello: n => `Szia, ${n}`, kicked: b => `${b} rúgásai`, of: g => `ma, a cél ${g}`, done: () => "ma, a cél teljesült",
    kick: 'Rúgott!', next: 'a következő rúgásig', undo: 'Utolsó rúgás visszavonása', undone: 'Az utolsó rúgás törölve', last: 'Utolsó rúgás', yest: 'Tegnap',
    log: 'Összes rúgás', week: 'Az elmúlt 7 nap', today: 'Ma', first: 'első rúgás', after: m => `${m} perccel az előző után`, none: 'Ma még nem volt rúgás.',
    sum: 'Napi összesítő', ready: 'Mehet az orvosnak', mail: 'Megnyitás a Mailben', share: 'Megosztás fájlként', prev: 'Előző nap', nextDay: 'Következő nap',
    set: 'Beállítások', mother: 'Anya neve', baby: 'Baba neve', goal: 'Napi rúgáscél', email: 'Összesítő címzettje (nem kötelező)', save: 'Mentés', saved: 'Elmentve',
    welcome: 'Üdvözlünk', intro: 'Három gyors kérdés az első rúgás előtt.', start: 'Kezdjük a számolást', need: 'Add meg mindkét nevet és egy 1 és 200 közötti célt.', badMail: 'Ellenőrizd az e-mail-címet.',
    backup: 'Biztonsági mentés', backupInfo: 'A rúgások csak ezen a telefonon vannak tárolva. Az ikon törlésével elvesznek, ezért időnként készíts mentést.', doBackup: 'Mentés készítése', restore: 'Mentés visszatöltése',
    restored: n => `Mentés visszatöltve. Új rúgások: ${n}`, badFile: 'Ez nem a rúgásszámláló mentése.',
    care: 'Az alkalmazás csak számol. Ha a baba a megszokottnál kevesebbet vagy másképp mozog, azonnal hívd az orvosodat vagy a szülésznődet, bármennyi is a szám.',
    noSave: 'A telefon nem tudta elmenteni. Ellenőrizd a szabad tárhelyet.', noShare: 'Itt nem érhető el a megosztás.',
    inst: 'Tedd a Főképernyőre', instInfo: 'Így alkalmazásként nyílik meg, és internet nélkül is működik.',
    steps: ['Koppints a <b>Megosztás</b> gombra a Safariban. Ha nem látod, előbb koppints a <b>•••</b> jelre.', 'Válaszd a <b>Főképernyőhöz adás</b>, majd a <b>Hozzáadás</b> lehetőséget.', 'Nyisd meg egyszer az új ikont, amíg van internet.'], skip: 'Folytatás a böngészőben',
    minus: 'Kevesebb', plus: 'Több', tabs: ['Számláló', 'Rúgások', 'Összesítő'], lang: 'Nyelv'
  }
};

/* ---------- data ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const stamp = d => `${iso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const today = () => iso(new Date());
const noon = day => new Date(day + 'T12:00:00');
const shift = (day, n) => { const d = noon(day); d.setDate(d.getDate() + n); return iso(d); };
const isKick = k => k && Number.isFinite(k.t) && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(k.at);
const cleanGoal = g => { g = Number(g); return Number.isInteger(g) && g >= 1 && g <= 200 ? g : null; };
const str = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';

function normalise(d) {
  return {
    app: 'kick-counter', lang: d.lang === 'hu' || d.lang === 'en' ? d.lang : (navigator.language || '').startsWith('hu') ? 'hu' : 'en',
    mother: str(d.mother, 40), baby: str(d.baby, 40), email: str(d.email, 120), goal: cleanGoal(d.goal) || GOAL,
    kicks: (Array.isArray(d.kicks) ? d.kicks : []).filter(isKick).map(k => ({ t: k.t, at: k.at })).sort((a, b) => a.t - b.t),
    undo: Number.isFinite(d.undo) ? d.undo : null // the one kick that may still be undone
  };
}
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); return normalise(raw ? JSON.parse(raw) : {}); }
  catch { try { if (raw) localStorage.setItem(KEY + ':damaged', raw); } catch {} return normalise({}); }
}
let S = load();
// Change a fresh copy, and only show the change once it is really stored.
function commit(change) {
  const next = load(); change(next);
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { toast(T().noSave); return false; }
  S = next; return true;
}
const T = () => TEXT[S.lang];
const dayKicks = day => S.kicks.filter(k => k.at.startsWith(day));
const hm = k => k.at.slice(11, 16);
function left() {
  const k = S.kicks.at(-1); if (!k) return 0;
  const gone = Date.now() - k.t;
  return gone < 0 || gone >= LOCK ? 0 : Math.ceil((LOCK - gone) / 1000);
}
const canUndo = () => S.undo !== null && S.kicks.at(-1)?.t === S.undo;

/* ---------- the summary, always in Hungarian ---------- */
const huDate = day => noon(day).toLocaleDateString('hu-HU', { year: 'numeric', month: 'long', day: 'numeric' });
const subject = day => `Babamozgás-napló – ${S.baby} – ${huDate(day)}`;
function summary(day) {
  const k = dayKicks(day), out = [`Dátum: ${huDate(day)}`, `Anya: ${S.mother}`, `Baba: ${S.baby}`, '', `Összesen: ${k.length} rúgás`, `Napi cél: ${S.goal}`];
  if (k.length) out.push(`Első rúgás: ${hm(k[0])}`, `Utolsó rúgás: ${hm(k.at(-1))}`, '', 'Időpontok:', ...k.map((x, i) => `${i + 1}. ${hm(x)}`));
  out.push('', 'Az egy percen belüli ismételt rúgásokat nem számoljuk.');
  return out.join('\n');
}
async function shareFile(name, type, text, title) {
  const file = new File([text], name, { type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title }); } catch (e) { if (e.name !== 'AbortError') toast(T().noShare); }
    return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

/* ---------- drawing ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ic = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICON = {
  home: ic('<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'), log: ic('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
  send: ic('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>'), undo: ic('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  set: ic('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>'), back: ic('<path d="M15 5l-7 7 7 7"/>'), fwd: ic('<path d="M9 5l7 7-7 7"/>')
};
const FEET = '<svg viewBox="0 0 88 70" fill="#fff" aria-hidden="true"><use href="#foot" transform="translate(42 0) scale(-1 1)"/><use href="#foot" transform="translate(46 0)"/></svg>';
const ENVELOPE = '<svg viewBox="0 0 110 90" aria-hidden="true"><rect x="8" y="20" width="94" height="62" rx="15" fill="#fff"/><path d="M12 30l36 28c4 3 10 3 14 0l36-28" fill="none" stroke="#a9dfe0" stroke-width="6" stroke-linecap="round"/><path d="M55 58C36 45 34 33 42 26c6-5 12-1 13 4 2-5 9-9 14-4 8 7 5 19-14 32z" fill="#ff8da0"/></svg>';
const dateText = (day, o) => noon(day).toLocaleDateString(S.lang === 'hu' ? 'hu-HU' : 'en-GB', o);
const longDay = day => day === today() ? T().today : dateText(day, { weekday: 'short', month: 'long', day: 'numeric' });

const onIphoneBrowser = navigator.standalone === false; // only Safari on iPhone and iPad has this property
let view = 'home', skipInstall = false, shown = today(), sendDay = today(), happyUntil = 0, open = new Set([today()]);

const langSwitch = () => `<div class="seg" role="group" aria-label="${T().lang}">${[['en', 'English'], ['hu', 'Magyar']].map(([l, n]) => `<button type="button" data-a="lang" data-l="${l}" aria-pressed="${S.lang === l}">${n}</button>`).join('')}</div>`;
const fields = (f, withMail) => `<label>${T().mother}<input id="f-mother" maxlength="40" autocomplete="off" value="${esc(f.mother)}"></label>
<label>${T().baby}<input id="f-baby" maxlength="40" autocomplete="off" value="${esc(f.baby)}"></label>
<div class="lb"><label for="f-goal" style="margin:0">${T().goal}</label><div class="step"><button type="button" data-a="goal" data-n="-1" aria-label="${T().minus}">−</button><input id="f-goal" type="text" inputmode="numeric" maxlength="3" value="${esc(f.goal)}"><button type="button" data-a="goal" data-n="1" aria-label="${T().plus}">+</button></div></div>
${withMail ? `<label>${T().email}<input id="f-email" type="email" inputmode="email" autocomplete="off" autocapitalize="off" maxlength="120" value="${esc(f.email)}"></label>` : ''}<p class="err" id="err" role="alert" hidden></p>`;

const SCREENS = {
  install: t => `${langSwitch()}<div class="wel"><img src="img/asleep.webp" alt=""><h1>${t.inst}</h1><p>${t.instInfo}</p></div><div class="g"><ol>${t.steps.map(s => `<li>${s}</li>`).join('')}</ol></div><button class="sec" data-a="skip">${t.skip}</button>`,
  setup: (t, f) => `${langSwitch()}<div class="wel"><img src="img/asleep.webp" alt=""><h1>${t.welcome}</h1><p>${t.intro}</p></div><form class="g" novalidate>${fields(f)}<button class="cta" style="margin:0">${t.start}</button></form><button class="sec" data-a="restore">${t.restore}</button>`,
  home: t => {
    const k = dayKicks(today()), s = left(), happy = Date.now() < happyUntil, lastK = S.kicks.at(-1);
    return `<div class="top"><div><h1>${esc(t.hello(S.mother))}</h1><small>${dateText(today(), { weekday: 'long', month: 'long', day: 'numeric' })}</small></div><button class="round" data-a="set" aria-label="${t.set}">${ICON.set}</button></div>
<section class="hero"><img id="asleep" src="img/asleep.webp" alt="" class="${happy ? 'off' : ''}"><img id="awake" src="img/awake.webp" alt="" class="${happy ? 'hop' : 'off'}"><h2>${esc(t.kicked(S.baby))}</h2><span class="n big" id="count">${k.length}</span><b style="max-width:${k.length >= S.goal ? 118 : 104}px">${k.length >= S.goal ? t.done(S.goal) : t.of(S.goal)}</b><div class="prog"><i style="width:${Math.min(100, k.length / S.goal * 100)}%"></i></div></section>
<div class="btnw"><svg viewBox="0 0 196 196" aria-hidden="true"><circle cx="98" cy="98" r="91" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="10"/><circle id="ring" cx="98" cy="98" r="91" fill="none" stroke="#ff8da0" stroke-width="10" stroke-linecap="round" pathLength="60" stroke-dasharray="${s} 60" ${s ? '' : 'opacity="0"'}/></svg><button class="kick" id="kick" data-a="kick" ${s ? 'disabled' : ''}>${s ? `<span class="n" id="sec">${s}</span><small>${t.next}</small>` : `${FEET}<span class="n">${t.kick}</span>`}</button></div>
<button class="un" id="undo" data-a="undo" ${canUndo() ? '' : 'disabled'}>${ICON.undo}${t.undo}</button>
<div class="two"><div class="g">${t.last}<span class="n">${lastK ? hm(lastK) : '–'}</span></div><div class="g">${t.yest}<span class="n">${dayKicks(shift(today(), -1)).length}</span></div></div>`;
  },
  log: t => {
    const count = {}; for (const k of S.kicks) (count[k.at.slice(0, 10)] ||= []).push(k);
    const now = today(), week = [...Array(7)].map((_, i) => shift(now, i - 6)), max = Math.max(1, ...week.map(d => (count[d] || []).length));
    const days = [...new Set([now, ...Object.keys(count).sort().reverse()])];
    return `<div class="top"><h1>${t.log}</h1></div><section class="g"><h3>${t.week}</h3><div class="bars">${week.map(d => { const n = (count[d] || []).length; return `<div>${n}<i style="height:${n / max * 96}px"></i>${dateText(d, { weekday: 'short' })}</div>`; }).join('')}</div></section>` +
      days.map(d => { const k = count[d] || [];
        return `<details class="g" data-day="${d}" ${open.has(d) ? 'open' : ''}><summary><h3>${longDay(d)}</h3><span class="n">${k.length}</span></summary>${open.has(d) ? (k.map((x, i) => `<div class="li"><span class="dot">${FEET}</span><span class="n">${hm(x)}</span><span>${i ? t.after(Math.round((x.t - k[i - 1].t) / 60000)) : t.first}</span></div>`).reverse().join('') || `<p style="margin-top:12px">${t.none}</p>`) : ''}</details>`; }).join('');
  },
  send: t => `<div class="top"><h1>${t.sum}</h1></div><div class="env"><span class="n">${t.ready}</span>${ENVELOPE}</div>
<div class="pick"><button class="round" data-a="day" data-n="-1" aria-label="${t.prev}">${ICON.back}</button><span id="day">${longDay(sendDay)}</span><button class="round" data-a="day" data-n="1" aria-label="${t.nextDay}" ${sendDay >= today() ? 'disabled' : ''}>${ICON.fwd}</button></div>
<button class="cta" data-a="mail">${t.mail}</button><button class="sec" data-a="share">${t.share}</button><article class="g mail" lang="hu"><strong>${esc(subject(sendDay))}</strong><pre id="body">${esc(summary(sendDay))}</pre></article>`,
  set: (t, f) => `<div class="top"><h1>${t.set}</h1></div>${langSwitch()}<form class="g" novalidate>${fields(f, true)}<button class="cta" style="margin:0">${t.save}</button></form><section class="g"><h3>${t.backup}</h3><p style="margin:4px 0 12px">${t.backupInfo}</p><button class="sec" data-a="backup">${t.doBackup}</button><button class="sec" style="margin:0" data-a="restore">${t.restore}</button></section><p class="note">${t.care}</p>`
};
const ready = () => S.mother && S.baby;
const screen = () => onIphoneBrowser && !skipInstall && !ready() ? 'install' : ready() ? view : 'setup';
const readForm = () => $('f-mother') ? { mother: $('f-mother').value, baby: $('f-baby').value, goal: $('f-goal').value, email: $('f-email') ? $('f-email').value : S.email } : null;

function draw(form) {
  const t = T(), s = screen();
  document.documentElement.lang = S.lang;
  $('app').innerHTML = SCREENS[s](t, form || S);
  $('tabs').hidden = !ready() || s === 'install';
  $('tabs').innerHTML = ['home', 'log', 'send'].map((v, i) => `<button data-a="tab" data-v="${v}" aria-label="${t.tabs[i]}" ${v === s ? 'aria-current="page"' : ''}>${ICON[v]}</button>`).join('');
}
function go(v) { view = v; if (v === 'send') sendDay = today(); draw(); scrollTo(0, 0); }
let toastTimer;
function toast(m) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3500); }

/* ---------- actions ---------- */
const ACT = {
  kick() {
    S = load(); if (left()) return draw();
    const d = new Date(), t = d.getTime();
    if (commit(n => { n.kicks.push({ t, at: stamp(d) }); n.kicks.sort((a, b) => a.t - b.t); n.undo = t; })) happyUntil = t + 5000;
    draw();
  },
  undo() {
    S = load(); if (!canUndo()) return draw();
    if (commit(n => { n.kicks.pop(); n.undo = null; })) { happyUntil = 0; toast(T().undone); }
    draw();
  },
  tab: b => go(b.dataset.v), set: () => go('set'), skip() { skipInstall = true; draw(); },
  lang(b) { const f = readForm(); if (commit(n => { n.lang = b.dataset.l; })) draw(f); },
  goal(b) { const i = $('f-goal'); i.value = Math.min(200, Math.max(1, (parseInt(i.value, 10) || GOAL) + Number(b.dataset.n))); },
  day(b) { const d = shift(sendDay, Number(b.dataset.n)); if (d <= today()) sendDay = d; draw(); },
  mail() { location.href = `mailto:${encodeURIComponent(S.email).replace('%40', '@')}?subject=${encodeURIComponent(subject(sendDay))}&body=${encodeURIComponent(summary(sendDay).replace(/\n/g, '\r\n'))}`; },
  share: () => shareFile(`babamozgas-${sendDay}.txt`, 'text/plain', '\ufeff' + summary(sendDay).replace(/\n/g, '\r\n'), subject(sendDay)),
  backup: () => shareFile(`kick-counter-backup-${today()}.json`, 'application/json', JSON.stringify(S), 'Kick counter backup'),
  restore: () => $('file').click()
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a](b); });
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = readForm(), goal = cleanGoal(f.goal.trim()), mother = str(f.mother, 40), baby = str(f.baby, 40), email = str(f.email, 120);
  const bad = !mother || !baby || !goal ? T().need : email && !/^[^\s@,;?&]+@[^\s@,;?&]+\.[^\s@,;?&]+$/.test(email) ? T().badMail : '';
  if (bad) { $('err').textContent = bad; $('err').hidden = false; return; }
  const first = !ready();
  if (!commit(n => Object.assign(n, { mother, baby, goal, email }))) return;
  document.activeElement?.blur(); navigator.storage?.persist?.().catch(() => {});
  if (!first) toast(T().saved);
  go('home');
});
document.addEventListener('toggle', e => {
  const d = e.target.dataset?.day; if (!d || e.target.open === open.has(d)) return;
  e.target.open ? open.add(d) : open.delete(d); draw();
}, true);
// Restoring only ever adds kicks. It never removes any that are already here.
$('file').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  let d; try { d = JSON.parse(await file.text()); } catch {}
  if (d?.app !== 'kick-counter' || !Array.isArray(d.kicks)) return toast(T().badFile);
  d = normalise(d); let added = 0;
  const ok = commit(n => {
    const have = new Set(n.kicks.map(k => k.t)), fresh = d.kicks.filter(k => !have.has(k.t)); added = fresh.length;
    n.kicks = [...n.kicks, ...fresh].sort((a, b) => a.t - b.t);
    if (!n.mother || !n.baby) Object.assign(n, { mother: d.mother, baby: d.baby, goal: d.goal, email: d.email });
  });
  if (ok) { go('home'); toast(T().restored(added)); }
});

/* ---------- clock ----------
   The lock is worked out from the saved time of the last kick, so it stays right
   when the phone sleeps, the app is closed, or it is opened again. */
function tick() {
  const now = today();
  if (now !== shown) { if (sendDay === shown) sendDay = now; open.add(now); shown = now; if (['home', 'log', 'send'].includes(screen())) draw(); return; }
  if (screen() !== 'home') return;
  const s = left(), locked = $('kick').disabled;
  if (!!s !== locked) return draw();
  if (s) { $('sec').textContent = s; $('ring').setAttribute('stroke-dasharray', `${s} 60`); }
  const happy = Date.now() < happyUntil;
  $('asleep').classList.toggle('off', happy); $('awake').classList.toggle('off', !happy);
}
setInterval(tick, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
addEventListener('storage', e => { if (e.key === KEY) { S = load(); draw(readForm()); } });
draw();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
