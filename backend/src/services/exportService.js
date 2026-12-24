const os = require('os');
const path = require('path');
const fs = require('fs').promises;
const puppeteer = require('puppeteer');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const PRINT_CSS = `
  @media print {
    html, body {
      height: auto !important;
      overflow: visible !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    p, li, blockquote, h1, h2, h3, h4, h5, h6,
    .info-row, .photo-container,
    .sign-table > tbody > tr {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }

    p, li {
      orphans: 3;
      widows: 3;
    }

    .info-table > tbody > tr,
    .sign-table > tbody > tr,
    img, svg, canvas {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }

    thead {
      display: table-header-group !important;
    }

    tfoot {
      display: table-footer-group !important;
    }
  }
`;

async function esperarContenidoCompleto(page) {
  // La estructura de Vue aparece antes que los datos. Esperamos al menos un
  // valor real de la cabecera de la encuesta antes de permitir la impresión.
  await page.waitForFunction(() => {
    const valueCells = Array.from(document.querySelectorAll('.info-table td:nth-child(2)'));
    return valueCells.some(cell => String(cell.textContent || '').trim().length > 0);
  }, { timeout: 30_000 });

  // Las firmas, documentos IRL y gráficos se incorporan después de la encuesta.
  // Imprimimos cuando altura, texto e imágenes permanezcan estables por 2 segundos.
  await page.evaluate(async () => {
    let previousMetric = '';
    let stableChecks = 0;
    const deadline = Date.now() + 20_000;

    while (Date.now() < deadline && stableChecks < 4) {
      const metric = [
        document.documentElement.scrollHeight,
        document.body.innerText.length,
        document.images.length,
        document.querySelectorAll('.sign-table tbody tr').length,
        document.querySelectorAll('.html-embedded').length,
        Array.from(document.querySelectorAll('.html-embedded'))
          .reduce((total, host) => total + (host.shadowRoot?.textContent?.length || 0), 0),
      ].join(':');

      if (metric === previousMetric) {
        stableChecks += 1;
      } else {
        previousMetric = metric;
        stableChecks = 0;
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }

    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    const roots = [document, ...Array.from(document.querySelectorAll('.html-embedded'))
      .map(host => host.shadowRoot)
      .filter(Boolean)];
    const images = roots.flatMap(root => Array.from(root.querySelectorAll('img')));
    const pendingImages = images
      .filter(image => !image.complete)
      .map(image => new Promise(resolve => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      }));

    await Promise.race([
      Promise.allSettled(pendingImages),
      new Promise(resolve => setTimeout(resolve, 15_000)),
    ]);
  });

  // Solo afecta el documento principal; los IRL viven en Shadow DOM y conservan
  // íntegramente su maquetación y sus propios saltos.
  await page.addStyleTag({ content: PRINT_CSS });
}

async function agregarNumeracion(filePath) {
  const sourceBytes = await fs.readFile(filePath);
  const pdfDoc = await PDFDocument.load(sourceBytes);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  const headerHeight = 18;
  const footerHeight = 22;

  pages.forEach((pdfPage, index) => {
    const text = `Página ${index + 1} de ${totalPages}`;
    const fontSize = 8;
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    const { width, height } = pdfPage.getSize();
    const contentScale = (height - headerHeight - footerHeight) / height;

    // Puppeteer utiliza la hoja completa. Reservamos una franja superior para
    // páginas continuadas y un pie real para que nada se superponga al texto.
    pdfPage.scaleContent(contentScale, contentScale);
    pdfPage.translateContent((width - (width * contentScale)) / 2, footerHeight);

    pdfPage.drawRectangle({
      x: 0,
      y: 0,
      width,
      height: footerHeight,
      color: rgb(1, 1, 1),
    });

    pdfPage.drawText(text, {
      x: width - textWidth - 24,
      y: 7,
      size: fontSize,
      font,
      color: rgb(0.4, 0.4, 0.4),
    });
  });

  await fs.writeFile(filePath, await pdfDoc.save());
}

