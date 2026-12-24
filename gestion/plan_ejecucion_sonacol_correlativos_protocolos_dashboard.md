# Plan de Ejecución Detallado (Spec-Driven) para Enjambre de Subagentes (`flash`)

**Proyecto:** Terracon PWA (`terracon-pwa`) & Web App (`lg-terracon-main`) + Backend QA (`lean-services-qa` / `sch_leansurvey_qa`)  
**Objetivo:** Implementar los 4 puntos validados por **Carolina Labraña** (Encargada de Control y Gestión de Proyectos, Contrato **Sonacol - Mantención de Servidumbre**, `id_proyecto = 1`):
1. **Correlativos Oficiales Independientes por Contrato:** Protocolos Sonacol (continuando desde **`N° 173`** de Octubre) y Partes de Producción Diaria PPD (anclado en **`N° 835`** al `25-11-2026`).
2. **Eliminación de `"Fechas Plan"` en Protocolos:** Dejar únicamente **`Fecha de Ejecución`** en el visor PDF oficial (`verSurveyPrint.vue`) y en el encabezado de ejecución (`InspeccionBHP.vue`).
3. **Selector Directo de los 3 Protocolos de Sonacol en PWA (`CensoBHP.vue`):** Excluir `Calicatas` genérico (`id_template = 10`) para Sonacol, dejando únicamente los 3 protocolos reales del contrato (`175 Recepción Insumos - (03) Calicata`, `176 PROTOCOLO DE RECEPCION DE INSUMOS`, `178 PROTOCOLO MAQUINARIA`), con el selector **`Protocolo` habilitado de inmediato** y auto-llenado de `Familia` y `Área`.
4. **Auto-Carga y Rango de Fechas Dinámico en `DASHBOARD CALIDAD` (`dashboardCalidad2.vue`):** Ajustar rango de fechas por defecto para cubrir siempre hasta fin del mes en curso / fecha actual, pre-seleccionar Cliente (`Sonacol`) y Proyecto (`MANTENCIÓN DE SERVIDUMBRE`) según alcance RBAC del usuario y ejecutar `filtrar()` automáticamente al montar y al cambiar filtros.

---

## Arquitectura de Ejecución en Enjambre (4 Subagentes Paralelos + 1 Fase de Despliegue)

Para máxima velocidad y cero conflictos de edición de archivos, el trabajo está particionado en **4 paquetes de trabajo ortogonales (Subagentes 1 a 4)** que no tocan los mismos archivos:

| Subagente | Rol / Alcance | Archivos / Capas Exclusivas |
| :--- | :--- | :--- |
| **Subagente 1 (`db-backend-correlativos`)** | Capa BD (`sch_leansurvey_qa`) y Endpoints Backend (`lean-services-qa`) para Correlativos `173` (Protocolos) y `835` (PPD) | PostgreSQL `sch_leansurvey_qa` (`tsrv_survey`, `tppd_diario_actividad`, vistas/triggers) y `/home/nodeadmin/proyectos/lean-services-qa/src/` (`servicios.js`, `routes/ppd.js`, `controllers/surveyController.js`) |
| **Subagente 2 (`pwa-autonomo-inspeccion`)** | UX Modal `"Registrar Protocolo"` (3 protocolos Sonacol + selección directa sin bloqueo por Familia) y Cabecera `InspeccionBHP.vue` | `src/views/CensoBHP.vue` y `src/views/InspeccionBHP.vue` |
| **Subagente 3 (`web-pdf-ppd-correlativos`)** | Visor PDF Protocolos (`verSurveyPrint.vue`), Reporte Oficial PPD (`PpdReportDocument.vue`) y Biblioteca (`gestionDocumentos.vue`) | `lg-terracon-main/src/pages/verSurveyPrint.vue`, `lg-terracon-main/src/components/PpdReportDocument.vue`, `lg-terracon-main/src/pages/gestionDocumentos.vue` |
| **Subagente 4 (`web-dashboard-calidad`)** | Auto-carga RBAC, reactividad de filtros y rango de fechas en `DASHBOARD CALIDAD` | `lg-terracon-main/src/pages/dashboardCalidad2.vue` |

---

## Especificación Técnica por Subagente

### Subagente 1: `db-backend-correlativos` (Base de Datos QA + Backend `lean-services-qa`)

