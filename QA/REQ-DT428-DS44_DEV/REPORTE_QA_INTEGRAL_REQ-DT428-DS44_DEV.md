# Informe de Certificación E2E — Habilitación Legal DT Ord. N° 428/2026 + Ley N° 19.799 + Ciclo Permanente IRL D.S. N° 44 (`DEV`)

**Fecha:** 2026-12-29  
**Ambiente Certificado:** EXCLUSIVAMENTE `DEV` (`sch_leansurvey_dev`, `lean-services-dev:3002`, `lg-terracon-dev v1.0.136`, `pwa-terracon-dev v1.0.135`)  
**Aislamiento `QA`:** `sch_leansurvey_qa` **100% intacto** (checksum `tsrv_templates` verificado sin cambios: `99629e207ff716c8823185f5923e3236`).

---

## 1. Resumen Ejecutivo por Pilar Implementado

| Pilar Legal (`Opción A`) | Implementación en Terracon `DEV` | Estado |
| :--- | :--- | :---: |
| **1. Autoenrolamiento Legal & `email_particular`** | `tsec_users` extendido (`email_particular`, `modalidad_papel`, `CHECK` anti-`@terracon.cl`), `tsrv_templates.id_template = 1` actualizado con cláusulas Ord. DT 428/2026 e interpolación dinámica, [enrolamientoDatos.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/enrolamientoDatos.vue) sin `alert()`, `finalizar-consentimiento` post-firma. | ✅ Certificado |
| **2. Despacho Automático a `email_particular` + Log SMTP** | `dtEmailParticularService.js` + tabla `tnot_notification_log` + integración automática en cierre de Consentimiento, IRL D.S. 44 Paso 2 y cierre de Actividades Colectivas SST. | ✅ Certificado |
| **3. Bóveda Privada *"Mis Documentos"* (Web + PWA)** | `authJwtMiddleware.js` (descifra JWT AES-256-CBC de Terracon), `GET /api/mis-documentos` + `/:id_doc/archivo` (`403` cruzado), vistas Vuetify 3 [misDocumentos.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/misDocumentos.vue) y [MisDocumentosPwa.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/src/views/MisDocumentosPwa.vue), interceptor Bearer en [src/services/api.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/src/services/api.js). | ✅ Certificado |
| **4. Cadena de Custodia Inmutable, SHA-256 & Verificador QR** | `tfmg_file.sha256_hash` / `size_bytes` (`400/400` backfilled), `tdoc_trazabilidad_eventos` (`INSERT ONLY` + trigger `trg_immutable_tdoc_trazabilidad` bloqueando `UPDATE`/`DELETE`), `GET /api/public/verificar/:codigo` y vista pública [verificarDocumento.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/verificarDocumento.vue). | ✅ Certificado |
| **5. Portal Autónomo Fiscalizador DT (Letras a–e Ord. 428)** | Tablas `tsec_fiscalizacion_dt_config` (RUT `76.921.766-5`, clave `DT-TERRACON-2026`), `_sesiones` y `_ratificaciones`; `miniZipBuilder.js` (PKZIP nativo Node `zlib`); [fiscalizacionDt.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/fiscalizacionDt.vue) con Dossier `.zip` y Ratificación Electrónica Canvas → Acta PDF oficial (`DT-AE0ADF237B`, `id_doc: 64046`). | ✅ Certificado |
| **6. Ciclo Permanente IRL D.S. N° 44 (6 Gatillos Art. 15)** | Tabla `tsst_irl_registros` + `tsst_marco_normativo` (5 ámbitos BCN/DT), `GET /api/irl/kardex-cobertura`, `POST /api/irl/evento-gatillo`, trazo táctil PNG en `tfmg_file` (cero Base64), y [PanelIrlDs44.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/seguridad/PanelIrlDs44.vue) con `<MarcoNormativoBanner />`, 4 KPIs, selector de 6 gatillos y Kárdex permanente (`209` registros). | ✅ Certificado |

---

## 2. Resultados de la Pirámide de Certificación E2E (4 Capas)

- **Capa 0 (`capa0_gate_negativo.mjs`):** `6/6 PASS` (`401` sin JWT, `422` ante `@terracon.cl`, `401` DT inválido, `400` campos faltantes, `404` código inexistente).
- **Trigger de Inmutabilidad PostgreSQL:** `UPDATE` sobre `tdoc_trazabilidad_eventos` rechazado con `VIOLACION_CUSTODIA_DT428`.
- **Capa 1 (`capa1_oraculo_unitario.test.mjs`, `node --test`):** `4/4 PASS` (dominios corporativos, PKZIP CRC-32, AES-256-CBC JWT, semáforo matemático IRL).
- **Capa 2 (`capa2_arnes_arquetipos_api.mjs`):** `11/11 PASS` (marco normativo `5`, login `SUP2`, `mis-documentos` `62`, acceso DT `sesion 2`, `expedientes` `118`, PDF `%PDF- 132227 bytes`, trazabilidad `integro=true`, PKZIP `120461 bytes`, ratificación `DT-AE0ADF237B` `id_doc 64046`, verificador público `valido=true`, kárdex IRL `209` con `6` gatillos).
- **Capa 3 (Navegador Real Desktop + PWA Móvil):**
  - `/login` DT card: **PASS**
  - `/verificar/DT-AE0ADF237B`: **PASS** (`DOCUMENTO ÍNTEGRO VERIFICADO EN SERVIDOR`, SHA-256 idéntico al byte)
  - `/fiscalizacion-dt`: **PASS** (`118` expedientes, modal PDF & Custodia `129 KB` + SHA-256 verificado)
  - `/mis-documentos` Web: **PASS** (`62` documentos, `mauricioocavieresr@gmail.com`)
  - `/seguridad` → `IRL — DS 44`: **PASS** (banner D.S. 44, 4 KPIs, `209` filas Kárdex)
  - `/validacion-seguridad` (regresión): **PASS** (`98%` / `56/57` intacto)
  - PWA `/#/mis-documentos` (`v1.0.135`, `390×844`): **PASS** (`HTTP 200`, perfil `mauricioocavieresr@gmail.com`, `62` tarjetas documentales con chips SHA y botón PDF, `0` errores de consola).

---

## 3. Hallazgos Menores Pre-existentes Observados (Fuera de Alcance `Opción A`)
1. `dashboardCalidad2`: `ReferenceError: autoSelectCalidad is not defined` en chunk pre-existente `Mapa`.
2. PWA: `GET /img/logo.png` en ruta absoluta raíz devuelve `404` (requiere prefijo `BASE_URL`).
