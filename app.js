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

// ---------- Cat (Ocicat: tawny with dark spots; colors never change, only body shape and mood) ----------
let uid = 0;
const C = { base: '#8a7a66', light: '#ebe3d3', dark: '#4a3e32', spot: '#1c1510', eye1: '#cdb24c', eye2: '#7a7a2e', nose: '#9c5b47', ear: '#c9a69a', wh: '#f4efe6', low: '#b3a28a', top: '#a8977f' };
function catSVG(f, total, cls = '') {
  const id = 'k' + (++uid), cx = 100;
  const brx = 26 + 44 * f, bry = 40 + 10 * f, by = 140, hr = 31 + 5 * f, hy = 78, ey = hy - 1;
  const droop = Math.max(0, 1 - f / 0.4) * 28;
  const tw = 7 + 7 * f;
  const tailEnd = f < 0.3 ? [cx + brx + 44, by + bry] : [cx + brx + 30, by - 38];
  const tailD = `M ${cx + brx - 12} ${by + bry - 10} Q ${cx + brx + 52} ${by + 18} ${tailEnd[0]} ${tailEnd[1]}`;
  let s = `<svg class="cat ${cls}" viewBox="0 0 220 210" role="img" aria-label="Кошка оцикет"><defs>
    <linearGradient id="${id}b" x1=".3" x2=".6" y1="0" y2="1"><stop offset="0" stop-color="${C.dark}"/><stop offset=".5" stop-color="${C.base}"/><stop offset="1" stop-color="${C.low}"/></linearGradient>
    <radialGradient id="${id}h" cx="50%" cy="62%" r="60%"><stop offset="0" stop-color="${C.top}"/><stop offset=".6" stop-color="${C.base}"/><stop offset="1" stop-color="${C.dark}"/></radialGradient>
    <radialGradient id="${id}e" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="${C.eye1}"/><stop offset="1" stop-color="${C.eye2}"/></radialGradient>
    <linearGradient id="${id}l" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${C.base}"/><stop offset="1" stop-color="${C.light}"/></linearGradient>
    <clipPath id="${id}c"><ellipse cx="${cx}" cy="${by}" rx="${brx}" ry="${bry}"/></clipPath></defs>`;
  s += `<ellipse cx="${cx + 8}" cy="${by + bry + 5}" rx="${brx + 30}" ry="7" fill="#000" opacity=".13"/>`;
  // tail with dark rings and a dark tip
  s += `<path d="${tailD}" stroke="${C.base}" stroke-width="${tw}" fill="none" stroke-linecap="round"/>`;
  s += `<path d="${tailD}" stroke="${C.spot}" stroke-width="${tw - 1}" fill="none" stroke-dasharray="5 8" opacity=".85"/>`;
  s += `<circle cx="${tailEnd[0]}" cy="${tailEnd[1]}" r="${tw / 2}" fill="${C.spot}"/>`;
  // body + spots
  s += `<ellipse cx="${cx}" cy="${by}" rx="${brx}" ry="${bry}" fill="url(#${id}b)"/>`;
  s += `<g clip-path="url(#${id}c)">`;
  const spots = [[-.62, -.55, 1], [-.22, -.7, 1], [.22, -.66, 1], [.62, -.5, 1], [-.82, -.1, 1], [-.48, -.18, 1.35, 1], [.0, -.3, .9], [.46, -.15, 1.35, 1], [.84, .05, 1], [-.7, .38, 1], [-.36, .5, .9], [.4, .48, .9], [.74, .4, 1]];
  for (const [u, v, k, ring] of spots) {
    const x = cx + u * brx * .92, y = by + v * bry * .92, rx = (4.5 + 3 * f) * k, ry = (3.2 + 2 * f) * k, rot = u * 35;
    s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${C.spot}" opacity=".88"/>`;
    if (ring) s += `<ellipse cx="${x}" cy="${y}" rx="${rx * .5}" ry="${ry * .5}" transform="rotate(${rot} ${x} ${y})" fill="${C.base}"/>`;
  }
  s += `<ellipse cx="${cx}" cy="${by + 12}" rx="${brx * .42}" ry="${bry * .6}" fill="${C.light}" opacity=".85"/>`;
  s += `<ellipse cx="${cx}" cy="${by - bry + 14}" rx="${15 + 8 * f}" ry="18" fill="${C.light}"/>`;
  s += `<g fill="${C.spot}" opacity=".6"><circle cx="${cx - 7}" cy="${by + 6}" r="2"/><circle cx="${cx + 7}" cy="${by + 10}" r="2"/><circle cx="${cx - 4}" cy="${by + 22}" r="1.8"/><circle cx="${cx + 6}" cy="${by + 28}" r="1.8"/></g>`;
  if (f < 0.3) { const o = ((0.3 - f) * 2.6).toFixed(2); for (let k = 0; k < 4; k++) { const y = by - 14 + k * 8; s += `<path d="M ${cx - brx + 4} ${y} q 9 -4 16 -1 M ${cx + brx - 4} ${y} q -9 -4 -16 -1" stroke="${C.dark}" stroke-width="2" fill="none" opacity="${o}"/>`; } }
  s += `</g>`;
  // front legs with dark bracelets
  const lw = 11 + 8 * f;
  for (const lx of [cx - 9 - 9 * f, cx + 9 + 9 * f]) {
    s += `<rect x="${lx - lw / 2}" y="${by - 4}" width="${lw}" height="${bry + 6}" rx="${lw / 2}" fill="url(#${id}l)"/>`;
    for (let k = 0; k < 3; k++) s += `<path d="M ${lx - lw / 2 + 1} ${by + bry * .45 + k * 8} q ${lw / 2 - 1} 3 ${lw - 2} 0" stroke="${C.spot}" stroke-width="2.2" fill="none" opacity=".8"/>`;
    s += `<ellipse cx="${lx}" cy="${by + bry}" rx="${lw / 2 + 2}" ry="5" fill="${C.light}"/>`;
  }
  // dark broken "necklaces" across the cream chest, like the real cat
  for (const d of [-5, 6]) s += `<path d="M ${cx - 20 - f * 4} ${hy + hr + d - 4} Q ${cx} ${hy + hr + d + 7} ${cx + 20 + f * 4} ${hy + hr + d - 4}" stroke="${C.spot}" stroke-width="3" fill="none" stroke-dasharray="8 4" opacity=".75"/>`;
  if (total >= 25) s += `<rect x="72" y="${hy + hr - 7}" width="56" height="9" rx="4.5" fill="#e63946"/><circle cx="100" cy="${hy + hr + 6}" r="6" fill="#ffd166" stroke="#c99a00"/>`;
  // big ears with dark tips
  const ear = (m) => `<path d="M ${cx - 34 * m} ${hy - 10} Q ${cx - 38 * m} ${hy - 56} ${cx - 27 * m} ${hy - 60} Q ${cx - 12 * m} ${hy - 44} ${cx - 4 * m} ${hy - 26} Z" fill="${C.base}" stroke="${C.dark}" stroke-width="1"/>
    <path d="M ${cx - 30 * m} ${hy - 16} Q ${cx - 32 * m} ${hy - 48} ${cx - 26 * m} ${hy - 51} Q ${cx - 15 * m} ${hy - 39} ${cx - 10 * m} ${hy - 26} Z" fill="${C.ear}"/>
    <path d="M ${cx - 28 * m} ${hy - 22} l ${4 * m} -10 M ${cx - 24 * m} ${hy - 20} l ${3 * m} -12 M ${cx - 20 * m} ${hy - 20} l ${1 * m} -10" stroke="${C.wh}" stroke-width="1.2"/>
    <path d="M ${cx - 32 * m} ${hy - 52} Q ${cx - 30 * m} ${hy - 61} ${cx - 27 * m} ${hy - 60} Q ${cx - 24 * m} ${hy - 57} ${cx - 23 * m} ${hy - 53} Z" fill="${C.spot}"/>`;
  s += `<g transform="rotate(${-droop} ${cx - 20} ${hy - 22})">${ear(1)}</g><g transform="rotate(${droop} ${cx + 20} ${hy - 22})">${ear(-1)}</g>`;
  // head
  s += `<ellipse cx="${cx}" cy="${hy}" rx="${hr * 1.05 + 3 * f}" ry="${hr * .92}" fill="url(#${id}h)"/>`;
  // forehead "M" and stripes, spots on the crown
  s += `<g stroke="${C.spot}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85">
    <path d="M ${cx - 12} ${ey - 12} l 4 -9 l 4 7 l 4 -7 l 4 7 l 4 -7 l 4 9"/>
    <path d="M ${cx - 4} ${ey - 24} v -5 M ${cx + 4} ${ey - 24} v -5 M ${cx} ${ey - 22} v -6"/>
    <path d="M ${cx - 22} ${ey + 1} q -7 2 -12 8 M ${cx + 22} ${ey + 1} q 7 2 12 8 M ${cx - 20} ${ey + 8} q -5 2 -9 6 M ${cx + 20} ${ey + 8} q 5 2 9 6"/></g>`;
  s += `<g fill="${C.spot}" opacity=".7"><circle cx="${cx - 18}" cy="${hy - hr + 10}" r="2.4"/><circle cx="${cx + 18}" cy="${hy - hr + 10}" r="2.4"/></g>`;
  // light rings around the eyes, muzzle and chin
  s += `<g fill="${C.light}"><ellipse cx="${cx - 13}" cy="${ey}" rx="12" ry="8"/><ellipse cx="${cx + 13}" cy="${ey}" rx="12" ry="8"/>
    <ellipse cx="${cx - 7}" cy="${ey + 17}" rx="${9 + f}" ry="7"/><ellipse cx="${cx + 7}" cy="${ey + 17}" rx="${9 + f}" ry="7"/><ellipse cx="${cx}" cy="${ey + 25}" rx="7" ry="4.5"/></g>`;
  // mood: 0 sad and scared, 1 calm, 2 happy, 3 overjoyed
  const md = f < 0.3 ? 0 : f < 0.6 ? 1 : f < 0.9 ? 2 : 3;
  for (const m of [1, -1]) {
    const ex = cx - 13 * m;
    if (md === 3) { s += `<path d="M ${ex - 9 * m} ${ey + 2} Q ${ex} ${ey - 9} ${ex + 9 * m} ${ey + 2}" stroke="${C.spot}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`; continue; }
    const almond = md === 0
      ? `M ${ex - 10 * m} ${ey - 1} Q ${ex} ${ey - 13} ${ex + 9 * m} ${ey} Q ${ex} ${ey + 10} ${ex - 10 * m} ${ey - 1} Z`
      : `M ${ex - 9 * m} ${ey - 2} Q ${ex} ${ey - 10} ${ex + 8 * m} ${ey + 1} Q ${ex} ${ey + 7} ${ex - 9 * m} ${ey - 2} Z`;
    s += `<path d="${almond}" fill="url(#${id}e)" stroke="${C.spot}" stroke-width="1.8"/>`;
    const pr = [4.8, 2.6, 3.6][md], py = md === 0 ? ey + 1 : ey - .5;
    s += `<ellipse cx="${ex}" cy="${py}" rx="${pr}" ry="${md === 0 ? 5.8 : 5.2}" fill="#111"/>`;
    s += `<circle cx="${ex - 1.5}" cy="${py - 2.5}" r="${md === 1 ? 1.4 : 2}" fill="#fff"/>` + (md !== 1 ? `<circle cx="${ex + 2}" cy="${py + 2}" r="1" fill="#fff"/>` : '');
    if (md === 0) {
      // lid droops at the outer corner, inner "brow" raised: worried, not angry
      s += `<path d="M ${ex - 11 * m} ${ey - 14} L ${ex + 10 * m} ${ey - 14} L ${ex + 10 * m} ${ey - 9} Q ${ex} ${ey - 9} ${ex - 11 * m} ${ey - 2} Z" fill="${C.light}"/>`;
      s += `<path d="M ${ex - 10 * m} ${ey - 2} Q ${ex} ${ey - 8.5} ${ex + 9 * m} ${ey - 8.5}" stroke="${C.spot}" stroke-width="1.6" fill="none"/>`;
      s += `<path d="M ${ex - 7 * m} ${ey - 13} Q ${ex} ${ey - 15} ${ex + 6 * m} ${ey - 19}" stroke="${C.spot}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".75"/>`;
    }
    if (md === 2) s += `<path d="M ${ex - 11 * m} ${ey + 1} Q ${ex} ${ey - 2} ${ex + 10 * m} ${ey + 2} L ${ex + 10 * m} ${ey + 9} L ${ex - 11 * m} ${ey + 9} Z" fill="${C.light}"/>`;
  }
  if (md === 0) s += `<path d="M ${cx - 20} ${ey + 7} q -3 6 0 9 q 3 -3 0 -9" fill="#8fd0ff"/><path d="M ${cx + 22} ${ey + 8} q -2.5 5 0 7.5 q 2.5 -2.5 0 -7.5" fill="#8fd0ff" opacity=".8"/>`;
  // nose, mouth, whisker pads, whiskers
  s += `<path d="M ${cx - 5} ${ey + 10} L ${cx + 5} ${ey + 10} Q ${cx + 5} ${ey + 13} ${cx} ${ey + 16} Q ${cx - 5} ${ey + 13} ${cx - 5} ${ey + 10} Z" fill="${C.nose}" stroke="${C.spot}" stroke-width="1.2"/>`;
  const ln = `stroke="${C.spot}" stroke-width="1.6" stroke-linecap="round"`;
  s += `<path d="M ${cx} ${ey + 16} v 3" ${ln}/>`;
  if (md === 0) s += `<path d="M ${cx - 7} ${ey + 25} Q ${cx - 4} ${ey + 19} ${cx} ${ey + 19} Q ${cx + 4} ${ey + 19} ${cx + 7} ${ey + 25}" ${ln} fill="none"/><ellipse cx="${cx}" cy="${ey + 23}" rx="2" ry="2.4" fill="#5a2020"/>`;
  if (md === 1) s += `<path d="M ${cx} ${ey + 19} q -3 4 -7 3 M ${cx} ${ey + 19} q 3 4 7 3" ${ln} fill="none"/>`;
  if (md === 2) s += `<path d="M ${cx - 5} ${ey + 21} Q ${cx} ${ey + 28} ${cx + 5} ${ey + 21} Z" fill="#5a2020"/><path d="M ${cx} ${ey + 19} q -4 6 -10 1 M ${cx} ${ey + 19} q 4 6 10 1" ${ln} fill="none"/>`;
  if (md === 3) s += `<path d="M ${cx - 10} ${ey + 20} Q ${cx} ${ey + 36} ${cx + 10} ${ey + 20} Q ${cx} ${ey + 23} ${cx - 10} ${ey + 20} Z" fill="#5a2020"/><ellipse cx="${cx}" cy="${ey + 29}" rx="5" ry="3.2" fill="#ff8fa3"/><path d="M ${cx - 10} ${ey + 20} q -2 -3 -5 -2 M ${cx + 10} ${ey + 20} q 2 -3 5 -2" ${ln} fill="none"/>`;
  s += `<g fill="${C.spot}" opacity=".55">${[[-9, 15], [-12, 18], [-8, 20], [9, 15], [12, 18], [8, 20]].map(([x, y]) => `<circle cx="${cx + x}" cy="${ey + y}" r=".9"/>`).join('')}</g>`;
  s += `<g stroke="${C.wh}" stroke-width="1.1" stroke-linecap="round"><path d="M ${cx - 14} ${ey + 16} q -16 -5 -32 -4 M ${cx - 14} ${ey + 19} q -16 0 -32 4 M ${cx - 13} ${ey + 21} q -14 3 -28 10 M ${cx + 14} ${ey + 16} q 16 -5 32 -4 M ${cx + 14} ${ey + 19} q 16 0 32 4 M ${cx + 13} ${ey + 21} q 14 3 28 10"/></g>`;
  // accessories earned over time
  if (total >= 10) s += `<g transform="translate(125 ${hy - 30})"><polygon points="0,0 -11,-8 -11,8" fill="#ff5d8f"/><polygon points="0,0 11,-8 11,8" fill="#ff5d8f"/><circle r="4" fill="#ff8fb1"/></g>`;
  if (total >= 45) s += `<g transform="translate(74 ${hy - 32})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 6}" cy="${Math.sin(a * Math.PI / 180) * 6}" r="4.5" fill="#fff"/>`).join('')}<circle r="3.5" fill="#ffd166"/></g>`;
  if (total >= 60) s += `<polygon points="84,${hy - hr - 2} 84,${hy - hr - 20} 92,${hy - hr - 10} 100,${hy - hr - 24} 108,${hy - hr - 10} 116,${hy - hr - 20} 116,${hy - hr - 2}" fill="#ffd166" stroke="#c99a00" stroke-width="1.5"/>`;
  if (f >= 1) s += `<g fill="#ffd166">${[[24, 40], [196, 50], [18, 150], [204, 120]].map(([x, y]) => `<path d="M ${x} ${y - 9} L ${x + 3} ${y - 3} L ${x + 9} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 9} L ${x - 3} ${y + 3} L ${x - 9} ${y} L ${x - 3} ${y - 3} Z"/>`).join('')}</g>`;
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
