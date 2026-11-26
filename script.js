// VECTOR Bank — Maya pays Theo back for dinner, and every step answers with its own gag.
// Effects: Sakuga VFX core (MIT, © 2026 Justin Finkelman) in sakuga-core.js.
const FX = window.SakugaFX;
const { Spring, at, later, rnd, puff, burst, shards, slash, lines, ticks, donut, wob, kira, sfx, hollow, dotted, splash } = FX;
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

// one clock: everything that moves runs on the Sakuga clock, so a film can step it frame by frame
const tickers = new Set();
FX.define('fx-tick', class extends FX.Base { render() { return ''; } setup() {} frame(dt) { for (const f of [...tickers]) f(dt); } });
FX.define('fx-back', class extends FX.Base { render() { return ''; } setup() { this.layer = this.backLayer(); } frame() {} });
document.body.append(document.createElement('fx-tick'));
const tween = (secs, f, done) => { const t0 = FX.now; const g = () => { const k = Math.min(1, (FX.now - t0) / secs); f(k); if (k >= 1) { tickers.delete(g); done && done(); } }; tickers.add(g); };
const ease = (k) => 1 - Math.pow(1 - k, 3), inout = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

// a body on springs: squash keeps volume, pop scales both ways, tilt and offset
function body(el, { wide = 0.5 } = {}) {
  const o = { s: new Spring(1, 520, 15), p: new Spring(1, 300, 12), r: new Spring(0, 260, 10), x: new Spring(0, 260, 20), sx: 1 };
  tickers.add((dt) => { const y = o.s.step(dt), p = o.p.step(dt), r = o.r.step(dt), x = o.x.step(dt);
    el.style.transform = `translateX(${x}px) rotate(${r}deg) scale(${(1 + (1 - y) * wide) * p * o.sx},${y * p})`; });
  return o;
}
let shake = 0;
const app = $('#app'), fit = $('#fit');
tickers.add((dt) => { shake = Math.max(0, shake - dt * 3); app.style.transform = shake ? `translate(${Math.sin(FX.now * 91) * 12 * shake}px,${Math.cos(FX.now * 77) * 9 * shake}px)` : ''; });
const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function step(i) { $$('.steps li').forEach((li, j) => { li.classList.toggle('done', j < i); li.classList.toggle('cur', j === i); li.querySelector('i').textContent = j < i ? '✓' : j + 1; }); }
// the 1440×900 screen fits any window; DOM effects inside it take screen coordinates
const scale = () => fit.getBoundingClientRect().width / 1440;
const local = (r) => { const f = fit.getBoundingClientRect(), s = f.width / 1440; return { left: (r.left - f.left) / s, top: (r.top - f.top) / s, width: r.width / s, height: r.height / s }; };
function fitScreen() { const s = Math.min(1, innerWidth / 1440, innerHeight / 900); fit.style.transform = `translate(${(innerWidth - 1440 * s) / 2}px,${(innerHeight - 900 * s) / 2}px) scale(${s})`; }
addEventListener('resize', fitScreen); fitScreen();

// what the user has chosen so far
const S = { stage: 'home', busy: false, amount: 0, split: false, lifted: false, sending: false, auto: false };
const BAL = 2418.4, MAX = 200, rail = $('#slider');
function setAmount(n, pos = n) {   // pos: where the thumb stands (a pull moves it smoothly between whole dollars)
  S.amount = n; const x = rail.offsetWidth * pos / MAX;
  $('#thumb').style.left = x - 18 + 'px'; $('#fillBar').style.width = x + 'px'; $('#amount').textContent = money(n);
  $('#thumb').setAttribute('aria-valuenow', n); $('#thumb').setAttribute('aria-valuetext', money(n));
  $('#holdLabel').textContent = n ? 'Hold to send ' + money(n) : 'Enter an amount';
  $('#after').textContent = n ? 'After this: ' + money(BAL - n) : 'Enter an amount';
}