#### 1.1. Columna y Trigger de `correlativo_contrato` en `tsrv_survey` (`sch_leansurvey_qa`)
1. Agregar columna `correlativo_contrato INTEGER` en `sch_leansurvey_qa.tsrv_survey` (`ALTER TABLE sch_leansurvey_qa.tsrv_survey ADD COLUMN IF NOT EXISTS correlativo_contrato INTEGER;`).
2. **Poblamiento histórico exacto para `id_proyecto = 1` (Sonacol):**
   - El último protocolo de Calidad de Octubre 2026 (`id_survey = 6127`, `id_template = 178`, `2026-10-14`) debe quedar con `correlativo_contrato = 173`.
   - Los protocolos de Calidad (`id_template IN (175, 176, 178)`) creados en Noviembre 2026 (`id_survey = 6921` y `id_survey = 6922`) deben quedar con `174` y `175` respectivamente (y si existieran protocolos previos de calidad en `id_proyecto = 1` antes de `6127`, numerarlos hacia atrás `172, 171...` según `id_survey ASC`).
3. **Trigger automático `BEFORE INSERT` en `sch_leansurvey_qa.tsrv_survey`:**
   - Crear función `sch_leansurvey_qa.fn_assign_survey_correlativo_contrato()`:
     - Si `NEW.correlativo_contrato IS NULL` y `NEW.id_proyecto = 1`:
       - `SELECT COALESCE(MAX(correlativo_contrato), 173) + 1 INTO NEW.correlativo_contrato FROM sch_leansurvey_qa.tsrv_survey WHERE id_proyecto = 1;`
     - Para otros `id_proyecto IS NOT NULL`:
       - `SELECT COALESCE(MAX(correlativo_contrato), 0) + 1 INTO NEW.correlativo_contrato FROM sch_leansurvey_qa.tsrv_survey WHERE id_proyecto = NEW.id_proyecto;`
   - Además, cuando se crea un protocolo de Sonacol (`id_template IN (175, 176, 178)`), si `body_exec` contiene `nroProtocolo: ""` (en `ProtocoloCalicata`), o en el endpoint `procesosSurveyDetail` / `procesosSurveyV3` / `flujosAprobacion`, exponer siempre `correlativo_contrato` en el SELECT.

#### 1.2. Columna y Trigger de `correlativo_contrato` en `tppd_diario_actividad` (`sch_leansurvey_qa`)
1. Agregar columna `correlativo_contrato INTEGER` en `sch_leansurvey_qa.tppd_diario_actividad` (`ALTER TABLE sch_leansurvey_qa.tppd_diario_actividad ADD COLUMN IF NOT EXISTS correlativo_contrato INTEGER;`).
2. **Poblamiento histórico exacto para `id_proyecto = 1` (Sonacol):**
   - Carolina confirmó que el parte diario del **`2026-11-25`** (`id_ppd_diario = 823`) es el **`N° 835`**.
   - Calcular la posición ordenada (`rn = ROW_NUMBER() OVER (ORDER BY fecha ASC, id_ppd_diario ASC)`) de todos los registros de `tppd_diario_actividad` donde `id_proyecto = 1`, identificar el `rn_ref` del registro `fecha = '2026-11-25'` (`rn_ref = 88`), y asignar `correlativo_contrato = 835 - (rn_ref - rn)` (de modo que `2026-11-25` sea exactamente **`835`**, `2026-11-24` sea `834`, `2026-11-23` sea `833`, ..., y cualquier registro posterior a `2026-11-25` sea `836, 837...`).
3. **Trigger automático `BEFORE INSERT` en `sch_leansurvey_qa.tppd_diario_actividad`:**
   - Crear función `sch_leansurvey_qa.fn_assign_ppd_correlativo_contrato()`:
     - Si `NEW.correlativo_contrato IS NULL` y `NEW.id_proyecto = 1`:
       - `SELECT COALESCE(MAX(correlativo_contrato), 835) + 1 INTO NEW.correlativo_contrato FROM sch_leansurvey_qa.tppd_diario_actividad WHERE id_proyecto = 1;`
     - Para otros `id_proyecto`:
       - `SELECT COALESCE(MAX(correlativo_contrato), 0) + 1 INTO NEW.correlativo_contrato FROM sch_leansurvey_qa.tppd_diario_actividad WHERE id_proyecto = NEW.id_proyecto;`
4. **Exposición en Backend (`lean-services-qa`):**
   - Verificar que `/ppd/resumen`, `/ppd/jornada` (o `/ppd/diario`), `/servicio/leanglobal/procesosSurveyDetail`, `/servicio/leanglobal/procesosSurveyV3` y `/servicio/leanglobal/flujosAprobacion` incluyan `correlativo_contrato` en sus proyecciones SQL (o vistas `vw_procesosSurvey`), y reiniciar `pm2 reload lean-services-qa`.

---

### Subagente 2: `pwa-autonomo-inspeccion` (`src/views/CensoBHP.vue` y `src/views/InspeccionBHP.vue`)

