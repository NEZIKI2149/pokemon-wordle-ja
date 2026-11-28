# ポケモンワードル

第1〜第6世代の日本語名5文字を対象にした、非公式の名前当てゲーム。日替わり・練習ともに10回まで回答できます。

[ゲームを開く](https://neziki2149.github.io/pokemon-wordle-ja/)

## 名前データ

PokéAPI の [pokemon_species.csv](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species.csv) と [pokemon_species_names.csv](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv) を種IDで照合し、第1〜第6世代・日本語カナ名・5文字の429種を収録。フォームは別種として扱いません。

静的サイトです。ローカルではこのディレクトリで HTTP サーバーを起動し、index.html を開いてください。