// 1 · Send money: the button squashes, wedges and a click word; the screen leaves as a smear
function pressSend() {
  const b = $('#sendBtn'), bb = body(b, { wide: 0.35 }), c = at(b);
  bb.s.to = 0.62; ticks(c.x, c.y - c.h / 2 - 8, { dir: -Math.PI / 2, n: 3, r: 5, len: 16, fan: 0.5 });
  wob(c.x - c.w / 2 - 8, c.y, { dir: -1, r: 14 }); wob(c.x + c.w / 2 + 8, c.y, { dir: 1, r: 14 });
  later(250, () => { bb.s.to = 1; bb.s.v += 4; bb.p.x = 1.12; sfx('kachi', c.x + 120, c.y - 92, { size: 160, life: 0.8 }); puff(c.x - c.w / 2, c.y + c.h / 2, { size: 9, n: 4, vx: -30, life: 0.6 }); });
  later(500, swapToSend);
}
function swapToSend() {
  const home = $('#home'), send = $('#send');
  const r = at($('.home'), 0.5, 0.4); lines(r.x + 300, r.y, { n: 9, dir: 0, len: 200, spread: 220, life: 0.32 });
  tween(0.45, (k) => { const e = inout(k); home.style.transform = `translateX(${-e * 900}px) scaleX(${1 + Math.sin(k * Math.PI) * 0.5})`; home.style.transformOrigin = '100% 50%'; }, () => { home.style.visibility = 'hidden'; });
  $('#asideHome').style.display = 'none'; $('#asideSend').style.display = 'block';
  $('#title').textContent = 'Send money'; $('#crumb').textContent = 'Payments › Split dinner at Nori';
  $('#navHome').classList.remove('on'); $('#navPay').classList.add('on');
  send.style.visibility = 'visible'; S.stage = 'who';
  const x = new Spring(900, 120, 19), sx = new Spring(1.4, 120, 16); x.to = 0; sx.to = 1; send.style.transformOrigin = '0 50%';
  const f = (dt) => { send.style.transform = `translateX(${x.step(dt)}px) scaleX(${sx.step(dt)})`; };
  tickers.add(f); later(1800, () => { tickers.delete(f); send.style.transform = ''; });
  later(240, () => { const p = at($('#card'), 0, 0.5); puff(p.x, p.y + 200, { size: 14, n: 5, vx: -40, life: 0.8 }); });
}

// 2 · Theo: his portrait wakes up with a ring of dots, wedges and a pop
function pickTheo() {
  const d = $('#pTheo'), av = d.querySelector('.av'), b = body(av, { wide: 0.3 }), c = at(av); b.s.k = 260; b.p.k = 160; b.p.d = 11;
  b.s.x = 0.7; b.s.to = 1; b.p.x = 1.35; b.p.to = 1.1;
  d.classList.add('on'); d.setAttribute('aria-pressed', 'true'); $('#people').classList.add('picked');
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; later(20 * i, () => puff(c.x + Math.cos(a) * 62, c.y + Math.sin(a) * 62, { size: 6, n: 2, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, life: 0.75 })); }
  FX.ring(c.x, c.y + 30, { rx: 62, ry: 18, life: 0.8 }); ticks(c.x + 30, c.y - 40, { dir: -0.8, n: 3, r: 6, len: 18 });
  sfx('pon', c.x + 120, c.y - 70, { size: 140, ...hollow(), life: 0.9 }); kira(c.x - 30, c.y - 30, { r: 12 });
  S.stage = 'amount'; for (const el of [$('#thumb'), $('#tg')]) el.removeAttribute('aria-disabled');
  step(1);
}

