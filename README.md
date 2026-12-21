[My MultiStomp](https://akaisotaro.github.io/my-multistomp/)

ZOOM MS-60B を小型した個人プロジェクトの記録です。

<img width="932" height="425" alt="スクリーンショット 2026-12-21 221617" src="https://github.com/user-attachments/assets/0860d46f-ad63-4988-95e7-ffb60c63153a" />



<!-- ## サイトの確認

リポジトリ直下で次のコマンドを実行し、[ローカルの入口](http://localhost:3000/) をブラウザで開きます。ビルドや npm install は不要です。JavaScript のモジュールを使うため、HTML のダブルクリックではなく HTTP で確認してください。

```sh
python3 -m http.server 3000 --directory docs
```

| 入口 | 内容 |
| --- | --- |
| [HOME](docs/index.html) | 本体、分解、メイン基板、操作基板の4つの視点 |
| [Electronics](docs/electronics.html) | 純正の基板構成、自作基板との対応、設計と発注、失敗例 |
| [Enclosure](docs/enclosure.html) | ケースの変遷、分解スライダー、基板寸法図 |
| [Firmware](docs/firmware.html) | 注意点、実機確認の範囲、6枠の表示デモ |
| [Gallery](docs/gallery.html) | CGの拡大表示、実物資料の公開状況 |

- 本体をドラッグ、スワイプ、またはフォーカスして矢印キーで回転。Home キーで初期姿勢に戻ります。回転した後はリセットすると解説の＋が再表示されます。
- 画面を縦にスクロールして各ページのカードを選べます。Shift とホイールの併用か拡大時にモデルを回転できます。Esc で解説や拡大表示を閉じます。
- 左右の丸い矢印で表示を切り替えます。WebGL 2 非対応時も静止画で切り替えられます。Electronics と Gallery には左右の回転スライダーがあります。

## GitHub Pages への公開

1. この変更を `akaisotaro/my-multistomp` のレビュー用ブランチで確認し、`main` にマージします。ZIP で受け取った場合は展開先の `docs/` とルートの Markdown ファイルをリポジトリ直下に置き、コミットして反映します。
2. リポジトリの **Settings → Pages → Build and deployment** で **Deploy from a branch** を選択します。
3. **main** と **/docs** を選択して **Save**。Actions の Pages デプロイが完了したら、公開先 `https://akaisotaro.github.io/my-multistomp/` と各記事の直リンクを確認します。

外部サーバーやデータベースは不要です。公開対象は `docs/` です。`docs/docs/` には以前のリンクから各記事に移動するためのHTMLだけを置いています。別のURLで公開する際は各 HTML の `og:url`、`og:image` を変更してください。

## 素材を更新する

本体、分解図、操作基板は Ice10.FCStd の形状を軽量化した ice10.glb を表示します。写真や製造用データとして扱わないでください。確認状況は [PROJECT.md](PROJECT.md)、追加予定は [CONTENT_TODO.md](CONTENT_TODO.md) を参照してください。

- 文面は各 HTML に直接記載しています。共通ヘッダーは全5ファイルにあります。
- メイン基板単体は `docs/assets/main-board.glb`（D237、メートル単位、表が+Y、端子が−Z）を表示時に読み込みます。組立・分解用の説明図とは独立しています。ギャラリーに実物写真と `docs/files/` のIce10試作データを掲載しています。
- 組み立てと照明は `docs/js/model.js`、描画と入力処理は `docs/js/viewer.js`、共通のUIは `docs/js/site.js`、スタイルは `docs/style.css` にあります。

## 同梱ライブラリ

Three.js 0.174.0 と同版のアドオンを同梱しています。アドオンの import はローカル相対パスに変更しました。ライセンスは [MIT](docs/vendor/THREE-LICENSE.txt) です。Inter（Fontsource Variable 5.3.2）、IBM Plex Mono（Fontsource 5.3.2）、Silkscreen（Fontsource 5.3.1）は Latin のみを使い、各ライセンスを `docs/fonts/` に同梱しています。日本語は端末のゴシック体です。 -->
