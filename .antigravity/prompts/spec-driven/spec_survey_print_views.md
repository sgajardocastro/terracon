# 🏛️ ESPECIFICACIÓN TÉCNICA: PROCESAMIENTO, RENDERIZADO E IMPRESIÓN DE SURVEYS EN TERRACON

**Módulo:** Gestión de Inspecciones / Generación de PDFs / Visor de Protocolos (Portal Web y PWA)  
**Ubicación del Documento:** `.antigravity/prompts/spec-driven/spec_survey_print_views.md`  
**Estado:** Activo / Actualizado conforme a la última entrega (Junio 2026)

Este documento define la arquitectura integral para el llenado, almacenamiento, renderizado de impresión y exportación a PDF de los Surveys (inspecciones y protocolos) del ecosistema Terracon. Detalla la convivencia de dos filosofías de formularios: los **dinámicos (basados en base de datos)** y los **personalizados (hardcoded en la PWA y Web Console)**.

---

## 🔄 1. Ciclo de Vida y Flujo de Datos

El procesamiento de cualquier survey sigue un flujo de tres capas que conecta la PWA (móvil offline/online), la Base de Datos (CentOS DEV/QA/PROD) y el Portal Web (visor de impresión y servicio Puppeteer):

```mermaid
graph TD
    A["PWA (Cliente Móvil) <br> Llenado en UI (Dinámico o Hardcoded)"] -->|Guarda JSON estructurado| B("Base de Datos <br> (Columna body_exec en tsrv_survey)")
    B -->|Consulta GET /verSurveyPrint| C["Portal Web (Visor) <br> Renderiza HTML dinámico"]
    D["Backend Node.js (exportService.js)"] -->|1. Navega vía Puppeteer| C
    C -->|2. Notifica carga completa del DOM| D
    D -->|3. Genera y guarda PDF físico| E["Servidor CentOS <br> (/u05/LeanDocs/terracon/)"]
```

### A. Capa 1: Llenado en la PWA
1. **Surveys de BD (Dinámicos):** La estructura se descarga de la API. Las preguntas se renderizan de forma lineal y los valores se guardan en arrays planos estándar (`body` o `checkBoby`).
2. **Surveys Programados (PWA):** Componentes avanzados (ej. `Vibropison.vue`, `ListaInspeccionCamion.vue`) no guardan arrays planos, sino estructuras complejas de mapas anidados indexados por días de la semana, semanas del mes o grupos de artefactos.
3. **Persistencia:** Al presionar "Guardar" o "Terminar", toda la estructura del survey (incluyendo los JSON estructurados de los componentes programados) se envía al backend y se almacena en la columna `body_exec` de la tabla `tsrv_survey`.

### B. Capa 2: Visor Web y el Guardián `PRINT_KNOWN_TYPES`
El visor web de impresión se encuentra en [verSurveyPrint.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/verSurveyPrint.vue).
1. Al cargar la ruta `/verSurveyPrint?idInspeccion=ID`, el componente descarga el survey y parsea `body_exec`.
2. **El Guardián `PRINT_KNOWN_TYPES`:** 
   - El sistema evalúa el tipo de atributo (`attr.type`). Si está registrado en `PRINT_KNOWN_TYPES`, se desvía el renderizador genérico y se renderiza una plantilla HTML específica programada para dicho tipo.
   - Si no está registrado en el guardián, cae en el **Renderizador Genérico**, el cual itera linealmente sobre `body` o `checkBoby`. Si un survey programado con estructura compleja cae aquí, se renderizará **completamente en blanco**.

### C. Capa 3: Generación del PDF (Backend)
El servicio en el backend Node.js (`exportService.js`) automatiza la exportación de la siguiente forma:
1. Levanta un navegador **Puppeteer Headless**.
2. Deshabilita la caché HTTP y del Service Worker (`setCacheEnabled(false)`).
3. Navega a: `https://servidor.leanglobal.cl/lg-terracon/verSurveyPrint?idInspeccion=ID_SURVEY&_=[timestamp]`.
4. Emula estilos de impresión (`await page.emulateMediaType('print')`). Esto activa las reglas CSS de `@media print` de la web, aplicando compactación, ocultando botones y ajustando anchos.
5. Espera la visibilidad de los selectores `#pdf-ready, .contenedor-impresion, .pagina-a4`.
6. Genera el PDF físico en A4 respetando fondos y colores (`printBackground: true`, `preferCSSPageSize: true`) y lo guarda en `/u05/LeanDocs/terracon/`.