// 3 · Amount: a fast pull — the thumb smears into a teardrop, a cloud rolls up behind, a crescent flies on
function landAmount() {
  const p = at($('#thumb'));
  slash(p.x + 70, p.y - 6, { len: 130, ang: -0.25, thick: 18, life: 0.42 }); ticks(p.x, p.y - 30, { dir: -1.2, n: 2, r: 4, len: 12 });
  if (S.amount) { $('#cover').removeAttribute('aria-disabled'); step(S.split ? 3 : 2); }
}
function pullAmount(goal = 86) {
  const th = $('#thumb'), from = S.amount, W = rail.offsetWidth, tb = body(th, { wide: 0 }); let last = 0;
  tween(0.7, (k) => {
    const e = ease(k), n = from + (goal - from) * e, v = (e - last) * W * 60 * Math.abs(goal - from) / 86; last = e;
    setAmount(Math.round(n), n); tb.sx = 1 + Math.min(1, v / 500); tb.r.x = -Math.min(12, v / 50);
    if (Math.random() < 0.4) { const p = at(th); puff(p.x - 24, p.y + 4, { size: rnd(9, 15), n: 4, vx: -60, vy: -14, life: 0.7 }); }
  }, () => { tb.sx = 1; tb.r.to = 0; setAmount(goal); landAmount(); });
  later(80, () => { const p = at($('#slider'), 1, 0); sfx('shu', p.x - 70, p.y - 50, { size: 150, life: 0.85 }); lines(at(th).x, at(th).y, { n: 5, dir: Math.PI, len: 110, spread: 20, life: 0.3 }); });
}

// 4 · Split: the knob smears across, the track floods, a splash crown; off slides it back
function flipSplit(on = true) {
  const knob = $('#knob'), flood = $('#flood'), tg = $('#tg');
  const inner = tg.clientWidth, end = inner - 28 - 3;   // inside the 3 px ink border: the knob stops 3 px from the right edge, as it starts 3 px from the left
  S.split = on; S.busy = true; tg.setAttribute('aria-checked', String(on));
  tween(0.45, (k) => { const e = on ? inout(k) : 1 - inout(k), w = 28 + Math.sin(k * Math.PI) * 20; knob.style.left = Math.min(3 + (end - 3) * e, inner - 3 - w) + 'px'; knob.style.width = w + 'px'; flood.style.width = inner * e + 'px'; }, () => {
    S.busy = false;
    if (!on) { knob.style.transform = ''; $('#splitNote').textContent = 'Theo paid $172.00 · not split yet'; step(S.amount ? 2 : 1); return; }
    const c = at(knob); splash(c.x, c.y - 10, { w: 40, h: 34, life: 0.7 }); shards(c.x, c.y - 10, { n: 5, speed: 160, size: 5, life: 0.6 }); kira(c.x + 18, c.y - 26, { r: 10 });
    const kb = body(knob, { wide: 0.5 }); kb.s.k = 220; kb.s.x = 0.7; kb.s.to = 1;
    $('#splitNote').textContent = 'Theo paid $172.00 · your half $86.00'; step(3);
    if (S.amount !== 86) pullAmount(86);   // the half is the amount
  });
}

