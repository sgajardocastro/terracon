# SPEC: Habilitación Legal DT Ord. N° 428/2026 + Ley N° 19.799 + Ciclo Permanente IRL D.S. N° 44

**Proyecto:** Terracon (`lg-terracon-main` + `terracon-pwa` + `lean-services-dev`)  
**Ambiente Certificado:** `DEV` (`sch_leansurvey_dev`, puerto `3002`, Web `v1.0.139`, PWA `v1.0.135`)  
**Aislamiento:** `QA` (`sch_leansurvey_qa`) y proyectos externos **100% intocados**.  
**Estado:** Implementado y Certificado E2E en 4 Capas ([REPORTE_QA_INTEGRAL_REQ-DT428-DS44_DEV.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/QA/REQ-DT428-DS44_DEV/REPORTE_QA_INTEGRAL_REQ-DT428-DS44_DEV.md)).

---

## 1. Marco Normativo y Pilares

1. **Autoenrolamiento Legal y Consentimiento Expreso (Ord. DT N° 428/2026):**
   - `tsec_users` incorpora `email_particular`, `email_particular_verificado`, `modalidad_papel`, `motivo_modalidad_papel`, `fecha_consentimiento_dt`, `id_survey_consentimiento`, `id_proyecto_actual`, `registro_sns_apr`.
   - `CHECK` constraint `chk_tsec_users_email_particular_no_corp` + validación backend `HTTP 422` (`EMAIL_CORPORATIVO_PROHIBIDO_DT428`) bloquean cualquier correo `@terracon.cl` o subdominio como correo particular.
   - `tsrv_templates.id_template = 1` interpola `{{DD/MM/YYYY}}`, `{{NOMBRE_TRABAJADOR}}`, `{{RUT_TRABAJADOR}}` y `{{EMAIL_PARTICULAR}}`.
   - `flag_proc_enrol` permanece `true` hasta ejecutar `POST /api/usuarios/enrolamiento/finalizar-consentimiento` post-firma (o registrar `modalidad_papel = true`).

2. **Despacho Automático Exclusivo a `email_particular` + Bitácora SMTP:**
   - Servicio [dtEmailParticularService.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/services/dtEmailParticularService.js) + tabla `tnot_notification_log`.
   - Se dispara automáticamente al finalizar Consentimiento `#1`, certificar IRL Paso 2 y cerrar Actividades Colectivas SST.

3. **Bóveda Privada *"Mis Documentos"* (Web y PWA) y Seguridad JWT:**
   - Middleware [authJwtMiddleware.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/middlewares/authJwtMiddleware.js) descifra el JWT AES-256-CBC emitido por `authController.js`.
   - Endpoints protegidos: `GET /api/mis-documentos`, `GET /api/mis-documentos/:id_doc/archivo`, `GET /api/mis-documentos/:id_doc/trazabilidad` (aislamiento estricto por `req.user.id_user`, `HTTP 401` sin token, `HTTP 403` ante documento ajeno).
   - Vistas Vuetify 3: [misDocumentos.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/misDocumentos.vue) y [MisDocumentosPwa.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/src/views/MisDocumentosPwa.vue).

4. **Cadena de Custodia Inmutable (`INSERT ONLY`) e Integridad `SHA-256`:**
   - `tfmg_file` incorpora `sha256_hash VARCHAR(64)`, `size_bytes BIGINT`, `id_doc_origen INTEGER`.
   - Tabla `tdoc_trazabilidad_eventos` protegida por trigger `trg_immutable_tdoc_trazabilidad` (`BEFORE UPDATE OR DELETE` lanza `VIOLACION_CUSTODIA_DT428`) y permisos `SELECT, INSERT` únicamente para `usr_dev`.
   - Cero Base64 en BD: todo trazo táctil PNG se almacena en `/u05/LeanDocs/terracon/firmas/{YYYY}/{MM}/{uuid}.png` y se referencia mediante `id_doc` en `tfmg_file`.

5. **Portal Autónomo de Fiscalización DT (`/fiscalizacion-dt`, Letras a–e Ord. 428):**
   - Tablas `tsec_fiscalizacion_dt_config` (RUT `769217665`, clave `DEV` `DT-TERRACON-2026`), `tsec_fiscalizacion_dt_sesiones` y `tsec_fiscalizacion_dt_ratificaciones`.
   - Endpoints: `POST /api/fiscalizacion-dt/acceso`, `GET /expedientes`, `GET /archivo/:id_doc`, `GET /trazabilidad/:id_doc`, `POST /dossier-zip` (PKZIP nativo vía [miniZipBuilder.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/utils/miniZipBuilder.js) con `zlib` + CRC-32), `POST /ratificar` (Letra e → genera Acta Oficial PDF A4 con firma manuscrita, QR y TSA).
   - Vista pública Vuetify 3: [fiscalizacionDt.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/fiscalizacionDt.vue).

6. **Ciclo Permanente de IRL por Cargo (D.S. N° 44 Art. 15):**
   - Tablas `tsst_irl_registros` (6 gatillos legales normados: `INGRESO_INICIAL`, `MOVILIZACION_CENTRO_TRABAJO`, `CAMBIO_CARGO`, `ANEXO_NUEVA_TAREA_EQUIPO_QUIMICO`, `ACTUALIZACION_MIPER_ANUAL`, `REINSTRUCCION_POST_INCIDENTE`) y `tsst_marco_normativo` (5 ámbitos BCN/DT).
   - Endpoints: `GET /api/irl/kardex-cobertura`, `POST /api/irl/evento-gatillo`, `GET /api/public/marco-normativo`.
   - UI: [PanelIrlDs44.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/seguridad/PanelIrlDs44.vue) con `<MarcoNormativoBanner />`, 4 KPIs, despachador con 6 gatillos y Kárdex Permanente.

7. **Portal Ejecutivo de Validación (`/validacion-seguridad`):**
   - Dos pestañas en [validacionSeguridad.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/validacionSeguridad.vue): *Cierre Observaciones Karina Castillo (`98%` / `56/57`)* + [EstandarDt428Tab.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/seguridad/EstandarDt428Tab.vue) con PDF oficial `https://leanglobal.cl/Ordinario_DT_428_2026_LeanGlobal.pdf` embebido, guías operativas y tabla de 7 pilares.

---

## 2. Verificación de 3 Capas (Mandato `AGENTS.md`)

- [x] **Capa BD (`sch_leansurvey_dev`):** Migración idempotente [01_migracion_dt428_ds44_dev.sql](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/QA/REQ-DT428-DS44_DEV/sql/01_migracion_dt428_ds44_dev.sql) aplicada con backups previos; `400/400` PDFs con `sha256_hash`; trigger inmutable verificado; `QA` intacto.
- [x] **Capa Backend (`lean-services-dev:3002`):** Capa 0 (`6/6 PASS`), Capa 1 (`4/4 PASS`), Capa 2 (`11/11 PASS`).
- [x] **Capa Web + PWA (`lg-terracon-dev v1.0.139` + `pwa-terracon-dev v1.0.135`):** Capa 3 navegador real Desktop (`1440×900`) y Móvil (`390×844`) **100% PASS**.
