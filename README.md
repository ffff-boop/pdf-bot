# discord-pdf-thumb-bot

メッセージにPDFが添付されると、1ページ目を画像化してリプライするDiscord bot。

## セットアップ

1. Discord Developer Portal (https://discord.com/developers/applications) で対象のBotアプリを開き、
   **Bot** タブの **MESSAGE CONTENT INTENT** をON にする（これがOFFだと添付ファイルを検知できない）。
2. `.env` を編集し、`DISCORD_TOKEN` に Bot タブの「Reset Token」で取得したトークンを設定する。
3. 依存パッケージは導入済み（`discord.js`, `pdfjs-dist`, `@napi-rs/canvas`, `dotenv`）。追加が必要な場合は
   `npm install` を実行。
4. Bot をサーバーに招待する際は、OAuth2 URL Generator で scope に `bot` を、権限に
   `Send Messages` / `Read Message History` / `Attach Files` / `Embed Links` を付与する。

## 起動

```
npm start
```

## 仕組み

- `index.js`: `messageCreate` イベントでPDF添付を検知し、ダウンロード→サムネイル生成→
  埋め込み画像付きでリプライする。
- `pdfThumbnail.js`: `pdfjs-dist` でPDFの1ページ目を読み込み、`@napi-rs/canvas`
  （ビルドツール不要のプリビルドcanvas実装）にレンダリングしてPNGバッファを返す。

## 制限事項

- 25MBを超えるPDFはスキップし、その旨を返信する。
- 現状は「メッセージに添付されたPDFファイル」のみが対象（本文中のPDFへのリンクは非対応）。
- 検証は `test/render-test.js`（同梱のダミーPDFをレンダリングして `test/sample-thumbnail.png`
  に出力）で行った。実運用ではローカルのPDFで試してから、実際にDiscord上へ添付して確認すること。
