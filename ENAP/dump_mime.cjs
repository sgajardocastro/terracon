const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'Carta Gantt nueva Faena Santa Margarita.eml');
const raw = fs.readFileSync(filePath, 'latin1');

function inspectMime(text, depth = 0) {
  const headerEnd = text.indexOf('\r\n\r\n') !== -1 ? text.indexOf('\r\n\r\n') : text.indexOf('\n\n');
  if (headerEnd === -1) return;
  const headers = text.substring(0, headerEnd);
  const body = text.substring(headerEnd + (text.indexOf('\r\n\r\n') !== -1 ? 4 : 2));

  const cType = (headers.match(/content-type:\s*([^;\r\n]+)/i) || [])[1] || '';
  const encoding = (headers.match(/content-transfer-encoding:\s*([^\r\n]+)/i) || [])[1] || '';
  const filename = (headers.match(/filename="?([^"\r\n;]+)"?/i) || headers.match(/name="?([^"\r\n;]+)"?/i) || [])[1] || '';
  const boundary = (headers.match(/boundary="?([^"\r\n]+)"?/i) || [])[1] || '';

  const indent = '  '.repeat(depth);
  console.log(`${indent}Type: ${cType}, Encoding: ${encoding}, Filename: ${filename}, Boundary: ${boundary ? 'YES' : 'NO'}`);

  if (boundary) {
    const parts = body.split('--' + boundary);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i].trim();
      if (!p || p === '--') continue;
      inspectMime(p, depth + 1);
    }
  } else if (cType.includes('text/plain') || cType.includes('text/html')) {
    console.log(`${indent}--> Text preview:`);
    let t = body;
    if (encoding.toLowerCase() === 'base64') {
      t = Buffer.from(body.replace(/[\r\n\s]/g, ''), 'base64').toString('utf8');
    } else if (encoding.toLowerCase() === 'quoted-printable') {
      t = t.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
      t = Buffer.from(t, 'binary').toString('utf8');
    }
    console.log(t.substring(0, 500));
    const outName = cType.includes('text/html') ? `body_${depth}.html` : `body_${depth}.txt`;
    fs.writeFileSync(path.join(__dirname, 'correo_santa_margarita', outName), t, 'utf8');
  }
}

inspectMime(raw);
