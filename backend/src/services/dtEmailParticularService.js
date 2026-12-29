const { v4: uuidv4 } = require('uuid');
const pool = require('../config/postgresPool');
const MessageModel = require('../models/messageModel');
const { obtenerPlantillaTerraconHTML } = require('./emailTemplateService');
const { asegurarHashTfmgFile, registrarEventoCustodia } = require('./trazabilidadCustodiaService');

const messageModel = new MessageModel();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

function getBaseWebUrl() {
  return (process.env.BASE_URL || 'https://servidor.leanglobal.cl/lg-terracon-dev').replace(/\/$/, '');
}

async function obtenerDominioCorporativo(id_empresa = 2) {
  try {
    const { rows } = await pool.query(
      'SELECT LOWER(TRIM(dominio_corporativo)) AS dom FROM tpar_empresas WHERE id_empresa = $1 LIMIT 1',
      [Number(id_empresa) || 2]
    );
    return (rows[0] && rows[0].dom) || 'terracon.cl';
  } catch (_) {
    return 'terracon.cl';
  }
}

function esDominioCorporativo(email, dominioCorp = 'terracon.cl') {
  const clean = String(email || '').trim().toLowerCase();
  const atIdx = clean.lastIndexOf('@');
  if (atIdx < 0) return false;
  const host = clean.slice(atIdx + 1);
  const dom = String(dominioCorp || 'terracon.cl').trim().toLowerCase().replace(/^@/, '');
  return host === dom || host.endsWith(`.${dom}`);
}

async function validarEmailParticularNoCorporativo(email, id_empresa = 2) {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean || !EMAIL_REGEX.test(clean)) {
    const err = new Error('Debes ingresar un correo electrónico particular con formato válido.');
    err.statusCode = 422;
    err.code = 'EMAIL_PARTICULAR_INVALIDO';
    throw err;
  }

  const domCorp = await obtenerDominioCorporativo(id_empresa);
  if (esDominioCorporativo(clean, domCorp)) {
    const err = new Error(
      `Conforme al Ord. DT N° 428/2026, debes registrar un correo electrónico personal (ej. Gmail, Outlook, Yahoo). No se permite el dominio corporativo @${domCorp}.`
    );
    err.statusCode = 422;
    err.code = 'EMAIL_CORPORATIVO_PROHIBIDO_DT428';
    throw err;
  }
  return clean;
}

async function registrarLogNotificacion({
  evento,
  id_user_destino = null,
  rut_destino = null,
  nombre_destino = null,
  email_destino,
  es_email_particular = false,
  email_transporte_real = null,
  override_dev_aplicado = false,
  asunto,
  id_survey = null,
  id_doc = null,
  sha256_adjunto = null,
  provider_msg_id = null,
  estado_envio,
  detalle_error = null,
}) {
  try {
    await pool.query(
      `INSERT INTO tnot_notification_log (
        evento, canal, id_user_destino, rut_destino, nombre_destino,
        email_destino, es_email_particular, email_transporte_real, override_dev_aplicado,
        asunto, id_survey, id_doc, sha256_adjunto, provider_msg_id, estado_envio, detalle_error
      ) VALUES (
        $1, 'EMAIL', $2, $3, $4,
        $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14, $15
      )`,
      [
        String(evento || 'COPIA_LEGAL_DT428').slice(0, 80),
        id_user_destino ? Number(id_user_destino) : null,
        rut_destino ? String(rut_destino).slice(0, 25) : null,
        nombre_destino ? String(nombre_destino).slice(0, 180) : null,
        String(email_destino || '').slice(0, 180),
        Boolean(es_email_particular),
        String(email_transporte_real || email_destino || '').slice(0, 180),
        Boolean(override_dev_aplicado),
        String(asunto || 'Documento Laboral Electrónico Terracon').slice(0, 300),
        id_survey ? Number(id_survey) : null,
        id_doc ? Number(id_doc) : null,
        sha256_adjunto ? String(sha256_adjunto).slice(0, 64) : null,
        provider_msg_id ? String(provider_msg_id).slice(0, 180) : null,
        String(estado_envio || 'ENVIADO').slice(0, 30),
        detalle_error ? String(detalle_error).slice(0, 1000) : null,
      ]
    );
  } catch (err) {
    console.error('[tnot_notification_log] Error insertando log:', err.message);
  }
}

