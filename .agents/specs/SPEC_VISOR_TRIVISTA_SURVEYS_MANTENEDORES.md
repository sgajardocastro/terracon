# SPEC: Visor Tri-Vista de Surveys en Mantenedores (`Móvil PWA | Web | Hoja A4 PDF`)

**Proyecto:** Terracon (`lg-terracon-main` + `lean-services-dev`)  
**Ambiente:** `DEV` (`sch_leansurvey_dev`, Web `v1.0.139`)  
**Alcance:** Opción B — Visor de solo lectura integrado en `/mantenedores` (sin edición Drag & Drop ni mutación de `tsrv_templates`).

---

## 1. Objetivo y Frontera

Permitir a administradores, prevencionistas y equipo técnico inspeccionar cualquier formulario (`tsrv_templates`) de Terracon en sus **3 representaciones reales** desde un único punto en el menú **Mantenedores**:
1. **Móvil PWA (`390×844`):** Marco móvil que renderiza `body_seed.segmentos`, sus atributos tipados (`textField`, `textArea`, `number`, `decimal`, `datePicker`, `dateHourPicker`, `comboBox`, `photoCheck`, `photoCapture`, `fileUpload`, `signatureCapture`, `verDoc`, `labelLine`) y el circuito de firmas (`tflw_template_steps`).
2. **Vista Web:** Maqueta de solo lectura en 2 columnas con etiquetas, obligatoriedad (`*`) y tipo de control.
3. **Hoja A4 PDF Real:** Iframe directo al último PDF oficial emitido en `DEV` para ese template (priorizando `estado_srv = 'APROBADO'`).

**Exclusiones explícitas:** No modifica `body_seed`, no incluye Drag & Drop, slash commands `/`, Copy-on-Write ni editor visual de flujos (reservados para una eventual Fase C independiente).

---

## 2. Contrato Backend (Solo Lectura)

Implementado en [templateModel.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/models/templateModel.js), [templateController.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/controllers/templateController.js) y [templateRoutes.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/routes/templateRoutes.js):

- **`GET /api/templates/catalogo-trivista`**
  - Retorna catálogo liviano (sin `body_seed` para mantener carga `< 200 ms`) con `id_template`, `name_template_srv`, `codi_template_srv`, `estado`, `is_custom`, `total_segmentos`, `name_area`, `name_tipo_srv`, `flow_tmpl_name`, `ultimo_id_survey`, `ultimo_pdf_url`.
- **`GET /api/templates/:id_template/detalle`**
  - Retorna el template completo incluyendo `body_seed` parseado, `flow_steps[]` (pasos del flujo con rol, cargo, `flag_equipo`, `flag_flow_fin`) y `ultimo_pdf_url`.

---

## 3. Componentes Frontend (Vuetify 3)

- [VisorTriVistaSurvey.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/mantenedores/VisorTriVistaSurvey.vue): Diálogo reutilizable con selector segmentado `Móvil PWA (390×844) | Vista Web | Hoja A4 PDF Real`.
- [MantenedorSurveysPreview.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/mantenedores/MantenedorSurveysPreview.vue): Tabla filtrable por búsqueda global, Área y Estado (`A/I`).
- [DashboardMantenedores.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/DashboardMantenedores.vue): 6ta pestaña `value="surveys"` (`Surveys (Tri-Vista)`).

---

## 4. Verificación Empírica (`DEV`)

- [x] `GET /api/templates/catalogo-trivista` → `HTTP 200`, `143` templates (`139` activos).
- [x] `GET /api/templates/1/detalle` → `HTTP 200`.
- [x] Navegador real (`1440×900`): Template `#143` verificado en las 3 vistas (`Móvil 390×844`, `Vista Web`, `Hoja A4 PDF Real` Survey `#7501`), `0` errores de consola y `0` errores HTTP.
