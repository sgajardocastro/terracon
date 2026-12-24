# 📋 Pendientes de Seguridad y Estado de Trazabilidad (Auditoría DT)

**Última Actualización:** 2026-12-24  
**Rama Monorepo Activa:** `feat/seguridad-cierre-dt`  
**Ambiente Certificado:** `DEV` (`sch_leansurvey_dev` / `lean-services-dev:3002` / Web `v1.0.125` / PWA `v1.0.122`)  
**Tablero Oficial:** [`gestion/Tareas.md`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/Tareas.md) (Bloques B3, B3.5 y B4)

---

## ✅ Hitos Completados y Certificados E2E en `DEV` (Etapa 4)

1. **Bloque B3.5 — Firma Colectiva Dinámica DT (10 Templates Colectivos en Flujo 2):**
   * Vinculados en `sch_leansurvey_dev.tsrv_templates` al Flujo `2` (`FES Colectviva`, Paso 3 `flag_flow_fin = true`): `IDs 82, 89 (AST), 94, 146, 147, 148, 149, 150, 194 (Charla 5 Minutos), 195`.
   * Selector `FirmaColectivaSelector.vue` integrado en PWA (`InspeccionBHP.vue`) con cuadrilla sugerida, buscador global Terracon, alta rápida de subcontratistas externos, despacho de correos HTML Dark Mode, monitor 5s en vivo y cierre con PIN FES + TSA.
   * Matriz completa de firmantes (internos y externos sin `id_equipo_proyecto`) corregida en `verSurveyPrint.vue` + Hoja de Certificación del Relator con QR y sello TSA RFC 3161.
   * **Evidencia E2E DEV (Survey `#7498`, Flow `#7240`):** [PDF Oficial Firma Colectiva DT](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/6cd060b6-1251-4388-8e72-3149e0e851f4.pdf)

2. **Bloque B3 — Protocolo IRL D.S. N° 44 & Entrega EPP (Doble Firma FES + Doble TSA en Flujo 21):**
   * Tabla `sch_leansurvey_dev.tirl_tokens` y Flujo `21` (`FES IRL DS 44 - Doble Firma`) aplicados a los **14 Templates IRL/EPP** (`IDs 109, 126, 127, 128, 129, 131, 132, 133, 135, 136, 137, 138, 139, 140`).
   * Nueva pestaña **IRL — DS 44** (`PanelIrlDs44.vue`) publicada en `dashboardSeguridad.vue` (Web App DEV) para envío de Magic Links, seguimiento de doble firma y descarga de PDFs.
   * Vistas Zero-Install (`GET /irl/firmar` y `GET /irl/aprobar`) + cadena de custodia inmutable de 3 documentos (`idDocBase -> idDocPaso1 -> idDocFinal`) con doble firma en `tfes_signatures` y doble sello TSA RFC 3161.
   * **Evidencia E2E DEV (Survey `#7499`, Flow `#7241`, Template `132` Inspector de Terreno):**
     * [PDF Paso 1 — Firma Trabajador + TSA #1](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/19a263d6-ae02-43af-8743-b21574a50731.pdf)
     * [PDF Final — Doble Firma Trabajador & Prevencionista + Doble TSA (`1.50 MB`)](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/0ca3d1dc-5483-4536-a339-4c2bdb12679a.pdf)

3. **Aislamiento y Seguridad Verificados:**
   * `Email Sandbox Shield` confirmado en `/home/nodeadmin/msmtp.log`: el 100% de los correos de prueba fueron redirigidos exclusivamente a `sgajardoc@gmail.com`.
   * Ambiente `QA` (`sch_leansurvey_qa`, `lean-services-qa:3003`, `lg-terracon-qa`, `pwa-terracon-qa`) **100% intacto**.

---

## 🎯 Próximos Pasos Pendientes

1. **Validación de Usuario en `DEV` y Autorización de Promoción a `QA` (Etapa 5):**
   * Revisar en `DEV` la pestaña **Seguridad -> IRL — DS 44**, el selector colectivo en PWA y los PDFs certificados (`#7498` y `#7499`) para autorizar su promoción controlada a `QA`.
2. **Evidencias de Checklists Auxiliares e Informes (Bloque B4):**
   * Completar testing-flow de los registros auxiliares restantes (MINSAL `102`, Accidentabilidad `106`, Auditoría Legal `107`, Reporte Flash `144`, Protección Solar `79`).
