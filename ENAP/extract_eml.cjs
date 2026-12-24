const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'RV_ Implementación Plataforma Lean Global.eml');
const outDir = path.join(__dirname, 'adjuntos_y_cuerpo');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

console.log('Reading file...');
const raw = fs.readFileSync(filePath, 'utf-8');

// Find boundary
const boundaryMatch = raw.match(/boundary="?([^"\r\n]+)"?/i);
if (!boundaryMatch) {
  console.log('No boundary found');
  process.exit(0);
}
const boundary = boundaryMatch[1];
console.log('Boundary found:', boundary);

const parts = raw.split('--' + boundary);
console.log('Total parts:', parts.length);

let partIdx = 0;
for (const part of parts) {
  partIdx++;
  if (part.trim() === '--' || !part.trim()) continue;

  const headerEnd = part.indexOf('\r\n\r\n') !== -1 ? part.indexOf('\r\n\r\n') : part.indexOf('\n\n');
  if (headerEnd === -1) continue;

  const headers = part.substring(0, headerEnd);
  const body = part.substring(headerEnd + (part.indexOf('\r\n\r\n') !== -1 ? 4 : 2));

  console.log(`\n--- Part ${partIdx} Headers ---`);
  const headerLines = headers.split(/\r?\n/).filter(h => /^(content-|subject:|from:|to:|date:)/i.test(h));
  console.log(headerLines.join('\n'));

  // Check if filename exists
  const filenameMatch = headers.match(/filename="?([^"\r\n]+)"?/i) || headers.match(/name="?([^"\r\n]+)"?/i);
  const contentTypeMatch = headers.match(/content-type:\s*([^;\r\n]+)/i);
  const transferEncodingMatch = headers.match(/content-transfer-encoding:\s*([^\r\n]+)/i);

  const contentType = contentTypeMatch ? contentTypeMatch[1].trim().toLowerCase() : '';
  const encoding = transferEncodingMatch ? transferEncodingMatch[1].trim().toLowerCase() : '';

  if (filenameMatch) {
    let filename = filenameMatch[1].trim();
    // decode RFC 2047 if needed
    if (filename.includes('=?')) {
      // simple cleanup
      filename = filename.replace(/=\?UTF-8\?B\?([^?]+)\?=/gi, (_, b) => Buffer.from(b, 'base64').toString('utf-8'));
      filename = filename.replace(/=\?iso-8859-1\?Q\?([^?]+)\?=/gi, (_, q) => q.replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))));
    }
    console.log(`Saving attachment: ${filename} (encoding: ${encoding})`);
    if (encoding === 'base64') {
      const cleanBody = body.replace(/\r?\n/g, '').trim();
      fs.writeFileSync(path.join(outDir, filename), Buffer.from(cleanBody, 'base64'));
    } else {
      fs.writeFileSync(path.join(outDir, filename), body, 'utf-8');
    }
  } else if (contentType.includes('text/plain') || contentType.includes('text/html')) {
    const ext = contentType.includes('text/html') ? 'html' : 'txt';
    let text = body;
    if (encoding === 'base64') {
      text = Buffer.from(body.replace(/\r?\n/g, '').trim(), 'base64').toString('utf-8');
    } else if (encoding === 'quoted-printable') {
      // basic qp decode
      text = text.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    }
    const fname = `cuerpo_part_${partIdx}.${ext}`;
    console.log(`Saving text body: ${fname}`);
    fs.writeFileSync(path.join(outDir, fname), text, 'utf-8');
  } else if (contentType.includes('multipart/')) {
    // Nested boundary
    const nestedBoundaryMatch = headers.match(/boundary="?([^"\r\n]+)"?/i);
    if (nestedBoundaryMatch) {
      console.log(`Nested multipart boundary: ${nestedBoundaryMatch[1]}`);
      const nestedParts = body.split('--' + nestedBoundaryMatch[1]);
      let nIdx = 0;
      for (const npart of nestedParts) {
        nIdx++;
        if (npart.trim() === '--' || !npart.trim()) continue;
        const nHeaderEnd = npart.indexOf('\r\n\r\n') !== -1 ? npart.indexOf('\r\n\r\n') : npart.indexOf('\n\n');
        if (nHeaderEnd === -1) continue;
        const nHeaders = npart.substring(0, nHeaderEnd);
        const nBody = npart.substring(nHeaderEnd + (npart.indexOf('\r\n\r\n') !== -1 ? 4 : 2));
        const nEncodingMatch = nHeaders.match(/content-transfer-encoding:\s*([^\r\n]+)/i);
        const nContentTypeMatch = nHeaders.match(/content-type:\s*([^;\r\n]+)/i);
        const nEncoding = nEncodingMatch ? nEncodingMatch[1].trim().toLowerCase() : '';
        const nContentType = nContentTypeMatch ? nContentTypeMatch[1].trim().toLowerCase() : '';
        
        let nText = nBody;
        if (nEncoding === 'base64') {
          nText = Buffer.from(nBody.replace(/\r?\n/g, '').trim(), 'base64').toString('utf-8');
        } else if (nEncoding === 'quoted-printable') {
          nText = nText.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
        }
        const nExt = nContentType.includes('text/html') ? 'html' : 'txt';
        const nFname = `nested_cuerpo_${partIdx}_${nIdx}.${nExt}`;
        console.log(`Saving nested text body: ${nFname}`);
        fs.writeFileSync(path.join(outDir, nFname), nText, 'utf-8');
      }
    }
  }
}
console.log('\nDone extracting!');