async function generarPDF(idInspeccion) {
  if (!idInspeccion) throw new Error('Falta idInspeccion');

  console.log(`🔍 Generando PDF para idInspeccion=${idInspeccion}`);
  const browser = await puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-application-cache',
      '--disable-features=IsolateOrigins,site-per-process',
    ],
  });

  try {
    const page = await browser.newPage();

  // 🔒 Deshabilitar caché por si hay SW/HTTP cache
  await page.setCacheEnabled(false);
  const cdp = await page.target().createCDPSession();
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  // 🚫 Headers para evitar caché intermedia
  await page.setExtraHTTPHeaders({
    'Cache-Control': 'no-cache, no-store, max-age=0',
    Pragma: 'no-cache',
  });

  // 🧭 URL con cache-buster
  const baseWebUrl = (process.env.BASE_URL || 'https://servidor.leanglobal.cl/lg-terracon-dev').replace(/\/$/, '');
  console.log("--------------------------------------------------");
  console.log(`🌐 BASE_URL: ${baseWebUrl}`);
  console.log("--------------------------------------------------");
  const baseUrl = `${baseWebUrl}/verSurveyPrint?idInspeccion=${idInspeccion}`;
  
  const url = `${baseUrl}&_=${Date.now()}`;
  console.log(`🌐 Navegando a: ${url}`);


  // (Opcional) esperar la API específica que llena la vista
  // Ajusta este regex a tu endpoint real si lo tienes:
  const apiRegex = /\/api\/.*(survey|inspeccion).*\/detail/i;

  // Ir a la página
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 90_000 });

  // ♻️ Reload forzado para romper cualquier caché del SW de la primera carga
  await page.reload({ waitUntil: 'networkidle0', timeout: 90_000 });

  await esperarContenidoCompleto(page);

  // 🖨️ Usar estilos de impresión
  if (page.emulateMediaType) await page.emulateMediaType('print');

  // ✅ Espera robusta (elige una de las dos, idealmente AMBAS si puedes):
  // A) Esperar respuesta de la API que completa la vista (ajusta apiRegex)
  const waitApi = page.waitForResponse(
    res =>
      apiRegex.test(res.url()) &&
      res.request().method() === 'GET' &&
      res.status() === 200,
    { timeout: 20_000 }
  ).catch(() => null); // no romper si no existe

  // B) Esperar un selector del DOM que indique que todo está renderizado (AJUSTA!!)
  const waitDom = page.waitForSelector('#pdf-ready, .contenedor-impresion, .pagina-a4', {
    visible: true,
    timeout: 30_000,
  }).catch(() => null);

  await Promise.race([
    Promise.allSettled([waitApi, waitDom]).then(() => true),
    new Promise(resolve => setTimeout(resolve, 5_000)),
  ]);

  // Pequeño settle para fuentes/estilos diferidos
  await new Promise(resolve => setTimeout(resolve, 500));

  // 🗓️ Nombre de archivo con timestamp
  const now = new Date();
  const fecha = now.toISOString().split('T')[0].replace(/-/g, '');
  const hora = now.toTimeString().split(' ')[0].replace(/:/g, '');
  const timestamp = `${fecha}_${hora}`;

  const nombreArchivo = path.join(
    '/u05/LeanDocs/terracon',
    `${idInspeccion}-${timestamp}.pdf`
  );

  console.log(`💾 Guardando PDF en: ${nombreArchivo}`);
  await page.pdf({
    path: nombreArchivo,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
  });
  await agregarNumeracion(nombreArchivo);

  console.log(`✅ PDF generado: ${nombreArchivo}`);
  return nombreArchivo;
  } finally {
    await browser.close();
  }
}

async function generarPDFDesdeHtml(htmlContent, filename) {
    const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
    });
    try {
        const page = await browser.newPage();

        await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
        await page.emulateMediaType('print');
        await page.addStyleTag({ content: PRINT_CSS });
        await page.evaluate(async () => {
            if (document.fonts?.ready) await document.fonts.ready;
            const images = Array.from(document.images);
            await Promise.allSettled(images.map(image => image.complete
                ? Promise.resolve()
                : new Promise(resolve => {
                    image.addEventListener('load', resolve, { once: true });
                    image.addEventListener('error', resolve, { once: true });
                })));
        });

        const filePath = path.join(os.tmpdir(), filename);
        await page.pdf({
            path: filePath,
            format: 'A4',
            printBackground: true,
            margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' }
        });
        await agregarNumeracion(filePath);
        return filePath;
    } finally {
        await browser.close();
    }
}

module.exports = { generarPDF, generarPDFDesdeHtml };
