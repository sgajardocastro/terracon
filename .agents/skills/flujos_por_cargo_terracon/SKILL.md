---
name: flujos_por_cargo_terracon
description: Especificación técnica y estándar de flujos de aprobación por cargos organizacionales y firma in-situ FES exclusivo para Terracon PWA y Web App.
---

# 🛡️ Estándar de Flujos de Aprobación por Cargos y Firma In-Situ (Terracon)

Este documento define la especificación técnica oficial, modelo de datos y ciclo de vida para el manejo de **Flujos de Aprobación basados en Cargos Organizacionales (`flag_cargo = true`)** y la experiencia de **Firma In-Situ FES**, exclusivo para el proyecto **Terracon** (PWA y Web App).

---

## 1. Modelo de Datos y Columnas (`flag_cargo`)

Para permitir que los pasos de aprobación se asignen y ejecuten según el cargo formal de la persona en la empresa (ej: *Inspector de Terreno*, *Encargado de Control y Gestión*, *Administrador de Contrato*) y no sólo por un rol genérico del sistema, se implementa la siguiente estructura:

### A. Capa de Base de Datos (PostgreSQL)

| Tabla | Columna | Tipo | Descripción |
| :--- | :--- | :---: | :--- |
| `tsrv_templates` | `flag_cargo` | `BOOLEAN` | Flag en la plantilla de survey que indica que opera bajo flujos por cargo. |
| `tflw_templates` | `flag_cargo` | `BOOLEAN` | Flag en la cabecera del template de flujo (ej: Flow 12). |
| `tflw_template_steps` | `cargo` | `VARCHAR(150)` | Nombre textual exacto del cargo requerido para el paso (ej: `'Inspector de Terreno'`). |
| `tflw_flows` | `flag_cargo` | `BOOLEAN` | Se hereda al instanciar el flujo activo vinculado a una inspección (`id_survey`). |
| `tflw_flow_steps` | `cargo` | `VARCHAR(150)` | Copiado automáticamente desde `tflw_template_steps` al crear el survey vía `POST /api/survey`. |
| `tsec_users` | `json_data->>'cargo'` | `TEXT` | Cargo formal del usuario registrado en el sistema. |

---

## 2. Flujo Oficial Calicatas y Maquinarias (Flow 12)

El **Flujo 12** (`FES QLTY CALICATAS-MAQUINARIAS`) gobierna los protocolos de movimiento de tierras y equipos en Terracon (Templates **10**, **178** y **186**):

```mermaid
graph LR
    A[Paso 1: Inspector de Terreno] -->|Ejecución| B[Paso 2: Encargado de Control y Gestión de Proyectos]
    B -->|Revisión| C[Paso 3: Administrador de Contrato]
    C -->|Verificación / Cierre| D((Flujo Finalizado))
```

### Detalle de Pasos:
1. **Paso 1 (`flow_tmpl_step_orden = 1`):**
   * **Nombre:** `Inspector de Terreno`
   * **Cargo Requerido:** `Inspector de Terreno`
   * **Fase:** `EJEC` (`flag_flow_fin = false`)
2. **Paso 2 (`flow_tmpl_step_orden = 2`):**
   * **Nombre:** `Encargado de Control y Gestión de Proyectos`
   * **Cargo Requerido:** `Encargado de Control y Gestión de Proyectos`
   * **Fase:** `REV` (`flag_flow_fin = false`)
3. **Paso 3 (`flow_tmpl_step_orden = 3`):**
   * **Nombre:** `Administrador de Contrato`
   * **Cargo Requerido:** `Administrador de Contrato`
   * **Fase:** `VER` (`flag_flow_fin = true` - Fin de flujo)

---

## 3. Comportamiento en la Web App (`CrearInspeccion.vue`)

### A. Modal de Asignación Completa
1. **Filtrado Estricto por Cargo:**
   * Si `step.flag_cargo === true` o el template lo define, la función `usuariosPorPaso(step)` filtra la lista de usuarios evaluando:
     ```javascript
     const cargoEsperado = normalizeText(step.cargo)
     return usuarios.filter(u => normalizeText(u.cargo || u.json_data?.cargo) === cargoEsperado)
     ```
