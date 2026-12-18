# My MultiStomp

ZOOM MS-60B をベースに、小型のマルチエフェクターを手作りする個人プロジェクトの記録です。株式会社ズームの公式サイトではありません。

## サイトの確認

リポジトリ直下で次のコマンドを実行し、[ローカルの入口](http://localhost:3000/) をブラウザで開きます。ビルドや npm install は不要です。JavaScript のモジュールを使うため、HTML のダブルクリックではなく HTTP で確認してください。

```sh
python3 -m http.server 3000 --directory docs
```

| 入口 | 内容 |
| --- | --- |
| [HOME](docs/index.html) | 本体、分解、基板の3つの視点 |
| [Electronics](docs/electronics.html) | 基板統合、信号の読み方、失敗例と主要部品 |
| [Enclosure](docs/enclosure.html) | ケースの変遷、分解スライダー、基板寸法図 |
| [Firmware](docs/firmware.html) | 注意点、実機確認の範囲、6枠の表示デモ |
| [Gallery](docs/gallery.html) | CGの拡大表示、実物資料の公開状況 |

- 本体をドラッグ、スワイプ、またはフォーカスして矢印キーで回転。Home キーで初期姿勢に戻ります。回転した後はリセットすると解説の＋が再表示されます。
- HOME ではモデル上のホイールでも回転します。記事では縦スクロールを優先し、Shift とホイールの併用か拡大時に回転できます。Esc で解説や拡大表示を閉じます。
- 左右の丸い矢印で表示を切り替えます。WebGL 2 非対応時も静止画で切り替えられます。ソフトウェア描画では操作時に3Dへ切り替えます。
- 操作音は初期状態でオフです。オンにして HOME の波形を押すと音程が変わります。実機の音源は使っていません。

## GitHub Pages への公開

1. この変更を `akaisotaro/my-multistomp` のレビュー用ブランチで確認し、`main` にマージします。ZIP で受け取った場合は展開先の `docs/` とルートの Markdown ファイルをリポジトリ直下に置き、コミットして反映します。
2. リポジトリの **Settings → Pages → Build and deployment** で **Deploy from a branch** を選択します。
3. **main** と **/docs** を選択して **Save**。Actions の Pages デプロイが完了したら、想定公開先 `https://akaisotaro.github.io/my-multistomp/` と各記事の直リンクを確認します。

外部サーバーやデータベースは不要です。公開フォルダーは `docs/` のみです。別のURLで公開する際は各 HTML の `og:url`、`og:image` を変更してください。

## 素材を更新する

現在の3Dと静止画は仕様から作成した説明用CGです。写真や製造用データとして扱わないでください。確認状況は [PROJECT.md](PROJECT.md)、追加予定は [CONTENT_TODO.md](CONTENT_TODO.md) を参照してください。

- 文面は各 HTML に直接記載しています。共通ヘッダーは全5ファイルにあります。
- 基板GLBを使う場合は `docs/assets/main-board.glb` に置き、`docs/js/assets.js` の `mainBoardGLB` を `'./assets/main-board.glb'` にします。外部参照を含まない未圧縮 GLB を推奨します。正面を +Z、長辺を Y にそろえてください。ビューアは長辺を75に合わせます。端子の位置、重なり、解説点、静止画、本文の表記も見直してください。
- 組み立てと照明は `docs/js/model.js`、描画と入力処理は `docs/js/viewer.js`、共通のUIは `docs/js/site.js`、スタイルは `docs/style.css` にあります。

## 同梱ライブラリ

Three.js 0.174.0 と同版のアドオンを同梱しています。アドオンの import はローカル相対パスに変更しました。ライセンスは [MIT](docs/vendor/THREE-LICENSE.txt) です。Inter（Fontsource Variable 5.3.2）、IBM Plex Mono（Fontsource 5.3.2）、Silkscreen（Fontsource 5.3.1）は Latin のみを使い、各ライセンスを `docs/fonts/` に同梱しています。日本語は端末のゴシック体です。
