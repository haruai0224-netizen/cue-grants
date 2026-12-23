{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const E = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const osCalm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let mo = null; try { mo = localStorage.getItem('cue-portal-motion'); } catch {}
let calm = mo ? mo === 'off' : osCalm;
document.documentElement.classList.toggle('calm', calm);
const motionFns = [];
const ALL = window.GRANTS;
let G = [], NOW = 0;
document.documentElement.classList.add('js');

/* ---- 日付と受付状態（日本時間で計算） ---- */
const jst = s => new Date(s + ':00+09:00').getTime();
const dayNo = t => Math.floor((t + 9 * 36e5) / 864e5);
const W7 = '日月火水木金土';
const calc = () => {
  NOW = Date.now(); const thisM = new Date(NOW + 9 * 36e5).getUTCMonth() + 1;
  for (const g of ALL) {
    const end = g.d ? jst(g.d) : Infinity, start = g.o ? jst(g.o) : -Infinity;
    g.end = end; g.left = g.d ? dayNo(end) - dayNo(NOW) : null;
    g.done = end <= NOW || !!g.fin;                               // 締切を過ぎたら助成金図鑑（zukan.html）へ移る
    g.open = !g.done && start <= NOW && !!(g.d || g.any) && g.id !== 'kyumin';
    g.label = g.done ? '受付終了' : g.id === 'kyumin' ? '公募ごと' : g.open ? (g.any ? '随時受付' : g.left === 0 ? 'きょうまで' : `あと${g.left}日`) : g.o ? `${+g.o.slice(5, 7)}/${+g.o.slice(8, 10)} 受付開始` : `次は${g.m}月ごろ`;
    g.when = '';
    if (g.d) { const d = new Date(end + 9 * 36e5), h = +g.d.slice(11, 13), mi = g.d.slice(14, 16); g.when = `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${W7[d.getUTCDay()]}）${mi === '59' ? '' : h === 12 ? '正午' : h + '時'}まで`; }
    g.hot = g.open && !g.any && g.left <= 7;
    g.ord = g.open ? (g.any ? 5e4 : g.left) : 1e5 + ((g.o ? +g.o.slice(5, 7) : g.m || 12) - thisM + 12) % 12;
  }
  G = ALL.filter(g => !g.done);
};
calc();
const st = (n, tag = 'span') => `<${tag} class="st" aria-label="星${n}">${'★'.repeat(n)}<s>${'★'.repeat(5 - n)}</s></${tag}>`;
const PAY = {ok:'使えます', part:'一部だけ使えます', no:'使えません', ask:'要項で確認'};
{
  const P = {星5:['i/orbit-s.webp','i/galaxy-s.webp','i/pad-s.webp','i/rose-s.webp','i/nebula-s.webp','v/earth.jpg'], 森:['i/sunray.webp','i/canopy.webp','i/leaf.webp','v/gold.jpg','i/morning-s.webp'], 子ども:['i/town-s.webp','i/beetle.webp','i/clouds-s.webp','i/crab.webp','i/sunset-s.webp'], 地域:['i/dusk-s.webp','v/fire.jpg','i/town-s.webp','i/lantern.webp','v/night.jpg'], 文化:['i/lantern.webp','i/sunset-s.webp'], 基盤:['i/pad-s.webp','i/morning-s.webp','v/tower.jpg'], 調べる:['i/beetle.webp','i/galaxy-s.webp']}, n = {};
  for (const g of [...ALL].sort((a, b) => a.ord - b.ord)) { const k = g.s === 5 ? '星5' : g.t[0], p = P[k] || P.地域; n[k] = (n[k] ?? -1) + 1; g.im = p[n[k] % p.length]; }
}
const src = g => g.im;

const L = [
 {v:'fire', nm:'入門', op:'66%', am:'30万円くらいまで', ds:'はじめての申請は、ここから。', yu:'mug', say:'まずは、あったまろ。'},
 {v:'gold', nm:'基礎', op:'78%', am:'50万円前後', ds:'2〜3人で分担すれば、しっかり歩ける。', yu:'guide', say:'きみも、どう？'},
 {v:'dawn', nm:'本格', op:'62%', am:'100万円前後', ds:'実績と「なぜCUEがやるのか」が問われる。', yu:'sprout', say:'里が見えてきたね。'},
 {v:'night', nm:'挑戦', op:'50%', am:'200万円〜', ds:'狭き門。法人メンバーにとっても、挑戦。', yu:'run', say:'ひとりじゃ登らない。約束！'},
 {v:'earth', nm:'最高峰', op:'50%', am:'数百万〜数千万円', ds:'チーム全員で、挑みにいく。', yu:'jump', say:'地球丸ごと、遊び尽くそう！'}
];
const inStar = n => G.filter(g => g.s === n);

/* ---- 状態 ---- */
const KEY = 'cue-portal-v1';
let S = {star:0, q:'', st:'', t:'', k:'', a:['','','']}, B = {}, met = false;
try { B = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(B)); } catch {} };
const keep = () => window.claude?.hot?.snapshot?.(() => S);

