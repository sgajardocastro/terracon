# Patrón de Diseño y Prompt Técnico: Ciclo de Vida de Informes (Generación PDF, FES, Cierre y Reapertura)

Este prompt técnico documenta el patrón arquitectónico estándar para implementar el ciclo de vida de cualquier informe dentro de la plataforma (edición, bloqueo, firma FES, almacenamiento físico, cierre y reapertura), desacoplado de la lógica de negocio específica.

---

## 1. MODELO DE DATOS GENÉRICO (PostgreSQL DDL)

Cualquier tabla de informes que desee adoptar este patrón debe contar, al menos, con las siguientes columnas de estado y control:

```sql
CREATE TABLE sch_leansurvey.<TABLA_INFORMES> (
    id_informe uuid DEFAULT gen_random_uuid() NOT NULL,
    id_empresa integer NOT NULL,
    id_proyecto integer NOT NULL,
    id_periodo character varying(20) NOT NULL,            -- Ej: 'Julio 2025'
    tipo_informe character varying(50) NOT NULL,          -- Identificador del tipo (SST, AUDITORIA, etc.)
    estado character varying(20) DEFAULT 'borrador'::character varying,   -- 'borrador' (Editable) o 'TERMINADO' (Solo Lectura)
    fecha_creacion timestamp with time zone DEFAULT now(),
    fecha_finalizacion timestamp with time zone,          -- Timestamp del momento exacto del cierre por firma
    creado_por uuid,
    url_pdf text,                                         -- Ruta lógica del PDF generado (Ej: /archivo/carpeta/UUID.pdf)
    data_json jsonb DEFAULT '{}'::jsonb,                  -- Snapshot serializado de todas las tablas y KPIs del formulario al cerrar
    CONSTRAINT pk_<TABLA_INFORMES> PRIMARY KEY (id_informe),
    CONSTRAINT uq_<TABLA_INFORMES>_proyecto_periodo_tipo UNIQUE (id_proyecto, id_periodo, tipo_informe)
);
```

---

## 2. DIAGRAMA DE SECUENCIA DE ARQUITECTURA

```mermaid
sequenceDiagram
    participant FE as Frontend (Vue 3 / Vuetify)
    participant BE as Backend (Node.js/Express)
    participant DB as PostgreSQL
    participant TSA as Servidor TSA (RFC 3161)

    Note over FE: Estado: 'borrador' (Formulario Habilitado)
    FE->>FE: Usuario rellena o modifica inputs del formulario

    Note over FE: Cierre del Informe
    FE->>FE: Click en "Generar Informe"
    FE->>BE: 1. POST /api/informes/guardar-datos (Persistencia previa)
    BE->>DB: Guarda valores de KPIs y registros en BD
    FE->>FE: Compila HTML de impresión del reporte
    FE->>BE: 2. POST /api/informes/generate-pdf-html/:id_informe { htmlContent }
    BE->>BE: Puppeteer genera PDF, lo escribe en volumen de archivos y registra en tfmg_file
    BE-->>FE: Retorna { url_pdf }
    FE->>FE: Abre modal de Firma Dialog (con visor PDF e input de clave FES)
    FE->>FE: Usuario ingresa PIN FES (hasheado con SHA-256 en cliente)
    FE->>BE: 3. POST /api/signature { pass_fes, id_doc, ... }
    BE->>DB: Autentica contra credenciales de usuario
    BE->>BE: pdf-lib añade visualmente el pie de verificación y cuadro de firma
    BE->>TSA: Genera y estampa firma criptográfica RFC 3161
    TSA-->>BE: Retorna token TSA
    BE->>DB: Registra firma en tfes_signatures
    BE-->>FE: Retorna firma exitosa
    FE->>BE: 4. POST /api/informes/actualizar/:id_informe { estado: 'TERMINADO', data_json }
    BE->>DB: UPDATE <TABLA_INFORMES> SET estado = 'TERMINADO', data_json = ..., url_pdf = ...
    BE-->>FE: Retorna informe actualizado
    FE->>FE: Setea estado local a 'TERMINADO' (Inputs bloqueados)
    FE->>FE: dispatchEvent('report-status-updated') -> Navegación recarga candados

    Note over FE: Reapertura del Informe
    FE->>FE: Click en "Abrir para Editar" (Reabrir)
    FE->>FE: confirm("¿Habilitar edición?")
    FE->>BE: 5. POST /api/informes/actualizar/:id_informe { estado: 'borrador' }
    BE->>DB: UPDATE <TABLA_INFORMES> SET estado = 'borrador'
    BE-->>FE: Retorna informe actualizado
    FE->>FE: Setea urlStoredPdf = null, estado local = 'borrador' (Inputs editables)
    FE->>FE: dispatchEvent('report-status-updated') -> Sidebar remueve candado
```

---

### 3. IMPLEMENTACIÓN EN BACKEND (Node.js / Express)

