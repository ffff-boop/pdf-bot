const fs = require('fs');
const path = require('path');
const { renderPdfFirstPageToPng } = require('../pdfThumbnail');

(async () => {
  const pdfPath = path.join(__dirname, 'sample.pdf');
  const pdfBuffer = fs.readFileSync(pdfPath);
  const pngBuffer = await renderPdfFirstPageToPng(pdfBuffer, { maxWidth: 800 });
  const outPath = path.join(__dirname, 'sample-thumbnail.png');
  fs.writeFileSync(outPath, pngBuffer);
  console.log('OK, wrote', outPath, pngBuffer.length, 'bytes');
})().catch((err) => {
  console.error('FAILED', err);
  process.exit(1);
});
