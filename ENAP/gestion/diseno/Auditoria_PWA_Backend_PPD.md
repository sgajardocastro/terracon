# Auditoría de solo lectura: PWA y backend QA para el PPD ENAP

Fecha: 18-Nov-2026. Alcance: código de la PWA (`src/`), código del backend QA en el servidor y utilidades instaladas. No se modificó nada ni se consultó la base de datos.

## 1. Lo que ya existe en la PWA

| Elemento | Archivo | Estado | Uso para ENAP |
| :--- | :--- | :--- | :--- |
| PPD de servidumbres | `src/views/Ppd2View.vue` (5.142 líneas, ruta `/ppd2`) | Hecho para otro modelo: hitos, PK, cámaras, patrullas, por tarea de la Gantt | Reutilizar patrones: tira de fechas, hub del día, bloqueo de solo lectura al firmar. No sirve como base del formulario ENAP. |
| Parte por cuadrillas | `src/views/ParteProduccionDiaria.vue` (ruta `/parteProduccionDiaria`) | Basado en surveys y partidas de Gantt | Referencia, no base. |
| Captura de fotos | `FotoCapture.vue`, `FotoCheck.vue`, `FileUpload.vue` (sube a `/archivo/imagen`) | Operativo | Reutilizable. |
| Geolocalización | `GeoLocation.vue`, uso de `getCurrentPosition` en varias vistas | Operativo | Reutilizable. |
| Compresión de imágenes | dependencia `image-compressor.js` | Instalada | Reutilizable. |
| Mapas | dependencia `leaflet` | Instalada | Permite mapa real en lugar del esquemático de la maqueta. |
| Cola sin conexión | `useOfflineInspecciones.js`, `useNetworkStatus.js` | Usa `localStorage` | No sirve para fotos (límite de unos 5 MB). Requiere IndexedDB para la segunda entrega. |
| Service worker | `registerServiceWorker.js`, `@vue/cli-plugin-pwa` | Presente | Base para el modo sin conexión. |
| Flujos y firma | `useFlujoAprobacion.js`, `FirmaElectronica.vue` | Operativo | Reutilizable. |

La PWA está en la versión 1.0.116. El enrutador usa hash (`#/`).

## 2. Lo que ya existe en el backend QA

Ruta del servidor: `/home/nodeadmin/proyectos/lean-services-qa`.

| Elemento | Detalle |
| :--- | :--- |
| API de PPD | `/api/ppd`: `GET jornada`, `GET diario`, `GET resumen`, `POST actividad`, `DELETE actividad`, `POST firmar`, `POST reabrir`. Controlador `ppdController.js` (656 líneas). |
| Tablas de PPD | `tppd_diario_actividad` (cabecera: proyecto, fecha única por proyecto, estado, `url_pdf`, `approval_exec` con las firmas FES, fecha y usuario de cierre) y `tppd_diario_actividad_detalle`. |
| Vínculo con la Gantt | El PPD actual lee y actualiza `tpry_gantt_tarea_v3` (avance en `json_data`). |
| Firma | `/api/signature` (FES, `UpdApprovalExec`, `validateTsa`, `validar-codigo/:codigo`). Ya existe una validación de código FES. |
| Archivos | `/api/archivo` (`POST /`, `POST /imagen`, `GET /id/:id`). Almacenamiento en `STORAGE_ROOT` (por defecto `/u05/LeanDocs`). |
| PDF | `wkhtmltopdf 0.12.4` instalado en el servidor. `pdf-lib` y Puppeteer aparecen en `exportService.js` y `signatureController.js`. No existe un generador de PDF para el PPD. |

## 3. Hallazgos que afectan el plan

1. **El modelo de datos ENAP no existe.** El PPD actual es por tarea de Gantt y no tiene la matriz trabajador por actividad, el maestro de 74 códigos, los equipos y materiales del día ni las fotos con metadatos. Hay que crear tablas nuevas.
2. **Reutilizable casi sin cambios:** firma FES, subida de archivos, captura de fotos, geolocalización, compresión y flujo de aprobación.
3. **La verificación del PDF puede ser real.** Existe `validar-codigo/:codigo`, así que el pie del PDF puede apuntar a una validación que funcione, en lugar de la dirección de ejemplo de la maqueta.
4. **El PDF del PPD hay que construirlo** en el backend con `wkhtmltopdf`, siguiendo el estilo de GSP. La herramienta ya está instalada.
5. **El backend local está desactualizado.** La carpeta `terracon-nodejs` no tiene `/ppd` ni las dependencias. La fuente real está en el servidor. Para desarrollar con seguridad conviene traer una copia de solo lectura.
6. **Alerta de estabilidad (no relacionada con ENAP):** el proceso `lean-services-qa` usa unos 2,5 GB de memoria y suma 2.628 reinicios. No lo toqué, pero puede afectar las pruebas.
7. **Sin conexión:** la cola actual usa `localStorage`. Para la segunda entrega hace falta IndexedDB.

## 4. Pendiente de verificar (requiere consulta de solo lectura a la base de datos)
- Si el proyecto ENAP / Santa Margarita ya existe en la BD y si su Gantt está cargada.
- Columnas reales de `tppd_diario_actividad` y su detalle.
- Si hay un maestro de actividades o catálogo reutilizable.
