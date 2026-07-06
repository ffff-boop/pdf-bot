const { pathToFileURL } = require('node:url');
const { createCanvas } = require('@napi-rs/canvas');

// pdf.js expects a canvas factory object with this exact shape when running outside a browser.
class NodeCanvasFactory {
  create(width, height) {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');
    return { canvas, context };
  }

  reset(canvasAndContext, width, height) {
    canvasAndContext.canvas.width = width;
    canvasAndContext.canvas.height = height;
  }

  destroy(canvasAndContext) {
    canvasAndContext.canvas.width = 0;
    canvasAndContext.canvas.height = 0;
    canvasAndContext.canvas = null;
    canvasAndContext.context = null;
  }
}

/**
 * Renders the first page of a PDF (given as a Buffer) to a PNG buffer.
 * @param {Buffer} pdfBuffer
 * @param {{ maxWidth?: number }} options
 * @returns {Promise<Buffer>}
 */
async function renderPdfFirstPageToPng(pdfBuffer, { maxWidth = 800 } = {}) {
  // pdfjs-dist v6 ships ESM only, so it must be loaded via dynamic import from this CommonJS file.
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjsLib.GlobalWorkerOptions.workerSrc = pathToFileURL(
    require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs'),
  ).href;

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    disableFontFace: true,
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  try {
    const page = await pdf.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });
    const scale = maxWidth / baseViewport.width;
    const viewport = page.getViewport({ scale });

    const canvasFactory = new NodeCanvasFactory();
    const { canvas, context } = canvasFactory.create(viewport.width, viewport.height);

    // White background, since PDF pages are transparent by default and would render black on Discord's dark theme.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, viewport.width, viewport.height);

    await page.render({
      canvasContext: context,
      viewport,
      canvasFactory,
    }).promise;

    return canvas.toBuffer('image/png');
  } finally {
    await loadingTask.destroy();
  }
}

module.exports = { renderPdfFirstPageToPng };
