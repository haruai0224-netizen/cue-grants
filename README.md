# ぼくらの助成金ポータル

NPO法人 夢ノ森伴走者CUE の、助成金さがしのサイト。

- `docs/` … サイト本体。助成金のデータは `docs/grants.js`
- `docs/jisseki.html` … CUEの採択実績のページ。データは `docs/jisseki.js`
- `調査ルール.md` … 助成金を調べて直す時のルール
- `除外リスト.md` … 調べたうえで載せないもの
- `更新記録.md` … いつ、何が変わったか
- `tools/check.js` … 公開前の点検（`node tools/check.js`）

締切を過ぎた助成金は、一覧から自動で消え、「助成金図鑑」（`docs/zukan.html`）に保存されます。次の募集の日程に直すと、一覧に戻ります。
