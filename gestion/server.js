// gestion/server.js
// Servidor de trazabilidad de observaciones sin dependencias (Zero-Dependency)
// Ejecutar con: node server.js en tu servidor CentOS o localmente en el puerto 3001

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3001;
const FILE_PATH = path.join(__dirname, 'data', 'terracon_trazabilidad_QA.json');

// Ensure data folder exists
const dir = path.dirname(FILE_PATH);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Inicializar el archivo con un array vacío si no existe
if (!fs.existsSync(FILE_PATH)) {
  fs.writeFileSync(FILE_PATH, '[]', 'utf8');
}

const server = http.createServer((req, res) => {
  // Configurar CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Responder a preflight requests (OPTIONS)
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Ruta API
  if (req.url === '/api/observaciones') {
    if (req.method === 'GET') {
      try {
        const data = fs.readFileSync(FILE_PATH, 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data);
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      }
    } else if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => {
        body += chunk;
      });
      req.on('end', () => {
        try {
          // Validar sintaxis JSON
          const parsed = JSON.parse(body);
          if (!Array.isArray(parsed)) {
            throw new Error('El cuerpo de la petición debe ser un array');
          }
          fs.writeFileSync(FILE_PATH, JSON.stringify(parsed, null, 2), 'utf8');
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok', message: 'Trazabilidad guardada exitosamente en el servidor' }));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: 'JSON inválido: ' + err.message }));
        }
      });
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor de Trazabilidad corriendo en http://0.0.0.0:${PORT}`);
  console.log(`📂 Guardando bitácora en: ${FILE_PATH}`);
});
