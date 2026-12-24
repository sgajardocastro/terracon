# API del PPD ENAP (QA)

Base: `https://servidor.leanglobal.cl/lean-services-qa/api/ppd-enap`
Desplegada el 18-Nov-2026 en QA. Código: `controllers/ppdEnapController.js` y `routes/ppdEnapRoutes.js` (copia local en `scratch/backend_qa_copy/`).

## Endpoints

| Método y ruta | Qué hace |
| :--- | :--- |
| `GET /maestro` | Las 74 actividades del maestro (`codigo`, `proceso`, `actividad`, `contempla`). |
| `GET /personas?id_proyecto=` | Dotación activa del proyecto. |
| `POST /personas` | Crea una persona: `id_proyecto`, `nombre`, `cargo`, `rut` (opcional). |
| `DELETE /personas/:id_persona` | Baja lógica. |
| `GET /partes?id_proyecto=&desde=&hasta=` | Lista de partes para el calendario e historial (estado, folio, HH, fotos, PDF). |
| `GET /parte?id_parte=` o `?id_proyecto=&fecha=YYYY-MM-DD` | Documento completo: cabecera, personas, actividades con horas, recursos, fotos y validación. |
| `PUT /parte` | Guarda el borrador completo (crea o reemplaza). Idempotente por proyecto y fecha. Devuelve el documento y la validación. |
| `GET /validar?id_parte=` | Errores (bloquean la firma) y avisos. |
| `POST /firmar` | Firma el parte. Rechaza con 422 si hay errores. |

## Reglas
- **Un parte por proyecto y día.** El folio se genera al crear: `PPD-ENAP-HSF-YYYYMMDD-001`.
- **Parte firmado no se edita:** `PUT` y `firmar` devuelven 409.
- **Borrador:** se puede guardar con errores (así funciona también el guardado local y el envío posterior).
- **Errores (rojo, bloquean la firma):** una persona con más HH que la jornada; una foto sin comentario.
- **Avisos (ámbar):** persona con HH libres; actividad sin personal; parte sin actividades.
- **Estructura:** máximo 11 actividades, `orden` único, códigos del maestro, personas del mismo proyecto, horas >= 0, recursos con tipo `EQUIPO` o `MATERIAL` y cantidad > 0.
- **Fotos:** se guardan los metadatos (`id_archivo`, `tomada_en` con segundos, `latitud`, `longitud`, `precision_m`, `comentario`, `orden_actividad`). La imagen se sube antes con `POST /api/archivo/imagen`.
- **Firma:** `nuevaFirma` se guarda en `approval_exec`, junto con `hash_sha256`, `pdfDocName` y `id_archivo_pdf` si se envían.
- **Sin conexión (segunda entrega):** `uuid_cliente` en el parte y en cada foto permite reenviar sin duplicar.

## Pruebas realizadas en QA (13 de 13 correctas)
Maestro con 74 códigos, alta de dotación, guardado de borrador con errores esperados, totales calculados, firma rechazada con errores, código inexistente rechazado, corrección y guardado, firma, edición de firmado rechazada (409), segunda firma rechazada (409), listado y lectura por fecha. Los datos de prueba se borraron después y los contadores de las tablas se reiniciaron.

## Cambios en el servidor (todos en QA)
- Archivos nuevos: `src/controllers/ppdEnapController.js`, `src/routes/ppdEnapRoutes.js`.
- Archivo modificado: `src/routes/index.js` (2 líneas). Respaldo en el servidor: `src/routes/index.js.bak_ppdenap_20261118`.
- Reinicio de `lean-services-qa` con pm2 (la memoria bajó de 2,5 GB a unos 75 MB).
- Ajuste en BD: `tppd_enap_foto.comentario` ya no exige texto al guardar el borrador (el comentario se exige al firmar).

## Pendiente
- El PDF del parte y su verificación (siguiente paso).
- Firma FES real: hoy `firmar` recibe `nuevaFirma` ya generada por `/api/signature`.
- Replicar a DEV con el protocolo QA a DEV (cambio de esquema con `sed`).
