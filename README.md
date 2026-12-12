# ポケモンワードル

第1〜第9世代の日本語名5文字を対象にした、非公式の名前当てゲーム。出題する世代を複数選べます。回答には全世代の名前を使えます。日替わり・練習ともに10回まで回答できます。

日替わりの答えは、日本時間の日付と選んだ世代の組み合わせで決まります。進行状況はモードと世代の組み合わせごとに保存します。第1〜第6世代をまとめて選ぶと従来の出題順と保存データを利用できます。

[ゲームを開く](https://neziki2149.github.io/pokemon-wordle-ja/)

## 出典とライセンス

このゲームの辞書は、PokéAPI の種IDで日本語名と初登場世代を照合し、カナ表記が5文字の565種を抽出したものです。集計の単位は種です。[種と初登場世代のCSV](https://github.com/PokeAPI/pokeapi/blob/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/pokemon_species.csv)・[各言語の名前のCSV](https://github.com/PokeAPI/pokeapi/blob/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/pokemon_species_names.csv)・[PokéAPI の著作権表示とライセンス原文](notices/pokeapi-license.txt)

ローマ字入力のカナ変換には WanaKana 5.3.1 を同梱しています。[WanaKana 5.3.1](https://github.com/WaniKani/WanaKana/tree/5.3.1)・[同梱の MIT ライセンス](vendor/wanakana/LICENSE)

「ポケットモンスター」「ポケモン」「Pokémon」は、任天堂・クリーチャーズ・ゲームフリークの商標です。[株式会社ポケモンの権利表記](https://corporate.pokemon.co.jp/information/newsreleases/i-37/)

## 保存と起動

世代選択画面の履歴から、前に遊んだ組み合わせを選んで続きを遊んだり、結果を見返したりできます。日替わりの履歴には、日本時間で当日の問題を表示します。

回答履歴と補助の使用状況は、遊んだブラウザのローカルストレージに記録します。保存できない場合は画面にお知らせし、ページを開いている間は続きを遊べます。「結果をコピー」を押すと、世代や判定記号を含む結果をクリップボードに書き込みます。

静的サイトです。ローカルではこのディレクトリで HTTP サーバーを起動し、index.html を開いてください。