---

## 📋 2. Tratamiento de Documentos basados en Base de Datos (Dinámicos)

Los formularios estándar cargan su definición dinámicamente desde el backend y son renderizados de forma genérica en el visor usando elementos simples de HTML:

* **Estructura:** Sus respuestas se guardan en arrays planos dentro de `attr.body` o `attr.checkBoby`.
* **Tipos de entrada genéricos:**
  - `textField` / `textArea`: Cajas de texto estándar.
  - `number` / `decimal`: Inputs numéricos y decimales formateados.
  - `datePicker` / `dateHourPicker`: Fechas y horas formateadas en string.
  - `comboBox`: Selección de opciones paramétricas simples.
  - `geoLocation`: Coordenadas de latitud y longitud.
  - `photo` / `photoCapture` / `photoCheck` / `fileUpload`: Fotos, capturas y archivos adjuntos (se resuelven a URLs absolutas mediante `resolveImgSrc`).
  - `newLine` / `labelLine` / `labelLineH1` a `labelLineH5`: Líneas divisorias y títulos estáticos de cabecera.

---

## 🛠️ 3. Tratamiento de Documentos Programados en la PWA (Hardcoded)

Para inspecciones específicas del área de seguridad, construcción y medio ambiente, se usan componentes Vue dedicados en la PWA. El visor web posee plantillas específicas mapeadas en `PRINT_KNOWN_TYPES` que interpretan estas lógicas:

### A. Lógica Semanal Diaria (Lunes a Viernes)
* **Componentes PWA:** `Vibropison.vue`, `ChequeoSeguridadBetonera.vue`, `CheckListTecles.vue`, `CheckMonofasicoTrifasico.vue`, `ChequeoExtensionElectrica.vue`, `CheckeoMartilloDemoledor.vue`.
* **Estructura en DB:** Cada fila del checklist contiene un mapa de días: `days: { l: 'bueno'|'malo'|'n/a', ma: '...', mi: '...', j: '...', v: '...' }` y un texto de `observacion`.
* **Visualización Web/PDF:** Se dibuja una grilla horizontal con las columnas **L, M, M, J, V**. Las celdas se marcan con una **X** de acuerdo al estado. Cuenta con coloreado condicional (`weekly-val-ok` verde para "Bueno" y `weekly-val-bad` rojo para "Malo"). Las observaciones se consolidan al final de la fila.

### B. Lógica de Inspección de Camiones (Mensual - 4 Semanas)
* **Componentes PWA:** `ListaInspeccionCamion.vue` (tipos: `'listaInspeccionCamion'`, `'LISTA INSPECCION CAMION'`).
* **Estructura en DB:** Las filas se dividen en grupos (`kind: 'group'`) e ítems (`kind: 'item'`). Las respuestas de las 4 semanas del mes se almacenan como `{ s1: 'si'|'no'|'na', s2: '...', s3: '...', s4: '...' }`. Si el ítem es de documentación (ej. *Licencia Conducir*), incluye el campo `fechaVigencia`. El resumen mensual se guarda en `attr.resumenSemanal`.
* **Visualización Web/PDF:** Genera una tabla de 13 columnas (Elemento a Inspeccionar, y 3 subcolumnas SI/NO/NA por cada una de las 4 semanas). Dibuja una **X** en la celda correspondiente y renderiza las fechas de vigencia. Abajo muestra la tabla de medidas correctivas detallando causa, acción, responsable y fecha.

