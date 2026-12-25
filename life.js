'use strict';
/* Calm and safety, the weekly page, getting ready for birth, and life with the newborn. */
const SMALL = { month: 'short', day: 'numeric' }, LONG = { year: 'numeric', month: 'long', day: 'numeric' };
const sources = k => `<p class="note src">${T().source}: ${SOURCES[k].map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(', ')}</p>`;
const field = (id, label, attr = '', value = '') => `<label>${label}<input id="${id}" autocomplete="off" ${attr} value="${esc(value ?? '')}"></label>`;
const val = id => $(id).value.trim();
const rows = (items, none) => `<section class="g">${items.join('') || `<p>${none}</p>`}</section>`;
const line = (title, sub, end = '') => `<div class="li"><span class="grow"><b>${title}</b><br>${sub}</span>${end}</div>`;

/* ---------- look: day and night, text size, hand ---------- */
const isNight = () => S.theme === 'night' || S.theme === 'auto' && (h => h >= 20 || h < 6)(new Date().getHours());
function dress() {
  const c = document.documentElement.classList;
  c.toggle('night', isNight()); c.toggle('big', S.big); c.toggle('lefty', S.lefty);
  document.querySelector('meta[name=theme-color]').content = isNight() ? '#201a1f' : '#def6f4';
}
const seg = (a, options, now) => `<div class="seg" style="grid-template-columns:repeat(${options.length},1fr)">${options.map(([v, n]) => `<button type="button" data-a="${a}" data-n="${v}" aria-pressed="${String(now) === String(v)}">${n}</button>`).join('')}</div>`;
const lookPanel = () => { const t = T(); return `<section class="g"><h3>${t.look}</h3>${seg('theme', Object.entries(t.themes), S.theme)}${seg('big', t.sizes.map((n, i) => [i, n]), Number(S.big))}${seg('lefty', t.hands.map((n, i) => [i, n]), Number(S.lefty))}<p class="note" style="margin:0">${t.themeInfo}</p></section>`; };

/* ---------- the living baby ---------- */
function birthday() { // full months since the birth if today is the day, otherwise 0; someone born on the 31st has it on the last day of a short month
  if (!S.birth) return 0;
  const [y, m, d] = S.birth.day.split('-').map(Number), n = new Date(), last = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
  return n.getDate() === Math.min(d, last) ? Math.max(0, (n.getFullYear() - y) * 12 + n.getMonth() + 1 - m) : 0;
}
function portrait(awake) { // which picture suits the season and the hour
  const d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate(), h = d.getHours(), eve = md >= 1224 && md <= 1226;
  if (S.birth && !awake) return `img/${isNight() ? 'moon' : 'basket'}.webp`;
  if (awake && birthday()) return `img/birthday-${birthday() % 12 ? 'month' : 'year'}.webp`;
  const santa = eve || (md >= 1201 || md <= 106) && !isNight();
  return `img/${awake ? santa ? 'santa-awake' : 'awake' : santa ? 'santa-asleep' : isNight() ? 'night' : h >= 18 || h < 6 ? 'yawn' : 'asleep'}.webp`;
}
function decor() {
  const m = new Date().getMonth(), bits = [];
  if (isNight()) bits.push('<div class="stars"></div><i class="z z1">z</i><i class="z z2">z</i>');
  if (m === 11 || m < 2) bits.push(`<div class="snow">${[...Array(9)].map((_, i) => `<i style="left:${6 + i * 11}%;animation-delay:${-i * 1.7}s;animation-duration:${8 + i % 4 * 2}s"></i>`).join('')}</div>`);
  return bits.join('');
}

