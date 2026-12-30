# Especificación Técnica Detallada: Flujo Colectivo de 2 Pasos sobre Motor `tflw_*` + Detección Genérica por BD + Fix Preservación de Tokens (B15)

- **ID:** `SPEC-B15-FLUJO-COLECTIVO-2PASOS-Y-FIX-TOKENS`
- **Ambiente de Implementación:** Exclusivamente `DEV` (`sch_leansurvey_dev`, `lean-services-dev:3002`, `lg-terracon-dev`, `pwa-terracon-dev`). **`QA` 100% intacto.**
- **Estándares Corporativos Cumplidos:**
  - `leanglobal_approval_flow_standard` (Motor `tflw_templates` / `tflw_template_steps` / `tflw_flows` / `tflw_flow_steps` / `tflw_fes_colectiva`, inmutabilidad `id_doc_in -> id_doc_out`, TSA RFC 3161).
  - `flujos_por_cargo_terracon` (Asignación consistente de ejecutor y pasos).
- **Predecesores:** `SPEC_FIRMA_COLECTIVA_QR_TERRENO.md` (`B13`) y `SPEC_OTP_COLECTIVA_NO_ENROLADOS.md` (`B14`).
- **Estado:** Especificado (v2 — Diseño definitivo de 2 pasos) — **Pendiente aprobación explícita del usuario antes de implementar.**

---

## 1. Diagnóstico de los 2 Problemas a Resolver

### Problema 1 — Flujo Colectivo Heredado de 3 Pasos Redundantes
La plantilla actual de flujo colectivo (`FES Colectviva`) tenía 3 pasos:
1. `Paso 1 (SUP)` — redundante, porque la ejecución del survey **ya la realiza el usuario asignado al survey (`tsrv_survey.id_user` = el Relator)**.
2. `Paso 2 (Eq-FESCOL, flag_equipo = true)` — obligaba a asignar una cuadrilla fija desde la Web.
3. `Paso 3 (SUP - CIERRE AUTONOMO, flag_flow_fin = true)` — pedía elegir manualmente un tercer firmante cuando por defecto quien cierra el documento es el **mismo Relator**.

### Problema 2 — Bug Destructivo de Tokens Pendientes en `iniciarFirmaColectiva` (`colectivaModel.js`, líneas 260–264)
En `/home/nodeadmin/proyectos/lean-services-dev/src/models/colectivaModel.js`:
```sql
DELETE FROM tflw_fes_colectiva
WHERE id_flow = $1 AND id_flow_step = $2 AND estado_fes = false
```
Al agregar nuevos participantes después de un primer envío (caso reproducido en **Survey `#7596`**, token `5f6b3ed9-0320-4528-8dbe-13482aa01e1b`), ese `DELETE` borra todos los registros pendientes previos y rompe los enlaces ya enviados por correo (*"Enlace No Disponible"* / `TOKEN_NO_EXISTE`).

---

## 2. Diseño Definitivo: 2 Pasos en BD + Motor Genérico en Web y PWA

### Principio Arquitectónico (BD vs Código)
- **En la BD (configuración declarativa):** la plantilla de flujo colectivo de **2 pasos** (`tflw_templates` / `tflw_template_steps`) define qué templates son colectivos mediante `tsrv_templates.id_flow_tmpl` (sin hardcodear IDs de templates en la PWA ni en la Web).
- **En el código (motor genérico, 1 sola vez):** tanto la Web (`CrearInspeccion.vue`) como la PWA (`InspeccionBHP.vue`) detectan automáticamente cualquier flujo que tenga un paso con `flag_equipo = true`. Si en el futuro se crea un nuevo formulario colectivo en `tsrv_templates` y se le asigna este `id_flow_tmpl`, opera automáticamente sin tocar código.

### 2.1 Capa Base de Datos (`sch_leansurvey_dev`)
Topología definitiva del flujo colectivo en `tflw_template_steps` (aplicado a la plantilla colectiva vigente en `DEV`, con respaldo previo `bkp_tflw_template_steps_b15`):

| Nivel | Responsable | Configuración en BD | Rol Operativo |
| :--- | :--- | :--- | :--- |
| **Survey (`tsrv_survey.id_user`)** | **Relator** | Asignado al crear en Web o PWA | Ingresa los datos de la actividad (tema, faena, duración, etc.). |
| **Paso 1 del Flujo** | **Participantes Colectivos** | `flow_tmpl_step_orden = 1`, `flag_equipo = true`, `flag_flow_fin = false` | Equipo base **opcional** preasignado en Web + suma dinámica en terreno vía **QR In-Situ / Buscador / Externos** (`tflw_fes_colectiva`). |
| **Paso 2 del Flujo** | **Relator (Cierre)** | `flow_tmpl_step_orden = 2`, `flag_equipo = false`, `flag_flow_fin = true` | Auto-asignado por defecto al mismo `tsrv_survey.id_user` (editable solo si un contrato exige cierre por APR/ITO). Cierra con PIN FES + genera PDF DT + TSA + QR + copia a correo particular. |

**Templates vinculados a este flujo de 2 pasos (`tsrv_templates.id_flow_tmpl`):**
- `#194` Charla Operacional Diaria · `#89` AST · `#195` Registro de Asistencia y Comunicaciones · `#146` Altura · `#147` Excavaciones · `#148` Sierra Circular · `#149` Esmeril Angular · `#150` Bloqueo.