2. **Etiquetado Dinámico:**
   * En el formulario modal, el selector del primer paso se titula dinámicamente como:
     `Usuario (Inspector de Terreno)` en lugar de `Usuario Ejecutor` genérico.

### B. Consulta de Flujos de Aprobación (`servicios.js`)
* En el endpoint `/servicio/leanglobal/flujosAprobacion`, se utiliza **`LEFT JOIN tsec_users us ON ts.id_user = us.id_user`**.
* **Motivo Crítico:** Las encuestas recién programadas o en estado `Pre Creado` tienen `id_user = NULL`. El uso de `INNER JOIN` borraba la fila completa e impedía que el modal cargara los pasos del flujo.

---

## 4. UX de Firma In-Situ FES en PWA (`InspeccionBHP.vue`)

Para eliminar la fricción de tener que cerrar el survey e ir a la bandeja de pendientes a buscar el documento, se aplica el patrón de **Firma In-Situ**:

```mermaid
graph TD
    A[Usuario completa campos en PWA] --> B[Clic en 'Terminar y Pasar a Flujo']
    B --> C[Backend guarda y exporta PDF]
    C --> D[PWA carga flujo y abre FirmaDialog in-situ]
    D --> E[Usuario ingresa PIN FES de 4 dígitos]
    E --> F[Firma estampada -> Avanza a Paso 2 -> Redirige a /censo]
```

