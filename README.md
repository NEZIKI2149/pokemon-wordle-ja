# ポケモンワードル

第1〜第9世代の日本語名5文字を対象にした、非公式の名前当てゲーム。出題する世代を複数選べます。回答には全世代の名前を使えます。日替わり・練習ともに10回まで回答できます。

日替わりの答えは、日本時間の日付と選んだ世代の組み合わせで決まります。進行状況はモードと世代の組み合わせごとに保存します。第1〜第6世代をまとめて選ぶと従来の出題順と保存データを利用できます。

[ゲームを開く](https://neziki2149.github.io/pokemon-wordle-ja/)

## 名前データ

PokéAPI の [pokemon_species.csv](https://github.com/PokeAPI/pokeapi/blob/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/pokemon_species.csv) と [pokemon_species_names.csv](https://github.com/PokeAPI/pokeapi/blob/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv/pokemon_species_names.csv) を種IDで照合し、カナ表記の日本語名が5文字の565種を初登場世代ごとに収録。フォームは別種として扱いません。

静的サイトです。ローカルではこのディレクトリで HTTP サーバーを起動し、index.html を開いてください。
