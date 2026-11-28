(() => {
const T = window.TOPICS;
const KEY = 'czech-cat-v1';
const GOAL = 10;
const DEF = { done: {}, total: 0, today: { day: '', n: 0 }, streak: 0, lastDay: null, xp: 0 };
const load = () => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return { ...DEF }; } };
let S = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const dayKey = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const todayN = () => S.today.day === dayKey() ? S.today.n : 0;

const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const low = s => s.toLowerCase();
const strip = w => w.replace(/[.,!?;:]/g, '');

// Lessons get ids and links back to their topic.
const ALL = [];
T.forEach(t => t.lessons.forEach((l, i) => { l.id = t.id + '-' + (i + 1); l.topic = t; l.i = i; ALL.push(l); }));
const form = ex => ex.match(/\*(.+?)\*/)[1];
const bold = ex => esc(ex).replace(/\*(.+?)\*/, '<b>$1</b>');
const blankify = (ex, fill) => esc(ex).replace(/\*(.+?)\*/, `<span class="blank${fill ? ' filled' : ''}">${fill ? esc(fill) : '&nbsp;'}</span>`);

// ---------- Voice ----------
let csVoice = null;
const hasTTS = 'speechSynthesis' in window;
const loadVoices = () => { const v = speechSynthesis.getVoices(); csVoice = v.find(x => /^cs/i.test(x.lang)) || null; };
if (hasTTS) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function say(text, slow) {
  if (!hasTTS) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\*/g, ''));
  u.lang = 'cs-CZ'; if (csVoice) u.voice = csVoice; u.rate = slow ? 0.6 : 0.9;
  speechSynthesis.speak(u);
}
const spk = (text, cls = '') => `<button class="spk ${cls}" data-say="${esc(text.replace(/\*/g, ''))}" aria-label="Послушать">🔊</button>`;
app.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) { e.stopPropagation(); say(b.dataset.say, b.classList.contains('slow')); } });

