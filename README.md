# Kosetsu Ishikawa | 石川 耕雪

al-folio v1 と Jekyll による英日併記の研究者サイトです。
公開先は [GitHub Pages](https://kosetsu2692.github.io/kosetsu-ishikawa.github.io/) です。

## 更新方法

作業ブランチで変更し、プレビューと検査を済ませてから main 宛ての PR を作成します。
公開許可のある情報だけをコミットしてください。未公開データや個人情報は下書き・履歴にも残さないでください。

- **氏名・所属・連絡先** は `_data/profile.yml` にまとめています。写真は `photo`、公開メールは `email`、公開用の経歴書は `cv_pdf`、各サービスの HTTPS URL は `links` に指定します。未設定の項目は表示しません。画像と PDF は権利とメタデータを確認し、`assets/` 内に置いて `/assets/…` から始まるパスを指定します。
- **紹介文・研究内容** は `_pages/home.en.md` と `_pages/research.en.md`、対応する `.ja.md` を個別に編集します。分野は `_data/topics.yml`、メニューは `_data/navigation.yml` です。研究ページでは al_math を読み込みます。他のページでは front matter に `math: true` を追加できます。
- **業績** は公開済みの BibTeX を `_bibliography/papers.bib` に追記します。雑誌論文は `@article`、国際会議は `@inproceedings`、国内会議は `@conference`、その他は `@misc` などです。対象型は `_data/categories.yml` で変更できます。著者は `Ishikawa, Kosetsu`、媒体名は `journal` または `booktitle`、年は `year`、DOI は識別子だけを `doi`、出版社 URL は `url`、公開可能な PDF は `pdf` に指定します。`selected = {true}` でトップにも掲載します。強調対象は `_config.yml` の `scholar` で管理します。
- **経歴** は `_data/cv.yml` の各 `entries: []` を、`period`（引用符で囲んだ期間）、`en`、`ja` を持つ YAML 配列に置き換えます。空の項目は見出しを表示しません。
- **お知らせ** は `_news/` に記事ごとの Markdown ファイルを作成します。日付の新しい順に並び、ホームには最新3件を表示します。以下は書式のみを示す例です。

```yaml
---
date: YYYY-MM-DD
en: |
  英語の本文（Markdown）
ja: |
  日本語の本文（Markdown）
---
```

- **プロジェクトと公開資料** は `_projects/`、`_resources/` に1件ずつ Markdown ファイルを追加します。ディレクトリがなければ作成してください。共通の画像とリンクは任意です。未公開の資料を置かないでください。

```yaml
---
image:
link:
en:
  title: 英語タイトル
  description: 英語の紹介文（Markdown）
  alt: 英語の画像説明
ja:
  title: 日本語タイトル
  description: 日本語の紹介文（Markdown）
  alt: 日本語の画像説明
---
```

## ビルドと検査

Ruby 3.3、Bundler 4.0.6、Node.js、ImageMagick を使用します。

```sh
bundle install
npm ci
npm run lint:prettier
npm run lint:style-contract
JEKYLL_ENV=production bundle exec jekyll build
bundle exec jekyll serve
```

別の端末で次の検査を実行します。既存の Chromium を使う場合はインストールを省き、環境変数 `CHROMIUM` に実行ファイルのパスを指定できます。

```sh
npx playwright install chromium
node test/research-site.js http://127.0.0.1:4000/kosetsu-ishikawa.github.io/
```

英日各8ページのリンク、言語切り替え、配色、ナビゲーション、横幅を 320・390・768・1440 px で検査します。
`CAPTURE` に出力先ディレクトリを指定するとホームの画像も保存します。

## 公開構成

`_config.yml` の `url` はホスト、`baseurl` はリポジトリの公開サブパスです。
英語の `/` と日本語の `/ja/` はこのサブパスからの相対位置です。内部リンクには Liquid の `relative_url` を使用します。
`_presentation/researcher.liquid` が共通レイアウト、`_presentation/publication.liquid` が Jekyll Scholar 用の文献表示です。
`assets/research.css` と `assets/site.js` が表示と操作を担当します。
`.github/workflows/deploy.yml` は PR でビルドを検証し、対象ファイルが main に反映されたときに `_site` を gh-pages へデプロイします。

### researchmap 由来の情報

講演は論文と別に `_data/talks.yml` に新しい順で登録します。演題と会議名は原文を維持し、日付は提供された精度で記録します。研究分野は `_data/fields.yml`、キーワードは `_data/keywords.yml`、研究課題は `_projects/` にあります。CV の期間は `period` 内で `en` と `ja` を指定できます。月だけ判明しているニュースでは並べ替え用に日付を月初とし、`precision: month` で月まで表示します。公開用メールは連絡先ページだけに表示します。元の CSV はリポジトリに入れません。
