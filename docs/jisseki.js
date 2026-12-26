// 採択実績。助成元の公式発表か、法人の事業報告書に載っている内容だけを書く。
// 載せないもの: 個人名・連絡先・使った額や残りの額・審査に通らなかった応募
// y=年度 n=助成金の名前 by=助成元 amt=円(わからない時は書かない) w=活動の名前 u=公式発表 now=いま活用中 term=期間 im=写真
window.JISSEKI = [
{y:2026,n:'地球環境基金（発展型）',by:'環境再生保全機構',amt:6900000,w:'森のまなび舎プロジェクト ― 里山再生と若者育成の循環拠点づくり ―',now:1,term:'2026年4月〜2027年3月',im:'i/sunray.webp',u:'https://www.erca.go.jp/jfge/subsidy/grant/pdf/2026_document_02.pdf'},
{y:2026,n:'ドコモ市民活動団体助成（環境分野）',by:'モバイル・コミュニケーション・ファンド',amt:1100000,w:'100年先まで紡ぐ「ひみつきち」づくり 〜次世代がつくる人と自然の緩衝地帯〜',now:1,term:'2026年9月〜2027年8月',im:'i/canopy.webp',u:'https://www.mcfund.or.jp/jyosei/2026/no24/000491.html'},
{y:2026,n:'住民参画型森林整備',by:'兵庫県',amt:160000,w:'夢前町の里山の森林整備',now:1,term:'2024年4月〜2027年3月（今年度で終了）',im:'i/beetle.webp'},
{y:2025,n:'ドコモ市民活動団体助成（環境分野）',by:'モバイル・コミュニケーション・ファンド',amt:1100000,w:'次世代の、次世代による、次世代のための100年先まで紡ぐ「ひみつきち」づくり',u:'https://www.mcfund.or.jp/jyosei/2025/no23/000442.html'},
{y:2025,n:'地域づくり活動NPO事業助成',by:'ひょうごボランタリープラザ',amt:450000,w:'ユース世代主体のCafeむすびめを舞台とした“伝わる”地域共助モデル構築事業',u:'https://www.hyogo-vplaza.jp/grant_donation/plaza_grant/archive_grant_ichiran/entry-131579.html'},
{y:2025,n:'ひょうご・みんなで支え合い基金 若者活動応援',by:'ひょうごコミュニティ財団',amt:200000,w:'ユース世代を対象とした地域密着型チームビルディングによる人材育成プログラム事業',u:'https://hyogo.communityfund.jp/npo_no_minasama/sasaeai-2/sasaeai_2025-wakamonokodomo/'},
{y:2025,n:'住民参画型森林整備',by:'兵庫県',amt:161000,w:'夢前町の里山の森林整備'},
{y:2025,n:'SDGs HYOGO 青年チャレンジ',by:'兵庫県青少年本部',amt:98000},
{y:2024,n:'住民参画型森林整備',by:'兵庫県',amt:2010000,w:'夢前町の里山の森林整備'},
{y:2024,n:'地域づくり活動NPO事業助成',by:'ひょうごボランタリープラザ',amt:350000,w:'特別養護老人ホームを舞台とした「世代間交流カフェ」運営事業',u:'https://www.hyogo-vplaza.jp/grant_donation/plaza_grant/archive_grant_ichiran/entry-130470.html'},
{y:2024,n:'新ひょうご・みんなで支え合い基金',by:'ひょうごコミュニティ財団',amt:173000,w:'デジタル技術を活用した「スマホ講座」を通じて行う世代間交流事業',u:'https://hyogo.communityfund.jp/npo_no_minasama/sasaeai-2/sasaeai_2024-2/'},
{y:2024,n:'ひょうご環境保全創造活動助成（スタートアップ支援）',by:'ひょうご環境創造協会',amt:109000,w:'前年度より継続中の里山管理・環境保全啓発事業における里山環境保全活動記録',u:'https://www.eco-hyogo.jp/ecoplaza/files/1717/4616/5145/katsudozyosei-R6.pdf'},
{y:2023,n:'ひょうご環境保全創造活動助成（スタートアップ支援）',by:'ひょうご環境創造協会',amt:149000,w:'里山管理・環境保全啓発事業',u:'https://www.eco-hyogo.jp/ecoplaza/files/2717/1290/2776/katsudozyosei-R5.pdf'},
{y:2023,n:'地域づくり活動NPO事業助成',by:'ひょうごボランタリープラザ',amt:400000},
];
{
const E = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), $ = s => document.querySelector(s);
let mo = null; try { mo = localStorage.getItem('cue-portal-motion'); } catch {}
document.documentElement.classList.toggle('calm', mo ? mo === 'off' : matchMedia('(prefers-reduced-motion:reduce)').matches);
const J = window.JISSEKI, man = n => (Math.round(n / 1000) / 10).toLocaleString('ja-JP') + '万円', sum = a => a.reduce((t, x) => t + (x.amt || 0), 0);
const link = x => x.u ? `<a class="link" href="${E(x.u)}" target="_blank" rel="noopener">公式の発表</a>` : '';
const known = J.filter(x => x.amt);
$('#jsum').innerHTML = `<p><b>${J.length}</b>件<span>これまでの採択</span></p><p><b>${Math.round(sum(J) / 10000).toLocaleString('ja-JP')}</b>万円<span>金額がわかる${known.length}件の合計</span></p>`;
$('#jnow').innerHTML = J.filter(x => x.now).map(x => `<article class="jc"><img src="${x.im}" alt="" loading="lazy"><div><h3>${E(x.n)}</h3><p class="by">${E(x.by)}</p><p class="amt">${man(x.amt)}<small>（${x.y}年度）</small></p><p>${E(x.w)}</p><p class="term">${E(x.term)}</p>${link(x)}</div></article>`).join('');
const past = J.filter(x => !x.now);
$('#jpast').innerHTML = [...new Set(past.map(x => x.y))].map(y => `<section class="jy"><h3>${y}<small>年度</small></h3><ul>${past.filter(x => x.y === y).map(x => `<li><div><b>${E(x.n)}</b><span class="by">${E(x.by)}</span>${x.w ? `<p>${E(x.w)}</p>` : ''}${link(x)}</div><span class="amt">${x.amt ? man(x.amt) : '採択'}</span></li>`).join('')}</ul></section>`).join('');
// 申請中の一覧(shinsei.js)がある時だけ、その欄を出す
const P = window.SHINSEI || [];
if (P.length) { $('#jwait').hidden = false; $('#jwl').innerHTML = P.map(x => `<li><b>${E(x.n)}</b><span class="by">${E(x.by)}</span><span class="when">結果は<strong>${E(x.r)}</strong></span></li>`).join(''); }
}
