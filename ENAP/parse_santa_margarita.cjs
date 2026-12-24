const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'Carta Gantt nueva Faena Santa Margarita.eml');
const outDir = path.join(__dirname, 'correo_santa_margarita');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const buffer = fs.readFileSync(filePath);
const raw = buffer.toString('binary');

// Split headers and body
const headerEnd = raw.indexOf('\r\n\r\n') !== -1 ? raw.indexOf('\r\n\r\n') : raw.indexOf('\n\n');
const headerText = raw.substring(0, headerEnd);

console.log('=== EMAIL HEADERS ===');
const lines = headerText.split(/\r?\n/);
let currentHeader = '';
for (const line of lines) {
  if (/^[ \t]/.test(line)) {
    currentHeader += ' ' + line.trim();
  } else {
    if (currentHeader && /^(from|to|cc|subject|date):/i.test(currentHeader)) {
      console.log(decodeMimeHeader(currentHeader));
    }
    currentHeader = line;
  }
}
if (currentHeader && /^(from|to|cc|subject|date):/i.test(currentHeader)) {
  console.log(decodeMimeHeader(currentHeader));
}

function decodeMimeHeader(val) {
  return val.replace(/=\?([^?]+)\?([BQ])\?([^?]+)\?=/gi, (_, charset, enc, text) => {
    if (enc.toUpperCase() === 'B') {
      return Buffer.from(text, 'base64').toString(charset.toLowerCase().includes('utf') ? 'utf8' : 'latin1');
    } else {
      return text.replace(/_/g, ' ').replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    }
  });
}

// Find boundary
const boundaryMatch = headerText.match(/boundary="?([^"\r\n]+)"?/i);
if (!boundaryMatch) {
  console.log('No boundary found, writing full body to file');
  fs.writeFileSync(path.join(outDir, 'body_raw.txt'), raw.substring(headerEnd));
  process.exit(0);
}

const boundary = boundaryMatch[1];
console.log('\nBoundary:', boundary);

const parts = raw.split('--' + boundary);
console.log('Total parts:', parts.length);

let idx = 0;
for (const part of parts) {
  idx++;
  if (part.trim() === '--' || !part.trim()) continue;

  const pHeaderEnd = part.indexOf('\r\n\r\n') !== -1 ? part.indexOf('\r\n\r\n') : part.indexOf('\n\n');
  if (pHeaderEnd === -1) continue;

  const pHeaders = part.substring(0, pHeaderEnd);
  const pBody = part.substring(pHeaderEnd + (part.indexOf('\r\n\r\n') !== -1 ? 4 : 2));

  const filenameMatch = pHeaders.match(/filename="?([^"\r\n;]+)"?/i) || pHeaders.match(/name="?([^"\r\n;]+)"?/i);
  const contentTypeMatch = pHeaders.match(/content-type:\s*([^;\r\n]+)/i);
  const encodingMatch = pHeaders.match(/content-transfer-encoding:\s*([^\r\n]+)/i);

  const contentType = contentTypeMatch ? contentTypeMatch[1].trim().toLowerCase() : '';
  const encoding = encodingMatch ? encodingMatch[1].trim().toLowerCase() : '';

  if (filenameMatch) {
    let fn = decodeMimeHeader(filenameMatch[1].trim().replace(/^["']|["']$/g, ''));
    console.log(`\n[ATTACHMENT] Part ${idx}: ${fn} (${contentType}, ${encoding})`);
    if (encoding === 'base64') {
      const clean = pBody.replace(/[\r\n\s]/g, '');
      const buf = Buffer.from(clean, 'base64');
      fs.writeFileSync(path.join(outDir, fn), buf);
      console.log(`  Saved ${buf.length} bytes to ${fn}`);
    } else {
      fs.writeFileSync(path.join(outDir, fn), pBody, 'binary');
    }
  } else if (contentType.includes('text/plain') || contentType.includes('text/html')) {
    const ext = contentType.includes('text/html') ? 'html' : 'txt';
    let text = pBody;
    if (encoding === 'base64') {
      text = Buffer.from(pBody.replace(/[\r\n\s]/g, ''), 'base64').toString('utf8');
    } else if (encoding === 'quoted-printable') {
      text = text.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
      // convert latin1 to utf8 if needed or buffer
      text = Buffer.from(text, 'binary').toString('utf8');
    }
    const fname = `cuerpo_${idx}.${ext}`;
    console.log(`\n[TEXT] Part ${idx}: ${fname} (${contentType})`);
    fs.writeFileSync(path.join(outDir, fname), text, 'utf8');
    if (ext === 'txt') {
      console.log('--- CONTENT PREVIEW ---');
      console.log(text.substring(0, 1500));
    }
  } else if (contentType.includes('multipart/')) {
    const nestedBoundaryMatch = pHeaders.match(/boundary="?([^"\r\n]+)"?/i);
    if (nestedBoundaryMatch) {
      const nBoundary = nestedBoundaryMatch[1];
      console.log(`\n[NESTED MULTIPART] Boundary: ${nBoundary}`);
      const nParts = pBody.split('--' + nBoundary);
      let nIdx = 0;
      for (const nPart of nParts) {
        nIdx++;
        if (nPart.trim() === '--' || !nPart.trim()) continue;
        const npHeaderEnd = nPart.indexOf('\r\n\r\n') !== -1 ? nPart.indexOf('\r\n\r\n') : nPart.indexOf('\n\n');
        if (npHeaderEnd === -1) continue;
        const npHeaders = nPart.substring(0, npHeaderEnd);
        const npBody = nPart.substring(npHeaderEnd + (nPart.indexOf('\r\n\r\n') !== -1 ? 4 : 2));

        const npFilenameMatch = npHeaders.match(/filename="?([^"\r\n;]+)"?/i) || npHeaders.match(/name="?([^"\r\n;]+)"?/i);
        const npContentTypeMatch = npHeaders.match(/content-type:\s*([^;\r\n]+)/i);
        const npEncodingMatch = npHeaders.match(/content-transfer-encoding:\s*([^\r\n]+)/i);

        const npContentType = npContentTypeMatch ? npContentTypeMatch[1].trim().toLowerCase() : '';
        const npEncoding = npEncodingMatch ? npEncodingMatch[1].trim().toLowerCase() : '';

        if (npFilenameMatch) {
          let fn = decodeMimeHeader(npFilenameMatch[1].trim().replace(/^["']|["']$/g, ''));
          console.log(`  [NESTED ATTACHMENT] ${fn}`);
          if (npEncoding === 'base64') {
            const clean = npBody.replace(/[\r\n\s]/g, '');
            const buf = Buffer.from(clean, 'base64');
            fs.writeFileSync(path.join(outDir, fn), buf);
          }
        } else if (npContentType.includes('text/plain') || npContentType.includes('text/html')) {
          const ext = npContentType.includes('text/html') ? 'html' : 'txt';
          let text = npBody;
          if (npEncoding === 'base64') {
            text = Buffer.from(npBody.replace(/[\r\n\s]/g, ''), 'base64').toString('utf8');
          } else if (npEncoding === 'quoted-printable') {
            text = text.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
            text = Buffer.from(text, 'binary').toString('utf8');
          }
          const fname = `nested_${idx}_${nIdx}.${ext}`;
          console.log(`  [NESTED TEXT] ${fname}`);
          fs.writeFileSync(path.join(outDir, fname), text, 'utf8');
          if (ext === 'txt') {
            console.log('  --- TEXT CONTENT ---');
            console.log(text.substring(0, 1500));
          }
        }
      }
    }
  }
}