/* Every kick of today is a small star above the baby. A new one flies there from the button. */
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffd257" stroke="#fff6dc" stroke-width="1.500" stroke-linejoin="round" d="m12 2 2.900 6.400 7 .8-5.200 4.700 1.400 6.900L12 17.300l-6.100 3.500 1.400-6.900L2.100 9.200l7-.8z"/></svg>';
function todayStars() {
  return `<div class="mystars">${dayKicks(today()).slice(-60).map(k => { const r = random(k.t / 1000 | 0); return `<i data-t="${k.t}" style="left:${(46 + r() * 49).toFixed(1)}%;top:${(4 + r() * 21).toFixed(1)}%;width:${[11, 14, 18][(k.s || 2) - 1]}px">${STAR}</i>`; }).join('')}</div>`;
}
function flyStar(t) {
  const goal = document.querySelector(`.mystars [data-t="${t}"]`), from = $('kick'); if (!goal || !from || !goal.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const a = from.getBoundingClientRect(), b = goal.getBoundingClientRect(), z = document.documentElement.classList.contains('big') ? 1.14 : 1, x = (a.left + a.width / 2 - b.left - b.width / 2) / z, y = (a.top + a.height / 2 - b.top - b.height / 2) / z;
  goal.classList.add('fly'); // the card must not cut the star off while it is on its way
  const hero = goal.closest('.hero'); hero.classList.add('open');
  const move = goal.animate([{ transform: `translate(${x}px,${y}px) scale(3.500)`, offset: 0 }, { transform: `translate(${x * .75}px,${y * .45}px) scale(3) rotate(150deg)`, offset: .5 }, { transform: 'scale(1.900) rotate(360deg)', offset: .85 }, { transform: 'scale(1) rotate(360deg)', offset: 1 }], { duration: 1300, easing: 'ease-in-out' });
  move.onfinish = move.oncancel = () => { goal.classList.remove('fly'); hero.classList.remove('open'); };
}

/* ---------- something feels different ---------- */
const callButton = p => `<a class="call" href="tel:${p.phone.replace(/[^\d+]/g, '')}">${ICON.phone}<span><b>${esc(p.name || T().roles[p.role])}</b><small>${T().roles[p.role]}, ${esc(p.phone)}</small></span></a>`;
const byRole = () => [...S.people].sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role));
const topButtons = (t, label) => `<span class="rounds"><button class="round safe" data-a="tab" data-v="help" aria-label="${label}">${ICON.phone}</button><button class="round" data-a="set" aria-label="${t.set}">${ICON.set}</button></span>`;
const emergency = () => `<a class="call sos" href="tel:112">${ICON.phone}<span><b>112</b><small>${T().callNow}</small></span></a>`;
const calls = () => `${byRole().map(callButton).join('')}${S.people.length ? '' : `<div class="g"><p>${T().noPeople}</p><button class="sec" style="margin:10px 0 0" data-a="tab" data-v="people">${T().people}</button></div>`}${emergency()}`;
function weekAverage() {
  const n = [...Array(7)].map((_, i) => dayKicks(shift(today(), -1 - i)).length).filter(Boolean);
  return n.length ? mean(n).toLocaleString(S.lang === 'hu' ? 'hu-HU' : 'en-GB', { maximumFractionDigits: 1 }) : '–';
}

/* ---------- surprise messages ---------- */
const waiting = () => S.love.filter(m => !m.seen && m.day <= today()).sort((a, b) => a.day < b.day ? -1 : 1)[0];
const loveCard = () => waiting() ? `<button class="g envelope" data-a="tab" data-v="open">${ENVELOPE}<span class="n">${T().loveNew}</span></button>` : '';

/* ---------- baby tab ---------- */
const group = (title, tiles) => `<h2 class="grp">${title}</h2><div class="tiles">${tiles.filter(Boolean).join('')}</div>`;
const doneOf = l => T().ticked(CHECKS[l].filter(k => S.checks[l + '.' + k]).length, CHECKS[l].length);
const memoryTiles = (t, tile) => [
  S.due && !S.birth && tile('album', t.album, t.albumInfo(met().length, SIZES.length)), tile('sky', t.sky(esc(S.baby)), t.skyInfo(S.kicks.length)), tile('photos', t.photos), tile('guess', t.guess, S.guesses.length || ''),
  S.love.some(m => m.seen) && tile('loved', t.loveBox), S.birth && tile('firsts', t.firsts, esc(S.firsts.at(-1)?.text || '')), S.birth && tile('kicks', t.kicksOld, S.kicks.length), tile('keep', t.keepBook, 'PDF')];
const babyTiles = (t, tile, w, next, packed) => {
  const visits = tile('visits', t.visits, next ? whenText(next.when) : t.visitNone), notes = tile('notes', t.notes, S.notes.length ? esc(S.notes.at(-1).text.slice(0, 40)) : t.noteNone), mood = tile('mood', t.mood);
  return `${w >= 16 ? `<button class="g week" data-a="tab" data-v="week"><span class="n">${t.thisWeek}</span><span>${t.openWeek}</span></button>` : ''}
${group(t.gHealth, [tile('labor', t.labor, S.labor.at(-1)?.end === null ? t.laborRun : S.labor.length ? whenText(S.labor.at(-1).at.slice(0, 16)) : ''), notes, visits, mood])}
${group(t.gReady, [tile('bag', t.bag, t.bagDone(packed, S.bag.length)), tile('card', t.card), tile('go', t.go, doneOf('go')), tile('paper', t.paper, doneOf('paper'))])}
${group(t.gMemory, memoryTiles(t, tile))}<button class="cta arrive" data-a="tab" data-v="born">${t.born(esc(S.baby))}</button>`;
};