### C. Lógica de Grupos de Artefactos
* **Componentes PWA:** `ArtefactosCheck.vue` (tipos: `'ArtefactosCheck'`, `'artefactosCheck'`).
* **Estructura en DB:** Los ítems se dividen en grupos principales (`attr.groups` = *"Conversión de Artefactos"* y *"Artefactos en Comodato"*). Cada ítem guarda `respuesta` ("SI"/"NO") y `cantidad`.
* **Visualización Web/PDF:** Se agrupa por bloques y se genera una tabla con columnas **Artefacto**, **Si / No** (coloreado según corresponda) y **Cantidad** (o "—" si no tiene cantidad o la respuesta es "NO").

### D. Lógica de Matrices
* **Tipos:** `matriz`, `matrizExcavaciones`, `matrizBorewrap`, `matrizTransp`, `matrizGranallado`, `matrizProtal`, `matrizPolypipe`, `matrizSoldadura`, `matrizCheck`, `matrizCombustible`.
* **Estructura en DB:** Arrays bidimensionales de celdas con datos estructurados de mediciones técnicas en terreno.
* **Visualización Web/PDF:** Mapeados en el Set `MATRIX_LIKE_TYPES`. Se renderizan como grillas HTML complejas con columnas, encabezados y pies de página (footer) dinámicos (calculando totales matemáticos, ej: `totalLargoTransp`).

### E. Lógicas Especiales de Seguridad y Procesos
* **Análisis de Trabajo Seguro (ATS):** `AtsBloquesToggle.vue` (tipo: `'atsBloquesToggle'`) y `TareaAts.vue` (tipo: `'tareaAts'`). Muestran los bloques de peligros y medidas de control, seguidos de la tabla de tareas, responsables y estados.
* **Condiciones de Trabajo:** `CondicionesSeguridadTrabajo.vue`. Identifica condiciones previas para la ejecución segura de faenas.
* **Estructuras Dinámicas (`resgistroAdd`):** `EstructuraMultiple.vue`. Permite agregar múltiples registros dinámicos del mismo formulario. En la web se renderiza como una tabla con las columnas ingresadas, incluyendo las fotos y observaciones capturadas por fila.

---

## 🎨 4. Estilos CSS de Impresión y PDF

Para garantizar una exportación a PDF limpia sin deformaciones ni páginas cortadas a la mitad, se aplican los siguientes estilos CSS en `@media print`:

1. **Evitar Saltos de Página Huérfanos:**
   ```css
   .weekly-wrap {
     width: 100%;
     break-inside: avoid; /* Puppeteer no cortará la tabla a la mitad de una hoja */
   }
   ```
2. **Colores de Celda Forzados:** Para que Puppeteer imprima los colores de fondo OK/Malo, se usa `!important` y se activa la propiedad de impresión del navegador:
   ```css
   .weekly-val-ok {
     background-color: #d1fae5 !important; /* Verde claro */
     color: #065f46 !important;
   }
   .weekly-val-bad {
     background-color: #fee2e2 !important; /* Rojo claro */
     color: #991b1b !important;
   }
   ```
3. **Bordes Finos:** Uso de bordes grises suaves (`border: 1px solid #cbd5e1`) y fuentes compactas (`font-size: 10px`) para maximizar el espacio de las grillas horizontales.

---

## 🛠️ 5. Metodología para Incorporar Nuevos Templates Programados

Si se desarrolla un nuevo checklist complejo en la PWA, se debe seguir esta receta para habilitar su visualización y PDF:

1. **Registrar el Atributo:** Agregar el tipo exacto (`attr.type`) al Set `PRINT_KNOWN_TYPES` de `verSurveyPrint.vue`.
2. **Definir el Renderizador HTML:**
   - Crear un bloque `<tr>` usando `v-for` con filtro para el tipo del atributo:
     ```html
     <tr v-for="(attr, idx) in (segmento.attributes || []).filter(a => a.type === 'miNuevoTipo')">
     ```
   - Escribir la estructura HTML correspondiente (tablas con `v-for` sobre el mapa de datos).
3. **Validar la Estructura de Datos:** Asegurarse de que el parseo de campos anidados coincida exactamente con las propiedades que graba el componente en la PWA.
4. **Agregar Estilos de Impresión:** Si requiere un layout diferente, agregar clases CSS compactas con `break-inside: avoid`.