#### A. Definición de Rutas (`reportRoutes.js`)
```javascript
const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");

// Endpoint genérico de actualización de columnas del informe (Reapertura / Cierre)
router.post("/actualizar/:id_reporte", reportController.updateReport);

// Endpoint para compilar el HTML recibido a archivo PDF en disco
router.post("/generate-pdf-html/:id_reporte", reportController.savePDFFromHtml);

module.exports = router;
```

#### B. Controlador de Informes (`reportController.js`)
```javascript
const pool = require("../config/postgresPool");
const { generarPDFDesdeHtml } = require("../services/exportService");
const archivoController = require("./archivoController");

/**
 * Actualización parametrizada de columnas de la tabla de informes.
 * Usada para pasar a 'TERMINADO' con data_json, o volver a 'borrador'.
 */
const updateReport = async (req, res) => {
    const { id_reporte } = req.params;
    const data = req.body; // Recibe { estado, data_json, etc. }
    try {
        const fields = Object.keys(data).map((key, i) => `${key} = $${i + 1}`).join(", ");
        const values = Object.values(data);
        const query = `
            UPDATE sch_leansurvey.<TABLA_INFORMES>
            SET ${fields} 
            WHERE id_informe = $${values.length + 1} 
            RETURNING *
        `;
        const result = await pool.query(query, [...values, id_reporte]);
        res.json(result.rows[0]);
    } catch (error) {
        console.error("Error en updateReport:", error.message);
        res.status(500).json({ error: "Error al actualizar las columnas del informe." });
    }
};

/**
 * Genera el PDF mediante Puppeteer, escribe el archivo en disco,
 * crea el registro en tfmg_file, y asocia la url_pdf al informe.
 */
const savePDFFromHtml = async (req, res) => {
    const { id_reporte } = req.params;
    const { htmlContent } = req.body;

    try {
        // 1. Obtener datos del informe
        const query = `SELECT * FROM sch_leansurvey.<TABLA_INFORMES> WHERE id_informe = $1`;
        const reportRes = await pool.query(query, [id_reporte]);

        if (reportRes.rows.length === 0) {
            return res.status(404).json({ error: "Informe no encontrado en el sistema." });
        }
        const report = reportRes.rows[0];

        // 2. Definición de carpetas y nomenclatura física
        const folderName = report.tipo_informe.toLowerCase() + "_informes";
        const path_base = `/u05/LeanDocs/${folderName}/`;
        const fileName = `${report.tipo_informe}_${id_reporte.substring(0, 8)}_${Date.now()}.pdf`;

        // 3. Generar PDF temporal (con Puppeteer)
        const tempPath = await generarPDFDesdeHtml(htmlContent, fileName);

        // 4. Copiar y registrar archivo en BD común (tfmg_file)
        const archivoId = await archivoController.guardarArchivoDesdeRuta({
            filePath: tempPath,
            tipo_doc: `INFORME_${report.tipo_informe}`,
            mimetype: "application/pdf",
            path_doc: path_base,
            id_user: 1, 
            estado: "ACTIVO"
        });

        // 5. Vincular el archivo firmado al informe
        const url_pdf = `/archivo/${folderName}/${archivoId.name_doc_interno}`;
        await pool.query(`UPDATE sch_leansurvey.<TABLA_INFORMES> SET url_pdf = $1 WHERE id_informe = $2`, [url_pdf, id_reporte]);

        res.json({ url_pdf });
    } catch (error) {
        console.error("Error en savePDFFromHtml:", error.message);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    updateReport,
    savePDFFromHtml
};
```

---

### 4. IMPLEMENTACIÓN EN FRONTEND (Vue 3 / Composition API)

#### A. Lógica de Estado y Bloqueo General de la Vista
```javascript
// Variable reactiva del estado del informe ('borrador' o 'TERMINADO')
const estadoInforme = ref('borrador');
const urlStoredPdf = ref(null); // URL de descarga del PDF de base de datos

// Reactividad para bloquear campos de la UI
const isReadOnly = computed(() => estadoInforme.value === 'TERMINADO');
```
*Enlace en Elementos HTML:*
- Enlaza el formulario con `:disabled="isReadOnly"`.
- Los botones de edición o guardado se rigen bajo `v-if="!isReadOnly"`.
- El botón de reapertura/desbloqueo se rige bajo `v-if="isReadOnly"`.
- El botón de visualización del PDF se rige bajo `:disabled="!urlStoredPdf"`.

#### B. Funciones del Ciclo de Vida del Informe

##### 1. Persistencia de Datos Locales (`saveReportData`)
```javascript
const saveReportData = async (silent = false) => {
  try {
    // Código para guardar datos específicos del formulario
    // Ej: apiAxios.post('/informes/guardar-kpis', payload)
    if (!silent) alert("Datos del informe guardados.");
  } catch (err) {
    console.error("Error al guardar cambios:", err);
    if (!silent) alert("Error al guardar datos locales.");
  }
};
```

