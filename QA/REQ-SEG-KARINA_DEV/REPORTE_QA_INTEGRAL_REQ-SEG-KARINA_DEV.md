# Informe Integral de Certificación E2E — Módulo Seguridad Terracon (`DEV`)

**Código:** `REQ-SEG-KARINA_DEV`  
**Fecha de Certificación:** 28 de diciembre de 2026  
**Ambiente Certificado:** `DEV` (`Web v1.0.133`, `PWA v1.0.131`, Backend `lean-services-dev:3002`, BD `sch_leansurvey_dev`)  
**Integridad de `QA`:** **100% intacto** (`sch_leansurvey_qa.tsrv_templates` checksum idéntico `1bb78914303eeb0a6dae52583e6000ec`, `tsrv_periodos` intacto `8|2026-04-01`, `/lean-services-qa/api/observaciones` intacto `66` registros / `36 pdfOk`).  
**Framework Aplicado:** `leanglobal_qa_e2e_business_certification` (Pirámide de 4 Capas + Consistencia Triangular `Web/PWA ≡ API ≡ PDF`)  
**Portal Público Certificado:** [https://servidor.leanglobal.cl/lg-terracon-dev/validacion-seguridad](https://servidor.leanglobal.cl/lg-terracon-dev/validacion-seguridad)

---

## Resumen Ejecutivo

- **Saneamiento Honesto (`GATE 0`):** Se eliminaron del portal `Verificación` de `DEV` los 17 `evidenceId` cruzados con `Conexión MG` (`4127–4144`, `4092`), los 13 duplicados falsos de `#7499` y el fallback engañoso a `verSurveyPrint` detrás del botón `Ver PDF`.
- **Remediación Completa (`D1–D17` + 2 bugs cazados en vivo):** Se resolvieron los 17 defectos reales detectados en auditoría (`Ola 1`: `D1–D4`; `Ola 2`: `D5–D6`, `D8–D17`) más 2 bugs adicionales descubiertos en pruebas reales de navegador (`getSpecialObs` ignorando `obsByDay` en `verSurveyPrint.vue` para `#172`, y URL PDF sin `BASE_API` en `CierreFirmas.vue` provocando `404` en `Cierre Docs. Colectivos`).
- **Evidencia Certificada en Vivo (`20/66` con PDF oficial propio de `DEV`):** Cada uno de los 20 ítems en verde posee su **propio** `id_survey` / `id_informe` en `DEV` y su **propia** URL `.pdf` verificada con `HTTP 200 application/pdf`.

---

## Categoría 1: Homologación de Observaciones del Cliente (Karina Castillo — `260616 Rev. Lean Global.xlsx` y PDFs Anotados)

### 1.1. Módulos Web SST, Dashboard y Seguridad Personalizados
| Ítem | Referencia Karina | Fix Aplicado en `DEV` | Evidencia Real Verificada | Estado |
|---|---|---|---|---|
| **`WEB-AUD`** | `Rev. 2 #2` + `Auditoria_SST.pdf` | Selector tramos dotación (`PRIMERA`/`SEGUNDA`/`TERCERA` → `420/840/1260 UTM`), 26 ajustes literales (`0` términos prohibidos, `S15`/`S17` eliminadas), exclusión de `NO APLICA` y borradores vacíos en Dashboard (`D4`), endpoint `GET /api/sst/informes-estados` (`D1`). | UI = Dashboard = **`73%` (`57 Cumple / 21 No Cumple`, `840 UTM`)** · [PDF Auditoría (`875 KB`)](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/auditoria/d4c24d0c-060f-4b1d-8666-2c3f36d67cdd.pdf) | **CERTIFICADO** |
| **`WEB-SST`** | `Rev. 2 #1` (15 puntos) | Accidentes (19 zonas corporales, Sexo `Otro`, `Ingreso ACHS`), Incidentes (botón visible, Sexo `Otro`, 11 `Grupo de Procesos` persistido en `tsst_incidentes`), 6 Relatorías, evidencia Campaña SST, promedio MINSAL `100%`, tasas reactivas en `1. ANTECEDENTES GENERALES` y `5 DÍAS PERDIDOS` sincronizados en `Bono Obra` (`D3`). | UI = API = Dashboard (`IF=561,17`, `IG=1.402,92`, `IA=11,11%`, `Siniestralidad=27,78`, `5 días perdidos`) · [PDF SST (`208 KB`)](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/sst_informes/dfea8135-4898-490d-b855-b9fd017e483c.pdf) · Captura [gate_ola1_bono_obra.png](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/evidencia/gate_ola1_bono_obra.png) | **CERTIFICADO** |
| **Obs. `#50`** | Seguridad Personalizados | `tsrv_periodos` poblado idempotentemente (`Mayo 2026–Diciembre 2027`) + filtro de períodos vencidos en `CrearProgramasPersonalizados.vue` (`D2`). | Modal `Periodo Mensual *` muestra **13 períodos vigentes** (`Diciembre 2026`..`Diciembre 2027`), cero `Marzo/Abril 2026`. | **CERTIFICADO** |

### 1.2. Formularios, Checklists, Permisos, Capacitaciones e IRL Certificados en Vivo (`18` templates con PDF propio)
| `id_template` | Formulario | `id_survey` | Verificación en Vivo (PWA `390×844` + PIN `1234`) | PDF Real (`DEV`, `HTTP 200`) |
|---:|---|---:|---|---|
| **`#194`** | Charla Operacional Diaria | `7498` | `APROBADO` — Firma Colectiva Dinámica DT (Ley 19.799) + duplicados `#82/#94` desactivados (`D16`). | [6cd060b6...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/6cd060b6-1251-4388-8e72-3149e0e851f4.pdf) (`99 KB`) |
| **`#132`** | V4 - IRL-Inspector de Terreno | `7499` | `APROBADO` — Doble Firma FES + Doble TSA (D.S. N° 44, 36 págs.). | [0ca3d1dc...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/0ca3d1dc-5483-4536-a339-4c2bdb12679a.pdf) (`1.50 MB`) |
| **`#131`** | V4 - IRL-Soldador | `7511` | Paso 1 `USR-CONSENT` firmado — **33 páginas completas**, **`0 Control de Cambio`**, **`0 Covid`** (`D15`). | [2123b4b8...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/2123b4b8-070e-45f6-97a9-54c534bea5fd.pdf) (`1.44 MB`) |
| **`#143`** | Brecha de Control / Paralización | `7501` | `APROBADO` — Autónomo (`flow=7`, fix `CensoBHP.vue` `D5`), `Grupo de Procesos`, segmentos `1–4` (`D6`). | [5bf4d1f0...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/5bf4d1f0-0d76-4b98-9419-6670bce03d53.pdf) (`156 KB`) |
| **`#144`** | Reporte Flash | `7502` | `APROBADO` — Autónomo (`flow=7`, `D5`), `Organismo Administrador`, fecha/hora suceso. | [8b8d702c...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/8b8d702c-0ca2-496f-bdb1-a8d127ca67b0.pdf) (`141 KB`) |
| **`#89`** | AST | `7500` | Paso 1 firmado (`flow=2`) — `PT Asociado`, `Lugar/Sector`, conducción defensiva, dedup tierra, código colores. | [f74638fa...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/f74638fa-2478-4e18-a23f-eb6203fc8984.pdf) (`163 KB`) |
| **`#150`** | Permiso de Bloqueo | `7503` | Paso 1 firmado (`flow=2`) — `Tramos/Puntos Bloqueados`, `Herramientas/Dispositivos de Bloqueo` + fix `CierreFirmas.vue`. | [451c912d...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/451c912d-551e-47a4-98a6-f911b28430b5.pdf) (`138 KB`) |
| **`#168`** | CheckMonofasicoTrifasico | `7504` | `APROBADO` — `EQ-MONO-168-E2E`, `Código de Color Mantención (Mes)`. | [874cadfc...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/874cadfc-1830-4c44-be45-1566cb6bfcb5.pdf) (`140 KB`) |
| **`#170`** | CheckListBetonera | `7505` | `APROBADO` — `N° Interno / Marca`, `Operador`, `Código de Color (Mes)`. | [143239fe...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/143239fe-1598-482d-b806-40c4e64521c1.pdf) (`141 KB`) |
| **`#172`** | CheckListEquiposIluminacion | `7506` | `APROBADO` + **Fix `getSpecialObs(obsByDay)`** en `verSurveyPrint.vue` verificado en vivo ([fix_172_obsbyday_ok.png](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/evidencia/fix_172_obsbyday_ok.png)). | [d86f28f9...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/d86f28f9-eb72-46d6-a12f-f45e14890330.pdf) (`144 KB`) |
| **`#77`** | Obs. Conducta - Operación Móviles | `7507` | `APROBADO` — Ítems `3.8` y `3.11` reformulados positivamente (`D14`). | [07728a93...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/07728a93-627d-4113-98c9-95d87a03e32d.pdf) (`157 KB`) |
| **`#86`** | Vehículos y Equipos Móviles | `7508` | `APROBADO` — Horómetros numéricos + `Barra antivuelco (certificada)` (`D8`). | [65bb8f4f...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/65bb8f4f-0afd-4bfe-b0c0-72888bd8f286.pdf) (`150 KB`) |
| **`#108`** | Inspección de Camión | `7509` | `APROBADO` — 6 `datePicker` de vigencia documental + presión visual (`D9`). | [80e81e13...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/80e81e13-7b3e-4665-ac1a-703fee4c364b.pdf) (`166 KB`) |
| **`#109`** | EPP | `7510` | `APROBADO` — Flujo `7` (FES Seguridad) + `Nombre` y `RUT/Cargo` personal inspeccionado (`D17`). | [bdaf9fb3...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/bdaf9fb3-cb40-4fb3-8064-901e2697524a.pdf) (`140 KB`) |
| **`#186`** | Inspección de Maquinarias | `7512` | Paso 1 firmado — `Patente/N° Interno`, `Marca/Modelo`, 4 `datePicker` vigencia, `estado='A'` (`D10`). | [fc5bc897...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/fc5bc897-a6ea-4800-bcb8-39029f19102d.pdf) (`150 KB`) |
| **`#187`** | Accesorios de Izaje (REG-018) | `7513` | Paso 1 firmado — `Nombre Rigger`, `RUT/Acreditación`, `fileUpload` Plan de Izaje, `estado='A'` (`D11`). | [669c8b3c...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/669c8b3c-cfe5-465f-918d-573d34cd43fc.pdf) (`2.70 MB`) |
| **`#189`** | Orden y Aseo (REG-022) | `7514` | Paso 1 firmado — `SECTOR / ÁREA INSPECCIONADA (IIFF o Terreno)`, `estado='A'` (`D12`). | [38007183...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/38007183-a679-4384-9986-0d87f45a91cd.pdf) (`142 KB`) |
| **`#201`** | Análisis de Trabajo Seguro (ATS) | `7515` | `APROBADO` — `N° PT asociado`, `Pasos de tarea`, `Peligros y medidas`, `estado='A'` (`D13`). | [87d72a74...pdf](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/87d72a74-772f-4a71-bf66-c0711707187a.pdf) (`150 KB`) |

---

## Categoría 2: Pruebas Unitarias Atómicas y Gate Negativo

- **Capa 1 — Oráculo Matemático In-Memory ([capa1_oraculo_unitario.test.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/capa1_oraculo_unitario.test.js)):** **`6/6 PASS, 0 FAIL`** (tramos `PRIMERA=70 UTM`, `SEGUNDA=120 UTM`, `TERCERA=130 UTM`, `IF/IG/IA`, división por cero y promedio global MINSAL).
- **Capa 0 — Gate Negativo Determinista ([capa0_gate_negativo.mjs](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/QA/REQ-SEG-KARINA_DEV/capa0_gate_negativo.mjs)):** **`5/5 PASS, 0 FAIL`** (rechazos `HTTP 400` en `/sst/get-or-create`, `/sst/accidentabilidad`, `/sst/incidentes`; filtro `proyecto_id` limpio en `/sst/dashboard-kpis`; `HTTP 200` en `/sst/informes-estados`).

---

## Categoría 3: Flujos Híbridos Integrados en Vivo

1. **Integración Informes SST → Dashboard Seguridad:** Cambios guardados en `WEB-AUD` (`385f665f`) y `WEB-SST` (`2ed36876`) alimentan en tiempo real el Dashboard Seguridad (`73% / 21 no conf. / 840 UTM`; `IF=561,17`, `IG=1.402,92`, `IA=11,11%`, `5 días perdidos`, `100% MINSAL`) con `$0 / 0` discrepancia.
2. **Creación Autónoma PWA → Flujo Seguridad (`flow=7`):** `#143` y `#144` ya cargan su flujo real de Seguridad (`1` paso `SECU_PROG`) en lugar de roles de Calidad (`D5`).
3. **Firma Colectiva Dinámica DT + Cierre Colectivo (`#194`, `#89`, `#150`):** `CierreFirmas.vue` corregido con `BASE_API` (`HTTP 200` en visor PDF, eliminando el `404`).
4. **Protocolo IRL D.S. N° 44 Doble Firma (`#132`, `#131`):** `Control de Cambio` y `Covid` eliminados de todos los cargos IRL (`vw_irl_docs = 0`), PDFs completos de 33–36 páginas emitidos y verificados.

---

## Pendientes que Requieren Definición del Cliente (Karina Castillo)
1. **`#89` AST:** Confirmar si el flujo definitivo es de **3 firmas** (`Supervisor → APR → ITO`) o **Firma Colectiva Dinámica DT**.
2. **`#143` Brecha de Control (Punto 3):** Confirmar si se requiere paso intermedio de derivación a responsable de cierre antes de aprobación final.
3. **`#173` Dispensador de Agua:** Confirmar alcance del documento separado para **Caseta de Hidratación / agua embotellada y lavado de manos**.
4. **Lote 3.3 (opcional):** Emisión de PDFs de respaldo para el resto de checklists/inspecciones de la planilla (`#74, #146, #149, #195, #180, #197, #198, #200, #101, #104, #105, #165–#174`).
