const pool = require("../config/postgresPool");
const { exec } = require("child_process");

class MessageModel {
  constructor() {
    this.pool = pool;
  }

  async enviarYRegistrarCorreo({ para, asunto, cuerpo }) {
    return new Promise((resolve, reject) => {
      const comando = `echo "${cuerpo}" | mailx -s "${asunto}" ${para}`;
      exec(comando, async (error, stdout, stderr) => {
        const estado_envio = error ? 'ERROR' : 'ENVIADO';
        const respuesta = error ? stderr || error.message : stdout;

        /* Guardar en la BD
        try {
          await this.pool.query(
            `INSERT INTO tmsg_mails_enviados (para, asunto, cuerpo, estado_envio, respuesta)
             VALUES ($1, $2, $3, $4, $5)`,
            [para, asunto, cuerpo, estado_envio, respuesta]
          );
        } catch (err) {
          console.error("❌ Error al guardar correo en BD:", err);
        }
        */ 

          console.log('======================================= ');
          console.log('XXXXXXXXXXXXXX MAILX  XXXXXXXXXXXXXXXXX ');
          console.log('======================================= ');  
        if (error) {
          reject(new Error(`Error al enviar correo: ${respuesta}`));
        } else {
          resolve("Correo enviado y aun no registrado en la bd.");
        }
      });
    });
  }
}

module.exports = MessageModel;
