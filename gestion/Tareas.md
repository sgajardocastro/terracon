# 📋 TABLERO DE TAREAS Y PLAN DE CIERRE: TERRACON PWA & WEB APP

**Fuente Oficial de Tareas del Proyecto:** `gestion/Tareas.md`  
**Ambiente Primario Activo:** `QA` (`sch_leansurvey_qa` / Backend puerto `3003` / Usuario Sergio: `327`)  
**Fecha de Inicio:** 2026-08-28  

---

## 🎯 Estado Resumido del Plan de Cierre

| Bloque | Módulo / Área | Prioridad | Estado | Responsable |
| :---: | :--- | :---: | :---: | :---: |
| **B0** | **Flujos por Cargo & UX Firma In-Situ:** Flow 12 (Calicatas/Maquinarias) y Firma Directa en PWA | 🔴 Alta | ✅ Completado | Sergio / Agente |
| **B0.1** | **Registro Autónomo PWA:** Catálogo gobernado por `flag_autonomo = true` y asignación de flujo | 🔴 Alta | ✅ Completado | Sergio / Agente |
| **B1** | **Medio Ambiente:** Validación de 8 Templates y Flujos (Servidumbre/Metrogas/ENAP) | 🔴 Alta | ⏳ En Curso | Sergio / Agente |
| **B2** | **Eliminación en Cascada:** Purga segura de Surveys, Flujos y Documentos en BD | 🔴 Alta | 📋 Pendiente | Sergio / Agente |
| **B3** | **Protocolo IRL — DS 44:** Doble Firma FES vía Magic Link (Empleado + Prevencionista) | 🟡 Media | ✅ Certificado DEV | Sergio / Agente |
| **B3.5** | **Firma Colectiva Dinámica (DT):** Desacople Cuadrillas, Email Dark Mode, Zero-Install y Evolución `tflw_fes_colectiva` | 🔴 Alta | ✅ Certificado DEV | Sergio / Agente |
| **B4** | **Informes de Seguridad:** Trazabilidad de Observaciones y Dashboard SST | 🟡 Media | 📋 Pendiente | Sergio / Agente |
| **B5** | **PPD 2.0:** Desacople `tppd_diario_actividad`, Registro Diario y Reportes PDF | 🟢 Normal | 📋 Pendiente | Sergio / Agente |
| **B6** | **Módulo Conexión (Metrogas):** Personal (María Duarte), Columna Contr/Sub, Orden Planilla, Cargo y Baja de Usuario | 🔴 Alta | ✅ Completado | Sergio / Agente |
| **B7** | **Protocolos ENAP (Grupo A - Terreno):** Calicatas, Excavación, Revestimiento e IIFF (PWA + Visor PDF + BD + 4 PDFs) | 🔴 Alta | ✅ Completado | Sergio / Agente |
| **B8** | **Protocolos ENAP (Grupo B - Calidad):** Resistividad, Espesores, Rugosidad, pH y Catódica (PWA + Visor + BD + 5 PDFs) | 🔴 Alta | ✅ Completado | Sergio / Agente |
| **B9** | **Preparación Reunión Lorena López:** Dossier Técnico, Matriz de Atributos, Flujos FES y Catálogo de 9 PDFs | 🔴 Alta | ✅ Completado | Sergio / Agente |
| **B10**| **Acuerdos Reunión ENAP & PPD 2.0:** Acta Oficial, Alerta 10 AM, Firma Canvas y Homologación Gantt | 🔴 Alta | ⏳ En Curso | Sergio / Lorena / Felipe |
| **B11**| **Habilitación Legal DT Ord. N° 428/2026 + Ciclo IRL D.S. N° 44:** Consentimiento, Email Particular, Mis Documentos, Custodia `INSERT ONLY`, Portal DT y Kárdex IRL (Spec `.agents/specs/SPEC_DT428_DS44_HABILITACION_LEGAL.md`) | 🔴 Alta | ✅ Certificado DEV | Sergio / Agente |
| **B12**| **Portal Validación Karina (98%) + Pestaña DT 428 + Visor Tri-Vista Surveys en Mantenedores + Verificador QR Al Byte:** (Specs `SPEC_VISOR_TRIVISTA_SURVEYS_MANTENEDORES.md` y `SPEC_VERIFICADOR_QR_INTEGRIDAD_PDF.md`) | 🔴 Alta | ✅ Certificado DEV | Sergio / Agente |
| **B13**| **Firma Colectiva en Terreno con QR In-Situ + Pestaña Ejecutiva DT + 8 PDFs Colectivos Reales:** (Spec `.agents/specs/SPEC_FIRMA_COLECTIVA_QR_TERRENO.md`) | 🔴 Alta | ✅ Certificado DEV | Sergio / Agente |
| **B14**| **OTP 6 Dígitos Correo Particular + Deep Link + Firma Combinada Táctil (Ord. DT 82/428) para No Enrolados + 42/42 PDFs Oficiales Reales:** (Spec `.agents/specs/SPEC_OTP_COLECTIVA_NO_ENROLADOS.md`) | 🔴 Alta | ✅ Certificado DEV | Sergio / Agente |
| **B15**| **Flujo Colectivo 2 Pasos sobre Motor `tflw_*` (Detección Genérica por `flag_equipo`) + Fix Preservación de Tokens Pendientes:** (Spec `.agents/specs/SPEC_FLUJO_COLECTIVO_WEB_Y_FIX_TOKENS.md`) | 🔴 Alta | ✅ Certificado DEV | Sergio / Agente |

---

## 🌿 BLOQUE 1: MEDIO AMBIENTE (Validación Integral y Cierre)

### 📌 Universo de Templates Oficiales (Área 3 - MAM / Familia 10)
- [ ] **ID 65 (`TPI-MAM-REG-001`):** Inspección Bodega Suspel (Mensual)
- [ ] **ID 66 (`TPI-MAM-REG-002`):** Inspección Auditoría Medio Ambiente (Semestral)
- [ ] **ID 67 (`TPI-MAM-REG-003`):** Inspección Grupos Electrógenos (Mensual)
- [ ] **ID 68 (`TPI-MAM-REG-005`):** Inspección Medio Ambiente (Cada vez - ENAP)
- [ ] **ID 69 (`TPI-MAM-REG-006`):** Inspección Bodega Respel (Mensual)
- [ ] **ID 70 (`TPI-MAM-REG-007`):** Registro de Carga Diaria de Combustible (Cada vez - ENAP)
- [ ] **ID 71 (`TPI-MAM-REG-009`):** Informe Ambiental Visita a Terreno (Cada vez)
- [ ] **ID 73 (`TPI-MAM-REG-011`):** Registro Incidente Ambiental (Cada vez)

### 📋 Tareas Específicas
- [x] **B1.0 - Filtro de Clientes Operacionales en Selectores:**
  - [x] Aplicar filtro `flag_externo !== true` en `CrearInspeccion.vue`, `CrearInspeccionSeguridad.vue` y `VerInspecciones.vue` para excluir contratistas de Conexión y desplegar únicamente clientes operacionales de Terracon.