/* ---- 冒頭 ---- */
$('#panels').innerHTML = L.map((l, i) => `<button class="pn" style="--i:${i};--op:${l.op}" data-star="${i + 1}" aria-label="星${i + 1} ${l.nm}の助成金を見る"><video data-v="${l.v}" muted loop playsinline poster="v/${l.v}.jpg"></video><span>★${i + 1} ${l.nm}</span></button>`).join('');
{ let n = 0; $$('#title .ln').forEach(l => { l.innerHTML = [...l.textContent].map(c => `<i aria-hidden="true"><span class="pop" style="display:inline-block">${c}</span></i>`).join(''); $$('i', l).forEach(e => e.style.setProperty('--i', n++)); }); }
$$('h2').forEach(h => h.classList.add('pop'));
$$('.cutin span').forEach(s => s.classList.add('pop'));

/* ---- まだ間に合う ---- */
const reel = () => {
  const live = G.filter(g => g.open && !g.any).sort((a, b) => a.end - b.end);
  $('#reel').innerHTML = live.map(g => `<button class="tk ${g.hot ? 'hot' : ''}" data-id="${g.id}"><div class="left" style="background-image:url(${src(g)})"><small>${g.left === 0 ? '締切は' : 'あと'}</small><b>${g.left === 0 ? '<span style="font-size:.7em">きょう</span>' : g.left + '<em>日</em>'}</b></div><div class="bd">${st(g.s)}<h3>${E(g.n)}</h3><span class="amt">${E(g.a)}</span><span class="wh">${g.when}</span></div></button>`).join('');
  $('#now').hidden = !live.length;
};
const slide = d => { const r = $('#reel'), w = $('.tk', r)?.offsetWidth || 300; r.scrollBy({left: d * (w + 18), behavior: calm ? 'auto' : 'smooth'}); };
$('#prev').onclick = () => slide(-1); $('#next').onclick = () => slide(1);
$('#reel').onkeydown = e => { if (e.key === 'ArrowRight') { e.preventDefault(); slide(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); slide(-1); } };

/* ---- 星の山 ---- */
$('#stage').innerHTML = L.map((l, i) => `<div class="sc" style="--op:${l.op};z-index:${i}"><video data-v="${l.v}" muted loop playsinline poster="v/${l.v}.jpg"></video><div class="tx">${st(i + 1)}${i > 2 ? ' <span class="tag">挑戦フェーズ</span>' : ''}<h2 class="big pop">${l.nm}</h2><p class="meta">${l.am}</p><p class="ds">${l.ds}</p><button class="btn" data-star="${i + 1}"><span data-cs="${i + 1}"></span>件を見る</button></div><div class="yu"><span class="bub">${l.say}</span><img src="i/${l.yu}.webp" alt="" loading="lazy"></div></div>`).join('')
 + `<div class="edge"></div><canvas id="dust" aria-hidden="true"></canvas><div class="lb"></div><div class="lb b">${L.map((l, i) => `<button data-go="${i}" aria-label="星${i + 1}の場面へ">★${i + 1}</button>`).join('')}<a href="#find">とばす</a></div>`;
