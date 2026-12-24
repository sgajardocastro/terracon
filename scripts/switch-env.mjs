import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.dirname(__dirname);
const webDir = path.join(rootDir, 'lg-terracon-main');

const env = process.argv[2];
if (!['dev', 'qa', 'prod', 'qa-enap'].includes(env)) {
  console.error('Uso: node switch-env.mjs [dev|qa|prod|qa-enap]');
  process.exit(1);
}

// Read versions from package.json dynamically
let pwaVersion = '2.0.47';
let webVersion = '1.0.22';
try {
  const pwaPkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  pwaVersion = pwaPkg.version || pwaVersion;
} catch (e) {
  console.warn('Warning: Could not read root package.json for version:', e.message);
}
try {
  const webPkg = JSON.parse(fs.readFileSync(path.join(webDir, 'package.json'), 'utf8'));
  webVersion = webPkg.version || webVersion;
} catch (e) {
  console.warn('Warning: Could not read web package.json for version:', e.message);
}

const config = {
  dev: {
    web: `VITE_API_BASE_URL=https://servidor.leanglobal.cl/lean-services-dev/api\nVITE_APP_BASE_URL=https://servidor.leanglobal.cl/lg-terracon-dev/\nVITE_APP_BASE_AMBIENTE=Ambiente DEV\nVITE_APP_VERSION=v${webVersion}\n`,
    pwa: `VUE_APP_API_BASE_URL=https://servidor.leanglobal.cl/lean-services-dev/api\nVITE_APP_BASE_URL=https://servidor.leanglobal.cl/pwa-terracon-dev/\nVUE_APP_BASE_URL=https://servidor.leanglobal.cl/pwa-terracon-dev/\nVUE_APP_APK_FILE=app-release-signed.apk\nVUE_APP_VERSION=v${pwaVersion}\n`
  },
  qa: {
    web: `VITE_API_BASE_URL=https://servidor.leanglobal.cl/lean-services-qa/api\nVITE_APP_BASE_URL=https://servidor.leanglobal.cl/lg-terracon-qa/\nVITE_APP_BASE_AMBIENTE=\nVITE_APP_VERSION=v${webVersion}\n`,
    pwa: `VUE_APP_API_BASE_URL=https://servidor.leanglobal.cl/lean-services-qa/api\nVITE_APP_BASE_URL=https://servidor.leanglobal.cl/pwa-terracon-qa/\nVUE_APP_BASE_URL=https://servidor.leanglobal.cl/pwa-terracon-qa/\nVUE_APP_APK_FILE=app-release-signed.apk\nVUE_APP_VERSION=v${pwaVersion}\n`
  },
  // PWA de validacion del PPD ENAP: misma API que QA, publicada en una ruta aparte (no toca la PWA de QA). Solo PWA.
  'qa-enap': {
    web: null,
    pwa: `VUE_APP_API_BASE_URL=https://servidor.leanglobal.cl/lean-services-qa/api\nVITE_APP_BASE_URL=https://servidor.leanglobal.cl/pwa-terracon-qa-enap/\nVUE_APP_BASE_URL=https://servidor.leanglobal.cl/pwa-terracon-qa-enap/\nVUE_APP_APK_FILE=app-release-signed.apk\nVUE_APP_VERSION=v${pwaVersion}\n`
  },
  prod: {
    web: `VITE_API_BASE_URL=https://servidor.leanglobal.cl/lean-services/api\nVITE_APP_BASE_URL=https://servidor.leanglobal.cl/lg-terracon/\nVITE_APP_BASE_AMBIENTE=Ambiente PROD\nVITE_APP_VERSION=v${webVersion}\n`,
    pwa: `VUE_APP_API_BASE_URL=https://servidor.leanglobal.cl/lean-services/api\nVITE_APP_BASE_URL=https://servidor.leanglobal.cl/pwa-terracon/\nVUE_APP_BASE_URL=https://servidor.leanglobal.cl/pwa-terracon/\nVUE_APP_APK_FILE=app-release-signed.apk\nVUE_APP_VERSION=v${pwaVersion}\n`
  }
};

try {
  fs.writeFileSync(path.join(rootDir, '.env'), config[env].pwa);
  console.log(`[SwitchEnv] Escribió PWA .env para: ${env}`);
  
  if (fs.existsSync(webDir) && config[env].web) {
    fs.writeFileSync(path.join(webDir, '.env'), config[env].web);
    console.log(`[SwitchEnv] Escribió WEB .env para: ${env}`);
  }
} catch (err) {
  console.error('Error al cambiar entornos:', err);
  process.exit(1);
}
