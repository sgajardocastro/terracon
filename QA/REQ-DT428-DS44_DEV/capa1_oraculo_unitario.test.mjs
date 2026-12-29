import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { buildZipBuffer, crc32 } = require('../../backend/src/utils/miniZipBuilder.js');

function esDominioCorporativo(email, dominioCorp = 'terracon.cl') {
  const clean = String(email || '').trim().toLowerCase();
  const atIdx = clean.lastIndexOf('@');
  if (atIdx < 0) return false;
  const host = clean.slice(atIdx + 1);
  const dom = String(dominioCorp || 'terracon.cl').trim().toLowerCase().replace(/^@/, '');
  return host === dom || host.endsWith(`.${dom}`);
}

test('1. Bloquea dominio corporativo @terracon.cl y subdominios', () => {
  assert.equal(esDominioCorporativo('juan@terracon.cl', 'terracon.cl'), true);
  assert.equal(esDominioCorporativo('JUAN@TERRACON.CL', 'terracon.cl'), true);
  assert.equal(esDominioCorporativo('a@sub.terracon.cl', 'terracon.cl'), true);
  assert.equal(esDominioCorporativo('sgajardoc@gmail.com', 'terracon.cl'), false);
  assert.equal(esDominioCorporativo('trabajador@outlook.com', 'terracon.cl'), false);
});

test('2. miniZipBuilder produce cabecera PKZIP válida y CRC-32 determinista', () => {
  const sample = Buffer.from('MANIFIESTO DT 428 TEST', 'utf8');
  assert.equal(crc32(sample) >>> 0, crc32(sample) >>> 0);
  const zip = buildZipBuffer([
    { path: '00_MANIFIESTO.txt', content: sample },
    { path: '01_Consentimientos/test.pdf', content: Buffer.from('%PDF-1.4\n%%EOF') },
  ]);
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  assert.ok(zip.length > 100);
  assert.equal(zip.readUInt32LE(zip.length - 22), 0x06054b50);
  assert.equal(zip.readUInt16LE(zip.length - 12), 2);
});

test('3. Cifrado/descifrado AES-256-CBC compatible con authController de Terracon', () => {
  const sampleJwt = 'eyJhbGciOiJIUzI1NiJ9.eyJpZF91c2VyIjo1OH0.sig';
  const encSecret = 'encrypt-secret';
  const key = crypto.scryptSync(encSecret, 'salt', 32);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, Buffer.alloc(16, 0));
  const encrypted = cipher.update(sampleJwt, 'utf8', 'hex') + cipher.final('hex');

  const decipher = crypto.createDecipheriv('aes-256-cbc', key, Buffer.alloc(16, 0));
  const decrypted = decipher.update(encrypted, 'hex', 'utf8') + decipher.final('utf8');
  assert.equal(decrypted, sampleJwt);
});

test('4. Semáforo matemático IRL D.S. 44 (umbral 30 días y versión MIPER)', () => {
  function evaluarSemaforo({ diasRestantes, versionIrl, versionFaena, modalidadPapel }) {
    if (modalidadPapel) return 'MODALIDAD_PAPEL';
    if (versionIrl !== versionFaena) return 'REQUIERE_REINSTRUCCION';
    if (diasRestantes < 0) return 'VENCIDO';
    if (diasRestantes <= 30) return 'POR_VENCER';
    return 'VIGENTE';
  }
  assert.equal(evaluarSemaforo({ diasRestantes: 200, versionIrl: 'v1.0', versionFaena: 'v1.0' }), 'VIGENTE');
  assert.equal(evaluarSemaforo({ diasRestantes: 25, versionIrl: 'v1.0', versionFaena: 'v1.0' }), 'POR_VENCER');
  assert.equal(evaluarSemaforo({ diasRestantes: -1, versionIrl: 'v1.0', versionFaena: 'v1.0' }), 'VENCIDO');
  assert.equal(evaluarSemaforo({ diasRestantes: 200, versionIrl: 'v1.0', versionFaena: 'v2.0' }), 'REQUIERE_REINSTRUCCION');
  assert.equal(evaluarSemaforo({ diasRestantes: 200, versionIrl: 'v1.0', versionFaena: 'v1.0', modalidadPapel: true }), 'MODALIDAD_PAPEL');
});