/* ---------- newborn ---------- */
const afterBirth = day => !!S.birth && day >= S.birth.day;
const running = () => S.care.filter(c => c.end === null);
const hours = ms => { const m = Math.round(ms / MIN); return S.lang === 'hu' ? `${Math.floor(m / 60)} ó ${m % 60} p` : `${Math.floor(m / 60)} h ${m % 60} min`; };
function careStats(day) {
  const from = +new Date(day + 'T00:00:00'), to = Math.min(+new Date(shift(day, 1) + 'T00:00:00'), Date.now()), all = S.care.filter(c => c.at.startsWith(day));
  let feeds = 0, end = -Infinity; // both sides within half an hour are one feed
  for (const c of S.care.filter(c => 'LRB'.includes(c.type))) { if (c.id - end > 30 * MIN && c.at.startsWith(day)) feeds++; end = c.end ?? Date.now(); }
  const sleep = S.care.filter(c => c.type === 'sleep').reduce((a, c) => a + Math.max(0, Math.min(c.end ?? Date.now(), to) - Math.max(c.id, from)), 0);
  return { all, feeds, wet: all.filter(c => c.type === 'wet').length, dirty: all.filter(c => c.type === 'dirty').length, sleep };
}
const careLine = c => line(hm(c), `${T().careT[c.type]}${TIMED.includes(c.type) ? `, ${c.end === null ? T().laborRun : hours(c.end - c.id)}` : ''}`, removeBtn('care', c.id));
function careReport(p, day) {
  const [a, b] = range(p, day), from = a < S.birth.day ? S.birth.day : a, to = b > today() ? today() : b, out = [], h = TEXT.hu, title = p === 'day' ? huDate(day) : `${huDate(from)} – ${huDate(to)}`;
  out.push(`${p === 'day' ? 'Dátum' : 'Időszak'}: ${title}`, `Baba: ${S.baby}`, `Született: ${huDate(S.birth.day)}`, '');
  for (let d = from; d <= to; d = shift(d, 1)) {
    const s = careStats(d), m = Math.round(s.sleep / MIN);
    out.push(`${p === 'day' ? '' : huDate(d, { month: 'short', day: 'numeric' }) + ' '}${s.all.length || s.sleep ? `Etetés: ${s.feeds}, pisis: ${s.wet}, kakis: ${s.dirty}, alvás: ${Math.floor(m / 60)} óra ${m % 60} perc` : 'nincs feljegyzés'}`);
    if (p === 'day' && s.all.length) out.push('', ...s.all.map(c => `${hm(c)} ${h.careT[c.type]}${TIMED.includes(c.type) && c.end !== null ? `, ${huSpan(c.end - c.id)}` : ''}`));
  }
  const notes = S.notes.filter(n => n.send && n.day >= from && n.day <= to);
  if (notes.length) out.push('', 'Jegyzetek és kérdések:', ...notes.map(n => `- ${n.text}`));
  return { title: `Babanapló – ${S.baby} – ${title}`, body: out.join('\n'), file: `babanaplo-${from}.txt` };
}
const currentReport = () => afterBirth(sendDay) ? careReport(period, sendDay) : report(period, sendDay);
const before = { home: SCREENS.home, log: SCREENS.log, baby: SCREENS.baby };
const careSummary = (s, t) => `<div class="tri"><div class="g">${t.nFeeds}<span class="n">${s.feeds}</span></div><div class="g">${t.nNappy}<span class="n">${s.wet} / ${s.dirty}</span></div><div class="g">${t.nSleep}<span class="n small">${hours(s.sleep)}</span></div></div>`;

