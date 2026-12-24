require('dotenv').config();
const pool = require("../config/postgresPool");
const { spawn, exec } = require("child_process");

function escapeShellArg(str) {
  return `'${String(str ?? '').replace(/'/g, `'\\''`)}'`;
}

function encodeMimeSubject(subject) {
  const clean = String(subject || '').replace(/[\r\n]+/g, ' ').trim();
  return `=?UTF-8?B?${Buffer.from(clean, 'utf8').toString('base64')}?=`;
}

class MessageModel {
  constructor() {
    this.pool = pool;
  }

  async enviarYRegistrarCorreo({ para, asunto, cuerpo, isHtml = null }) {
    const overrideEmail = (process.env.DEV_EMAIL_OVERRIDE || '').trim();
    const silentMode = String(process.env.DEV_EMAIL_SILENT || 'false').toLowerCase() === 'true';

    const cleanPara = String(para || '').trim();
    if (!cleanPara || !cleanPara.includes('@')) {
      throw new Error(`Dirección de correo inválida: ${cleanPara}`);
    }

    const cleanAsunto = String(asunto || '').replace(/[\r\n]+/g, ' ').trim();
    let targetEmail = cleanPara;
    let finalSubject = cleanAsunto;
    let finalBody = String(cuerpo || '');
    const htmlDetected = isHtml !== null ? Boolean(isHtml) : /^\s*<!DOCTYPE html|^\s*<html/i.test(finalBody);

    if (silentMode) {
      console.log(`[EMAIL SILENCED] Envío omitido para: ${cleanPara}`);
      return "Correo silenciado por DEV_EMAIL_SILENT.";
    }

    if (overrideEmail) {
      const recipients = cleanPara.split(/[,;]+/).map(s => s.trim().toLowerCase()).filter(Boolean);
      const allMatchOverride = recipients.length > 0 && recipients.every(r => r === overrideEmail.toLowerCase());
      if (!allMatchOverride) {
        targetEmail = overrideEmail;
        finalSubject = `[PRUEBAS DEV | Para: ${cleanPara}] ${cleanAsunto}`;
        if (htmlDetected) {
          const bannerHtml = `<div style="background:#7c2d12;color:#ffedd5;padding:12px 16px;font-family:monospace;font-size:12px;text-align:center;border-bottom:2px solid #f97316;"><strong>[AVISO DE SEGURIDAD - AMBIENTE TERRACON DEV]</strong><br>Destinatario original bloqueado: <strong>${cleanPara}</strong> — El destinatario real NO recibió este correo.</div>`;
          finalBody = finalBody.replace(/<body([^>]*)>/i, `<body$1>${bannerHtml}`);
        } else {
          finalBody = [
            '======================================================================',
            '[AVISO DE SEGURIDAD - AMBIENTE TERRACON DEV]',
            `Destinatario original bloqueado: ${cleanPara}`,
            'EL DESTINATARIO REAL NO HA RECIBIDO ESTE CORREO.',
            '======================================================================',
            '',
            finalBody
          ].join('\n');
        }
        console.log(`[EMAIL SHIELD] Redirigido de ${cleanPara} -> ${overrideEmail}`);
      }
    }

    if (htmlDetected) {
      const fromAddr = process.env.MAIL_FROM || 'Sistema Terracon <notificaciones.terracon@leanglobal.cl>';
      const mimeMessage = [
        `From: ${fromAddr}`,
        `To: ${targetEmail}`,
        `Subject: ${encodeMimeSubject(finalSubject)}`,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        '',
        finalBody,
        ''
      ].join('\r\n');

      return new Promise((resolve, reject) => {
        const proc = spawn('/usr/bin/msmtp', ['-t'], { stdio: ['pipe', 'pipe', 'pipe'] });
        let stderr = '';
        proc.stderr.on('data', (d) => { stderr += d.toString(); });
        proc.on('error', (err) => reject(new Error(`Error invocando msmtp: ${err.message}`)));
        proc.on('close', (code) => {
          if (code !== 0) {
            reject(new Error(`Error msmtp (${code}): ${stderr}`));
          } else {
            resolve('Correo HTML procesado correctamente.');
          }
        });
        proc.stdin.write(mimeMessage, 'utf8');
        proc.stdin.end();
      });
    }

    return new Promise((resolve, reject) => {
      const comando = `printf '%s\\n' ${escapeShellArg(finalBody)} | mailx -s ${escapeShellArg(finalSubject)} ${escapeShellArg(targetEmail)}`;
      exec(comando, (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`Error al enviar correo: ${stderr || error.message}`));
        } else {
          resolve("Correo procesado correctamente.");
        }
      });
    });
  }
}

module.exports = MessageModel;