### 2.2 Capa Backend (`lean-services-dev` — `src/models/colectivaModel.js`)
1. **Fix preservación aditiva de tokens en `iniciarFirmaColectiva`:**
   - **Eliminar** el `DELETE FROM tflw_fes_colectiva WHERE id_flow = $1 AND id_flow_step = $2 AND estado_fes = false`.
   - Consultar **todos** los participantes ya presentes en `tflw_fes_colectiva` para `id_flow` (tanto `estado_fes = true` como `estado_fes = false`).
   - Preservar intactos todos los tokens pendientes ya enviados.
   - Insertar y despachar correo **únicamente a los nuevos participantes** que no existían aún en ese `id_flow` (por `id_usuario` o `rut_participante` normalizado).
   - La baja de un participante pendiente solo ocurre por acción explícita en `DELETE /api/colectiva/participante/:id_fes_colectiva`.
2. **Compatibilidad con flujo de 2 pasos en `_asegurarFlujoColectivo` y `cerrarActividadColectiva`:**
   - Localizar el paso colectivo por `flag_equipo = true` (`orden = 1`) y el paso de cierre por `flag_flow_fin = true` (`ORDER BY flow_tmpl_step_orden DESC LIMIT 1`, `orden = 2`), sin asumir `orden = 3` hardcodeado.
   - En `cerrarActividadColectiva`: marcar ambos pasos (`orden = 1` y `orden = 2`) como `'APROBADO'`, estampar `flow_step_obs` en el paso terminal (`flag_flow_fin = true`), registrar `orden: 2` en `approval_exec`, generar PDF consolidado (`id_doc_in -> id_doc_out`) + TSA + QR + despacho a correo particular.
3. **Soporte de equipo base preasignado (Paso 1):**
   - Si el Paso 1 (`flag_equipo = true`) tiene `id_equipo_proyecto` preasignado desde la Web, sugerir a sus integrantes en `sugeridos_proyecto` sin restringir la incorporación de otros trabajadores o externos vía QR / buscador.

### 2.3 Capa Web (`lg-terracon-main/src/components/CrearInspeccion.vue`)
1. Detectar flujo colectivo de forma genérica:
   `asignacionCompletaEsColectiva = flujosAsignacionCompleta.some(f => Boolean(f.flag_equipo))`
2. En `showModalAsignacionCompleta` cuando `asignacionCompletaEsColectiva === true`:
   - Etiqueta del ejecutor del survey: **`Relator / Responsable de la Actividad`**.
   - Banner informativo explicando el flujo de **2 pasos** sobre motor `tflw_*`.
   - **Paso 1 (`flag_equipo = true`):** selector **`Equipo Base Sugerido (Opcional)`** (`clearable`, **no bloquea Guardar** si queda vacío `null`).
   - **Paso 2 (`flag_flow_fin = true`):** **auto-asignado automáticamente al mismo Relator** al elegir `id_user_survey` en `onSelectUsuarioEjecutor`, manteniendo el selector editable solo si un contrato requiere otro cerrador (ej. APR/ITO).
3. En `guardarAsignacionCompleta`:
   - Permitir guardar con Paso 1 (`flag_equipo`) en `null` (opcional) y persistir Paso 2 = Relator (o cerrador elegido), dejando el survey en estado `'Creado'`.

### 2.4 Capa PWA (`src/views/InspeccionBHP.vue` + `src/components/FirmaColectivaSelector.vue`)
- Verificar que `InspeccionBHP.vue` renderice `FirmaColectivaSelector.vue` de forma **100% declarativa** cuando el flujo del survey tenga un paso con `flag_equipo = true` (sin listas hardcodeadas de `id_template`), permitiendo:
  - Cargar opcionalmente el equipo base preasignado en Paso 1.
  - Mostrar **QR en Terreno** (enrolados con PIN / no enrolados con OTP Correo + Deep Link + Trazo Táctil).
  - Agregar otros internos por buscador o externos manualmente sin romper tokens previos.
  - Cerrar y firmar como Relator (Paso 2 terminal).

---

## 3. Criterios de Aceptación y Verificación E2E (`DEV`)

1. **BD (`sch_leansurvey_dev`):** Backup `bkp_tflw_template_steps_b15` creado; plantilla colectiva con exactamente **2 pasos** (`orden 1: flag_equipo = true`, `orden 2: flag_flow_fin = true`).
2. **Backend (Regresión Survey `#7596`):**
   - `POST /api/colectiva/iniciar` con Participante 1 → `token_1` válido (`GET /colectiva/firmar/:token_1` = `200`, formulario activo).
   - `POST /api/colectiva/iniciar` con Participante 2 → **`token_1` SIGUE válido** (`200`, NO *"Enlace No Disponible"*) y `token_2` válido (`200`).
   - Re-envío de Participante 1 → idempotente (0 duplicados).
3. **Web (`CrearInspeccion.vue` en navegador real):**
   - Crear una Charla Operacional Diaria → abrir **Asignación Completa** → elegir Relator (`SUP2`) → verificar que solo muestra **2 pasos** (Paso 1: Equipo Base Opcional, Paso 2: Cierre preseleccionado con `SUP2`), guardar sin equipo → `HTTP 200`, survey en estado `'Creado'`.
4. **PWA (`InspeccionBHP.vue` en navegador real):**
   - Abrir la charla recién creada como `SUP2` → verificar que aparece automáticamente `FirmaColectivaSelector.vue` (por `flag_equipo = true`) → probar QR + cierre Relator (Paso 2) → PDF oficial DT generado.
5. **Aislamiento:** 100% `DEV`, `QA` y archivos de ENAP 100% intactos.
