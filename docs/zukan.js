// 助成金図鑑: 締切を過ぎた助成金を、終わった日が新しい順に並べる
{
const $ = s => document.querySelector(s), E = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let mo = null; try { mo = localStorage.getItem('cue-portal-motion'); } catch {}
document.documentElement.classList.toggle('calm', mo ? mo === 'off' : matchMedia('(prefers-reduced-motion:reduce)').matches);
const st = n => `<span class="st" role="img" aria-label="星${n}">${'★'.repeat(n)}<s>${'★'.repeat(5 - n)}</s></span>`;
const IM = {森:['i/sunray.webp','i/morning-s.webp','i/canopy.webp'], 子ども:['i/town-s.webp','i/clouds-s.webp','i/sunset-s.webp'], 地域:['i/dusk-s.webp','i/lantern.webp','v/fire.jpg'], 文化:['i/lantern.webp','i/sunset-s.webp'], 基盤:['i/pad-s.webp','v/tower.jpg'], 調べる:['i/beetle.webp','i/galaxy-s.webp'], 5:['i/orbit-s.webp','i/galaxy-s.webp','i/rose-s.webp','i/nebula-s.webp']};
const PAY = {ok:'使えます', part:'一部だけ使えます', no:'使えません', ask:'要項で確認'};
const norm = s => s.normalize('NFKC').toLowerCase();
const ended = g => g.fin || (g.d && new Date(g.d + ':00+09:00').getTime() <= Date.now() ? g.d.slice(0, 10) : '');
const jp = s => { const [y, m, d] = s.split('-').map(Number); return {y, t: d ? `${m}/${d}` : `${m}月`}; };
const seen = {};
for (const g of window.GRANTS) { const k = g.s === 5 ? 5 : g.t[0], p = IM[k] || IM.地域; seen[k] = (seen[k] ?? -1) + 1; g.im = p[seen[k] % p.length]; g.pool = p; }
let last = '';
const draw = () => {
  const all = window.GRANTS.map(g => [g, ended(g)]).filter(x => x[1]).sort((a, b) => b[1].localeCompare(a[1]));
  all.forEach(([g], i) => { const near = all.slice(Math.max(0, i - 3), i).map(x => x[0].im); if (near.includes(g.im)) g.im = g.pool.find(x => !near.includes(x)) || g.im; }); // 同じ写真が並ばないように
  const q = norm($('#zq').value.trim()), r = all.filter(([g]) => !q || norm([g.n, g.p, g.c, g.a, g.t.join()].join(' ')).includes(q));
  const html = r.map(([g, e]) => { const {y, t} = jp(e); return `<button class="zc" data-id="${g.id}"><span class="ph"><img src="${g.im}" alt="" loading="lazy"><span class="stamp">${y}<br>${t} 終了</span></span>${st(g.s)}<h2>${E(g.n)}</h2><span class="amt">${E(g.a)}</span>${g.fin && g.m ? `<span class="nx">次は${g.m}月ごろ</span>` : ''}</button>`; }).join('') || `<p class="znone">${q ? '見つからなかった…' : 'まだ、1件もありません。'}</p>`;
  $('#zn').textContent = r.length + '件'; if (html !== last) $('#zg').innerHTML = last = html;
};
const dlg = $('#dlg');
$('#zg').onclick = e => {
  const b = e.target.closest('[data-id]'); if (!b) return; const g = window.GRANTS.find(x => x.id === b.dataset.id), {y, t} = jp(ended(g));
  $('#dbody').innerHTML = `<button class="x" data-close aria-label="閉じる">×</button><div class="dh" style="background-image:url(${g.im})"><div>${st(g.s)}<h3 id="dn">${E(g.n)}</h3></div></div><div class="db"><p>${E(g.p)}</p><dl><dt>金額</dt><dd class="amt">${E(g.a)}</dd><dt>受付</dt><dd><b>${y}年${t} 終了</b>${g.fin && g.m ? `<br>次は${g.m}月ごろ` : ''}</dd><dt>人件費</dt><dd>${PAY[g.pay]}</dd><dt>気をつけて</dt><dd>${E(g.c)}</dd></dl><div class="ac"><a class="btn" href="${E(g.u)}" target="_blank" rel="noopener">公式で次回を確認する</a></div></div>`;
  dlg.showModal(); dlg.scrollTop = 0;
};
dlg.onclick = e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); };
$('#zq').oninput = draw; draw();
setInterval(draw, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
}