/**
 * Despacha copia oficial de un documento laboral/SST firmado EXCLUSIVAMENTE
 * al email_particular del trabajador (Ord. DT N° 428/2026) y deja huella
 * auditable en tnot_notification_log + tdoc_trazabilidad_eventos.
 */
async function despacharCopiaLegalTrabajador({
  id_user = null,
  email_override_externo = null,
  rut_externo = null,
  nombre_externo = null,
  id_survey = null,
  id_doc = null,
  id_flow = null,
  tipo_documento = 'PROTOCOLO_SST',
  nombre_documento = 'Documento Laboral Electrónico',
  codigo_verificacion = null,
  proyecto_nombre = 'Terracon Proyectos de Ingeniería',
  evento = 'ENTREGA_COPIA_LEGAL_DT428',
}) {
  let targetUser = null;
  if (id_user) {
    const { rows } = await pool.query(
      `SELECT id_user, rut, email, email_alternativo, email_particular,
              modalidad_papel, id_empresa,
              TRIM(CONCAT_WS(' ', name_frst, apellido_pat)) AS nombre
       FROM tsec_users
       WHERE id_user = $1
       LIMIT 1`,
      [Number(id_user)]
    );
    targetUser = rows[0] || null;
  }

  const domCorp = await obtenerDominioCorporativo((targetUser && targetUser.id_empresa) || 2);
  const nombre = (targetUser && targetUser.nombre) || nombre_externo || 'Trabajador/a';
  const rut = (targetUser && targetUser.rut) || rut_externo || 'S/R';

  if ((targetUser && targetUser.modalidad_papel)) {
    await registrarLogNotificacion({
      evento,
      id_user_destino: targetUser.id_user,
      rut_destino: rut,
      nombre_destino: nombre,
      email_destino: 'modalidad-papel@sin-envio-electronico',
      es_email_particular: false,
      email_transporte_real: 'NINGUNO',
      override_dev_aplicado: false,
      asunto: `[Modalidad Papel] ${nombre_documento}`,
      id_survey,
      id_doc,
      estado_envio: 'OMITIDO_MODALIDAD_PAPEL',
      detalle_error: 'El trabajador optó expresamente por modalidad en soporte papel.',
    });
    return { enviado: false, motivo: 'MODALIDAD_PAPEL' };
  }

  // Prioridad estricta: email_particular -> email_override_externo -> email_alternativo (solo si NO es @terracon.cl)
  const candidatos = [
    (targetUser && targetUser.email_particular),
    email_override_externo,
    (targetUser && targetUser.email_alternativo),
  ]
    .map((e) => String(e || '').trim().toLowerCase())
    .filter((e) => e && EMAIL_REGEX.test(e));

  const emailParticular = candidatos.find((e) => !esDominioCorporativo(e, domCorp)) || null;
  const docInfo = id_doc ? await asegurarHashTfmgFile(id_doc) : null;
  const sha = (docInfo && docInfo.sha256_hash) || null;

  if (!emailParticular) {
    const intentoCorp = candidatos[0] || (targetUser && targetUser.email) || 'SIN_EMAIL_PARTICULAR';
    await registrarLogNotificacion({
      evento,
      id_user_destino: (targetUser && targetUser.id_user) || null,
      rut_destino: rut,
      nombre_destino: nombre,
      email_destino: intentoCorp,
      es_email_particular: false,
      email_transporte_real: 'BLOQUEADO',
      override_dev_aplicado: false,
      asunto: nombre_documento,
      id_survey,
      id_doc,
      sha256_adjunto: sha,
      estado_envio: 'BLOQUEADO_DOMINIO_CORP',
      detalle_error: `Trabajador sin email_particular distinto de @${domCorp} (Ord. DT N° 428/2026).`,
    });
    return { enviado: false, motivo: 'SIN_EMAIL_PARTICULAR_NO_CORP' };
  }

  const baseWebUrl = getBaseWebUrl();
  const verifCode = codigo_verificacion || sha || (id_doc ? String(id_doc) : '');
  const verifyUrl = `${baseWebUrl}/verificar/${encodeURIComponent(verifCode)}`;
  const misDocsUrl = `${baseWebUrl}/mis-documentos`;
  const msgId = `<dt428-${uuidv4()}@leanglobal.cl>`;
  const overrideEmail = (process.env.DEV_EMAIL_OVERRIDE || '').trim();
  const overrideAplicado = Boolean(overrideEmail && overrideEmail.toLowerCase() !== emailParticular.toLowerCase());

  const asunto = `Copia Oficial Documento Laboral DT: ${nombre_documento}`;
  const html = obtenerPlantillaTerraconHTML({
    titulo: `Copia Oficial de Documento Firmado`,
    subtitulo: `Estimado/a ${nombre}, conforme al Ord. DT N° 428/2026 y Ley N° 19.799, te remitimos constancia y enlace de verificación de tu documento laboral/SST emitido en Terracon.`,
    detalles: [
      { etiqueta: 'Documento', valor: nombre_documento },
      { etiqueta: 'Tipo Documental', valor: tipo_documento },
      { etiqueta: 'Proyecto / Faena', valor: proyecto_nombre },
      { etiqueta: 'Trabajador', valor: `${nombre} (${rut})` },
      { etiqueta: 'Correo Particular', valor: emailParticular },
      { etiqueta: 'Huella SHA-256', valor: sha ? `${sha.slice(0, 20)}...` : 'En verificación' },
      { etiqueta: 'Bóveda Permanente', valor: misDocsUrl },
    ],
    botonTexto: 'VERIFICAR INTEGRIDAD Y DESCARGAR PDF',
    botonUrl: verifyUrl,
  });

  try {
    await messageModel.enviarYRegistrarCorreo({
      para: emailParticular,
      asunto,
      cuerpo: html,
      isHtml: true,
    });

    await registrarLogNotificacion({
      evento,
      id_user_destino: (targetUser && targetUser.id_user) || null,
      rut_destino: rut,
      nombre_destino: nombre,
      email_destino: emailParticular,
      es_email_particular: true,
      email_transporte_real: overrideAplicado ? overrideEmail : emailParticular,
      override_dev_aplicado: overrideAplicado,
      asunto,
      id_survey,
      id_doc,
      sha256_adjunto: sha,
      provider_msg_id: msgId,
      estado_envio: 'ENVIADO',
    });

    await registrarEventoCustodia({
      id_doc,
      id_survey,
      id_flow,
      tipo_documento,
      tipo_evento: 'ENVIO_EMAIL_PARTICULAR',
      actor_id_user: (targetUser && targetUser.id_user) || null,
      actor_rut: rut,
      actor_nombre: 'Sistema de Despacho DT 428',
      actor_rol: 'SISTEMA',
      email_destino: emailParticular,
      sha256_resultado: sha,
      metadata_json: {
        provider_msg_id: msgId,
        override_dev_aplicado: overrideAplicado,
        verify_url: verifyUrl,
      },
    });

    return { enviado: true, email_destino: emailParticular, provider_msg_id: msgId, sha256_hash: sha };
  } catch (err) {
    await registrarLogNotificacion({
      evento,
      id_user_destino: (targetUser && targetUser.id_user) || null,
      rut_destino: rut,
      nombre_destino: nombre,
      email_destino: emailParticular,
      es_email_particular: true,
      email_transporte_real: overrideAplicado ? overrideEmail : emailParticular,
      override_dev_aplicado: overrideAplicado,
      asunto,
      id_survey,
      id_doc,
      sha256_adjunto: sha,
      provider_msg_id: msgId,
      estado_envio: 'ERROR',
      detalle_error: err.message,
    });
    return { enviado: false, motivo: 'ERROR_SMTP', error: err.message };
  }
}

module.exports = {
  obtenerDominioCorporativo,
  esDominioCorporativo,
  validarEmailParticularNoCorporativo,
  registrarLogNotificacion,
  despacharCopiaLegalTrabajador,
};