const climb = $('#climb'), scs = $$('.sc'), edge = $('.edge'), gos = $$('[data-go]');
let scene = 0;
const ease = x => x < .5 ? 4 * x ** 3 : 1 - ((-2 * x + 2) ** 3) / 2;
const drawClimb = () => {
  const r = climb.getBoundingClientRect(), H = innerHeight, max = r.height - H;
  if (r.top > H || r.bottom < 0) return;
  const p = Math.min(1, Math.max(0, -r.top / max)) * (L.length - .55);
  let ed = null, cur = 0;
  scs.forEach((s, i) => {
    const q = i ? Math.min(1, Math.max(0, (p - (i - .55)) / .55)) : 1, e = calm ? (q > .5 ? 1 : 0) : ease(q);
    const next = Math.min(1, Math.max(0, (p - (i + .45)) / .55));
    s.style.visibility = q > 0 && next < 1 ? 'visible' : 'hidden';
    if (q > .5) cur = i;
    const x = 125 - e * 150;
    s.style.clipPath = e >= 1 ? 'none' : `polygon(${x + 22}% 0,130% 0,130% 100%,${x}% 100%)`;
    if (e > 0 && e < 1) ed = x;
    const v = s.firstElementChild, local = p - i;
    v.style.transform = calm ? '' : `scale(${1.02 + Math.max(0, local + .5) * .11}) translateX(${(1 - e) * 9}%)`;
    const tx = $('.tx', s), yu = $('.yu', s), a = calm ? 0 : (1 - e);
    tx.style.transform = `translate3d(${a * 38}vw,0,0)`; yu.style.transform = `translate3d(${a * 70}vw,0,0) rotate(${a * 18}deg)`;
  });
  if (ed === null || calm) edge.style.visibility = 'hidden';
  else { const w = climb.clientWidth, h = $('#stage').clientHeight, dx = .22 * w; edge.style.visibility = 'visible'; edge.style.transform = `translateX(${(ed + 11) / 100 * w - 5}px) rotate(${Math.atan2(dx, h)}rad) scaleY(1.4)`; }
  if (cur !== scene || !gos[cur].hasAttribute('aria-current')) { scene = cur; gos.forEach((b, i) => i === cur ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); syncVideos(); }
};
gos.forEach((b, i) => b.onclick = () => { const max = climb.offsetHeight - innerHeight; scrollTo({top: climb.offsetTop + max * Math.min(1, (i + .12) / (L.length - .55)), behavior: calm ? 'auto' : 'smooth'}); });

/* ---- 動画: 見えているものだけ読み込んで再生 ---- */
const vids = $$('video[data-v]'), seen = new Set();
const syncVideos = () => vids.forEach(v => {
  const sc = v.closest('.sc'); let on = seen.has(v);
  if (sc) on = on && Math.abs(scs.indexOf(sc) - scene) <= 1;
  if (calm) v.pause();
  if (on) { if (!v.src && !calm) { v.poster ||= `v/${v.dataset.v}.jpg`; v.src = `v/${v.dataset.v}.mp4`; } if (!calm && !document.hidden) v.play().catch(() => {}); } else v.pause();
});
vids.forEach(v => { v.poster ||= `v/${v.dataset.v}.jpg`; v.muted = true; });
const vio = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); syncVideos(); }, {rootMargin: '25% 0px'});
vids.forEach(v => vio.observe(v));
document.addEventListener('visibilitychange', syncVideos);