### Reglas de Implementación en PWA:
1. **Reutilización 100%:** Se instancia directamente [`FirmaDialog.vue`](file:///d:/SGajardo\Google%20Drive\Antigravity\terracon-pwa\src\components\FirmaDialog.vue) dentro del `<template>` de `InspeccionBHP.vue`.
2. **Disparador:** Tras invocar `terminarSurveyYExportar(idSurvey)`, se llama a `cargarYMostrarFirmaInSitu(idSurvey)`:
   * Consulta `/servicio/leanglobal/flujosAprobacion` y `flujosAprobacionSteps`.
   * Resuelve el nombre del documento PDF generado (`step.name_doc_interno_in` / `out`).
   * Asigna `pdfUrlFirma.value` y `detalleCrearFirma.value` abriendo `dialogFirma.value = true`.
3. **Cierre Automático:** Al completarse la firma (`@firmado`), el evento `onFirmadoInSitu` cierra el diálogo y navega de forma limpia a `/censo`.

---

## 5. Protocolo de Despliegue Exclusivo (Aislamiento)

Al aplicar cambios específicos a la PWA o a la Web App, se deben usar obligatoriamente los flags desacoplados del pipeline oficial:

* **Solo PWA:**
  ```bash
  node lg-terracon-main/scripts/deploy_environments.mjs [qa|dev] "Mensaje descriptivo" --pwa-only
  ```
* **Solo Web App:**
  ```bash
  node lg-terracon-main/scripts/deploy_environments.mjs [qa|dev] "Mensaje descriptivo" --web-only
  ```

---

## 6. Registro Autónomo de Protocolos en PWA (`flag_autonomo = true`)

El módulo "Registrar Protocolo" en la PWA (`CensoBHP.vue`) permite al inspector en terreno iniciar un protocolo en frío de forma autónoma. Esta funcionalidad está estrictamente gobernada por las siguientes reglas **Spec-Driven**:

### A. Filtrado Jerárquico Estricto
1. **Regla de Oro (`flag_autonomo = true`):**
   * Única y exclusivamente se pueden listar e iniciar plantillas que tengan `tsrv_templates.flag_autonomo = true` en la base de datos.
2. **Familias Desplegadas:**
   * El selector de **Familia** (`tsrv_tipo_template`) solo debe mostrar aquellas familias que contienen al menos un template con `flag_autonomo = true` perteneciente al Área seleccionada.
3. **Áreas Desplegadas:**
   * El selector de **Área** (`tpar_area`) solo debe mostrar aquellas áreas que contienen familias con templates `flag_autonomo = true`.
4. **Endpoint Oficial de Catálogo Autónomo:**
   * `/servicio/leanglobal/obtenerTemplatesAutonomos`
   * Query: `SELECT t.*, tt.name_tipo_srv, ar.id_area, ar.name_area FROM tsrv_templates t JOIN tsrv_tipo_template tt ON t.id_tipo_srv = tt.id_tipo_srv JOIN tpar_area ar ON tt.id_area = ar.id_area WHERE t.flag_autonomo = true ORDER BY ar.name_area, tt.name_tipo_srv, t.name_template_srv`

### B. Asignación de Flujo en el Modal
1. **Paso 1 (Ejecutor):**
   * Siempre se asigna de forma automática al usuario autenticado en sesión (`id_user = currentUserId`).
   * Se renderiza como campo informativo de solo lectura: `Paso 1: Inspector de Terreno (Cargo: Inspector de Terreno) -> [Nombre Usuario] (Tú)`.
2. **Pasos Siguientes (Paso 2 en adelante):**
   * Se consultan dinámicamente mediante `/servicio/leanglobal/obtenerFlujoTemplateSteps?id_flow_tmpl=...`.
   * Se renderiza un `v-select` para cada paso revisor/aprobador del flujo.
   * Si el paso requiere cargo (`step.flag_cargo` o `step.cargo`), el combo filtra a los usuarios evaluando `normalize(u.cargo) === normalize(step.cargo)`.

### C. Clientes y Proyectos
1. **Filtro de Empresas Contratistas:**
   * El selector de **Cliente** solo lista clientes mandantes/operacionales (`flag_externo !== true`), excluyendo empresas contratistas de conexión externa.
2. **Cascada de Proyectos:**
   * Al elegir Cliente, se invoca `/servicio/leanglobal/obtenerProyectos?id_empresa_cliente=...` para listar únicamente los proyectos asociados a dicho cliente.

### D. Creación y Ejecución Inmediata
* Al pulsar **"Registrar y Ejecutar"**:
  1. Ejecuta `POST /api/survey` con el payload del survey en estado `Creado`.
  2. Asigna los usuarios elegidos en `tflw_flow_steps` mediante `PUT /survey/UpdUserFlow`.
  3. Redirige inmediatamente a `/inspeccion?idInspeccion={idSurvey}` para iniciar la ejecución en terreno.

---

## 7. Aislamiento RBAC por Contrato en Biblioteca Documental y Firma de Documentos (`gestionDocumentos.vue`)

Para garantizar que los usuarios operacionales asignados a un contrato específico (ej. *Sonacol / Mantención de Servidumbre*) visualicen y firmen únicamente la documentación de su contrato sin exposición cruzada a otros clientes o proyectos:

### A. Alcance de Proyectos RBAC (`allowedProjectIds`)
1. **Resolución de Alcance:**
   * Se consulta `/servicio/leanglobal/obtenerProyectoUser` (respaldado por `userDetailStore.userDetail.proyectsIds` y `localStorage.getItem('proyectsIds')`) para obtener los `id_proyecto` asignados al `id_user` en sesión.
   * Solo los usuarios con roles corporativos transversales (`GRAL_*`: IDs `[38, 39, 40, 41, 42, 43]` o `*_GCIA`: IDs `[18, 24, 30, 36, 42]`) tienen visión global multi-proyecto. Los roles funcionales de ámbito (`QLTY_*`, `AVAN_*`, `SECU_*`, `MEAM_*`, `JTRR`, `ADCO`) operan estrictamente acotados a sus `allowedProjectIds`.
2. **Comportamiento en Vista Administrador (Biblioteca Documental):**
   * Los selectores de **Proyectos** y **Clientes** se filtran automáticamente para contener únicamente los proyectos incluidos en `allowedProjectIds` y sus respectivos clientes mandantes (`id_empresa_cliente`).
   * Si el usuario operacional tiene un único cliente y/o un único proyecto asignado, la vista **preselecciona automáticamente** dicho cliente y proyecto al iniciar y auto-expande sus nodos en el árbol (`expandedNodes`), mostrando directamente los expedientes del contrato sin requerir filtros manuales.
   * El árbol `treeRows` filtra `baseFlujos`, `informesEstadosSST` y `ppdResumenSonacol` contra `allowedProjectIds`.

### B. Aislamiento Estricto en Pestaña "Firma de Documentos" (`flujosDocumentos`)
1. **Filtro Obligatorio por Proyecto del Flujo:**
   * Si el usuario está acotado por RBAC (`!isGlobalViewer`), todo flujo cuyo `Number(flujo.id_proyecto)` no pertenezca a `allowedProjectIds` queda excluido de `flujosDocumentos`.
2. **Validación Estricta del Paso Pendiente (`isStepForCurrentUser(det, flujo)`):**
   * **Paso nominal (`!det.flag_equipo` y `det.id_user != null`):** Solo es visible si `Number(det.id_user) === currentUserId`.
   * **Paso de equipo (`det.flag_equipo === true`):** Solo es visible si `currentUserId` figura como miembro activo del equipo (`Number(m.id_equipo_proyecto) === Number(det.id_user)`) para ese `id_proyecto` en `equiposProyectosMiembros`.
   * **Paso por rol sin usuario nominal (`det.id_user == null || det.id_user === ''`):** Solo es visible si el proyecto del flujo pertenece explícitamente a los proyectos asignados al usuario (`userAssignedProjectIds.includes(Number(flujo.id_proyecto))`) y el usuario posee el `id_rol` requerido en dicho proyecto.

---

## 8. Correlativos Oficiales por Contrato, Selector Directo de Protocolos Autónomos Sonacol, Fecha de Ejecución y Dashboard Calidad

### A. Correlativos Oficiales Independientes por Contrato (`Sonacol / Mantención de Servidumbre`, `id_proyecto = 1`)
1. **Separación entre ID Global (`id_survey` / `id_ppd_diario`) y Correlativo de Contrato (`correlativo_contrato`):**
   * `id_survey` e `id_ppd_diario` son llaves primarias globales a nivel empresa.
   * Cada contrato/proyecto mantiene su propio correlativo operacional (`correlativo_contrato INTEGER`):
     * **Protocolos de Calidad Sonacol (`tsrv_survey`, `id_proyecto = 1`, `id_template IN (175, 176, 178)`):**
       * El último protocolo aprobado en Octubre 2026 (`id_survey = 6127`, `2026-10-14`) queda fijado con **`correlativo_contrato = 173`**.
       * Los protocolos generados desde Noviembre 2026 en adelante (`id_survey = 6921` -> `174`, `id_survey = 6922` -> `175`, y todo nuevo `POST /api/survey` para `id_proyecto = 1`) reciben automáticamente `COALESCE(MAX(correlativo_contrato), 173) + 1`.
     * **Partes de Producción Diaria Sonacol (`tppd_diario_actividad`, `id_proyecto = 1`):**
       * El parte diario de la jornada **`2026-11-25`** (`id_ppd_diario = 823`) queda fijado exactamente con **`correlativo_contrato = 835`**.
       * Las jornadas anteriores se numeran correlativamente hacia atrás (`834, 833...`) según orden cronológico (`fecha ASC, id_ppd_diario ASC`), y toda nueva jornada posterior a `2026-11-25` recibe automáticamente `COALESCE(MAX(correlativo_contrato), 835) + 1` (`836, 837...`).
2. **Visualización Obligatoria del Correlativo:**
   * En [`verSurveyPrint.vue`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/verSurveyPrint.vue): En la tabla *"Datos Generales del Protocolo"*, mostrar **`N° Protocolo:`** con el valor `correlativo_contrato` (con fallback a `id_survey` para contratos sin correlativo propio).
   * En [`CensoBHP.vue`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/src/views/CensoBHP.vue) e [`InspeccionBHP.vue`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/src/views/InspeccionBHP.vue): Mostrar `N° Protocolo: {correlativo_contrato}` cuando exista.
   * En [`PpdReportDocument.vue`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/PpdReportDocument.vue) y [`gestionDocumentos.vue`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/gestionDocumentos.vue): Mostrar el **`N° Parte Diario / Folio`** con `correlativo_contrato` (ej. `N° 835`).

### B. Reemplazo de `"Fechas Plan"` por `"Fecha de Ejecución"` en Protocolos
1. En [`verSurveyPrint.vue`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/verSurveyPrint.vue) (tabla *"Datos Generales del Protocolo"*) y en [`InspeccionBHP.vue`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/src/views/InspeccionBHP.vue):
   * Se elimina/oculta la fila **`Fechas Plan:`** para evitar confusión en protocolos ejecutados en terreno.
   * Se reemplaza la etiqueta **`Fechas Real:`** por **`Fecha de Ejecución:`**, mostrando la fecha efectiva de ejecución (`fecha_real_ini` / `fecha_ejec_fin`, o `fecha_plan_ini` si aún está en creación).

### C. Catálogo Exclusivo de 3 Protocolos Autónomos Sonacol y Selección Directa sin Bloqueo por Familia (`CensoBHP.vue`)
1. **Exclusión del template genérico `Calicatas` (`id_template = 10`):**
   * El protocolo `Calicatas` (`id_template = 10`, `TPI-xxx-PRT-REC`) pertenece a otro contrato. Para el contrato **Sonacol (`id_empresa_cliente = 1` / `id_proyecto = 1`)**, el protocolo oficial de calicatas es exclusivamente **`Recepción Insumos - (03) Calicata`** (`id_template = 175`, `TPI-CTG-PRT-000-Rev.0`).
   * Por tanto, para usuarios del cliente **Sonacol**, el catálogo autónomo lista **únicamente 3 protocolos**:
     1. `PROTOCOLO DE RECEPCION DE INSUMOS` (`id_template = 176`, Familia: *Obras Civiles*)
     2. `Recepción Insumos - (03) Calicata` (`id_template = 175`, Familia: *Movimiento de tierras*)
     3. `PROTOCOLO MAQUINARIA` (`id_template = 178`, Familia: *Obras Civiles*)
2. **Selector `"Protocolo"` Habilitado Directamente (Auto-llenado de Familia):**
   * En el modal **"Registrar Protocolo"** de [`CensoBHP.vue`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/src/views/CensoBHP.vue), el campo **`Protocolo` NO debe estar deshabilitado (`:disabled="false"`)** esperando que el supervisor elija primero `"Familia"`.
   * Si el supervisor abre directamente el selector **`Protocolo`**, ve los 3 protocolos disponibles para su Área/Contrato; al seleccionar cualquiera de ellos, el sistema **auto-asigna automáticamente** `formProtocolo.id_area` (`1 - Calidad`) y `formProtocolo.id_tipo_srv` (*Obras Civiles* o *Movimiento de tierras* según corresponda a la plantilla elegida).

### D. Auto-Carga y Rango de Fechas Dinámico en `DASHBOARD CALIDAD` (`dashboardCalidad2.vue`)
1. **Rango de Fechas por Defecto:**
   * En [`dashboardCalidad2.vue`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/dashboardCalidad2.vue), `fechaDesde` / `fechaDesdeSeleccionada` debe cubrir desde el inicio del trimestre/año o últimos 90 días, y `fechaHasta` / `fechaHastaSeleccionada` debe cubrir hasta el cierre del mes en curso (o `+30 días`), evitando que protocolos creados en los últimos días queden fuera del filtro.
2. **Pre-selección RBAC por Contrato y Auto-Filtro:**
   * Al montar `dashboardCalidad2.vue`, se consulta `/servicio/leanglobal/obtenerProyectoUser` para identificar los proyectos asignados al usuario en sesión.
   * Si el usuario operacional pertenece a un contrato (ej. Carolina Labraña en `Sonacol / MANTENCIÓN DE SERVIDUMBRE`), se pre-selecciona automáticamente `clienteSeleccionado` (`Sonacol`) y `proyectoSeleccionado` (`MANTENCIÓN DE SERVIDUMBRE`), y se invoca `filtrar()` de forma automática (así como en un `watch` reactivo al cambiar fechas, cliente o proyecto) para que los indicadores (`GrupoIndicador` / `Indicador.vue`), la tabla (`VerInspecciones.vue`) y el mapa (`Mapa.vue`) muestren los datos inmediatamente al entrar.