// ---------- Cat ----------
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
function catSVG(f, total, cls = '') {
  const fur = mix('#a8a29c', '#ff9f1c', f), dark = mix('#77716c', '#e07b00', f), belly = mix('#cfcac5', '#ffe3b5', f);
  const brx = 24 + 46 * f, bry = 36 + 12 * f, by = 142, hr = 30 + 6 * f, hy = 80;
  const droop = Math.max(0, 1 - f / 0.4) * 32;
  const tailEnd = f < 0.3 ? `${100 + brx + 28} ${by + 40}` : `${100 + brx + 26} ${by - 40}`;
  let s = `<svg class="cat ${cls}" viewBox="0 0 220 210" role="img" aria-label="Котик">`;
  s += `<ellipse cx="105" cy="${by + bry + 6}" rx="${brx + 20}" ry="7" fill="#000" opacity=".12"/>`;
  s += `<path d="M ${100 + brx - 8} ${by + 22} Q ${100 + brx + 40} ${by + 20} ${tailEnd}" stroke="${fur}" stroke-width="${5 + 9 * f}" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="100" cy="${by}" rx="${brx}" ry="${bry}" fill="${fur}"/>`;
  s += `<ellipse cx="100" cy="${by + 8}" rx="${brx * 0.58}" ry="${bry * 0.7}" fill="${belly}"/>`;
  if (f < 0.25) for (let k = 0; k < 3; k++) { const y = by - 10 + k * 9; s += `<path d="M ${100 - brx + 6} ${y} q 8 -3 14 0 M ${100 + brx - 6} ${y} q -8 -3 -14 0" stroke="${dark}" stroke-width="2" fill="none" opacity=".7"/>`; }
  if (f < 0.45) { const o = ((0.45 - f) * 2).toFixed(2); s += `<g fill="${dark}" opacity="${o}"><ellipse cx="${100 - brx * 0.5}" cy="${by - 14}" rx="7" ry="5"/><ellipse cx="${100 + brx * 0.45}" cy="${by + 16}" rx="6" ry="4"/><ellipse cx="88" cy="${hy - 18}" rx="5" ry="3"/></g>`; }
  if (f > 0.5) s += `<g stroke="${dark}" stroke-width="4" stroke-linecap="round" opacity=".55"><path d="M ${100 - brx + 4} ${by - 8} h 12 M ${100 - brx + 2} ${by + 6} h 12 M ${100 + brx - 4} ${by - 8} h -12 M ${100 + brx - 2} ${by + 6} h -12"/></g>`;
  s += `<ellipse cx="${100 - 12 - f * 12}" cy="${by + bry - 4}" rx="${10 + 4 * f}" ry="7" fill="${fur}"/><ellipse cx="${100 + 12 + f * 12}" cy="${by + bry - 4}" rx="${10 + 4 * f}" ry="7" fill="${fur}"/>`;
  if (total >= 25) s += `<rect x="72" y="${hy + hr - 6}" width="56" height="9" rx="4.5" fill="#e63946"/><circle cx="100" cy="${hy + hr + 7}" r="6" fill="#ffd166" stroke="#c99a00"/>`;
  // ears
  s += `<g transform="rotate(${-droop} 80 ${hy - 20})"><polygon points="68,${hy - 12} 74,${hy - 50} 96,${hy - 28}" fill="${fur}"/><polygon points="73,${hy - 18} 76,${hy - 40} 89,${hy - 27}" fill="#f4a7b9"/></g>`;
  s += `<g transform="rotate(${droop} 120 ${hy - 20})"><polygon points="132,${hy - 12} 126,${hy - 50} 104,${hy - 28}" fill="${fur}"/><polygon points="127,${hy - 18} 124,${hy - 40} 111,${hy - 27}" fill="#f4a7b9"/></g>`;
  s += `<circle cx="100" cy="${hy}" r="${hr}" fill="${fur}"/>`;
  if (f > 0.5) s += `<g stroke="${dark}" stroke-width="3.5" stroke-linecap="round" opacity=".55"><path d="M 92 ${hy - hr + 4} v 10 M 100 ${hy - hr + 2} v 12 M 108 ${hy - hr + 4} v 10"/></g>`;
  // eyes
  const ey = hy - 2;
  if (f < 0.3) {
    s += `<g fill="#3a3a3a"><ellipse cx="88" cy="${ey + 2}" rx="4" ry="3"/><ellipse cx="112" cy="${ey + 2}" rx="4" ry="3"/></g>`;
    s += `<path d="M 81 ${ey - 9} L 93 ${ey - 5} M 119 ${ey - 9} L 107 ${ey - 5}" stroke="#3a3a3a" stroke-width="2.5" stroke-linecap="round" transform="scale(1 1)"/>`;
    s += `<path d="M 86 ${ey + 7} q -3 6 0 9 q 3 -3 0 -9" fill="#6ec1ff"/>`;
  } else if (f < 0.8) {
    s += `<g><circle cx="88" cy="${ey}" r="6.5" fill="#2d2d2d"/><circle cx="112" cy="${ey}" r="6.5" fill="#2d2d2d"/><circle cx="90" cy="${ey - 2}" r="2.2" fill="#fff"/><circle cx="114" cy="${ey - 2}" r="2.2" fill="#fff"/></g>`;
  } else {
    s += `<path d="M 81 ${ey + 2} Q 88 ${ey - 8} 95 ${ey + 2} M 105 ${ey + 2} Q 112 ${ey - 8} 119 ${ey + 2}" stroke="#2d2d2d" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }
  if (f > 0.6) s += `<ellipse cx="80" cy="${ey + 12}" rx="7" ry="4" fill="#ff7b9c" opacity=".45"/><ellipse cx="120" cy="${ey + 12}" rx="7" ry="4" fill="#ff7b9c" opacity=".45"/>`;
  s += `<polygon points="96,${ey + 10} 104,${ey + 10} 100,${ey + 15}" fill="#e8708a"/>`;
  s += f < 0.3
    ? `<path d="M 93 ${ey + 23} Q 100 ${ey + 17} 107 ${ey + 23}" stroke="#3a3a3a" stroke-width="2" fill="none"/>`
    : `<path d="M 92 ${ey + 17} Q 96 ${ey + 22} 100 ${ey + 16} Q 104 ${ey + 22} 108 ${ey + 17}" stroke="#3a3a3a" stroke-width="2" fill="none"/>`;
  s += `<g stroke="#555" stroke-width="1.3" opacity=".7"><path d="M 78 ${ey + 13} l -22 -4 M 78 ${ey + 17} l -22 3 M 122 ${ey + 13} l 22 -4 M 122 ${ey + 17} l 22 3"/></g>`;
  if (total >= 10) s += `<g transform="translate(124 ${hy - 26})"><polygon points="0,0 -11,-8 -11,8" fill="#ff5d8f"/><polygon points="0,0 11,-8 11,8" fill="#ff5d8f"/><circle r="4" fill="#ff8fb1"/></g>`;
  if (total >= 45) s += `<g transform="translate(74 ${hy - 28})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 6}" cy="${Math.sin(a * Math.PI / 180) * 6}" r="4.5" fill="#fff"/>`).join('')}<circle r="3.5" fill="#ffd166"/></g>`;
  if (total >= 60) s += `<polygon points="84,${hy - hr - 2} 84,${hy - hr - 20} 92,${hy - hr - 10} 100,${hy - hr - 24} 108,${hy - hr - 10} 116,${hy - hr - 20} 116,${hy - hr - 2}" fill="#ffd166" stroke="#c99a00" stroke-width="1.5"/>`;
  if (f >= 1) s += `<g fill="#ffd166">${[[30, 40], [190, 50], [20, 150], [200, 140]].map(([x, y]) => `<path d="M ${x} ${y - 9} L ${x + 3} ${y - 3} L ${x + 9} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 9} L ${x - 3} ${y + 3} L ${x - 9} ${y} L ${x - 3} ${y - 3} Z"/>`).join('')}</g>`;
  return s + '</svg>';
}
function mood(n) {
  if (n === 0) return 'Котик худой и голодный… 😿 Пройди урок — покорми его рыбкой!';
  if (n < 4) return 'Уже лучше! Котик ест рыбку и ждёт ещё 🐟';
  if (n < 7) return 'Котик повеселел и округлился! 😺';
  if (n < GOAL) return `Почти круглый! Ещё ${GOAL - n} — и будет идеальный кот!`;
  return 'Идеальный пушистый кот! Ты молодец! 🎉 Можно учить дальше.';
}
const nextGift = t => t < 10 ? `🎀 бантик через ${10 - t}` : t < 25 ? `🔔 колокольчик через ${25 - t}` : t < 45 ? `🌼 цветок через ${45 - t}` : t < 60 ? `👑 корона через ${60 - t}` : '👑 все украшения собраны!';

function topbar() { $('#streak').textContent = S.streak; $('#fish').textContent = todayN(); }

// ---------- Install ----------
let installEvt = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (onHome) home(); });
addEventListener('appinstalled', () => { installEvt = null; if (onHome) home(); });
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// ---------- Home ----------
let onHome = false;
const nextIn = t => { const k = t.lessons.findIndex(l => !S.done[l.id]); return k; };
function home() {
  onHome = true; if (hasTTS) speechSynthesis.cancel(); topbar();
  const n = todayN(), f = Math.min(n, GOAL) / GOAL;
  const install = standalone ? '' : `<div class="tip">📲 <b>Ярлык на экран:</b> ${installEvt ? '<button class="btn small" id="installBtn">Установить</button>' :
    isIOS ? 'нажми «Поделиться» ⬆️ → «На экран Домой».' : 'в Chrome нажми ⋮ → «Добавить на главный экран».'}</div>`;
  const noVoice = hasTTS && !csVoice ? '<div class="tip">🔇 Чешского голоса пока не видно. Если звук не чешский — установи чешский голос в настройках «Синтез речи» планшета.</div>' : '';
  app.innerHTML = `<section class="home">
    <div class="catcard">
      ${catSVG(f, S.total)}
      <p class="mood">${mood(n)}</p>
      <div class="feed"><div class="bar"><i style="width:${f * 100}%"></i></div><b>🐟 ${n} / ${GOAL} уроков сегодня</b></div>
      <p class="muted">Всего уроков: ${S.total} · ${nextGift(S.total)}</p>
      ${install}${noVoice}
    </div>
    <div class="topics">${T.map(topicHTML).join('')}</div>
  </section>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => lesson(ALL.find(l => l.id === b.dataset.l)));
  const ib = $('#installBtn'); if (ib) ib.onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; home(); };
  scrollTo(0, 0);
}
function topicHTML(t) {
  const ni = nextIn(t), d = t.lessons.filter(l => S.done[l.id]).length;
  return `<div class="topic"><div class="thead"><span class="temoji">${t.emoji}</span><div><h2>${esc(t.title)}</h2><small>${esc(t.cs)} · ${d}/${t.lessons.length}</small></div></div>
    <div class="bubbles">${t.lessons.map((l, i) => {
      const done = !!S.done[l.id], cur = i === ni, open = done || cur;
      return `<button class="bubble ${done ? 'done' : cur ? 'current' : 'locked'}" ${open ? `data-l="${l.id}"` : 'disabled'} title="${esc(l.w.map(w => w[0]).join(', '))}">${done ? '✓' : cur ? '▶' : '🔒'}<span>${esc(l.w[0][0])}</span></button>`;
    }).join('')}</div></div>`;
}

// ---------- Lesson tasks ----------
function makeTasks(l) {
  const t = l.topic, [A, B] = l.w;
  const tw = t.lessons.flatMap(x => x.w), gw = ALL.flatMap(x => x.w);
  const pickN = (right, first, rest, n = 4) => {
    const seen = new Set([low(right)]), out = [right];
    for (const p of [first, ...rest]) { if (out.length >= n) break; if (!seen.has(low(p))) { seen.add(low(p)); out.push(p); } }
    return shuffle(out);
  };
  const topicForms = t.lessons.flatMap(x => x.w.map(w => form(w[2])));
  const sTokens = l.s[0].split(' ').map(strip);
  const extra = [];
  const tset = new Set(sTokens.map(low));
  for (const w of shuffle(t.lessons.filter(x => x !== l).flatMap(x => x.s[0].split(' ').map(strip)))) {
    if (extra.length >= 2) break; if (!tset.has(low(w)) && !extra.some(e => low(e) === low(w))) extra.push(w);
  }
  return [
    { type: 'intro' },
    { type: 'choice', dir: 'ru-cs', w: A, right: A[0], options: pickN(A[0], B[0], shuffle(tw.map(x => x[0])).concat(shuffle(gw.map(x => x[0])))) },
    { type: 'choice', dir: 'cs-ru', w: B, right: B[1], options: pickN(B[1], A[1], shuffle(tw.map(x => x[1])).concat(shuffle(gw.map(x => x[1])))) },
    { type: 'blank', w: A, right: form(A[2]), options: pickN(form(A[2]), form(B[2]), shuffle(topicForms)) },
    { type: 'blank', w: B, right: form(B[2]), options: pickN(form(B[2]), form(A[2]), shuffle(topicForms)) },
    { type: 'build', tokens: shuffle(sTokens.concat(extra).map((w, i) => ({ w, i }))), answer: sTokens },
  ];
}

function lesson(l) {
  onHome = false;
  const tasks = makeTasks(l);
  let queue = tasks.map((t, i) => ({ ...t, k: i }));
  const solved = new Set();
  let mistakes = 0;
  const before = todayN();

  const shell = (inner, foot = '') => {
    app.innerHTML = `<section class="lesson">
      <div class="lhead"><button class="x" id="quit" aria-label="Выйти">✕</button>
      <div class="bar big"><i style="width:${solved.size / tasks.length * 100}%"></i></div>
      <span class="mini">${catSVG(Math.min(before, GOAL) / GOAL, S.total)}</span></div>
      <div class="card">${inner}</div><div class="foot" id="foot">${foot}</div></section>`;
    $('#quit').onclick = () => { if (confirm('Выйти из урока? Прогресс урока не сохранится.')) home(); };
  };

  function next() {
    if (!queue.length) return finish();
    const t = queue[0];
    ({ intro, choice, blank, build })[t.type](t);
  }
  function result(t, ok, rightText, sayText) {
    queue.shift();
    if (ok) { solved.add(t.k); } else { mistakes++; queue.push({ ...t, retry: true, options: t.options && shuffle(t.options), tokens: t.tokens && shuffle(t.tokens) }); }
    if (navigator.vibrate) try { navigator.vibrate(ok ? 30 : [60, 40, 60]); } catch (e) {}
    if (sayText) say(sayText);
    const foot = $('#foot');
    foot.className = 'foot ' + (ok ? 'good' : 'bad');
    foot.innerHTML = `<div class="fb"><b>${ok ? pickPraise() : '😿 Не совсем. Правильно:'}</b>${ok ? '' : `<div class="right">${esc(rightText)}</div>`}</div>
      <button class="btn ${ok ? '' : 'red'}" id="go">Дальше</button>`;
    $('.bar.big i').style.width = solved.size / tasks.length * 100 + '%';
    $('#go').onclick = next; $('#go').focus();
  }
  const praises = ['Отлично! 😺', 'Мяу, верно! 🐾', 'Супер! 🐟', 'Правильно! ✨', 'Výborně! 👏'];
  const pickPraise = () => praises[Math.random() * praises.length | 0];
  const retryTag = t => t.retry ? '<div class="retry">🔁 Ещё раз</div>' : '';

  function intro() {
    shell(`<div class="kicker">✨ Новые слова</div>
      <div class="words">${l.w.map(w => `<div class="wcard">
        <div class="wcs">${esc(w[0])} ${spk(w[0])} ${spk(w[0], 'slow')}</div>
        <div class="wru">${esc(w[1])}</div>
        <div class="ex">${bold(w[2])} ${spk(w[2])}</div><div class="exru">${esc(w[3])}</div></div>`).join('')}</div>`,
      `<span></span><button class="btn" id="go">Запомнила! →</button>`);
    const sp = app.querySelectorAll('.spk.slow'); sp.forEach(b => b.textContent = '🐢');
    say(l.w[0][0]);
    $('#go').onclick = () => { queue.shift(); solved.add(0); next(); };
  }
  function choice(t) {
    const ruCs = t.dir === 'ru-cs';
    shell(`${retryTag(t)}<div class="kicker">${ruCs ? '🇷🇺 → 🇨🇿 Выбери перевод на чешский' : '🇨🇿 → 🇷🇺 Что это значит?'}</div>
      <div class="q">${ruCs ? `«${esc(t.w[1])}»` : `${esc(t.w[0])} ${spk(t.w[0])}`}</div>
      <div class="opts">${t.options.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`);
    if (!ruCs) say(t.w[0]);
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (app.querySelector('.opt.picked')) return;
      const ok = b.dataset.o === t.right; b.classList.add('picked', ok ? 'ok' : 'no');
      app.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.dataset.o === t.right) x.classList.add('ok'); });
      result(t, ok, ruCs ? t.right : `${t.w[0]} — ${t.right}`, t.w[0]);
    });
  }
  function blank(t) {
    shell(`${retryTag(t)}<div class="kicker">✍️ Вставь слово в предложение</div>
      <div class="q sent" id="sent">${blankify(t.w[2])}</div><div class="hint">${esc(t.w[3])}</div>
      <div class="opts">${t.options.map(o => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`);
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (app.querySelector('.opt.picked')) return;
      const ok = b.dataset.o === t.right; b.classList.add('picked', ok ? 'ok' : 'no');
      app.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.dataset.o === t.right) x.classList.add('ok'); });
      $('#sent').innerHTML = blankify(t.w[2], t.right) + ' ' + spk(t.w[2]);
      result(t, ok, t.w[2].replace(/\*/g, ''), t.w[2]);
    });
  }
  function build(t) {
    const picked = [];
    shell(`${retryTag(t)}<div class="kicker">🧩 Составь предложение по-чешски</div>
      <div class="q">«${esc(l.s[1])}»</div>
      <div class="answer" id="ans"></div><div class="bank" id="bank"></div>`,
      `<button class="btn ghost" id="clr">Сбросить</button><button class="btn" id="chk" disabled>Проверить</button>`);
    const draw = () => {
      $('#ans').innerHTML = picked.map((p, j) => `<button class="tile" data-j="${j}">${esc(p.w)}</button>`).join('') || '<span class="ph">Нажимай на слова ниже</span>';
      $('#bank').innerHTML = t.tokens.map(p => `<button class="tile ${picked.includes(p) ? 'used' : ''}" data-i="${p.i}" ${picked.includes(p) ? 'disabled' : ''}>${esc(p.w)}</button>`).join('');
      $('#chk').disabled = !picked.length;
      app.querySelectorAll('#bank .tile').forEach(b => b.onclick = () => { const p = t.tokens.find(x => x.i == b.dataset.i); picked.push(p); say(p.w); draw(); });
      app.querySelectorAll('#ans .tile').forEach(b => b.onclick = () => { picked.splice(+b.dataset.j, 1); draw(); });
    };
    draw();
    $('#clr').onclick = () => { picked.length = 0; draw(); };
    $('#chk').onclick = () => {
      const ok = picked.map(p => low(p.w)).join(' ') === t.answer.map(low).join(' ');
      app.querySelectorAll('.tile').forEach(x => x.disabled = true);
      $('#ans').classList.add(ok ? 'ok' : 'no');
      result(t, ok, l.s[0], l.s[0]);
    };
  }

  function finish() {
    const first = !S.done[l.id];
    S.done[l.id] = (S.done[l.id] || 0) + 1;
    S.total++;
    const tk = dayKey();
    S.today = { day: tk, n: (S.today.day === tk ? S.today.n : 0) + 1 };
    if (S.lastDay !== tk) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      S.streak = S.lastDay === dayKey(y) ? S.streak + 1 : 1; S.lastDay = tk;
    }
    const xp = 10 + (mistakes === 0 ? 5 : 0); S.xp += xp;
    save(); topbar();
    const n = S.today.n, f = Math.min(n, GOAL) / GOAL;
    const nl = nextLesson(l);
    app.innerHTML = `<section class="finish">
      <h1>${mistakes === 0 ? '🏆 Без ошибок!' : '🎉 Урок пройден!'}</h1>
      <div class="catgrow">${catSVG(f, S.total, 'pop')}<div class="fishfly">🐟</div></div>
      <p class="mood">${n === GOAL ? '🎊 10 уроков! Котик стал идеальным и пушистым!' : n > GOAL ? 'Котик сыт и счастлив, а ты становишься ещё умнее! 💪' : `Котик съел рыбку и потолстел! Ещё ${GOAL - n} до идеального кота.`}</p>
      <div class="feed"><div class="bar"><i style="width:${f * 100}%"></i></div><b>🐟 ${n} / ${GOAL} сегодня</b></div>
      <div class="learned">${l.w.map(w => `<span>${esc(w[0])} — ${esc(w[1])}</span>`).join('')}</div>
      <p class="muted">⭐ +${xp} · ошибок: ${mistakes}${first ? '' : ' · повтор урока'}</p>
      <div class="row">${nl ? '<button class="btn" id="nextL">Следующий урок →</button>' : ''}<button class="btn ghost" id="homeL">На главную</button></div>
    </section>`;
    if (nl) $('#nextL').onclick = () => lesson(nl);
    $('#homeL').onclick = home;
  }
  next();
}
function nextLesson(l) {
  const t = l.topic, k = nextIn(t);
  if (k >= 0) return t.lessons[k];
  for (const o of T) { const j = nextIn(o); if (j >= 0) return o.lessons[j]; }
  return null;
}

$('#homeBtn').onclick = home;
home();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
})();