// 5 · Hold to send: the guard flips up, twelve segments fill smoothly, the air charges, rumble
let charging = false, t0 = 0, drain = 0;
const segs = $$('#segs i'), holdB = body($('#hold'), { wide: 0.2 });
function liftCover() {
  const cover = $('#cover'); S.lifted = true; step(3); $('#hold').removeAttribute('tabindex');
  tween(0.45, (k) => { const s = ease(k); cover.style.transform = `perspective(600px) rotateX(${s * 84}deg) translateY(${-s * 26}px)`; cover.style.opacity = k < 0.8 ? 1 : 1 - (k - 0.8) * 5; }, () => { cover.style.visibility = 'hidden'; if (!S.auto) $('#hold').focus({ preventScroll: true }); });
  const c = at(cover); ticks(c.x, c.y - 50, { dir: -Math.PI / 2, n: 3, r: 6, len: 16 });
}
function charge() {
  if (charging || S.sending || !S.lifted) return;
  charging = true; t0 = FX.now - drain * 1.8; holdB.s.k = 200; holdB.s.to = 0.86;
  if (!drain) later(350, () => { if (!charging) return; const h = at($('#hold')); sfx('gogo', h.x + 150, h.y - 120, { size: 170, ...dotted(), life: 1.2, rot: -0.06 }); });
}
function letGo() {   // released early: the segments drain back, nothing is sent
  if (!charging || S.sending) return; charging = false; holdB.s.to = 1; holdB.x.x = 0;
}
function holdStart() { liftCover(); later(450, charge); }
const paint = (k) => segs.forEach((s, i) => { const f = Math.max(0, Math.min(1, k * 12 - i)) * 100; s.style.background = `linear-gradient(90deg, ${i >= 6 ? '#ff5fa8' : '#ff9ccb'} ${f}%, rgba(255,255,255,.08) ${f}%)`; });
tickers.add((dt) => {
  if (!charging) { if (drain > 0 && !S.sending) { drain = Math.max(0, drain - dt / 0.4); paint(drain); } return; }
  const h = at($('#hold')), k = Math.min(1, (FX.now - t0) / 1.8); drain = k;
  paint(k); holdB.x.x = Math.sin(FX.now * 34) * 1.6 * k;
  if (Math.random() < 0.3) { const a = Math.PI + rnd(Math.PI), d = rnd(230, 300); lines(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d * 0.55, { n: 1, dir: a, len: 60, spread: 4, life: 0.2 }); }
  if (Math.random() < 0.2) { shards(h.x + rnd(-250, 250), h.y - 40, { n: 1, speed: 80, size: 5, life: 0.6, grav: -80, arc: 0.4 }); }
  if (k >= 1 && !S.auto) send();   // held all the way: send
});

// 6 · Release: the impact frame
function release() {
  charging = false; S.sending = true; segs.forEach((s, i) => { s.style.background = i >= 6 ? '#ff5fa8' : '#ff9ccb'; });
  const h = at($('#hold')), card = $('#card');
  holdB.x.x = 0; holdB.s.x = 0.6; holdB.s.to = 1; holdB.p.x = 1.2; holdB.r.x = -4;
  $('#holdLabel').textContent = 'Sent ✓';
  card.classList.add('inv'); later(190, () => card.classList.remove('inv')); shake = 1;
  burst(h.x, h.y, { r: 150, spikes: 17, life: 0.5, layer: $('#back').layer });
  shards(h.x, h.y, { n: 12, speed: 300, size: 9, life: 1, arc: 6.28, grav: 300 });
  for (const [dx, dy] of [[-1, -0.6], [1, -1], [-1, 0.9], [1, 1]]) puff(h.x + dx * 290, h.y + dy * 30, { size: rnd(15, 20), n: 5, vx: dx * 50, vy: dy * 30 - 6, life: rnd(0.8, 1.1) });
  sfx('don', h.x + 140, h.y - 170, { size: 240, rot: -0.12, life: 0.85 });
  const fo = $('#focus'), g = $('#focusG'); fo.style.visibility = 'visible';
  tween(0.4, (k) => { g.setAttribute('transform', `translate(776 810) scale(${1 + k * 0.5})`); g.style.opacity = k < 0.7 ? 1 : 0; }, () => { fo.style.visibility = 'hidden'; });
  later(200, () => { donut(h.x, h.y - 60, { r: 34, vx: 22, vy: -56, life: 1.2 }); });
}
function send() { release(); later(700, toReceipt); later(2400, settle); }