#### 2.1. En `src/views/CensoBHP.vue` (Modal `"Registrar Protocolo"` y Tarjetas):
1. **Filtrado de los 3 Protocolos Exclusivos de Sonacol:**
   - En `templatesAutonomosFiltrados`, cuando el cliente seleccionado (`formProtocolo.id_empresa_cliente`) sea **Sonacol** (o cuando el usuario logueado pertenezca a `id_proyecto = 1` / cliente `Sonacol`):
     - Excluir las plantillas de `(ENAP)` **Y** excluir `id_template === 10` (`Calicatas` genérico de otro contrato), dejando para Calidad en Sonacol únicamente:
       - `id_template = 175` (`Recepción Insumos - (03) Calicata`)
       - `id_template = 176` (`PROTOCOLO DE RECEPCION DE INSUMOS`)
       - `id_template = 178` (`PROTOCOLO MAQUINARIA`)
2. **Habilitación Directa del Selector `"Protocolo"` (Sin bloqueo por `"Familia"`):**
   - En el `<v-select v-model="formProtocolo.id_template" label="Protocolo">`:
     - Cambiar `:disabled="!formProtocolo.id_tipo_srv"` por `:disabled="false"` (o `:disabled="loadingCatalogoProtocolo"`).
     - En `protocolosOptions`:
       - Si `formProtocolo.id_tipo_srv` está seleccionado, filtrar por `id_tipo_srv`.
       - Si `formProtocolo.id_tipo_srv` **NO** está seleccionado (`null`), devolver todos los protocolos de `templatesAutonomosFiltrados` (filtrados por `formProtocolo.id_area` si está seleccionado).
     - En el `watch(() => formProtocolo.id_template, async (idTemplate) => ...)`:
       - Cuando el usuario elige un `idTemplate`, buscar la plantilla `tpl` en `templatesAutonomosFiltrados.value` y **auto-asignar** `formProtocolo.id_area = Number(tpl.id_area)` y `formProtocolo.id_tipo_srv = Number(tpl.id_tipo_srv)` sin borrar `formProtocolo.id_template`!
       - Ajustar los `watch` de `formProtocolo.id_area` y `formProtocolo.id_tipo_srv` para que **solo** limpien `formProtocolo.id_template` si el `id_template` actual ya no pertenece al nuevo `id_area` o `id_tipo_srv` seleccionado.
   - Además, al abrir el modal (`cargarCatalogosModalProtocolo`), si el usuario pertenece a Sonacol (`id_proyecto = 1`), pre-seleccionar automáticamente `formProtocolo.id_area = 1` (`Calidad`) además de `Cliente: Sonacol` y `Proyecto: MANTENCIÓN DE SERVIDUMBRE`.
3. **Visualización del Correlativo en Tarjetas de `CensoBHP.vue`:**
   - Donde hoy se muestra `(Id {{ item.id_survey }})`, mostrar `(N° {{ item.correlativo_contrato || item.id_survey }})`.

#### 2.2. En `src/views/InspeccionBHP.vue` (Encabezado de Ejecución):
1. En las líneas 87–96 de `src/views/InspeccionBHP.vue`:
   - Mostrar `<strong>N° Protocolo:</strong> {{ survey.correlativo_contrato || survey.id_survey }}<br />` en lugar de `Id Documento`.
   - **Ocultar la línea `<strong>Fechas Plan:</strong> ...`** y reemplazar `<strong>Fechas Real:</strong>` por:
     `<strong>Fecha de Ejecución:</strong> {{ survey.fecha_real_ini ?? survey.fecha_plan_ini ?? '---' }}`
2. Si el protocolo es `ProtocoloCalicata` (`id_template === 175`) y su `attr.default.nroProtocolo` viene vacío `""`, pre-poblar `attr.default.nroProtocolo = String(survey.correlativo_contrato || '')`.

---

### Subagente 3: `web-pdf-ppd-correlativos` (`verSurveyPrint.vue`, `PpdReportDocument.vue`, `gestionDocumentos.vue`)

#### 3.1. En `lg-terracon-main/src/pages/verSurveyPrint.vue` (Visor Oficial PDF Protocolos):
1. En la tabla **"Datos Generales del Protocolo"** (líneas 55–85):
   - Cambiar la fila `Id Documento:` por:
     ```html
     <tr>
       <td><strong>N° Protocolo:</strong></td>
       <td>{{ surveyDetailStore.surveyDetail[0]?.correlativo_contrato || surveyDetailStore.surveyDetail[0]?.id_survey || '' }}</td>
     </tr>
     ```
   - **Eliminar la fila `Fechas Plan:`** (líneas 71–77).
   - Cambiar la fila `Fechas Real:` por **`Fecha de Ejecución:`**:
     ```html
     <tr>
       <td><strong>Fecha de Ejecución:</strong></td>
       <td>
         {{
           formatDate(surveyDetailStore.surveyDetail[0]?.fecha_real_ini || surveyDetailStore.surveyDetail[0]?.fecha_plan_ini)
         }}
         <template v-if="surveyDetailStore.surveyDetail[0]?.fecha_ejec_fin && formatDate(surveyDetailStore.surveyDetail[0]?.fecha_ejec_fin) !== formatDate(surveyDetailStore.surveyDetail[0]?.fecha_real_ini || surveyDetailStore.surveyDetail[0]?.fecha_plan_ini)">
           - {{ formatDate(surveyDetailStore.surveyDetail[0]?.fecha_ejec_fin) }}
         </template>
       </td>
     </tr>
     ```