- [ ] **B1.1 - Auditoría de Usuarios, Cargos y Perfiles en QA (`tsec_users` y `tsec_user_proyects`):**
  - [x] **Reenvío de Correo Oficial de Enrolamiento (Juan Escudero y Víctor Aguilera):**
    - Despachado correo HTML oficial responsivo vía SMTP corporativo (`notificaciones.gsp@leanglobal.cl`):
      - Juan Escudero (`jescudero@terracon.cl`) ➔ `MessageId: <42045c55-d5b7-dc1b-5ff0-d2905ea7e25a@leanglobal.cl>`.
      - Víctor Aguilera (`vaguilera@terracon.cl`) ➔ `MessageId: <1975f9b0-c5b1-d415-3c74-004e4d592a56@leanglobal.cl>`.
  - [x] **Asignación y Verificación de Cargos Formales en BD QA (`sch_leansurvey_qa.tsec_users`):**
    - Se configuraron los cargos organizacionales en `json_data->>'cargo'` y se normalizaron nombres y apellidos:
      - **Yanara Tenorio (ID 57):** `Encargada de Medio Ambiente`
      - **Juan Escudero (ID 79):** `Bodega`
      - **Víctor Aguilera (ID 114):** `Adquisiciones`
      - **Roberto Cisternas (ID 116):** `Adquisiciones`
      - **Adrián Fierro (ID 277):** `Prevencionista`
      - **Gabriela Alarcón (ID 278):** `Administrador`
      - **Freddy Jara (ID 260):** `Oficina Técnica`
      - **Alejandro Marchant (ID 121):** `Administrador`
      - **Sergio Gajardo (ID 327):** `Administrador de Contrato`
  - [x] **Generación de Surveys y PDFs de Muestra en Blanco para Validación de Yanara Tenorio (8 Templates MAM Oficiales):**
    - Se corrigió la diagramación de tablas y anchos de columna en `verSurveyPrint.vue` (columna principal al 52%, `N°` al 5%, `SI NO N/A` al 12% nowrap).
    - Desplegado a QA (`lg-terracon-qa`) mediante pipeline oficial y generados los 8 documentos con Puppeteer:
      1. **TPI-MAM-REG-001 (Inspección Bodega Suspel - Survey #6208):** [PDF Bodega Suspel](https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/09e9031a-a020-4336-b1ed-481d8c2455c1.pdf)
      2. **TPI-MAM-REG-002 (Inspección Auditoría Medio Ambiente - Survey #6209):** [PDF Auditoría MA](https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/d4a77364-b449-4402-8862-7150a94f5b0c.pdf)
      3. **TPI-MAM-REG-003 (Inspección Grupos Electrógenos - Survey #6210):** [PDF Grupos Electrógenos](https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/95d871f9-39c5-40ee-bd4c-e183172612e5.pdf)
      4. **TPI-MAM-REG-005 (Inspección Medio Ambiente - Survey #6211):** [PDF Inspección MA](https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/281db815-468e-47ff-8de3-4f7dbfb1b268.pdf)
      5. **TPI-MAM-REG-006 (Inspección Bodega Respel - Survey #6212):** [PDF Bodega Respel](https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/a76b6e21-82ff-4d1a-9136-c1c60914e6dc.pdf)
      6. **TPI-MAM-REG-007 (Carga Diaria de Combustible - Survey #6213):** [PDF Carga Combustible](https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/efc14fc6-7bc5-4cb7-af16-71f152193c58.pdf)
      7. **TPI-MAM-REG-009 (Inspección Visita a Terreno - Survey #6214):** [PDF Visita Terreno](https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/1dc3bc76-4d56-4f23-aeae-9f94816f3e4d.pdf)
      8. **TPI-MAM-REG-011 (Registro Incidente Ambiental - Survey #6215):** [PDF Incidente Ambiental](https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/a864f0e2-dea7-43be-98e5-ce04f3dc0695.pdf)
    - Archivos locales descargados en `gestion/muestras_medio_ambiente/`.
  - [x] Validar vinculación y visibilidad de usuarios en proyectos (Sonacol `id_proyecto = 1`, Metrogas `id_proyecto = 3`).
- [x] **B1.2 - Auditoría de Templates Survey y Configuración de Flujos en BD QA:**
  - [x] Auditar estructura de `body_seed` en `sch_leansurvey_qa.tsrv_templates` para los 8 templates oficiales (`IDs 65, 66, 67, 68, 69, 70, 71, 73`).
  - [x] Homologar y configurar plantillas de flujo (`tflw_templates` y `tflw_template_steps`) por contrato con `flag_cargo = true`:
    - **Flujo 17 (Monopaso Yanara Tenorio):**
      - `REG-002` (Auditoría) y `REG-009` (Visita Terreno) ➔ Encargada de Medio Ambiente (Paso único, `flag_flow_fin = true`).
    - **Flujo 18 (Servidumbre Sonacol - 2 Pasos):**
      - `REG-001` (Suspel), `REG-006` (Respel), `REG-005` (Inspección MA), `REG-007` (Combustible) ➔ Adquisiciones ➔ Prevencionista.
    - **Flujo 19 (Metrogas Bodegas y Equipos - 3 Pasos):**
      - `REG-003` (Grupos Electrógenos), `REG-001`, `REG-006` ➔ Bodega ➔ Prevencionista ➔ Oficina Técnica.
    - **Flujo 20 (Incidentes Ambientales - 2 Pasos):**
      - `REG-011` (Incidente) ➔ Prevencionista ➔ Administrador de Contrato.
  - [x] Enlace directo de `id_flow_tmpl` y `flag_cargo = true` en `sch_leansurvey_qa.tsrv_templates`.
  - [x] Certificación E2E de instanciación de flujos y generación de pasos por cargo en QA (Surveys 6244 a 6247 probados y purgados exitosamente).
    - **ENAP:**
      - `REG-001`, `REG-006` ➔ Asesor APR ➔ Supervisor
      - `REG-003` ➔ Bodega ➔ Supervisor ➔ Jefe de Terreno
      - `REG-005` ➔ Supervisor ➔ Jefe de Terreno
      - `REG-007` ➔ M1 ➔ Supervisor
      - `REG-002`, `REG-009` ➔ Encargada de Medio Ambiente (Yanara Tenorio)
      - `REG-011` ➔ Asesor APR ➔ Supervisor ➔ Líder APR
- [x] **B1.3 - Pruebas Funcionales Testing-Flow (Servidumbre y Metrogas):**
  - [x] **Monopaso (1 Paso - Template 66 TPI-MAM-REG-002):** Certificado y verificado en Sonacol y Metrogas con rol/cargo Encargada de Medio Ambiente.
  - [x] **Flujo 2 Pasos (Template 65 TPI-MAM-REG-001 en Sonacol - Survey #6250):** Certificado E2E con firma OTP de Sergio (Paso 1) y SUP2 (Paso 2). PDF final generado con ambos timbres.
  - [x] **Flujo 3 Pasos (Templates 211 y 212 en Metrogas - Surveys #6252 y #6253):**
    - Configurado Flujo 19 especializado con 3 pasos organizacionales (`Bodega ➔ Prevencionista ➔ Oficina Técnica`).
    - Subsanado falso positivo en `verSurveyPrint.vue` (detector de firma colectiva por colisión con la palabra "Equipo").
    - Corregido nombre oficial del paso en BD a "Inspección Bodega".
    - Verificada traza de firma FES completa (RUT, Nombre, Fecha, Hora y Estado `APRUEBA OK`) en PDF de QA.
    - Surveys 6252 y 6253 y sus dependencias purgados limpiamente tras la certificación.
- [x] **B1.4 - Dossier de Cierre y Comunicación Formal:**
  - [x] Consolidar evidencias fotográficas y enlaces a PDFs firmados.
  - [x] Despachado correo formal de cumplimiento a Yanara Tenorio (`ytenorio@terracon.cl`), Carlos Vásquez (`cvasquez@terracon.cl`), Felipe Julio (`fjulio@terracon.cl`) y Martín Argandoña (`martin@...`) [2026-10-20 14:36]:
    > *"Estimados Yanara y Felipe, tal como indiqué anteriormente, los flujos de Medio Ambiente están implementados y verificados, soportando casos como los tratados, donde por ejemplo Inspección Bodega Suspel tiene un flujo de 2 participantes en Servidumbre, pero en Metrogas tiene un flujo de 3 participantes. Como evidencia:*
    > *Suspel/Sonacol con 2 participantes: https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/3e8f7b8c-a5fc-462e-836c-19e713b3ea68.pdf*
    > *Suspel/Metrogas con 3 participantes: https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/ffca5725-5b63-46bc-aeec-8e5d349c5a7d.pdf*
    > *Por parte de los enrolados, siguen pendientes de terminar el proceso (Juan Escudero, Víctor Aguilera, María Duarte).*
    > *Respecto a la creación del Proyecto Enap, necesito me indique/confirme lo siguiente:*
    > *Nombre Oficial del Proyecto: Denominación del contrato.*
    > *Código / Sigla del Proyecto: Código interno de Terracon (Ej: ENAP-01, ENP-10, etc.).*
    > *RUT y Razón Social de ENAP:*
    > *Así como la nómina de participantes."*

---

## ⚡ BLOQUE UX: MEJORAS DE NAVEGACIÓN, RECARGA Y BANDEJA PWA

- [x] **BUX.1 - Botón "Recargar" en Planificación de Surveys (Web App):**
  - [x] Agregar botón superior derecho con icono `mdi-refresh`, contador de registros y spinner reactivo en `CrearInspeccion.vue` y `VerInspecciones.vue`.
  - [x] Elimina la necesidad de usar el botón "Filtrar" para refrescar las tablas.
- [x] **BUX.2 - Depuración de Menú Lateral "Consulta" (Web App):**
  - [x] Eliminar ítem "Consulta" en `SidebarComponent.vue` tanto del bloque principal como del bloque condicional de rol 13.
  - [x] Limpiar redirección forzada a `/consulta` en `router/index.js`.
- [x] **BUX.3 - Solución de Rebote a Login al navegar desde Calidad (Web App):**
  - [x] Diagnóstico de desincronización de `isLogin` y preservación de sesión en `router/index.js` mediante fallback con `token` (`isLoginStored || hasToken`).
  - [x] Protección de rutas `Login` y `Home` para evitar reseteo accidental de sesión si el usuario ya está autenticado.
  - [x] Corrección en `useAuthFlow.js` para evitar que `onMounted` sobreescriba `isLogin` en false si existe un token activo.
- [x] **BUX.4 - Unificación de Surveys Asignados y Firmas Pendientes (PWA):**
  - [x] Actualización de menú lateral en `src/App.vue`: rotulado como "Protocolos y Firmas" y badge consolidado con suma reactiva de ejecuciones y firmas (`counts.calidad + counts.documentos`).
  - [x] Bandeja principal `src/views/CensoBHP.vue`: selector con chips reactivos ("Todos", "Por Ejecutar", "Pendientes de Firma") con conteos en tiempo real y botón "Recargar" con spinner.
  - [x] Tarjetas de Firma Pendiente integradas con visualización de estado, botón directo de PDF (`mdi-file-pdf-box`) y diálogo de firma electrónica in-situ (`FirmaDialog.vue`).
  - [x] Búsqueda por texto (nombre, template, cliente, proyecto, id_survey) y filtro por área unificados para ambos tipos de registros.
  - [x] Desplegado a QA con pipeline oficial (Web v1.0.116, PWA v1.0.114).


---

## 🗑️ BLOQUE 2: ELIMINACIÓN EN CASCADA DE SURVEYS Y DOCUMENTOS

- [ ] **B2.1 - Refactorizar Modelo y Controlador de Borrado:**
  - [ ] Modificar `deleteSurvey` en `surveyModel.js` para aplicar la secuencia obligatoria de 7 capas:
    1. Eliminar firmas FES (`tfes_signatures`).
    2. Eliminar metadatos de archivos (`tfmg_file` vía `tflw_flow_docs` / `vw_flow_last_doc`).
    3. Eliminar vínculos de documentos (`tflw_flow_docs`).
    4. Eliminar firmas colectivas (`tflw_fes_colectiva`).
    5. Eliminar pasos de flujo (`tflw_flow_steps`).
    6. Eliminar flujo cabecera (`tflw_flows`).
    7. Eliminar encuesta principal (`tsrv_survey`).
- [ ] **B2.2 - Despliegue en Backend QA (`lean-services-qa`):**
  - [ ] Desplegar y reiniciar PM2 en QA.
- [ ] **B2.3 - Verificación de Borrado Seguro:**
  - [ ] Probar eliminación de un survey de prueba con flujo, firmas y PDFs asociados.
  - [ ] Certificar cero errores de foreign key y cero registros huérfanos.

---

## 🔐 BLOQUE 3: PROTOCOLO IRL — DS 44 (Doble Firma FES vía Magic Link)

- [x] **B3.1 - Arquitectura de Base de Datos (`sch_leansurvey_dev`):**
  - [x] Crear tabla `tirl_tokens` en `sch_leansurvey_dev` (UUID, expiración 72h, flag `used`, tracking de empleado y prevencionista).
  - [x] Crear plantilla de flujo `id_flow_tmpl = 21` (`FES IRL DS 44 - Doble Firma`: Paso 1 Trabajador, Paso 2 Prevencionista `flag_flow_fin = true`) y vincular a los 14 templates IRL/EPP (`109, 126..140`).
- [x] **B3.2 - Backend, Panel Web & Endpoints IRL (`lean-services-dev` + `lg-terracon-dev`):**
  - [x] Endpoints `GET /api/irl/catalogo`, `GET /api/irl/procesos`, `POST /api/irl/iniciar`: Disparo desde nueva pestaña **IRL — DS 44** (`PanelIrlDs44.vue` en `dashboardSeguridad.vue`), creación de token y despacho de Correo 1 HTML Dark Mode.
  - [x] Endpoint `GET /irl/firmar?token=UUID`: Vista web móvil Zero-Install con pestañas de EPP, lectura IRL (`terracon/irl/*.html`) y firma con PIN FES (con soporte de Enrolamiento Express).
  - [x] Endpoint `POST /api/irl/firmar`: Validación de token + PIN FES (SHA-256), generación PDF v1 (`id_doc_in -> id_doc_out`), estampado Cuadro FES Superior (`pdf-lib`) + Sello TSA RFC 3161 #1 y Correo 2 al Prevencionista.
  - [x] Endpoints `GET /irl/aprobar?token=UUID` y `POST /api/irl/aprobar`: Contrafirma del Prevencionista sobre copia inmutable PDF v2, estampado Cuadro FES Inferior + Sello TSA RFC 3161 #2 y cierre `APROBADO`.
- [x] **B3.3 - Notificaciones por Correo con Blindaje Sandbox:**
  - [x] Integrada plantilla HTML Dark Mode corporativa Terracon (`emailTemplateService.js` + `msmtp -t` UTF-8) protegida con `DEV_EMAIL_OVERRIDE=sgajardoc@gmail.com`.
- [x] **B3.4 - Certificación End-to-End en DEV (Pendiente promoción autorizada a QA):**
  - [x] Survey `#7499` (Flow `#7241`, Template `132 - IRL Inspector de Terreno`): Doble firma (`id_fes = 715` Trabajador + `id_fes = 716` Prevencionista), cadena de custodia `63936 -> 63937 -> 63938` y doble sello TSA verificados:
    - [PDF Paso 1 (Trabajador)](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/19a263d6-ae02-43af-8743-b21574a50731.pdf)
    - [PDF Final Doble Firma + Doble TSA (`1.50 MB`)](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/0ca3d1dc-5483-4536-a339-4c2bdb12679a.pdf)

---

## 👥 BLOQUE 3.5: FIRMA COLECTIVA DINÁMICA & DESPACHO MULTICANAL (Estándar DT)

Especificación completa en: [`gestion/especificacion_firma_colectiva_dt.md`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/especificacion_firma_colectiva_dt.md)

- [x] **B3.5.1 - Capa Base de Datos (Evolución `tflw_fes_colectiva`):**
  - [x] Flexibilizar columnas heredadas en `sch_leansurvey_qa.tflw_fes_colectiva` (`id_equipo_proyecto` e `id_usuario` a `NULL`).
  - [x] Reemplazar PK compuesta rígida por clave subrogada `id_fes_colectiva SERIAL PRIMARY KEY`.
  - [x] Añadir columnas de transporte, token y auditoría (`token UUID DEFAULT gen_random_uuid()`, `nombre_participante`, `rut_participante`, `cargo_empresa`, `es_externo`, `canal_envio`, `telefono`, `email`, `pass_hash_fes`, `ip_firma`, `user_agent_firma`, `tsa_token`, `used`, `expires_at`).
  - [x] Crear índices de alta velocidad (`idx_tflw_fes_col_token`, `idx_tflw_fes_col_flow`, `idx_tflw_fes_col_rut`). Migración ejecutada con éxito en QA.
- [x] **B3.5.2 - Backend & Endpoints de Firma Colectiva (`lean-services-qa`):**
  - [x] Modelo `src/models/colectivaModel.js` con lógica de nómina dinámica, generación de UUID tokens unívocos, validación FES, monitor en tiempo real y cierre.
  - [x] Controlador `src/controllers/colectivaController.js` y rutas `src/routes/colectivaRoutes.js` (`/api/colectiva/iniciar`, `/api/colectiva/estado/:id_survey`, `/api/colectiva/firmar`, `/api/colectiva/cerrar`).
  - [x] Vista web móvil standalone Zero-Install en `GET /colectiva/firmar/:token` con diseño corporativo Terracon, tarjetas de faena, teclado interactivo de PIN FES y validación SHA-256 en cliente.
  - [x] Rutas registradas en `src/routes/index.js`, permisos sincronizados y proceso PM2 `lean-services-qa` recargado y certificado en QA.
- [x] **B3.5.3 - Frontend PWA (`InspeccionBHP.vue` / Relator en Faena - `v1.0.122` DEV):**
  - [x] Componente `FirmaColectivaSelector.vue` con cuadrilla sugerida del proyecto, buscador predictivo global de Terracon y modal rápido "+ Agregar Externo / Subcontratista".
  - [x] Tablero de monitoreo en vivo con polling cada 5s, barra de progreso, copia/apertura de enlace directo y exclusión de pendientes (`DELETE /api/colectiva/participante/:id`).
  - [x] Botón "Cerrar y Firmar Actividad como Relator" con diálogo de PIN FES, generación de PDF consolidado + TSA y acceso directo al documento oficial.
- [x] **B3.5.4 - Maquetación y Generación de PDF DT (`verSurveyPrint.vue` / Puppeteer - `v1.0.125` DEV):**
  - [x] Corrección de `getIntegrantesGrupo` en `verSurveyPrint.vue` para listar participantes dinámicos por `id_flow` (incluyendo subcontratistas externos sin `id_equipo_proyecto`), con RUT, cargo/empresa, fecha/hora, método `PIN FES (EMAIL)` y hash corto.
  - [x] Hoja final de Certificación de Cierre Colectivo DT del Relator estampada con `pdf-lib` (`id_doc_in -> id_doc_out`), código QR verificable y sello TSA RFC 3161.
- [x] **B3.5.5 - Certificación End-to-End en DEV (Pendiente promoción autorizada a QA):**
  - [x] Survey `#7498` (Flow `#7240`, Template `194 - Charla 5 Minutos`): Nómina mixta (trabajador interno + subcontratista externo `Montajes Sur SpA`), 2/2 firmados vía Magic Link y cierre del Relator con TSA (`id_fes = 714`, custodia `63934 -> 63935`):
    - [PDF Oficial Firma Colectiva DT (`99.7 KB`)](https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/6cd060b6-1251-4388-8e72-3149e0e851f4.pdf)

---

## 📊 BLOQUE 4: INFORMES DE SEGURIDAD (Consola Web Admin)

- [ ] **B4.1 - Tabla de Trazabilidad (`VerificationTab.vue`):**
  - [ ] Consolidar tabla de observaciones por familia (`tsrv_tipo_template`).
  - [ ] Soporte para estados de verificación (`Cumple`, `No Aplica`, `Pendiente`), edición de notas y enlaces a evidencias PDF.
- [ ] **B4.2 - Persistencia Centralizada:**
  - [ ] Sincronizar lectura y escritura con [excel_observations.json](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/public/excel_observations.json).
- [ ] **B4.3 - Dashboard de Seguridad SST (`dashboardSeguridad.vue`):**
  - [ ] Ajustar gráficos de accidentabilidad, índice de frecuencia/gravedad e inspecciones mensuales.

---

## 🚜 BLOQUE 5: PPD 2.0 (Partes de Producción Diaria)

- [x] **B5.0 - Análisis de Arquitectura y Flujo de Aprobación FES:**
  - [x] Especificación técnica del flujo Supervisor ➔ Administrador de Contrato registrada en [`gestion/analisis_flujos_ppd.md`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/analisis_flujos_ppd.md).
- [x] **B5.0.1 - Guardado y Sincronización PPD2 en PWA:**
  - [x] Corrección de `getCurrentUserId` multi-origen (store/localStorage/perfil).
  - [x] Corrección de asignación de segmento por `isSegmentAvailable` y eliminación del retorno silencioso `hasRealData` al presionar Guardar.
  - [x] Despliegue de PWA a QA (`v1.0.86`).
- [x] **B5.0.2 - Corrección de PKs y Detección de Oleoductos en PPD2:**
  - [x] Mapeo de alias de oleoductos de Gantt (`Q - CC`, `CC - MA`, `SF - MA`, `MA - AAMB`).
  - [x] Soporte de parsing para títulos con formato `PK 0 a PK 22` y cálculo de distancias flexible (`020+000` / `20+000`).
  - [x] Despliegue de PWA `v1.0.95` y Web `v1.0.97` a QA.
- [x] **B5.0.3 - Corrección de Dashboard V2 Sonacol / Servidumbre (`DashboardSonacolServidumbre.vue`):**
  - [x] Corrección de retorno de `barChartData` (arreglo ordenado por `categoriesOrder` en vez de objeto plano) y blindaje de `initBarChart` / `updateBarChartData` para eliminar `TypeError: barChartData.value is not iterable` en `onMounted`.
  - [x] Integración de `/ppd/resumen` (`tppd_diario_actividad` / `tppd_diario_actividad_detalle`), Gantt V3 y métricas de señaléticas/calicatas de Template 87, sincronizados con el filtro mensual (`selectedMonth`).
  - [x] Despliegue oficial a QA (`Web v1.0.106` / `PWA v1.0.104`).
- [x] **B5.0.4 - Entrada de PDFs PPD Separados por Mes en Biblioteca Documental (`gestionDocumentos.vue`):**
  - [x] Incorporación de carpeta **`Partes de Producción Diaria (PPD)`** bajo **Sonacol ➔ MANTENCIÓN DE SERVIDUMBRE**, con subcarpetas separadas por mes (`Octubre 2026`, `Septiembre 2026`, ..., `Enero 2026`).
  - [x] Listado de partes diarios desde `/ppd/resumen?id_proyecto=1` con icono PDF, fecha de generación, supervisor(es), estado (`Creado` / `APROBADO`), modal interactivo `<PpdReportDocument>` (`Ver Doc`) y descarga directa.
  - [x] Despliegue oficial a QA (`Web v1.0.107` / `PWA v1.0.105`).
- [x] **B5.0.5 - Corrección de Observaciones Carolina Labraña (Logo PPD + Aislamiento RBAC por Proyecto en Biblioteca y Firmas):**
  - [x] Actualización de 4 especificaciones (`gestion/analisis_flujos_ppd.md`, `flujos_por_cargo_terracon/SKILL.md`, `leanglobal_rbac_standard/SKILL.md` y `leanglobal_approval_flow_standard/SKILL.md`).
  - [x] Reemplazo del icono genérico por el logo corporativo oficial (`@/assets/logo.png` en Base64 Data URI) en `PpdReportDocument.vue` (visores `v1` y `v2` + exportación PDF Puppeteer).
  - [x] Restricción RBAC por proyectos asignados (`obtenerProyectoUser` -> `allowedProjectIdsSet`) en `gestionDocumentos.vue`, con auto-selección y auto-expansión del árbol para usuarios operacionales de proyecto (`Sonacol / MANTENCIÓN DE SERVIDUMBRE`).
  - [x] Blindaje estricto de la pestaña `"Firma de Documentos"` (`flujosDocumentos`) mediante intersección `allowedProjectIdsSet.has(Number(flujo.id_proyecto))` + validación de destinatario en `isStepForCurrentUser(det, flujo)` (evitando exposición de flujos `id_user = NULL` de otros contratos).
  - [x] Despliegue oficial a QA (`Web v1.0.108` / `PWA v1.0.106`).
- [x] **B5.0.6 - Re-planificación Carta Gantt V3 Sonacol / Servidumbre (Solicitud Alejandro Marchant - 4ta Mantención & Cámaras):**
  - [x] Actualización de especificaciones (`Servidumbre/informe_tecnico_gantt_v3.md` y `leanglobal_gantt_v3_etl_standard/SKILL.md`) incorporando el filtro de calendario hábil (Lunes a Viernes + exclusión de feriados legales chilenos `2026-12-08` y `2026-12-25`).
  - [x] Respaldo previo de `tpry_gantt_tarea_v3` (`id_proyecto = 1`) en `Servidumbre/backup_gantt_v3_qa_20261028.json`.
  - [x] Depuración de colas futuras erróneas en `1.1.2` y `1.2.2` (1ra y 2da Mantención CC-MA) y reprogramación de 4ta Mantención desde `2026-10-28` a `3 PK/día` (`1.4.1 Q-CC` al `04-Nov`, `1.4.2 CC-MA` al `24-Dic`, `1.4.3 SF-MA` al `15-Dic`, `1.4.4 MA-AAMB` cerrada al `09-Oct`) y `1.5.2 Cámaras` a `3 cámaras/día` (`17-Dic`).
- [x] **B5.0.7 - Incorporación de PK 046+000 / Secuencia Completa `pksServidumbre` en Parte Diario (Web y PWA) y Habilitación de Protocolos Autónomos Sonacol:**
  - [x] Sincronización de `pksServidumbre.json` y `pksCamaras.json` hacia `lg-terracon-main/src/data/` y actualización de `getPkOptionsByOleoducto` en `lg-terracon-main/src/pages/ppd2.vue` para habilitar `046+000` y todos los PKs de servidumbre de `CCM`, `SFM`, `MAAMB` y `QCC`.
  - [x] Corrección de duplicados/saltos en `pksServidumbre.json` (`020+000` y `047+000` en `CCM` y `SFM`) manteniendo `046+000` activo.
  - [x] Pre-selección automática de Cliente, Proyecto y aprobadores por cargo del contrato (`autoAsignarAprobadoresPasosFlujo`) en el modal `"Registrar Protocolo"` de `src/views/CensoBHP.vue`.
  - [x] Unificación de `id_flow_tmpl = 12` y `flag_autonomo = true` para los 4 protocolos de Sonacol solicitados por Carolina Labraña (`10 Calicatas`, `175 Recepción Insumos - (03) Calicata`, `176 PROTOCOLO DE RECEPCION DE INSUMOS`, `178 PROTOCOLO MAQUINARIA`), asignación de cargo `Supervisor Terreno` a supervisores de Sonacol y ocultamiento de plantillas `(ENAP)` para clientes no-ENAP.
- [x] **B5.0.8 - Correlativos Oficiales por Contrato Sonacol (`173` Protocolos / `835` PPD), Reemplazo de `Fechas Plan` por `Fecha de Ejecución`, Selector Directo de 3 Protocolos en PWA y Auto-Carga de `DASHBOARD CALIDAD`:**
  - [x] **Capa BD (`sch_leansurvey_qa`) y Backend (`lean-services-qa`):** Columna `correlativo_contrato INTEGER` y triggers `BEFORE INSERT` (`fn_assign_survey_correlativo_contrato` / `fn_assign_ppd_correlativo_contrato`) en `tsrv_survey` (`id_survey = 6127` Octubre ➔ `173`, `6921` ➔ `174`, `6922` ➔ `175`) y `tppd_diario_actividad` (jornada `2026-11-25` `id_ppd_diario = 823` ➔ `835`), expuestos en `vw_procesossurvey`, `procesosSurveyDetail`, `procesosSurveyV3`, `flujosAprobacion` y `/ppd/resumen` + `/ppd/jornada`.
  - [x] **Capa PWA (`CensoBHP.vue`, `InspeccionBHP.vue`):** Exclusión de `id_template = 10` (`Calicatas` de otro contrato) para Sonacol dejando únicamente los 3 protocolos del contrato (`175 Recepción Insumos - (03) Calicata`, `176 PROTOCOLO DE RECEPCION DE INSUMOS`, `178 PROTOCOLO MAQUINARIA`); habilitación directa del selector `Protocolo` con auto-llenado de `Familia` y `Área`; visualización de `N° Protocolo` y reemplazo de `Fechas Plan/Real` por `Fecha de Ejecución`.
  - [x] **Capa Documentos Web (`verSurveyPrint.vue`, `PpdReportDocument.vue`, `gestionDocumentos.vue`):** Visualización de `N° Protocolo` (`correlativo_contrato`) y eliminación de `Fechas Plan` dejando `Fecha de Ejecución` en `verSurveyPrint.vue`; visualización de `N° Parte Diario` (`correlativo_contrato`, ej. `N° 835`) en encabezados `v1`/`v2` de `PpdReportDocument.vue` y en el árbol y bandeja de `gestionDocumentos.vue`.
  - [x] **Capa Dashboard Calidad (`dashboardCalidad2.vue`):** Rango de fechas por defecto ampliado (últimos 90 días / 1 de Octubre hasta fin del mes en curso), pre-selección automática de `Sonacol / MANTENCIÓN DE SERVIDUMBRE` vía `obtenerProyectoUser`, permisos RBAC ampliados y auto-filtrado reactivo al cambiar filtros.
- [ ] **B5.1 - Desacople y Estructura en QA:**
  - [ ] Validar esquema `tppd_diario_actividad` (cabecera de jornada) y `tppd_diario_actividad_detalle` (actividades, cotas PK, HH, kilometraje).
- [ ] **B5.2 - Frontend Web PPD:**
  - [ ] Consolidar tira de jornadas inteligentes, Hub del día y modo enfoque en `ppd2.vue`.
  - [ ] Reapertura atómica y sincronización con Gantt.
- [ ] **B5.3 - Reportes Oficiales & Firma FES:**
  - [ ] Certificar generación de reporte PDF formal en [PpdReportDocument.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/PpdReportDocument.vue).
  - [ ] Integración de `<FirmaDialog>` y estampado multi-firma en PDF.

---

## 🔌 BLOQUE 6: MÓDULO CONEXIÓN (Requerimientos Operacionales Metrogas / Personal)

- [x] **B6.1 - Req 1 & Req 5: Visibilidad de Personal y Columna Contr/Sub:**
  - [x] Inclusión de personal con empresa externa o Terracon (`(e.flag_externo = true OR u.id_empresa = 2)`) en endpoint `/leanglobal/obtenerPersonalExterno`.
  - [x] Proyección de `e.name_empresa AS contratista` y fallback en `PersonalConexion.vue` para desplegar el contratista correspondiente (e.g. MACRI para María Duarte ID 373).
- [x] **B6.2 - Req 2: Preservación de Orden Original de Planilla Metrogas:**
  - [x] Inyección de `nro_fila_excel` en `DATOS CARGA` al cargar Excel en `ExcelPreview.vue`.
  - [x] Ordenamiento ascendente por fila/id_survey en `CrearInspeccionConexion.vue` para reflejar la secuencia exacta del Excel.
- [x] **B6.3 - Req 3: Creación de Cargo Organizacional:**
  - [x] Registro del cargo "Técnico en Conversión" en `tsec_cargos` (QA y DEV con `id_cargo = 24`, `id_empresa = 2`).
- [x] **B6.4 - Req 4: Flujo de Baja y Reactivación de Usuario:**
  - [x] Menú contextual de 3 puntos en `PersonalConexion.vue` con acciones: Editar Datos, Dar de Baja y Reactivar.
  - [x] Diálogo modal de confirmación con fecha de desvinculación y motivo, invocando `POST /usuarios/updUsuario`.
  - [x] Visualización de badge "De Baja" y fecha en la tabla de personal.
- [x] **B6.5 - Despliegue Oficial en Ambientes:**
  - [x] QA: Web App `v1.0.95` (`/var/www/html/lg-terracon-qa/`) + recarga backend QA (`3003`).
  - [x] DEV: Web App `v1.0.96` (`/var/www/html/lg-terracon-dev/`) + recarga backend DEV (`3002`).
- [x] **B6.6 - Torre de Control de KPIs Conexión Metrogas (Reunión Freddy 30-Sept):**
  - [x] Subvista independiente `KpisConexion.vue` integrada en pestaña "KPIs" de `conexion.vue`.
  - [x] Selector de período: Semanal, Mensual, Trimestral (*default*), Semestral, YTD y rango personalizado.
  - [x] Semáforo dinámico pro-rata escalado para conexiones (base mes: 🔴 0–30 | 🟡 31–60 | 🟢 >60).
  - [x] Embudo de asignaciones por estado con conteo, porcentaje y tiempo promedio de permanencia (aging en días).
  - [x] Desglose geográfico dual: Santiago (RM) vs Rancagua / 6ta Región (33 órdenes identificadas) con ratio Asignación/Conexión.
  - [x] Conteo absoluto y porcentaje de Clientes Sin Consumo (`*CSC*` en Proyecto / Orden / Obs: 84 órdenes identificadas).
  - [x] Matriz de rendimiento por técnico: Conexiones totales, segmentación Casa vs Depto (`DEP` en dirección), asignaciones CSC y reclamos.
  - [x] Cuadro de ingresos por contratista y técnico (total y promedio).
  - [x] Exportador Excel especializado con columnas atómicas e independientes de artefactos (conversión vs comodato).
  - [x] **Consolidación de Datos en Backend (Opción 2):** Implementación del endpoint de alto rendimiento `/servicio/leanglobal/kpisConexionConsolidado` desplegado en QA y DEV. Cruce determinista entre encuestas padre (Template 110) e hijas en terreno (Template 145), eliminando el 69% de órdenes "Sin Estado" y resolviendo a los 15 técnicos reales asignados en ~300ms.
  - [x] Integración en `KpisConexion.vue` con conexión al endpoint consolidado y fallback automático resiliente.
  - [x] **Normalización de Reclamos en Rendimiento Técnico:** Extracción multilabel insensible a mayúsculas/tildes y cruce secundario por `IC` y `Orden` para asociar los reclamos a los técnicos ejecutores en la tabla de rendimiento. Desplegado a QA con pipeline oficial.
- [x] **B6.7 - Exportación Excel Planificación Conexión (Apertura de Artefactos):**
  - [x] Desglose atómico de las columnas `SUP ARTEFACTOS EN COMODATO` y `SUP CONVERSION DE ARTEFACTOS` en 12 columnas independientes por tipo de artefacto (`Calefont`, `Caldera`, `Cocina`, `Encimera`, `Secadora`, `Otros`) con formato detallado `SI (cantidad)` / `NO`.
  - [x] Exclusión de las columnas consolidadas con pipes (`|`) para evitar duplicidad de información. Desplegado a QA mediante pipeline oficial.
- [x] **B6.8 - Corrección Integral de Exportación Excel (Libro Completo con Datos):**
  - [x] Corrección de montaje en pestañas: agregado de propiedad `eager` a `<v-tabs-window-item value="carga">` y `value="plan_c"` para garantizar referencias activas al exportar.
  - [x] Ajuste de ventana temporal por defecto de 48 hrs a 90 días (trimestral) en `conexion.vue` alineado con KPIs.
  - [x] Fallback directo a endpoint `/obtenerCNXLoad` en `getCargasRowsForExport()` para evitar dependencia del modal cerrado.
  - [x] Eliminación de filtros restrictivos por fecha de creación/contrato en inventarios permanentes (`Personal`, `Equipamiento`, `Equipos Móviles`).
  - [x] Robustecimiento del parser de artefactos para soportar cadenas de texto plano y fallback de tabla padre en `getRowsForExport()`.
- [x] **B6.9 - Visualización de Nombre de Técnico y Número de Orden Real Metrogas en Tarjeta PWA (`AsignacionesBHP.vue`, `CensoBHP.vue`, `InspeccionBHP.vue`):**
  - [x] Incorporación del campo `Técnico` en `getConexionCardFields` y resolución completa del técnico asignado tanto en surveys Padre como Hijo (`id_user_tecnico`, `nombre_tecnico_asignado`, `asignaciones.tecnico`, `id_user` / `nombre_user` del hijo).
  - [x] Corrección de extracción de `ORDEN` priorizando `byLabel` (`NMRO ORDEN MG`, `NRO ORDEN MG`, `NUMERO ORDEN`, `ORDEN`) y excluyendo metadatos estructurales de posición de atributo (`"orden": 15`) en `construirMapaBodyExec`.
- [x] **B6.10 - Visibilidad de Asignaciones en PWA para Supervisores Conexión (`CNX-TRC-SUP` / `jocastillo@terracon.cl` en `AsignacionesBHP.vue`):**
  - [x] Eliminación del cortocircuito en `surveyAsignadoAlUsuarioActual` cuando `survey.id_user` pertenece al planificador, incorporando evaluación de `surveyDetailRawById`, `asignaciones.supervisor`, `supTerracon` y surveys hijos, además de integración con equipos de cuadrilla (`surveyAsignadoACuadrillaDelJefe`).
  - [x] Reemplazo del filtro estático `surveyConexionEsDeHoyOAyer` por `surveyConexionEnRangoFiltro` respetando el selector `Desde / Hasta` y permitiendo la carga de `cargarDetalleConexiones` antes del filtrado final.
- [x] **B6.11 - Conexión del Módulo de Videos en Ejecución PWA (`FotoCapture.vue`, `FotoCaptureConexion.vue`, `RegistroEventos.vue`):**
  - [x] Homologación de `FotoCapture.vue` (PWA y Web) con `FotoCaptureConexion.vue` y `mediaType.js` (`accept="image/*,video/*"`, botón de grabación de video directo `capture="environment"`, subida `EQUIPO_VIDEO` a `POST /archivo/imagen` y reproductor `<video controls>`).
  - [x] Corrección de resolución de `baseUrl` en `FotoCaptureConexion.vue` para Vue CLI (`process.env.VUE_APP_API_BASE_URL` / `api.defaults.baseURL`) e incorporación de barra de progreso y alertas visibles de error.
- [x] **B6.12 - Trazabilidad y Visor de Historial de Cambios de Estado por Dirección en Planificación Conexión (`CrearInspeccionConexion.vue`, `InspeccionBHP.vue`, `surveyModel.js`):**
  - [x] Registro de bitácora `body_exec.historial_estados` en cada cambio de estado o guardado desde Web (`CrearInspeccionConexion.vue`) y App PWA (`InspeccionBHP.vue`), almacenando usuario responsable, rol, origen (`Web Planificación`, `App Supervisor (PWA)`, `App Técnico (PWA)`), transición de estado y fecha/hora.
  - [x] Reconstrucción automática del historial para órdenes existentes e incorporación de tooltip e ícono de historial (`mdi-history`) en la columna `ESTADO` y modal de Detalle, desplegando ventana de auditoría con línea de tiempo completa.
  - [x] Ajuste de regla en `resolveEstadoSrvForSave` y `sincronizarConexionTemplate110DesdeHijoAlAbrir` (`InspeccionBHP.vue`) para que guardados preliminares de Supervisión en la orden Padre no fuercen el paso a `Ejecución` cuando el Técnico aún no ha marcado llegada ni evidencia, y blindaje `COALESCE` en `updateSurveyFields` (`surveyModel.js`).
- [x] **B6.13 - Restricción RBAC de Modificación de Estado de Dirección en Conexión (`CrearInspeccionConexion.vue`, `InspeccionBHP.vue`):**
  - [x] Bloqueo de edición manual del selector de `Estado` y de `updateEstado()` en Web y PWA exclusivamente para usuarios con roles autorizados (`CNX-TRC-ADMIN`, `CNX-TRC-GTE`, `CNX-TRC-PLAN`, `CNX-TRC-XADMIN` / `XADMIN`), dejando el estado en modo solo lectura (con botón de historial) para Supervisores (`CNX-TRC-SUP`) y otros perfiles.
- [x] **B6.14 - Optimización de Rendimiento y Consultas Históricas de Operación Conexión Metrogas (`tcnx_operacion_idx`, `/api/conexion/*`, `CrearInspeccionConexion.vue`, `VerCargas.vue`, `conexion.vue`):**
  - [x] **BD (QA y DEV):** Creación de extensiones `pg_trgm` / `unaccent`, 5 índices críticos en `tsrv_survey` / `tflw_flow_steps`, tabla resumen indexada `tcnx_operacion_idx` (36 columnas + 7 índices B-Tree/GIN), triggers de sincronización automática en tiempo real y backfill con 100% de paridad (`QA: 2.429 == 2.429`, `DEV: 516 == 516`). Script versionado en `lg-terracon-main/scripts/sql/20261223_tcnx_operacion_idx.sql`.
  - [x] **Backend (QA y DEV):** Endpoints `GET /api/conexion/operacion` (paginado + filtros + búsqueda `q` + facets; **~123 ms / 63 KB** en QA para 12 meses), `GET /api/conexion/operacion/:id/detalle` (lazy-load en 1 round-trip; **~57 ms**), `GET /api/conexion/cargas` (**~59 ms** vs 4 full-scans) y `GET /api/conexion/operacion/export`.
  - [x] **Frontend Web:** Cliente `conexionOperacionService.js`, paginación server-side (`25/50/100`), debounce 350 ms en buscador, `shallowRef`, eliminación de `eager` y llamadas redundantes en `conexion.vue`, eliminación de `construirHistorialEstadosDeFila()` en el `v-for`, reemplazo de `v-tooltip` masivos por `title`, lazy-load en modales Ver / Editar / Historial y chips rápidos de rango histórico (`Hoy`, `7d`, `Mes`, `3M`, `6M`, `12M`).

---

## 🛠️ BLOQUE 7: PROTOCOLOS ENAP (Grupo A - Supervisión en Terreno)

- [x] **B7.1 - Creación de Componentes Frontend PWA (`src/components/enap/`):**
  - [x] `ProtocoloCalicataEnap.vue`: Formato oficial ENAP `TPI-OTC-PRT-ENA02-02` (DA 31090486), checklist previo (terreno libre, evaluación, detección ITO, marcación), tabla dinámica de N calicatas con cálculo de volumen $m^3$ ($P \times A \times L$) y cuadro de firmas.
  - [x] `ProtocoloExcavacionEnap.vue`: Formato oficial ENAP `TPI-OTC-PRT-ENA02-05`, condiciones de terreno (8 checks), condiciones de excavación (PKs sur/norte), perfiles de zanja con cálculo prismático trapezoidal ($V = \frac{a+b}{2} \cdot \frac{c+d}{2} \cdot L$) y balance oficial de volúmenes ($A - B = D$).
  - [x] `ProtocoloRevestimientoEnap.vue`: Formato oficial ENAP `TPI-OTC-PRT-ENA02-03`, especificaciones de cinta/manta, metrajes de encintado con cálculo de avance lineal, prueba con detector de poros y protección mecánica.
  - [x] `ProtocoloInstalacionFaenaEnap.vue`: Formato oficial ENAP `TPI-OTC-PRT-ENA02-01`, evaluación de caminos y accesos, elementos de prevención (extintores, baños, estaciones) y habilitación de faena.
- [x] **B7.2 - Integración en Ejecución de PWA (`InspeccionBHP.vue`):**
  - [x] Registro e importación de los 4 componentes en `src/views/InspeccionBHP.vue`.
  - [x] Vinculación reactiva con `attr.default` y soporte de guardado in-situ FES.
- [x] **B7.3 - Maquetación y Visor de Impresión PDF (`verSurveyPrint.vue`):**
  - [x] Exclusión de tipos en `INLINE_EXCLUDED_TYPES` (`protocoloCalicataEnap`, `protocoloExcavacionEnap`, `protocoloRevestimientoEnap`, `protocoloInstalacionFaenaEnap`).
  - [x] 4 maquetas de impresión A4 especializadas para generación con Puppeteer, con estilos oficiales de DA Mandante y tablas de cubicación.
  - [x] Verificación de compilación limpia de Vite en `lg-terracon-main` (`✓ built in 3m 53s`).
- [x] **B7.4 - Capa BD & Despliegue a QA (`sch_leansurvey_qa`):**
  - [x] Script de migración ejecutado con éxito en servidor QA: Templates 202, 203, 204, 205 (`flag_autonomo = true`, `flag_cargo = true`) y Flujo 13 (`FES QLTY PROTOCOLOS ENAP` de 3 pasos) creados y activos.
  - [x] Despliegue oficial ejecutado a QA mediante `deploy_environments.mjs qa` (compilaciones limpias de Web App Vite y PWA Vue CLI, respaldos remotos `.tar.gz` generados y sincronización SSH completada).
- [x] **B7.5 - Pruebas End-to-End Testing-Flow y Generación de Evidencias:**
  - [x] Creación de surveys de prueba ENAP en QA con `POST /api/survey`: Survey 6094 (IIFF), Survey 6095 (Calicatas), Survey 6096 (Revestimiento), Survey 6097 (Excavación).
  - [x] Generación de PDFs oficiales mediante Puppeteer en QA y descarga local a `ENAP/PDFs_Muestra/`.
  - [x] Verificación visual de los 4 PDFs en visor web QA (`verSurveyPrint.vue`).

---

## 🔬 BLOQUE 8: PROTOCOLOS ENAP (Grupo B - Calidad Especializada)

- [x] **B8.1 - Creación de Componentes Frontend PWA (`src/components/enap/`):**
  - [x] `ProtocoloResistividadEnap.vue`: Formato oficial ENAP `TPI-OTC-PRT-ENA02-04` (Método Wenner 4 pines, cálculo automático de resistividad $\rho = 2\pi a R$ y clasificación de agresividad).
  - [x] `ProtocoloEspesorEnap.vue`: Formato oficial ENAP `TPI-OTC-PRT-ENA02-07` (Medición ultrasonido en cuadrantes horarios 12h, 3h, 6h, 9h con validación umbral $\ge 5.5\text{ mm}$).
  - [x] `ProtocoloRugosidadEnap.vue`: Formato oficial ENAP `TPI-OTC-PRT-ENA02-09` (Perfil de anclaje angular en 4 ángulos 0°, 90°, 180°, 270° con rango $50 - 100\ \mu m$).
  - [x] `ProtocoloPhEnap.vue`: Formato oficial ENAP `TPI-OTC-PRT-ENA02-10` (Acidez de suelo en laterales y lecho de zanja, checklist metodológico de 11 pasos y clasificación).
  - [x] `ProtocoloCatodicaEnap.vue`: Formato oficial ENAP `TPI-OTC-PRT-ENA02-14` (Potencial tubo-suelo vs $Cu/CuSO_4$, norma NACE RP0169-2002 con umbral $\ge -850\text{ mV}$).
- [x] **B8.2 - Integración en PWA y Visor PDF (`lg-terracon-main`):**
  - [x] Importación e inclusión en `src/views/InspeccionBHP.vue`.
  - [x] Inclusión en `INLINE_EXCLUDED_TYPES` y maquetas de impresión A4 Puppeteer en `src/pages/verSurveyPrint.vue`.
  - [x] Compilación limpia de Vite en `lg-terracon-main`.
- [x] **B8.3 - Capa BD & Despliegue Oficial en QA:**
  - [x] Migración SQL ejecutada en `sch_leansurvey_qa`: Templates 206 a 210 y Flujo 14 (`FES QLTY PROTOCOLOS ENAP - CALIDAD`).
  - [x] Despliegue con pipeline `deploy_environments.mjs qa` (PWA `1.0.101`, Web App `1.0.103`).
- [x] **B8.4 - Testing y Descarga de Evidencias PDF:**
  - [x] Creación de surveys de prueba vía API backend QA: Survey 6098 (Resistividad), 6099 (Espesor), 6100 (Rugosidad), 6101 (pH), 6102 (Catódica).
  - [x] Generación de PDFs Puppeteer en servidor QA y descarga local a `ENAP/PDFs_Muestra/`.

---

## 🎯 BLOQUE 9: PREPARACIÓN REUNIÓN LORENA LÓPEZ (Programación y Control ENAP)

- [x] **B9.1 - Dossier Técnico y Guía de Sesión:**
  - [x] Creación y actualización de `ENAP/Guia_Reunion_Lorena_ENAP.md` y artefacto `Guia_Reunion_Lorena_ENAP`.
  - [x] Matriz de atributos de avance real ($m^3$, $m$, $N°$) extraídos automáticamente por protocolo.
  - [x] Modelo de integración con línea base Gantt MS Project (`.mpp`) para las 4 faenas ENAP.
  - [x] Arquitectura de los 3 Flujos FES determinísticos por cargo (Terreno, Calidad y PPD).
  - [x] Checklist de 6 puntos de decisión para Lorena (consolidación PPD, horario de corte, firmas ITO, tolerancias, etc.).
- [x] **B9.2 - Catálogo Completo de 9 PDFs Oficiales:**
  - [x] Disponibles localmente en `ENAP/PDFs_Muestra/` y accesibles en vivo por visor web QA.
- [x] **B9.3 - Publicación Web Ejecutiva para la Reunión:**
  - [x] Despliegue de página HTML corporativa autónoma `ENAP-puntos-seguimiento-20261013.html` con logo Terracon embebido en Base64, diagramas Mermaid dinámicos y enlaces directos a los 9 PDFs en `/var/www/html/lg-terracon-qa/ENAP/reuniones/`.
  - [x] Verificado acceso público HTTPS: `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/ENAP-puntos-seguimiento-20261013.html`.

---

## 🤝 BLOQUE 10: ACUERDOS REUNIÓN ENAP (13-OCT) Y DESARROLLO PPD 2.0

- [x] **B10.1 - Acta Formal de Reunión y Gobernanza:**
  - [x] Redacción del Acta Oficial en `ENAP/gestion/reuniones/2026-10-13_Acta_Reunion_PPD_y_Protocolos_ENAP.md`.
  - [x] Publicación de versión HTML corporativa con logo Terracon en el servidor QA: `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261013.html`.
- [ ] **B10.2 - Agendamiento Sesión de Trabajo Gantt:**
  - [ ] Envío de cita en Outlook por parte de **Lorena López** para la sesión técnica del **Viernes 16-Oct @ 12:00 PM** entre Lorena y Felipe Julio.
- [ ] **B10.3 - Recepción y Análisis de Casuística PPD:**
  - [ ] Recepción de 3 a 5 carpetas de faena reales y planilla Excel oficial de PPD enviadas por **Lorena López**.
  - [ ] Mapeo atómico de recursos: horas hombre por cuadrilla y horas de maquinaria (retroexcavadoras, camiones tolva).
- [ ] **B10.4 - Coordinación de Calidad Instrumental:**
  - [ ] Definición técnica conjunta entre **Sergio Gajardo** y **Nicolás Gándara** para flujos de aprobación y umbrales de no conformidad en protocolos civiles y mecánicos.
- [ ] **B10.5 - Alerta Automatizada de PPD (10:00 AM):**
  - [ ] Configurar servicio de notificación por correo a Lorena López para alertar PPDs pendientes a las 10:00 AM (sin bloqueo restrictivo al supervisor).
- [ ] **B10.6 - Firma Gráfica en Pantalla (Canvas Touch):**
  - [ ] Desarrollar modalidad de rúbrica táctil a mano alzada en pantalla para agilizar firma in-situ de protocolos y PPD en terreno.
- [ ] **B10.7 - Sesión de Homologación Gantt (Viernes 16-Oct):**
  - [ ] Sesión interna entre **Lorena López** y **Felipe Julio** (sin participación de Sergio) para alinear la EDT Nivel 3 de las 4 faenas con los metros lineales del PPD y validar piloto de avance físico.



- [ ] **B10.8 - Reunión de Revisión de Detalle con Nicolás Gándara (13-Nov):**
  - [x] Acta oficial en `ENAP/gestion/reuniones/2026-11-13_Acta_Reunion_Detalle_ENAP_PPD_Calidad.md` y versión web en QA (`Acta-Reunion-20261113.html`).
  - [ ] Nicolás: datos de enrolamiento y prototipo/PDF de referencia (pendientes; el correo rebotó el 17-Nov).
  - [x] Correo de Cristian Aguilera resuelto: `caguilera@terracon.cl`.
- [ ] **B10.9 - Validación de Maqueta PPD con Nicolás Gándara (17-Nov):**
  - [x] Maqueta aprobada por Nicolás (versión vigente v4): `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/PPD-Diseno-Propuesta-v4.html`.
  - [x] Acta oficial en `ENAP/gestion/reuniones/2026-11-17_Acta_Reunion_Validacion_Maqueta_PPD.md` y versión web: `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261117.html`.
  - [ ] Nicolás: reenviar correo de protocolos y datos de enrolamiento (rebotó).
  - [ ] Resolver puntos abiertos (sección 2.6 del acta): firmas del documento, comentario de foto, jornada en HH, tope de actividades, unidad de avance, campos de soldadura y END, PIN sin conexión, fórmula de avance vs Gantt.
  - [ ] Implementar el PPD en la PWA según la maqueta v4: calendario e historial, formulario por actividad, fotos georreferenciadas, PDF con el estándar de GSP.
  - [ ] Operación sin conexión: almacenamiento local y cola de sincronización.
  - [ ] Cargar el maestro de 74 códigos de actividad en BD.
  - [ ] Enrolar a Nicolás Gándara, Juan Pablo Pérez y Marcelo Lara en QA.
- [ ] **B10.10 - Base de Datos y Backend del PPD ENAP (QA):**
  - [x] Auditoría de solo lectura de la PWA, backend QA y BD (`ENAP/gestion/diseno/Auditoria_PWA_Backend_PPD.md`).
  - [x] Tablas `tppd_enap_*` (8) creadas en `sch_leansurvey_qa` y maestro de 74 actividades cargado (18-Nov-2026).
  - [x] Proyecto `ENAP-HSF-2026` creado (`id_proyecto = 11`), sin cliente asociado.
  - [x] Empresa cliente `ENAP` creada en `tpar_empresas` de QA (`id_empresa = 17`, RUT de relleno `9-5`, igual que Terracon, Sonacol y Metrogas) y vinculada al proyecto 11 (18-Nov-2026). **Cargar el RUT real antes de producción.**
  - [ ] Opcional: asociar las plantillas de protocolos ENAP (202 a 210, hoy sin cliente) a la empresa 17.
  - [x] Endpoints `/api/ppd-enap` desplegados en QA y probados (13 de 13): maestro, personas, partes, parte, validar y firmar. Documentación: `ENAP/gestion/diseno/API_PPD_ENAP.md`.
  - [ ] Generador de PDF del parte con `wkhtmltopdf` y verificación con `validar-codigo`.
  - [x] Formulario del PPD en la PWA, versión 1 (código local, 19-Nov-2026, **sin desplegar**): ruta `/#/ppd-enap`, `src/views/PpdEnapView.vue`, `src/components/ppdenap/*` (inicio, historial, avance, editor con Jornada, Actividades, Matriz, Recursos, Fotos con GPS y mapa, Firma), `src/services/ppdEnapApi.js`, `src/utils/ppdEnap.js`, `src/styles/ppdEnap.css`. Verificado: los 6 componentes compilan y la lógica pasa 12 de 12 pruebas. **Falta probarlo en navegador y desplegarlo a QA con el pipeline oficial.**
  - [ ] Verificación real del PIN FES en `/api/ppd-enap/firmar` (hoy el backend no la valida; la PWA ya envía `pass_fes`). Se resuelve junto con el PDF.
  - [ ] Entrada en el menú de la PWA hacia `/ppd-enap`.
  - [ ] Inicio/historial/avance ya implementados; falta comparación contra la Gantt.
  - [x] PWA de validación publicada (20-Nov-2026, v1.0.120 / Web 1.0.122, pipeline oficial, destino nuevo `qa-enap`): `https://servidor.leanglobal.cl/pwa-terracon-qa-enap/#/ppd-enap`. Misma API de QA (producción), ruta aparte, solo PWA; no modifica `pwa-terracon-qa` (última modificación sin cambios: 19-Nov 20:56 GMT) ni la Web App. Cambios en el pipeline: destino `qa-enap` en `deploy_environments.mjs` y `switch-env.mjs`, y `mkdir -p` en la subida.
  - [ ] Probar la PWA de validación en celular (cámara, GPS, fotos, firma) y corregir hallazgos.
  - [ ] Enrolamiento (QA): flujo existente `POST /usuarios/inicioEnrolamiento` (crea usuario, asigna roles y ENVÍA correo de invitación) y `PUT /usuarios/enrolamiento` (nombre, celular, correo alterno y PIN de 4 dígitos). Requiere RUT, nombre, correo, roles, empresa y cargo de cada persona. Pendiente: datos de Nicolás Gándara, Juan Pablo Pérez y Marcelo Lara, y definir roles y aislamiento por proyecto.
  - [ ] Carga de la Gantt de Santa Margarita al proyecto 11.
- [ ] **B10.11 - Reunión Métricas de Avance y Soldadura (22-Dic) y Prototipo BI:**
  - [x] Acta oficial en `ENAP/gestion/reuniones/2026-12-22_Acta_Reunion_Implementacion_PPD_ENAP.md` y versión web en QA (`Acta-Reunion-20261222.html`).
  - [x] Modelo Integral de Avance 360° (Gantt + PPD + 9 Protocolos + Soldadura/CCO): `ENAP/gestion/diseno/Modelo_Integral_Avance_ENAP.md`.
  - [x] Prototipo visual HTML de métricas de avance (Curva S con banda de tolerancia ±10% + Tablero Especial de Soldadura + Matriz 360° + Vista Terreno PWA) publicado en QA: `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Prototipo-Metricas-Avance-ENAP.html` (22-Dic-2026).
  - [ ] Agendar reunión de 1 hora con Lorena López y Nicolás Gándara para el lunes 28-Dic a las 10:00.
  - [ ] Recibir nómina de usuarios participantes para enrolamiento.
- [ ] **B10.12 - Revisión Prototipo (28-Dic) y Ajustes Maqueta v2 (Cierre Jueves 31-Dic):**
  - [x] Acta oficial en `ENAP/gestion/reuniones/2026-12-28_Acta_Reunion_Revision_Prototipo_ENAP.md` y versión web en QA (`Acta-Reunion-20261228.html`).
  - [x] Revisar formato de PPD de soldadura / piping (`ENAP/parte_soldadura_14dic/14 de diciembre/Soldadura/14-12-2026 NG01-NG02.jpg`): confirma jornada 9 HH (0,5 HH), actividades sin código (`Dimensionado, Corte y Soldadura de Camisas`, `END Tintas Penetrantes`), registro de 5 camisas 200mm con PK exacto e insumos/equipos propios.
  - [x] Actualizar maqueta del dashboard (v2) publicada en QA (`https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Prototipo-Metricas-Avance-ENAP-v2.html`): avance 100% PPD, protocolos informativos (Abiertos/En Revisión/Cerrados + PK Cinco Ingeniería) y bloque PPD independiente Piping/Soldadura (Eduardo Montesinos).
  - [ ] Agendar reunión "Cierre maqueta" para el jueves 31-Dic-2026 a las 10:00 hrs.
  - [ ] Recibir correo corporativo `@terracon.cl` de Eduardo Montesinos (y nómina restante) para enrolamiento.
  - [ ] Nota BD futura: ajustar `UNIQUE (id_proyecto, fecha)` en `tppd_enap_parte` para permitir múltiples PPDs en paralelo (Civil + Piping/Soldadura).