// 7 · The button breaks into bits that fly up and gather into one pink check; the receipt opens around that same check
function toReceipt() {
  const hb = local($('#hold').getBoundingClientRect()), sent = $('#sent'), card = $('#sentCard');
  $('#rAmount').textContent = money(S.amount); $('#rowAmount').textContent = '−' + money(S.amount);
  $('#rSub').textContent = S.split ? 'Dinner at Nori · Theo paid $172.00, your half' : 'Dinner at Nori · Theo paid $172.00';
  $('#rChip').textContent = S.amount >= 86 ? 'Nori split · settled' : 'Nori split · ' + money(86 - S.amount) + ' left';
  sent.style.visibility = 'visible'; card.style.transform = 'none';
  const cr = local(card.getBoundingClientRect()), ck = local($('#sentCard .chk').getBoundingClientRect());
  const cx = ck.left + ck.width / 2, cy = ck.top + ck.height / 2, bits = [], cols = ['#ff5fa8', '#8f8df7', '#ffffff', '#b8b3ff'];
  card.style.transformOrigin = `${cx - cr.left}px ${cy - cr.top}px`;   // the card grows out of its check, so the check never moves
  card.style.transform = 'scale(0)';
  for (let i = 0; i < 110; i++) {
    const el = document.createElement('i'); el.className = 'bit'; el.style.background = cols[i % 4]; app.append(el);
    const sx = hb.left + rnd(hb.width), sy = hb.top + rnd(hb.height), mx = sx + rnd(-140, 140), my = sy - rnd(60, 200);
    const a = rnd(Math.PI * 2), r = rnd(0, 46);
    bits.push({ el, sx, sy, mx, my, tx: cx + Math.cos(a) * r, ty: cy + Math.sin(a) * r, rot: rnd(360) });
  }
  // the seed is the check itself: it grows as the bits land and its tick draws in, before the receipt opens
  const dot = document.createElement('div'); dot.className = 'seed'; dot.style.left = ck.left + 'px'; dot.style.top = ck.top + 'px';
  dot.innerHTML = $('#sentCard .chk').innerHTML; app.append(dot);
  const tick = dot.querySelector('path'), len = tick.getTotalLength(); tick.style.strokeDasharray = len; tick.style.strokeDashoffset = len;
  $('#send').style.visibility = 'hidden';
  tween(1.0, (k) => {
    for (const b of bits) { const u = k < 0.4 ? ease(k / 0.4) : 1, v = k < 0.4 ? 0 : inout((k - 0.4) / 0.6);
      const x = b.sx + (b.mx - b.sx) * u + (b.tx - b.mx) * v, y = b.sy + (b.my - b.sy) * u + (b.ty - b.my) * v;
      b.el.style.transform = `translate(${x}px,${y}px) rotate(${b.rot + k * 300}deg) scale(${1 - v * 0.9})`; }
    const g = Math.max(0, Math.min(1, (k - 0.45) / 0.35)), d = Math.max(0, Math.min(1, (k - 0.7) / 0.3));
    dot.style.transform = `scale(${ease(g)})`; tick.style.strokeDashoffset = len * (1 - ease(d));
  }, () => {
    bits.forEach((b) => b.el.remove());
    const db = body(dot, { wide: 0.4 }); db.s.x = 0.75; db.s.to = 1;   // the landed check squashes once
    const c = at($('#sentCard .chk')); kira(c.x + 58, c.y - 44, { r: 18, life: 1.1 }); ticks(c.x + 64, c.y - 54, { dir: -0.8, n: 3, r: 6, len: 16 });
    later(260, () => {
      const s = new Spring(0, 150, 14); s.to = 1; let swapped = false;
      tickers.add((dt) => { const v = Math.max(0, s.step(dt)); card.style.transform = `scale(${v})`;
        if (!swapped && v >= 0.98) { swapped = true; dot.remove(); if (!S.auto) $('#done').focus({ preventScroll: true }); } });   // the card's check now sits exactly under the seed
      S.stage = 'sent'; step(4);
    });
  });
}