2. En la sección `ProtocoloCalicata` dentro de `verSurveyPrint.vue` (si muestra `N° Protocolo` desde `nroProtocolo`), usar `calicataData.nroProtocolo || surveyDetailStore.surveyDetail[0]?.correlativo_contrato || surveyDetailStore.surveyDetail[0]?.id_survey`.

#### 3.2. En `lg-terracon-main/src/components/PpdReportDocument.vue` (Visor Oficial PDF Parte Diario):
1. En los encabezados `v1` y `v2` (líneas 70–220) y en el bloque de folio:
   - Resolver el correlativo oficial del contrato:
     `const folioCorrelativoPpd = computed(() => ppdDiarioData.value?.correlativo_contrato || reportSurveyData.value?.correlativo_contrato || props.surveyId || '—')`
   - Mostrar explícitamente en la grilla superior de metadatos (derecha, junto a Código / Fecha) y en el timbre/folio:
     `<strong>N° Parte Diario:</strong> {{ folioCorrelativoPpd }}` (y donde decía `#PPD-${surveyId}`, mostrar `N° ${folioCorrelativoPpd}`).

#### 3.3. En `lg-terracon-main/src/pages/gestionDocumentos.vue` (Biblioteca Documental y Bandeja de Firmas):
1. En las filas de `Partes de Producción Diaria (PPD)` dentro de `treeRows`:
   - Incluir el número correlativo del parte diario en el nombre del documento:
     `Parte de Producción Diaria N° ${item.correlativo_contrato || item.id_ppd_diario} - ${dateDisplay}`.
2. En las filas de protocolos de `treeRows` y en la tabla de `Firma de Documentos`:
   - Mostrar `N° ${f.correlativo_contrato || f.id_survey}` para que Carolina y Alejandro identifiquen cada protocolo por su correlativo de contrato (`173, 174, 175...`).

---

### Subagente 4: `web-dashboard-calidad` (`lg-terracon-main/src/pages/dashboardCalidad2.vue`)

1. **Rango de Fechas Dinámico Completo:**
   - Actualmente `dashboardCalidad2.vue` (líneas 425–436) usa `-15 días` a `+15 días` (o quedaba corto cuando se consultaba el mes).
   - Ajustar el rango inicial por defecto para que:
     - `fechaDesde` / `fechaDesdeSeleccionada`: primer día de hace 3 meses (o inicio del semestre actual, ej. `90 días atrás`), de modo que incluya todos los protocolos de Octubre y Noviembre.
     - `fechaHasta` / `fechaHastaSeleccionada`: último día del mes en curso (o `+30 días` desde hoy), asegurando que cualquier protocolo creado hoy o esta semana esté siempre dentro del rango.
2. **Pre-selección RBAC por Contrato y Auto-Filtro Reactivo:**
   - Al montar `dashboardCalidad2.vue`, consultar `/servicio/leanglobal/obtenerProyectoUser`.
   - Si el usuario en sesión tiene proyectos asignados en `obtenerProyectoUser` (como Carolina Labraña `id_user = 128` o Alejandro Marchant `id_user = 121` en `id_proyecto = 1`, `Sonacol / MANTENCIÓN DE SERVIDUMBRE`):
     - Pre-seleccionar automáticamente `clienteSeleccionado.value = 1` (`Sonacol`) y `proyectoSeleccionado.value = 1` (`MANTENCIÓN DE SERVIDUMBRE`), asignando también `cliente.value = 1` y `proyecto.value = 1`.
   - Agregar un `watch([fechaDesdeSeleccionada, fechaHastaSeleccionada, proyectoSeleccionado], () => { filtrar() })` para que al cambiar fechas o proyecto, el dashboard (`GrupoIndicador`, `Mapa`, `VerInspecciones`, `Highcharts`) se actualice automáticamente sin requerir clic manual en `FILTRAR`.

---

### Fase Final: Compilación y Despliegue Oficial a QA (Coordinador)
Una vez que los 4 subagentes completen y reporten sus cambios verificados:
- Ejecutar el pipeline oficial de despliegue:
  ```bash
  node lg-terracon-main/scripts/deploy_environments.mjs qa "Correlativos por contrato Sonacol (Protocolos 173 y PPD 835), Fecha de Ejecucion en PDF, 3 protocolos directos en PWA y auto-carga Dashboard Calidad"
  ```
