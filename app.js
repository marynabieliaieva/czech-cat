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
// Voices load late (often after an app update/reload), so look again before every phrase;
// without a Czech voice the tablet falls back to its default (English) one.
const loadVoices = () => {
  const cs = speechSynthesis.getVoices().filter(x => /^cs([-_]|$)/i.test(x.lang));
  csVoice = cs.find(x => x.localService) || cs[0] || null;
};
if (hasTTS) { loadVoices(); speechSynthesis.addEventListener('voiceschanged', loadVoices); }
function say(text, slow) {
  if (!hasTTS) return;
  if (!csVoice) loadVoices();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\*/g, ''));
  u.lang = 'cs-CZ'; if (csVoice) u.voice = csVoice; u.rate = slow ? 0.6 : 0.9;
  speechSynthesis.speak(u);
}
const spk = (text, cls = '') => `<button class="spk ${cls}" data-say="${esc(text.replace(/\*/g, ''))}" aria-label="Послушать">🔊</button>`;
app.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) { e.stopPropagation(); say(b.dataset.say, b.classList.contains('slow')); } });

// ---------- Cat: 4 pictures of the real cat, from hungry and sad to round and overjoyed ----------
const CAT_IMG = ['img/cat-1.jpg', 'img/cat-2.jpg', 'img/cat-3.jpg', 'img/cat-4.jpg', 'img/cat-5.jpg', 'img/cat-6.jpg', 'img/cat-7.jpg'];
const GIFTS = [[10, '🎀'], [25, '🔔'], [45, '🌼'], [60, '👑']];
function catSVG(n, total, cls = '') {
  // lessons today: 0 sad, 1-2 a bit better, 3-6 calm, 7-9 chubby, 10-14 fattest and overjoyed, 15-19 overfed and lying down, 20+ time to rest
  const st = n < 1 ? 0 : n < 3 ? 1 : n < 7 ? 2 : n < 10 ? 3 : n < 15 ? 4 : n < 20 ? 5 : 6;
  const gifts = GIFTS.filter(([t]) => total >= t).map(g => g[1]).join('');
  return `<div class="catwrap ${cls}"><img class="cat" src="${CAT_IMG[st]}" alt="Кошка" onerror="this.onerror=null;this.src='img/cat-6.jpg'">${gifts ? `<div class="gifts">${gifts}</div>` : ''}</div>`;
}
// Treats rotate lesson by lesson.
const FOODS = [
  { e: '🐟', n: 'рыбка', v: 'съел рыбку' },
  { e: '🥓', n: 'колбаска', v: 'съел колбаску' },
  { e: '🥫', n: 'паштет', v: 'съел паштет' },
  { e: '🍖', n: 'котлетка', v: 'съел котлетку' },
  { e: '🌭', n: 'сосиска', v: 'съел сосиску' },
  { e: '🥛', n: 'молочко', v: 'выпил молочко' },
];
const food = k => FOODS[((k % FOODS.length) + FOODS.length) % FOODS.length];
function mood(n) {
  if (n >= 20) return 'Пора отдохнуть от учёбы 😴 Мозгу нужен перерыв, чтобы новые слова лучше усвоились. Продолжим завтра!';
  if (n >= 15) return 'Котик объелся и валяется без сил 😴 Ты учишься как чемпион! 🏆';
  if (n === 0) return 'Котик худой и голодный… 😿 Пройди урок — покорми его!';
  if (n < 3) return 'Уже лучше! Котик поел и ждёт ещё вкусненького 😋';
  if (n < 7) return 'Котик успокоился и округляется! 😺';
  if (n < GOAL) return `Котик упитанный и довольный! Ещё ${GOAL - n} — и будет идеальный кот!`;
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
      ${catSVG(n, S.total)}
      <p class="mood">${mood(n)}</p>
      <div class="feed"><div class="bar"><i style="width:${f * 100}%"></i></div><b>🍽️ ${n} / ${GOAL} уроков сегодня</b></div>
      <p class="muted">Следующее угощение: ${food(n).e} ${food(n).n}</p>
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
      <span class="mini">${catSVG(before, S.total)}</span></div>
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
  const praises = ['Отлично! 😺', 'Мяу, верно! 🐾', 'Супер! 😻', 'Правильно! ✨', 'Výborně! 👏'];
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
      <div class="catgrow">${catSVG(n, S.total, 'pop')}<div class="fishfly">${food(n - 1).e}</div></div>
      <p class="mood">${`Ням! Котик ${food(n - 1).v} ${food(n - 1).e}. ` + (n === GOAL ? '🎊 10 уроков! Котик стал идеальным и пушистым!' : n >= 20 ? '🛌 '+'Пора отдохнуть от учёбы 😴 Мозгу нужен перерыв, чтобы новые слова лучше усвоились. Продолжим завтра!' : n === 15 ? '🏆 15 уроков! Котик так объелся, что лёг и не может встать 😴' : n > GOAL ? 'Он сыт и счастлив, а ты становишься ещё умнее! 💪' : `И потолстел! Ещё ${GOAL - n} до идеального кота.`)}</p>
      <div class="feed"><div class="bar"><i style="width:${f * 100}%"></i></div><b>🍽️ ${n} / ${GOAL} сегодня</b></div>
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
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // When a new version takes over, reload once so the fresh files show up right away.
  const hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW) location.reload(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update());
}
})();