Object.assign(SCREENS, {
  home: t => {
    if (!S.birth) return before.home(t);
    const feed = S.care.filter(c => 'LRB'.includes(c.type)).at(-1), side = S.care.filter(c => 'LR'.includes(c.type)).at(-1), run = running();
    return `<div class="top"><div><h1>${esc(t.hello(S.mother))}</h1><small>${esc(birthday() ? t.birthday(S.baby, birthday()) : t.oldDays(S.baby, Math.max(0, daysBetween(S.birth.day, today()))))}</small></div>${topButtons(t, t.babyHelp)}</div>${loveCard()}
<section class="hero born" data-a="poke">${decor()}<img id="${run.some(c => c.type === 'sleep') ? 'asleep' : 'awake'}" src="${portrait(!run.some(c => c.type === 'sleep'))}" alt=""><h2>${feeding() ? t.feedNow : t.lastFeed}</h2><span class="n big">${feed ? `<span data-since="${feed.end ?? feed.id}" data-short="1">${agoText(feed)}</span>` : '–'}</span><b>${feed ? side ? t.nextSide(t.careT[side.type]) : '' : t.noFeed}</b></section>
<div class="carepad">${CARE.map(c => { const r = run.find(x => x.type === c); return `<button class="g ${c} ${r ? 'on' : ''}" data-a="care" data-c="${c}"><b>${t.careT[c]}</b><span>${r ? `<span data-since="${r.id}">${clock(Date.now() - r.id)}</span><br>${t.stop}` : ''}</span></button>`; }).join('')}</div>
${careSummary(careStats(today()), t)}<div class="pills"><button class="un" data-a="tab" data-v="mood">${t.mood}</button></div><button class="diff" data-a="tab" data-v="help">${ICON.phone}${t.babyHelp}</button>`;
  },
  log: t => {
    if (!S.birth) return before.log(t);
    const days = [...new Set([today(), ...S.care.map(c => c.at.slice(0, 10)).reverse()])];
    return `<div class="top"><h1>${esc(S.baby)}</h1></div>${days.map(d => { const s = careStats(d); return `<details class="g" data-day="${d}" ${open.has(d) ? 'open' : ''}><summary><h3>${longDay(d)}</h3><span class="n">${s.feeds}</span></summary>${open.has(d) ? `<div style="height:12px"></div>${careSummary(s, t)}${s.all.map(careLine).reverse().join('') || `<p>${t.careNone}</p>`}` : ''}</details>`; }).join('')}`;
  },
  baby: t => {
    if (!S.birth) return before.baby(t);
    const tile = (v, title, sub = '') => `<button class="g tile ${v}" data-a="tab" data-v="${v}"><b>${title}</b><span>${sub}</span></button>`, b = S.birth, next = S.visits.filter(v => v.when >= nowMinute()).sort((x, y) => x.when < y.when ? -1 : 1)[0];
    return `<div class="top"><h1>${esc(S.baby)}</h1></div><section class="hero size"><img src="img/moon.webp" class="bundle" alt=""><h2>${esc(t.oldDays(S.baby, Math.max(0, daysBetween(b.day, today()))))}</h2><b style="margin-top:8px">${dateText(b.day, LONG)}${b.time ? `, ${b.time}` : ''}</b><p>${[b.g && t.weightG(b.g), b.cm && `${b.cm} cm`].filter(Boolean).join('<br>')}</p></section>
${group(t.gHealth, [tile('mood', t.mood), tile('notes', t.notes, S.notes.length ? esc(S.notes.at(-1).text.slice(0, 40)) : t.noteNone), tile('visits', t.visits, next ? whenText(next.when) : t.visitNone), tile('paper', t.paper, doneOf('paper'))])}${group(t.gMemory, memoryTiles(t, tile))}<button class="sec" style="margin-top:14px" data-a="tab" data-v="born">${t.bEdit}</button>`;
  },
  help: t => {
    if (S.birth) return `${subTop(t.babyHelp)}<div class="g alert"><p>${t.babyHelpText}</p></div>${emergency()}${byRole().map(callButton).join('')}<div class="g"><p>${t.babyHelpMore}</p></div>${sources('newborn')}`;
    const k = lastKick(), a = ageText(today());
    return `${subTop(t.diffTitle)}<div class="g alert"><p>${t.diffText}</p></div>${calls()}<section class="g say"><h3>${t.diffSay}</h3><dl>${a ? `<dt>${t.sayWeek}</dt><dd>${a}</dd>` : ''}<dt>${t.sayToday}</dt><dd>${dayKicks(today()).length}</dd><dt>${t.sayLast}</dt><dd>${k ? `${longDay(k.at.slice(0, 10))}, ${hm(k)}` : '–'}</dd><dt>${t.sayAvg}</dt><dd>${weekAverage()}</dd></dl><p>${t.sayUsual}</p></section><p class="note">${t.diffMore}</p>${sources('move')}`;
  },
  people: t => `${subTop(t.people)}${rows(byRole().map(p => line(esc(p.name || t.roles[p.role]), `${t.roles[p.role]}, ${esc(p.phone)}`, removeBtn('people', p.id))), t.noPeople)}<form class="g" data-f="people" novalidate><label>${t.role}<select id="p-role">${ROLES.map(r => `<option value="${r}">${t.roles[r]}</option>`).join('')}</select></label>${field('p-name', t.who, 'maxlength="60"')}${field('p-phone', t.phone, 'type="tel" maxlength="30"')}<button class="cta" style="margin:0">${t.add}</button></form>`,
  missed: t => `${subTop(t.missed)}<p class="note">${t.missedInfo}</p><form class="g" data-f="missed" novalidate>${field('m-day', t.day, `type="date" max="${today()}"`, today())}${field('m-time', t.time, 'type="time"', stamp(new Date(Date.now() - 5 * MIN)).slice(11, 16))}<button class="cta" style="margin:0">${t.missedAdd}</button></form>`,

  week: t => {
    const now = Math.min(41, age(today())?.w ?? 0), w = Math.min(shownWeek || now, now), r = WEEKS[w], hu = S.lang === 'hu';
    if (!r) return `${subTop(t.thisWeek)}<div class="g"><p>${t.noLetter}</p></div>`;
    const [baby, mama, letter] = hu ? r.slice(3) : r, prep = PREPARE.filter(p => p[0] <= w).at(-1), i = hu ? 3 : 2, asked = new Set(S.notes.map(n => n.text));
    const ask = QUESTIONS.filter(q => w >= q[0] && w <= q[1] && !asked.has(q[2]) && !asked.has(q[3])).slice(0, 4);
    return `${subTop(t.weekTitle(w))}<div class="pick"><button class="round" data-a="week" data-n="-1" ${w <= 16 ? 'disabled' : ''} aria-label="${t.prevP}">${ICON.back}</button><img src="img/size/${sizeOf(w)[1]}.webp" alt=""><button class="round" data-a="week" data-n="1" ${w >= now ? 'disabled' : ''} aria-label="${t.nextP}">${ICON.fwd}</button></div>
<section class="g letter"><h3>${t.wLetter(esc(S.baby))}</h3><p>${letter}</p></section><section class="g"><h3>${t.wBaby(esc(S.baby))}</h3><p>${baby}</p></section><section class="g"><h3>${t.wMama}</h3><p>${mama}</p></section><section class="g"><h3>${t.wPrep}</h3><p>${prep[i - 1]}</p></section>
${ask.length ? `<section class="g"><h3>${t.wAsk}</h3>${ask.map(q => `<div class="li"><span class="grow"><b>${q[i]}</b></span><button class="x add" data-a="ask" data-q="${QUESTIONS.indexOf(q)}" aria-label="${t.wAdd}">${ICON.plus}</button></div>`).join('')}</section>` : ''}<p class="note">${t.wInfo}</p>${sources('weeks')}`;
  },
  love: t => `${subTop(t.love)}<p class="note">${t.loveInfo}</p><form class="g" data-f="love" novalidate>${field('l-day', t.loveDay, 'type="date"', shift(today(), 1))}<label>${t.loveText}<textarea id="l-text" rows="4" maxlength="1000"></textarea></label><button class="cta" style="margin:0">${t.add}</button></form>${S.love.length ? `${rows([...S.love].sort((a, b) => a.day < b.day ? -1 : 1).map(m => line(dateText(m.day, LONG), m.seen ? t.loveSeen : t.loveHidden, removeBtn('love', m.id))))}<button class="sec" data-a="loveFile">${t.loveFile}</button>` : ''}<p class="note">${t.loveFileInfo}</p>`,
  open: t => { const m = opened || waiting(); return m ? `${subTop(t.loveNew)}<div class="g letter big">${ENVELOPE}<p>${esc(m.text)}</p></div>` : `${subTop(t.loveBox)}<div class="g"><p>${t.loveNone}</p></div>`; },
  loved: t => `${subTop(t.loveBox)}${S.love.filter(m => m.seen).reverse().map(m => `<section class="g letter"><h3>${dateText(m.day, LONG)}</h3><p>${esc(m.text)}</p></section>`).join('') || `<div class="g"><p>${t.loveNone}</p></div>`}`,

  card: t => `${subTop(t.card)}<p class="note">${t.cardInfo}</p><form class="g" data-f="card">${CARD.map(k => k === 'wishes' || k === 'health' ? `<label>${t.cardF[k]}<textarea id="c-${k}" rows="3" maxlength="600">${esc(S.card[k])}</textarea></label>` : field('c-' + k, t.cardF[k], 'maxlength="600"', S.card[k])).join('')}<button class="cta" style="margin:0">${t.save}</button></form><button class="sec" data-a="cardShare">${t.cardShare}</button>`,
  go: t => `${subTop(t.go)}<p class="note">${t.goInfo}</p>${byRole().filter(p => p.role === 'ward' || p.role === 'partner').map(callButton).join('')}<section class="g">${CHECKS.go.map(k => check('go', k, t.goT[k])).join('')}</section>`,
  paper: t => `${subTop(t.paper)}<p class="note">${t.paperInfo}</p><section class="g">${CHECKS.paper.map(k => check('paper', k, t.paperT[k][0], k === 'csed' && S.due && !S.birth ? `${t.paperT[k][1]} (${dateText(shift(S.due, -28), LONG)})` : k === 'grant' && S.birth ? `${t.paperT[k][1]} (${dateText(sixMonths(S.birth.day), LONG)})` : t.paperT[k][1])).join('')}</section>${sources('paper')}`,
  born: t => { const b = S.birth || {}; return `${subTop(S.birth ? t.bEdit : t.born(esc(S.baby)))}<div class="wel"><img src="img/moon.webp" class="cradle" alt=""></div>${S.birth ? '' : `<p class="note">${t.bornInfo}</p>`}<form class="g" data-f="born" novalidate>${field('b-day', t.bDay, `type="date" max="${today()}"`, b.day || today())}${field('b-time', t.bTime, 'type="time"', b.time)}${field('b-g', t.bWeight, 'inputmode="numeric" maxlength="4"', b.g)}${field('b-cm', t.bLength, 'inputmode="decimal" maxlength="4"', b.cm)}<p class="err" id="err" role="alert" hidden></p><button class="cta" style="margin:0">${S.birth ? t.save : t.bSave}</button></form>${S.birth ? `<button class="sec" data-a="unborn">${t.bBack}</button>` : ''}`; },
  mood: t => { const last = S.mood.filter(m => m.day === today()).at(-1); return `${subTop(t.mood)}<p class="note">${t.moodInfo}</p><div class="g moods">${t.moods.map((m, i) => `<button data-a="mood" data-n="${i}" aria-pressed="${last?.m === i}">${face(i)}<span>${m}</span></button>`).join('')}</div>${last && last.m < 2 ? `<div class="g alert"><p>${t.moodLow}</p></div>` : ''}
<div class="g"><p>${t.moodText}</p></div><div class="g alert"><p>${t.moodUrgent}</p></div>${emergency()}<a class="call" href="tel:116123">${ICON.phone}<span><b>116-123</b></span></a>${byRole().map(callButton).join('')}${S.mood.length ? `<section class="g"><div class="moodline">${S.mood.slice(-14).map(m => `<span>${face(m.m)}${dateText(m.day, { day: 'numeric' })}</span>`).join('')}</div></section>` : ''}${sources('mood')}`; },
  firsts: t => `${subTop(t.firsts)}<form class="g" data-f="firsts" novalidate><div class="chips">${t.firstsIdeas.map(x => `<button type="button" data-a="idea">${x}</button>`).join('')}</div>${field('f-what', t.firstsWhat, 'maxlength="200"')}${field('f-day', t.day, `type="date" max="${today()}"`, today())}<button class="cta" style="margin:0">${t.add}</button></form>${rows([...S.firsts].sort((a, b) => a.day < b.day ? 1 : -1).map(f => line(esc(f.text), dateText(f.day, LONG), removeBtn('firsts', f.id))), t.firstsNone)}`,
  kicks: t => before.log(t).replace(/<div class="top">.*?<\/div>/, subTop(t.kicksOld)),
  guess: t => {
    const b = S.birth, off = g => Math.abs(daysBetween(g.day, b.day)), best = b && S.guesses.length ? Math.min(...S.guesses.map(off)) : null, wg = b?.g ? S.guesses.filter(g => g.g) : [], bestG = wg.length ? Math.min(...wg.map(g => Math.abs(g.g - b.g))) : null;
    return `${subTop(t.guess)}${rows([...S.guesses].sort((x, y) => x.day < y.day ? -1 : 1).map(g => line(`${esc(g.who)}${best !== null && off(g) === best ? `<em>${t.guessWin}</em>` : ''}${bestG !== null && g.g && Math.abs(g.g - b.g) === bestG ? `<em>${t.guessWinG}</em>` : ''}`, `${dateText(g.day, LONG)}${g.g ? `, ${g.g} g` : ''}`, removeBtn('guesses', g.id))), t.guessNone)}${b ? '' : `<form class="g" data-f="guess" novalidate>${field('g-who', t.guessWho, 'maxlength="60"')}${field('g-day', t.guessDay, 'type="date"', S.due)}${field('g-g', t.guessG, 'inputmode="numeric" maxlength="4"')}<button class="cta" style="margin:0">${t.add}</button></form>`}`;
  }
});
const sixMonths = day => { const d = noon(day), n = d.getDate(); d.setMonth(d.getMonth() + 6); if (d.getDate() !== n) d.setDate(0); return iso(d); };
const check = (l, k, title, sub = '') => `<div class="li"><button class="chk" role="checkbox" aria-checked="${!!S.checks[l + '.' + k]}" data-a="tickOff" data-k="${l}.${k}"><i></i><span>${title}${sub ? `<small>${sub}</small>` : ''}</span></button></div>`;
const face = i => `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="${['#b9a7d9', '#a9bfe6', '#9fdcdc', '#ffd59a', '#ffb0bd'][i]}"/><g fill="none" stroke="#123a40" stroke-width="2.600" stroke-linecap="round"><path d="M13 16v.5M27 16v.5"/><path d="${['M12 30q8-9 16 0', 'M13 28q7-5 14 0', 'M13 27h14', 'M13 25q7 6 14 0', 'M12 24q8 11 16 0'][i]}"/></g></svg>`;
const feeding = () => running().find(c => 'LR'.includes(c.type));
const agoText = feed => short(Date.now() - (feed.end ?? feed.id));
const short = ms => { const m = Math.max(0, Math.floor(ms / MIN)); return `${Math.floor(m / 60)}:${pad(m % 60)}`; };

