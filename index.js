require('dotenv').config();
const { Client, GatewayIntentBits, Partials, AttachmentBuilder } = require('discord.js');
const { renderPdfFirstPageToPng } = require('./pdfThumbnail');
const { startKeepAliveServer } = require('./keepAliveServer');

startKeepAliveServer();

const MAX_PDF_BYTES = 25 * 1024 * 1024; // Discord's default upload cap; larger PDFs are skipped.
const THUMBNAIL_MAX_WIDTH = 800;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel],
});

client.once('clientReady', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  const pdfAttachments = [...message.attachments.values()].filter(
    (attachment) =>
      attachment.contentType?.includes('application/pdf') ||
      attachment.name?.toLowerCase().endsWith('.pdf'),
  );

  if (pdfAttachments.length === 0) return;

  for (const attachment of pdfAttachments) {
    if (attachment.size > MAX_PDF_BYTES) {
      await message.reply(`⚠️ \`${attachment.name}\` は大きすぎるためサムネイルを生成できません（25MB上限）。`);
      continue;
    }

    try {
      const response = await fetch(attachment.url);
      if (!response.ok) {
        throw new Error(`ダウンロードに失敗しました (HTTP ${response.status})`);
      }
      const pdfBuffer = Buffer.from(await response.arrayBuffer());

      const pngBuffer = await renderPdfFirstPageToPng(pdfBuffer, { maxWidth: THUMBNAIL_MAX_WIDTH });

      const file = new AttachmentBuilder(pngBuffer, { name: 'thumbnail.png' });

      await message.reply({ files: [file] });
    } catch (error) {
      console.error(`PDFサムネイル生成エラー (${attachment.name}):`, error);
      await message.reply(`❌ \`${attachment.name}\` のサムネイル生成に失敗しました。`);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