##### 2. Lanzamiento del Proceso de Firma (`abrirDialogFirma`)
```javascript
const abrirDialogFirma = async () => {
  if (!idInforme.value) return;
  try {
    loading.value = true;
    
    // 1. Guardar cambios en el formulario antes de compilar
    await saveReportData(true);
    
    // 2. Compilar el HTML del reporte (incluyendo el layout de firmas)
    const fullHtml = getReportHtml(true, true);
    
    // 3. Compilar el PDF físico en el backend
    const result = await reportService.savePDFFromHtml(idInforme.value, fullHtml);
    
    if (result.url_pdf) {
      urlStoredPdf.value = result.url_pdf;
      const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
      pdfUrlParaFirma.value = BASE_URL + result.url_pdf; // PDF en el visor
      dialogFesReport.value = true; // Abre FirmaDialog Modal
    } else {
      alert("No se pudo generar el borrador para firma.");
    }
  } catch (err) {
    console.error("Error preparando la firma:", err);
    alert("Error al preparar la firma digital.");
  } finally {
    loading.value = false;
  }
};
```

##### 3. Cierre Definitivo del Informe (`ejecutarCierreReporte`)
Se ejecuta tras finalizar la firma de forma exitosa en el modal. Serializa la vista en JSON y pasa el estado a 'TERMINADO'.
```javascript
const ejecutarCierreReporte = async () => {
  if (!idInforme.value) return;
  try {
    loading.value = true;
    
    // Agrupar y serializar todo el formulario actual
    const payload = {
      estado: 'TERMINADO',
      fecha_finalizacion: new Date(),
      data_json: {
        // Datos manuales
        secciones: seccionesFormulario.value,
        observaciones: observacionesInforme.value,
        metricas: listaMetricas.value,
        kpis: kpisCalculados.value,
        url_pdf: urlStoredPdf.value
      }
    };

    // Actualizar columnas en PostgreSQL
    await reportService.updateReport(idInforme.value, payload);
    
    estadoInforme.value = 'TERMINADO'; // Bloquea UI
    
    // Notificar a los componentes de navegación (Sidebar/FileExplorer)
    window.dispatchEvent(new CustomEvent('report-status-updated'));
    
    alert("El informe ha sido firmado y cerrado con éxito.");
  } catch (err) {
    console.error("Error al cerrar el informe:", err);
    alert("No se pudo cerrar el informe.");
  } finally {
    loading.value = false;
  }
};
```

##### 4. Reapertura de Edición del Informe (`reabrirInforme`)
Cambia el estado de base de datos a borrador, limpia la ruta del PDF firmado y desbloquea el formulario en el cliente.
```javascript
const reabrirInforme = async () => {
  if (!idInforme.value) return;
  if (!confirm("¿Seguro de re-abrir el informe? Esto permitirá editar y modificará los datos consolidados.")) return;
  
  try {
    loading.value = true;
    urlStoredPdf.value = null; // Invalida el PDF previo
    
    // Retornar a estado borrador
    await reportService.updateReport(idInforme.value, { estado: "borrador" });
    
    // Forzar guardado para actualizar campos de auditoría
    await saveReportData(true);
    
    estadoInforme.value = "borrador"; // Habilita UI
    
    // Notificar al árbol de navegación / Sidebar
    window.dispatchEvent(new CustomEvent('report-status-updated'));
    
    alert("Edición habilitada con éxito.");
  } catch (err) {
    console.error("Error reabriendo el informe:", err);
    alert("No se pudo re-abrir el informe.");
  } finally {
    loading.value = false;
  }
};
```

##### 5. Apertura Directa del PDF Generado (`openStoredPdf`)
```javascript
const openStoredPdf = () => {
  if (urlStoredPdf.value) {
    const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
    window.open(BASE_URL + urlStoredPdf.value, '_blank');
  } else {
    alert("El PDF oficial aún no ha sido generado.");
  }
};
```

---

### 5. REFRESCO REACTIVO DEL ESTADO DE NAVEGACIÓN (Sidebar)

Para asegurar que las barras laterales o exploradores de archivos actualicen sus iconos (por ejemplo, mostrando un candado cerrado o abierto) de forma reactiva tras el cierre o reapertura de un informe:

```javascript
// En el componente de navegación lateral (ej. FileExplorer.vue):
const handleStatusUpdate = () => {
  // Recarga el listado de estados de los informes desde el backend (GET /api/informes/estados)
  recargarEstadosInformes(); 
};

onMounted(() => {
  recargarEstadosInformes();
  // Escuchar el evento disparado por el formulario al cerrar o reabrir
  window.addEventListener('report-status-updated', handleStatusUpdate);
});

onBeforeUnmount(() => {
  // Remover el listener
  window.removeEventListener('report-status-updated', handleStatusUpdate);
});
```