/* ---------- calendar ---------- */
function calendar(visits) { // times without a zone, so 9:30 stays 9:30 on every phone
  const esc5545 = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), flat = s => s.replace(/[-:]/g, ''), enc = new TextEncoder();
  const fold = l => { let out = '', n = 0; for (const ch of l) { const b = enc.encode(ch).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += ch; n += b; } return out; };
  const made = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kick counter//EN', ...visits.flatMap(v => ['BEGIN:VEVENT', `UID:visit-${v.id}@kick-counter`, `DTSTAMP:${made}`, `DTSTART:${flat(v.when)}00`, 'DURATION:PT1H', `SUMMARY:${esc5545(v.text)}`,
    ...['-P1D', '-PT2H'].flatMap(x => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc5545(v.text)}`, `TRIGGER:${x}`, 'END:VALARM']), 'END:VEVENT']), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

/* ---------- actions ---------- */
let shownWeek = 0, opened = null, poked = 0, wake = null;
const put = (key, item) => commit(n => { n[key].push({ id: nextId(n[key]), ...item }); n[key].sort((a, b) => a.id - b.id); });
Object.assign(ACT, {
  theme: b => keepForm(n => { n.theme = b.dataset.n; }), big: b => keepForm(n => { n.big = b.dataset.n === '1'; }), lefty: b => keepForm(n => { n.lefty = b.dataset.n === '1'; }),
  feel(b) { const t = lastKick()?.t; commit(n => { const k = n.kicks.find(x => x.t === t); if (k) k.s = Number(b.dataset.n); }); draw(); },
  poke() { if (S.birth) return; happyUntil = Math.max(happyUntil, Date.now() + 2500); $('awake').classList.add('hop'); poked = 1; tick(); },
  week(b) { const now = Math.min(41, age(today()).w); shownWeek = Math.min(now, Math.max(16, (shownWeek || now) + Number(b.dataset.n))); draw(); scrollTo(0, 0); },
  ask(b) { const q = QUESTIONS[b.dataset.q]; if (put('notes', { day: today(), text: q[S.lang === 'hu' ? 3 : 2], send: true })) { draw(); toast(T().wAdded); } },
  tickOff(b) { commit(n => { const k = b.dataset.k; if (n.checks[k]) delete n.checks[k]; else n.checks[k] = true; }); draw(); },
  cal() { const v = S.visits.filter(x => x.when >= nowMinute()); return v.length ? shareFile('kick-counter.ics', 'text/calendar', calendar(v), T().visits) : toast(T().calNone); },
  loveFile: () => shareFile('surprise.json', 'application/json', JSON.stringify({ app: 'kick-counter', kind: 'love', kicks: [], love: S.love.filter(m => !m.seen) }), 'surprise'),
  cardShare() { const h = TEXT.hu; return shareFile('szulesi-kartya.txt', 'text/plain', '\ufeff' + [h.card, '', `Anya: ${S.mother}`, ...(S.due ? [`Várható időpont: ${huDate(S.due)}`, `Terhességi kor: ${ageText(today(), h)}`] : []), ...CARD.filter(k => S.card[k]).map(k => `${h.cardF[k]}: ${S.card[k]}`), ...byRole().map(p => `${h.roles[p.role]}: ${p.name} ${p.phone}`)].join('\r\n'), h.card); },
  unborn() { if (commit(n => { n.birth = null; })) go('home'); },
  mood(b) { commit(n => { n.mood = n.mood.filter(m => m.day !== today()); n.mood.push({ id: nextId(n.mood), day: today(), m: Number(b.dataset.n) }); }); draw(); },
  idea(b) { $('f-what').value = b.textContent; },
  care(b) {
    const type = b.dataset.c, d = new Date(), now = d.getTime();
    commit(n => {
      const open = n.care.filter(c => c.end === null), same = open.find(c => c.type === type), stop = c => { c.end = Math.max(c.id, now); };
      if (same) return stop(same);
      if (type !== 'wet' && type !== 'dirty') open.forEach(stop); // a new feed or nap ends whatever was running
      const id = nextId(n.care); n.care.push({ id, at: stamp(d), type, end: TIMED.includes(type) ? null : id });
    });
    draw();
    const last = S.care.at(-1);
    if (last?.type === type && Date.now() - last.id < 2000) { removed = null; toast(T().careT[type], `<button data-a="remove" data-k="care" data-id="${last.id}">${T().putBack}</button>`); }
  }
});
const plain = f => { const e = $('err'); if (e) { e.textContent = f; e.hidden = false; } else toast(f); };
Object.assign(FORM, {
  people() { const phone = val('p-phone'); if (!PHONE.test(phone)) return toast(T().badPhone); if (put('people', { role: $('p-role').value, name: val('p-name'), phone })) draw(); },
  missed() {
    const at = `${val('m-day')}T${val('m-time').slice(0, 5)}:00`, t = +new Date(at);
    if (!isKick({ t, at }) || t > Date.now()) return toast(T().missedBad);
    if (load().kicks.some(k => Math.abs(k.t - t) < LOCK)) return toast(T().missedNear);
    if (commit(n => { n.kicks.push({ t, at, late: true }); n.kicks.sort((a, b) => a.t - b.t); n.goals[at.slice(0, 10)] ||= n.goal; })) { go('home'); toast(T().missedOk, `<button data-a="unmiss" data-t="${t}">${T().putBack}</button>`); }
  },
  love() { const text = val('l-text'), day = $('l-day').value; if (text && DAY.test(day) && put('love', { day, text, seen: false })) draw(); },
  card() { if (commit(n => { for (const k of CARD) n.card[k] = val('c-' + k); })) toast(T().saved); },
  born() {
    const day = $('b-day').value, g = val('b-g') ? Number(val('b-g')) : null, cm = val('b-cm') ? Number(val('b-cm').replace(',', '.')) : null, first = !S.birth;
    if (!DAY.test(day) || day > today() || g !== null && number(g, 300, 7000) === null || cm !== null && number(cm, 20, 70) === null) return plain(T().bBad);
    if (commit(n => { n.birth = { day, time: $('b-time').value.slice(0, 5), g, cm }; })) { go('home'); if (first) confetti(); }
  },
  firsts() { const text = val('f-what'), day = $('f-day').value; if (text && DAY.test(day) && put('firsts', { day, text })) draw(); },
  guess() { const who = val('g-who'), day = $('g-day').value, g = number(Number(val('g-g')), 300, 7000); if (who && DAY.test(day) && put('guesses', { who, day, g })) draw(); }
});
ACT.unmiss = b => { $('toast').hidden = true; if (commit(n => { n.kicks = n.kicks.filter(k => k.t !== Number(b.dataset.t)); })) draw(); };
function confetti() {
  const c = document.createElement('div'); c.className = 'confetti'; c.innerHTML = [...Array(36)].map((_, i) => `<i style="left:${i * 2.8}%;background:${['#ff9aaa', '#3cc8cc', '#ffd59a', '#fff'][i % 4]};animation-delay:${(i * 7 % 20) / 10}s"></i>`).join('');
  document.body.append(c); setTimeout(() => c.remove(), 6500);
}

/* ---------- what keeps running ---------- */
function hush() { if (view !== 'week') shownWeek = 0; if (view !== 'open') opened = null; }
function tickLife() {
  if (isNight() !== document.documentElement.classList.contains('night')) { dress(); if (screen() === 'home') draw(); }
  if (screen() === 'home') for (const id of ['asleep', 'awake']) { const e = $(id), src = portrait(id === 'awake'); if (e && e.getAttribute('src') !== src) e.src = src; }
  for (const e of document.querySelectorAll('[data-since]')) e.textContent = (e.dataset.short ? short : clock)(Date.now() - e.dataset.since);
}
async function stayAwake() { // keeps the screen on only while a contraction or a feed is being timed
  const want = !document.hidden && (screen() === 'labor' && S.labor.at(-1)?.end === null || screen() === 'home' && !!S.birth && running().some(c => c.type !== 'sleep'));
  try { if (want && !wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } else if (!want && wake) { const w = wake; wake = null; await w.release(); } } catch { wake = null; }
}
document.addEventListener('visibilitychange', stayAwake);
function afterDraw() {
  stayAwake();
  if (screen() === 'open' && !opened && waiting()) { opened = waiting(); const id = opened.id; commit(n => { const m = n.love.find(x => x.id === id); if (m) m.seen = true; }); }
  if (screen() === 'sky') paintSky($('sky'));
  if (screen() === 'photos') showPhotos();
}