// 8 · The balance goes down with a puff of smoke above it, Recent gets the new row
function settle() {
  const b = $('#bal'), p = at(b, 0.5, 0), n = S.amount;
  puff(p.x + 40, p.y - 26, { size: 18, n: 6, vy: -26, life: 1.3, spread: 1.2 }); later(120, () => puff(p.x + 110, p.y - 30, { size: 13, n: 5, vy: -30, life: 1.1 }));
  tween(0.9, (k) => { b.textContent = money(BAL - n * inout(k)); });
  $('#after').textContent = 'Theo got ' + money(n) + ' · 8:42 PM';
  later(450, () => { const row = $('#newRow'), h = new Spring(0, 140, 16); h.to = 44; tickers.add((dt) => { row.style.height = Math.max(0, h.step(dt)) + 'px'; }); const q = at(row, 0.95, 0.5); later(300, () => puff(q.x, q.y + 20, { size: 9, n: 4, life: 0.9 })); });
}

// the film: the same steps on a fixed clock
function play() {
  S.auto = true;
  later(1250, pressSend);
  later(3000, pickTheo);
  later(4300, pullAmount);
  later(5600, flipSplit);
  later(7300, holdStart);
  later(9600, release);
  later(10300, toReceipt);
  later(12000, settle);
}
window.Stage = { play, state: S };

// the component: each step waits for its own gesture; a second press while a step plays does nothing
const press = (el, f) => { el.addEventListener('click', f); if (el.tagName !== 'BUTTON') el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); };
const reset = () => { location.href = location.pathname; };
function wire() {
  setAmount(0);
  press($('#sendBtn'), () => { if (S.stage !== 'home' || S.busy) return; S.busy = true; S.stage = 'leaving'; pressSend(); later(1300, () => { S.busy = false; $('#pTheo').focus({ preventScroll: true }); }); });
  press($('#pTheo'), () => { if (S.stage === 'who') pickTheo(); });
  const th = $('#thumb'); let drag = false;
  const toAmount = (e) => { const r = rail.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * MAX); };
  rail.addEventListener('pointerdown', (e) => { if (S.stage !== 'amount' || S.lifted || S.busy) return; drag = true; rail.setPointerCapture(e.pointerId); setAmount(toAmount(e)); th.focus({ preventScroll: true }); });
  rail.addEventListener('pointermove', (e) => { if (!drag) return; setAmount(toAmount(e)); if (Math.random() < 0.3) { const p = at(th); puff(p.x - 24, p.y + 4, { size: rnd(8, 12), n: 3, vx: -40, life: 0.5 }); } });
  rail.addEventListener('pointerup', () => { if (!drag) return; drag = false; landAmount(); });
  th.addEventListener('keydown', (e) => {
    if (S.stage !== 'amount' || S.lifted || S.busy) return;
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? MAX : d !== undefined ? Math.max(0, Math.min(MAX, S.amount + d)) : null;
    if (n === null) return; e.preventDefault(); setAmount(n); if (n) { $('#cover').removeAttribute('aria-disabled'); step(S.split ? 3 : 2); }
  });
  press($('#tg'), () => { if (S.stage !== 'amount' || S.lifted || S.busy) return; flipSplit(!S.split); });
  press($('#cover'), () => { if (S.stage !== 'amount' || S.lifted || S.busy || !S.amount) return; liftCover(); });
  const hold = $('#hold');
  hold.addEventListener('pointerdown', (e) => { if (!S.lifted) return; hold.setPointerCapture(e.pointerId); charge(); });
  for (const ev of ['pointerup', 'pointercancel']) hold.addEventListener(ev, letGo);
  hold.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); charge(); } });
  hold.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') letGo(); });
  hold.addEventListener('click', (e) => e.preventDefault());
  press($('#done'), () => { if (S.stage === 'sent') reset(); });
  addEventListener('keydown', (e) => { if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !e.altKey) reset(); });
  $$('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
}
if (new URLSearchParams(location.search).has('autoplay')) { document.body.classList.add('autoplay'); play(); }
else wire();
