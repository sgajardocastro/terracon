require('dotenv').config();
const pool = require("../config/postgresPool");
const { exec } = require("child_process");

function escapeShellArg(str) {
  return `'${String(str ?? '').replace(/'/g, `'\\''`)}'`;
}

class MessageModel {
  constructor() {
    this.pool = pool;
  }

  async enviarYRegistrarCorreo({ para, asunto, cuerpo }) {
    const overrideEmail = (process.env.DEV_EMAIL_OVERRIDE || '').trim();
    const silentMode = String(process.env.DEV_EMAIL_SILENT || 'false').toLowerCase() === 'true';

    const cleanPara = String(para || '').trim();
    const cleanAsunto = String(asunto || '').replace(/[\r\n]+/g, ' ').trim();
    let targetEmail = cleanPara;
    let finalSubject = cleanAsunto;
    let finalBody = String(cuerpo || '');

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
        finalBody = [
          '======================================================================',
          '[AVISO DE SEGURIDAD - AMBIENTE TERRACON DEV]',
          `Destinatario original bloqueado: ${cleanPara}`,
          'EL DESTINATARIO REAL NO HA RECIBIDO ESTE CORREO.',
          '======================================================================',
          '',
          finalBody
        ].join('\n');
        console.log(`[EMAIL SHIELD] Redirigido de ${cleanPara} -> ${overrideEmail}`);
      }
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