/* ---- 光の粒 ---- */
const spark = (cv, mode) => {
  const c = cv.getContext('2d'); let W, H, P = [], on = false, raf = 0, last = 0, sh = null;
  const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
  const mk = first => ({x: Math.random() * W, y: first ? Math.random() * H : H + 10, z: .3 + Math.random(), a: Math.random() * 7, h: Math.random()});
  const col = [[255,150,50],[255,236,150],[255,226,190],[255,205,90],[170,200,255]];
  const frame = t => {
    raf = 0; if (!on || calm || !W) { c.clearRect(0, 0, W, H); return; } const dt = Math.min(.05, (t - last) / 1000); last = t; const m = mode();
    c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
    if (m === 5) { // 宵の空: またたく星と流れ星
      for (const p of P) { p.a += dt * (1 + p.h * 3); c.fillStyle = `rgba(255,244,225,${(.25 + .75 * Math.abs(Math.sin(p.a))) * .8})`; c.beginPath(); c.arc(p.x, p.y * .55, p.z * 1.1, 0, 7); c.fill(); }
      if (!sh && Math.random() < dt * .45) sh = {x: W * (.35 + Math.random() * .7), y: H * Math.random() * .25, t: 0};
      if (sh) { sh.t += dt; const k = sh.t * 900, x = sh.x - k, y = sh.y + k * .38, gr = c.createLinearGradient(x, y, x + 170, y - 65), al = Math.max(0, 1 - sh.t / .9); gr.addColorStop(0, `rgba(255,255,255,${al})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = gr; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 170, y - 65); c.stroke(); if (sh.t > .9) sh = null; }
      raf = requestAnimationFrame(frame); return;
    }
    for (const p of P) {
      if (m === 4) { // 宇宙へ: 中心から星が流れる
        const dx = p.x - W * .5, dy = p.y - H * .42, k = 1 + dt * .5 * p.z; const nx = W * .5 + dx * k, ny = H * .42 + dy * k;
        c.strokeStyle = `rgba(200,220,255,${.5 * p.z})`; c.lineWidth = p.z * 1.4; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(nx + dx * .02, ny + dy * .02); c.stroke();
        p.x = nx; p.y = ny; if (nx < 0 || nx > W || ny < 0 || ny > H) { p.x = W * (.3 + Math.random() * .4); p.y = H * (.2 + Math.random() * .45); }
      } else {
        const up = [95, 14, 20, 9][m]; p.a += dt * (1 + p.h * 2); p.y -= up * p.z * dt; p.x += Math.sin(p.a) * 22 * p.z * dt;
        if (p.y < -10) Object.assign(p, mk(false)); const al = (.35 + .65 * Math.abs(Math.sin(p.a * (m ? 1 : 2.6)))) * (m ? .55 : .9), r = p.z * (m ? 2.3 : 1.7), [R, Gc, B2] = col[m];
        c.fillStyle = `rgba(${R},${Gc},${B2},${al})`; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill();
        c.fillStyle = `rgba(${R},${Gc},${B2},${al * .16})`; c.beginPath(); c.arc(p.x, p.y, r * 3.6, 0, 7); c.fill();
      }
    }
    raf = requestAnimationFrame(frame);
  };
  const go = () => { if (on && !calm && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  motionFns.push(go);
  new ResizeObserver(() => { size(); P = Array.from({length: Math.min(110, W / 9 | 0)}, () => mk(true)); }).observe(cv);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; go(); }).observe(cv);
};
spark($('#embers'), () => 0); spark($('#dust'), () => scene);
$$('canvas[data-fx]').forEach(c => spark(c, () => +c.dataset.fx));

/* 動きのオン・オフ（端末の「動きを減らす」設定が初期値） */
const mbs = $$('[data-motion]');
const drawMotion = () => { document.documentElement.classList.toggle('calm', calm); mbs.forEach(b => { b.textContent = calm ? '動きをつける' : '動きを止める'; }); };
mbs.forEach(b => b.onclick = () => { calm = !calm; try { localStorage.setItem('cue-portal-motion', calm ? 'off' : 'on'); } catch {} drawMotion(); syncVideos(); motionFns.forEach(f => f()); drawClimb(); });
drawMotion();

/* 冒頭の奥行き */
if (matchMedia('(hover:hover)').matches) $('.hero').addEventListener('pointermove', e => {
  if (calm) return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  $('.heroYui').style.translate = `${x * -34}px ${y * -20}px`; $('.heroText').style.translate = `${x * 16}px ${y * 10}px`;
});

/* ---- さがす ---- */
$('#fstars').innerHTML = `<button data-f="0" style="background-image:url(v/letters.jpg)"><b>すべて</b><small><span data-cs="0"></span>件</small></button>` + L.map((l, i) => `<button data-f="${i + 1}" style="background-image:url(v/${l.v}.jpg)"><b>★${i + 1}</b><small>${l.nm}・<span data-cs="${i + 1}"></span>件</small></button>`).join('');
const counts = () => { $$('[data-cs]').forEach(e => { const n = +e.dataset.cs; e.textContent = n ? inStar(n).length : G.length; }); $('#heroTag').textContent = `いま${G.filter(g => g.open).length}件、受付中。`; };
const cardOf = g => `<button class="card" data-id="${g.id}"><div class="im"><img src="${src(g)}" alt="" loading="lazy" decoding="async"><span class="stt ${g.hot ? 'hot' : g.open ? 'open' : ''}">${g.label}</span></div><div class="in">${st(g.s)}<h3>${E(g.n)}</h3><p class="amt">${E(g.a)}</p>${g.when || g.cue ? `<p class="wh">${g.when}${g.cue ? `<span class="cue">${E(g.cue)}</span>` : ''}</p>` : ''}</div></button>`;
const SAY = ['どれにする？', 'はじめてでも、だいじょうぶ！', '仲間を2〜3人さそおう。', '実績、まとめておこ！', 'ここからは、チーム戦！', '全員集合〜！'], SIMG = ['guide','mug','guide','sprout','run','jump'];
const norm = s => s.normalize('NFKC').toLowerCase();
let show12 = 12, lastKey = '';
const list = () => {
  const q = norm(S.q.trim());
  const r = G.filter(g => (!S.star || g.s === S.star) && (!S.st || (S.st === 'open') === g.open) && (!S.t || g.t.includes(S.t)) && (!S.k || g.k.includes(S.k)) && (!q || norm([g.n, g.p, g.c, g.a, g.w, g.t.join()].join(' ')).includes(q))).sort((a, b) => a.ord - b.ord || a.s - b.s);
  const key = [S.star, S.q, S.st, S.t, S.k].join('|'); if (key !== lastKey) { lastKey = key; show12 = 12; }
  $('#more').hidden = r.length <= show12; $('#more').textContent = `もっと見る（あと${r.length - show12}件）`;
  $('#grid').innerHTML = r.slice(0, show12).map(cardOf).join('') || '<div class="none"><img src="i/lie.webp" alt="寝そべるゆい"><p><b>見つからなかった…</b></p></div>';
  $('#cnt').textContent = `${r.length}件`; $('#clear').hidden = !(S.star || S.q || S.st || S.t || S.k);
  $$('#fstars button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === S.star));
  $('#findsay').textContent = SAY[S.star]; $('#findimg').src = `i/${SIMG[S.star]}.webp`;
  $('#q').value = S.q; $('#fst').value = S.st; $('#ft').value = S.t; $('#fk').value = S.k;
};
const setStar = n => { S.star = n; list(); keep(); };
const cutin = then => {
  if (calm || met) return then(); met = true; const c = $('#cutin'); c.classList.add('go'); let done = false, mid = false;
  const half = () => { if (!mid) { mid = true; then(); } }, end = () => { if (done) return; done = true; half(); c.classList.remove('go'); };
  setTimeout(half, 520); setTimeout(end, 1780); c.onclick = end;
};
$('#fstars').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; const n = +b.dataset.f; n > 3 && S.star !== n ? cutin(() => setStar(n)) : setStar(n); };
$('#q').oninput = e => { S.q = e.target.value; list(); keep(); };
[['#fst', 'st'], ['#ft', 't'], ['#fk', 'k']].forEach(([s, k]) => $(s).onchange = e => { S[k] = e.target.value; list(); keep(); });
$('#clear').onclick = () => { S = {...S, star:0, q:'', st:'', t:'', k:''}; list(); keep(); };
$('#more').onclick = () => { const n = show12; show12 += 12; list(); $$('.card')[n]?.focus({preventScroll: true}); };
if (matchMedia('(hover:hover)').matches) { // カードが指先のほうへ傾く
  $('#grid').addEventListener('pointermove', e => { const c = e.target.closest('.card'); if (!c || calm) return; const r = c.getBoundingClientRect(); c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 9 + 'deg'); c.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -7 + 'deg'); });
  $('#grid').addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); } });
}

/* ---- 作戦会議 ---- */
const Q = [
 ['やりたいのは？', [['森','森を守る・育てる'],['子ども','子どもと遊ぶ・学ぶ'],['地域','地域の居場所づくり'],['基盤','団体を強くする'],['文化','文化やデザイン']]],
 ['いまの気分は？', [['s','小さく試したい'],['m','しっかりやりたい'],['l','大きく挑みたい']]],
 ['いちばん必要なのは？', [['use','道具や材料のお金'],['pay','働く人の人件費'],['ppl','お金より、仲間や知恵']]]
];
const drawPlan = () => {
  $('#qs').innerHTML = Q.map(([t, o], i) => `<fieldset><legend>${t}</legend><div class="ch">${o.map(([v, l]) => `<button type="button" data-q="${i}" data-a="${v}" aria-pressed="${S.a[i] === v}">${l}</button>`).join('')}</div></fieldset>`).join('');
  const n = S.a.filter(Boolean).length, [t, z, w] = S.a;
  if (n < 3) { $('#planimg').src = 'i/think.webp'; $('#plansay').textContent = n ? `うーん…あと${3 - n}つ教えて！` : 'うーん…きみは、何がしたい？'; $('#picks').innerHTML = ''; return; }
  const rng = {s:[1,2], m:[3], l:[4,5]}[z];
  const sc = G.map(g => {
    if (g.skip) return [g, -99, []];
    let p = 0; const y = []; const cash = !/お金ではなく/.test(g.a);
    if (g.t.includes(t)) { p += g.t[0] === t ? 6 : 4; y.push('テーマが合う'); }
    if (rng.includes(g.s)) { p += 4; y.push(`星${g.s}`); } else p -= Math.min(...rng.map(r => Math.abs(r - g.s))) * 1.5;
    if (w === 'pay') { if (g.pay === 'ok') { p += 6; y.push('人件費に使える'); } else if (g.pay === 'part') { p += 3; y.push('人件費も一部OK'); } else if (g.pay === 'no') p -= 7; }
    if (w === 'ppl') { if (!cash) { p += 8; y.push('お金以外の力が届く'); } } else if (!cash) p -= 9;
    if (g.open) { p += 2; y.push(g.any ? '随時受付中' : `受付中（あと${g.left}日）`); if (!g.any && g.left < 5) p -= 3; }
    return [g, p, y];
  }).sort((a, b) => b[1] - a[1]).slice(0, 3);
  $('#planimg').src = 'i/point.webp'; $('#plansay').textContent = z === 'l' ? 'でっかいの、いこう！' : 'これだ！';
  $('#picks').innerHTML = sc.map(([g, , y]) => `<button class="pick" data-id="${g.id}"><b>${E(g.n)}</b>${st(g.s)}<span>${E(g.a)}</span><span>${g.label}</span><span class="why">${y.join('、') || '条件にいちばん近い一枚'}</span></button>`).join('');
};
$('#qs').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; const i = +b.dataset.q; S.a[i] = S.a[i] === b.dataset.a ? '' : b.dataset.a; drawPlan(); keep(); $(`[data-q="${i}"][data-a="${b.dataset.a}"]`).focus({preventScroll: true}); };

/* ---- 進め方 ---- */
const STEP = [
 ['観て、','要項を最後まで読む','read'],
 ['考えて、','企画を紙1枚にする','think'],
 ['動いて、','仲間と分担して書く','run'],
 ['しくじって、','落ちた理由を、次の作戦に','lie'],
 ['笑って、','出しただけで、えらい','mug'],
 ['また、やる。','次の星へ','jump']
];
$('#sixlist').innerHTML = STEP.map(([a, b, i]) => `<li><h3 class="pop">${a}</h3><div><b>${b}</b></div><img src="i/${i}.webp" alt="" loading="lazy"></li>`).join('');

/* ---- 挑戦リスト ---- */
const CK = [['観て','要項を読んだ'],['考えて','企画を紙1枚に'],['動いて','申請書を書いた'],['しくじって','見直して直した'],['笑って','提出してお祝い'],['また、やる','結果を次へ']];
const byId = id => ALL.find(g => g.id === id);
const invite = g => `【助成金に挑戦しませんか？】\n${g.n}（${'★'.repeat(g.s)}）\n金額：${g.a}\n日程：${g.w}\n${g.p}\n公式：${g.u}\n\nいっしょにやる人、声をかけてください！`;
const board = () => {
  const ids = Object.keys(B).filter(byId).sort((a, b) => byId(a).ord - byId(b).ord);
  $('#navn').hidden = !ids.length; $('#navn').textContent = ids.length;
  $('#boardsay').textContent = ids.length ? (ids.some(i => B[i][4]) ? 'お祝いしよ、お祝い！' : `${ids.length}つ挑戦中！`) : '最初の1枚、どれにする？';
  $('#blist').innerHTML = ids.map(id => { const g = byId(id); return `<article class="bi"><div class="t">${st(g.s)}<h3>${E(g.n)}</h3><span class="dl">${g.label}</span></div><div class="chk">${CK.map(([a, b], i) => `<label><input type="checkbox" id="c-${id}-${i}" data-c="${id}" data-i="${i}" ${B[id][i] ? 'checked' : ''}><b>${a}</b>${b}</label>`).join('')}</div><div class="ac"><button class="btn" data-copy="${id}">仲間を誘う文をコピー</button><button class="link" data-id="${id}">くわしく見る</button><button class="link" data-del="${id}">リストから外す</button></div></article>`; }).join('') || '<div class="empty"><a class="btn" href="#find">助成金をさがす</a></div>';
};
$('#blist').onchange = e => { const c = e.target.dataset; if (!c.c) return; B[c.c][c.i] = e.target.checked; save(); const id = e.target.id; board(); document.getElementById(id)?.focus({preventScroll: true}); if (e.target.checked && c.i === '4') { toast('提出おつかれさま！'); launch(); } };
const launch = () => { if (calm) return; const r = $('#rocketfx'); r.classList.remove('go'); void r.offsetWidth; r.classList.add('go'); setTimeout(() => r.classList.remove('go'), 3200); };
let tt; const toast = s => { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); };
const copy = async id => { try { await navigator.clipboard.writeText(invite(byId(id))); toast('コピーしました。グループに貼って誘ってみよう。'); } catch { toast('コピーできませんでした。画面の内容を選んで送ってください。'); } };

/* ---- くわしく ---- */
const dlg = $('#dlg'), FACE = ['','mug','guide','sprout','run','jump'];
const show = id => {
  const g = byId(id); if (!g) return;
  $('#dbody').innerHTML = `<button class="x" data-close aria-label="閉じる">×</button><div class="dh" style="background-image:url(${src(g)})"><div>${st(g.s)}<h3 id="dn">${E(g.n)}</h3></div></div><div class="db"><p>${E(g.p)}</p><dl><dt>金額</dt><dd class="amt">${E(g.a)}</dd><dt>日程</dt><dd><b>${g.when || g.label}</b>${g.d && !g.o ? '' : `<br>${E(g.w)}`}</dd><dt>人件費</dt><dd>${PAY[g.pay]}</dd><dt>気をつけて</dt><dd>${E(g.c)}</dd>${g.cue ? `<dt>CUEでは</dt><dd>${E(g.cue)}</dd>` : ''}</dl>${g.s > 3 ? '<p class="phase"><b>挑戦フェーズ</b> 3人以上のチームで挑もう。</p>' : ''}<div class="dy"><img src="i/${FACE[g.s]}.webp" alt="ゆい"><p class="bub">${E(g.y)}</p></div><div class="ac"><button class="btn" data-add="${id}">${B[id] ? '挑戦リストを見る' : '挑戦する'}</button><a class="btn ghost" style="background:#e9e4d6" href="${E(g.u)}" target="_blank" rel="noopener">公式で確認する</a><button class="link" data-copy="${id}">仲間を誘う文をコピー</button></div></div>`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
};
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
document.addEventListener('click', e => {
  const t = e.target.closest('[data-star],[data-id],[data-add],[data-copy],[data-del],[data-close]'); if (!t) return; const d = t.dataset;
  if (d.star) { const n = +d.star, go = () => { S = {...S, q:'', st:'', t:'', k:''}; setStar(n); $('#find').scrollIntoView({behavior: 'instant'}); }; n > 3 ? cutin(go) : go(); }
  else if (d.id) show(d.id);
  else if (d.add) { if (B[d.add]) { dlg.close(); $('#board').scrollIntoView(); } else { B[d.add] = {}; save(); board(); t.textContent = '挑戦リストを見る'; toast('挑戦リストに入れました。いっしょにやってみよ！'); } }
  else if (d.copy) copy(d.copy);
  else if (d.del) { delete B[d.del]; save(); board(); toast('リストから外しました。'); }
  else dlg.close();
});

/* ---- 映画 ---- */
$('#play').onclick = () => { const f = $('#film'), v = document.createElement('video'); v.className = 'full'; v.controls = true; v.playsInline = true; v.src = 'film.mp4'; v.poster = 'v/letters.jpg'; v.setAttribute('aria-label', 'CUEの紹介映画'); vio.unobserve($('#teaser')); seen.delete($('#teaser')); $('#teaser').remove(); $('#filmin').remove(); vids.splice(vids.findIndex(x => x.id === 'teaser'), 1); f.append(v); v.focus(); v.play().catch(() => {}); };

/* ---- 斜めの登場 ---- */
const rio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; rio.unobserve(e.target); e.target.classList.add('in'); setTimeout(() => e.target.classList.add('done'), 950); }), {threshold: 0});
$$('.steps li,.plan .q').forEach(x => { x.classList.add('rv'); rio.observe(x); });

/* 背景の奥行きと、ロケットの上昇 */
const skies = $$('.sky'), lift = $('.launch'), rk = $('.launch .rocket');
const drawSky = () => {
  if (calm) return; const H = innerHeight;
  for (const s of skies) { const r = s.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) s.style.setProperty('--py', ((r.top + r.height / 2 - H / 2) / (r.height + H) * -90).toFixed(1) + 'px'); }
  const r = lift.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) { const p = (H - r.top) / (r.height + H); rk.style.transform = `translateY(${(1 - p * 1.75) * 95}svh) rotate(8deg)`; }
};
let tick = false; const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; drawClimb(); drawSky(); }); } };
addEventListener('scroll', onScroll, {passive: true}); addEventListener('resize', onScroll);

$('#upd').textContent = '最終更新 ' + (window.UPDATED || '').replaceAll('-', '/');
const refresh = () => { counts(); reel(); list(); drawPlan(); board(); };
const mark = () => G.map(g => g.id + g.label).join();
const tickDay = () => { const was = mark(); calc(); if (was !== mark()) refresh(); }; // 開いたままでも、締切を過ぎたら消える
setInterval(tickDay, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tickDay(); });
const boot = d => { if (d && d.a) S = {...S, ...d}; refresh(); drawClimb(); drawSky(); };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data);
}
