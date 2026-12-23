// 助成金データの点検。使い方: node tools/check.js
// 1つでも間違いがあれば「NG」と理由を出し、終了コード1で止まる（その時は公開しない）
const fs = require('fs'), vm = require('vm'), path = require('path'), {execFileSync} = require('child_process');
const root = path.join(__dirname, '..'), FILE = 'docs/grants.js';
const load = src => { const w = {}; vm.runInNewContext(src, {window: w}, {timeout: 2000}); return w; };
const git = (...a) => execFileSync('git', ['-c', 'core.quotepath=false', ...a], {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26});
const ng = [], bad = (id, s) => ng.push(`${id}: ${s}`);

let w;
try { w = load(fs.readFileSync(path.join(root, FILE), 'utf8')); } catch (e) { console.log('NG\n読み込めません: ' + e.message); process.exit(1); }
const G = w.GRANTS, DATE = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T([01]\d|2[0-3]):[0-5]\d$/;
const T = ['森', '子ども', '地域', '基盤', '文化', '調べる'], K = ['try', 'staff', 'fun'], PAY = ['ok', 'part', 'no', 'ask'];
const KEYS = ['id', 'n', 's', 'a', 'd', 'o', 'any', 'w', 'm', 't', 'k', 'pay', 'p', 'c', 'y', 'cue', 'u', 'skip', 'fin'];
const SECRET = /[\w.+-]+@[\w-]+\.[\w.]+|0\d{1,4}-\d{1,4}-\d{3,4}|不採択|結果待ち|申請済み|申請中/;
const realDate = s => { const d = new Date(s + ':00Z'); return !isNaN(d) && d.toISOString().slice(0, 16) === s; };

if (!Array.isArray(G) || !G.length) bad('全体', '助成金がありません');
if (!/^20\d\d-\d\d-\d\d$/.test(w.UPDATED || '')) bad('全体', 'UPDATED は 2027-01-01 の形で');
const ids = new Set();
for (const g of G || []) {
  const id = g.id || '(idなし)';
  if (!/^[a-z0-9-]+$/.test(g.id || '')) bad(id, 'id は半角の小文字・数字・ハイフンだけ');
  if (ids.has(g.id)) bad(id, 'id が重なっています'); ids.add(g.id);
  for (const k of Object.keys(g)) if (!KEYS.includes(k)) bad(id, `知らない項目 ${k}`);
  for (const k of ['n', 'a', 'w', 'p', 'c', 'y', 'u']) if (typeof g[k] !== 'string' || !g[k].trim()) bad(id, `${k} がありません`);
  if (![1, 2, 3, 4, 5].includes(g.s)) bad(id, '星は1〜5');
  if (!Array.isArray(g.t) || !g.t.length || g.t.some(x => !T.includes(x))) bad(id, 't が決まった言葉ではありません');
  if (!Array.isArray(g.k) || g.k.some(x => !K.includes(x))) bad(id, 'k が決まった言葉ではありません');
  if (!PAY.includes(g.pay)) bad(id, 'pay は ok / part / no / ask');
  for (const k of ['d', 'o']) if (g[k] !== undefined && (!DATE.test(g[k]) || !realDate(g[k]))) bad(id, `${k} の日付がおかしい`);
  if (g.fin !== undefined && !/^20\d\d-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/.test(g.fin)) bad(id, 'fin は 2026-12-17 か 2026-12 の形で');
  if (g.fin && (g.d || g.o || g.any)) bad(id, 'fin がある時は d・o・any を消す（次の募集が出たら fin のほうを消す）');
  if (g.o && g.d && g.o >= g.d) bad(id, '受付開始が締切より後です');
  if (!g.d && !g.any && !(g.m >= 1 && g.m <= 12)) bad(id, '締切も随時もない時は m（次に動く月）が必要');
  if (!/^https:\/\/[^\s"'<>]+$/.test(g.u || '')) bad(id, 'u は https の公式ページ');
  if ((g.a || '').length > 40) bad(id, '金額は40字まで');
  if ((g.y || '').length > 60) bad(id, 'ゆいのひとことは60字まで');
  const all = Object.values(g).join(' ');
  if (/<|>/.test(all)) bad(id, '< や > は使えません');
  if (SECRET.test([g.n, g.a, g.w, g.p, g.c, g.y, g.cue].join(' '))) bad(id, '連絡先や内部の状況らしい言葉があります');
}

// 前回との比べっこ（急に減ったり、関係ない場所が変わっていたら止める）
try {
  const old = load(git('show', `HEAD:${FILE}`)).GRANTS;
  if (G.length < old.length * .85) bad('全体', `件数が急に減りました（${old.length}→${G.length}）`);
  const was = new Map(old.map(g => [g.id, g]));
  const add = G.filter(g => !was.has(g.id)), del = old.filter(g => !ids.has(g.id)), chg = G.filter(g => was.has(g.id) && JSON.stringify(g) !== JSON.stringify(was.get(g.id)));
  console.log(`追加 ${add.length}件 / 変更 ${chg.length}件 / 削除 ${del.length}件`);
  for (const g of add) console.log('  追加 ' + g.n); for (const g of chg) console.log('  変更 ' + g.n); for (const g of del) console.log('  削除 ' + g.n);
  const okPath = [FILE, '除外リスト.md', '更新記録.md'];
  for (const l of git('status', '--porcelain', '-uall').split('\n').filter(Boolean)) { const p = l.slice(3).replace(/^"|"$/g, ''); if (!okPath.includes(p)) bad('全体', `さわってはいけないファイルが変わっています: ${p}`); }
} catch { console.log('（前回のデータがないので、比べる点検は飛ばしました）'); }

if (ng.length) { console.log('NG\n' + ng.join('\n')); process.exit(1); }
console.log(`OK 全${G.length}件`);
