# Especificación Técnica: Firma Colectiva en Terreno con QR In-Situ + Sección Ejecutiva DT (B13)

- **ID:** `SPEC-B13-FIRMA-COLECTIVA-QR-TERRENO`
- **Ambiente de Implementación:** Exclusivamente `DEV` (`sch_leansurvey_dev`, `lean-services-dev:3002`, `lg-terracon-dev`, `pwa-terracon-dev`). `QA` 100% intacto.
- **Marco Normativo:** Ley N° 19.799 (FES), Ord. DT N° 82/2025, Ord. DT N° 428/2026 (Habilitación LeanGlobal), D.S. N° 44.
- **Predecesor:** `gestion/especificacion_firma_colectiva_dt.md` (Bloque `B3.5` — Nómina Dinámica & Magic Link).
- **Estado:** Especificado — Pendiente autorización de ejecución en `DEV`.

---

## 1. Objetivo y Valor Operacional

Resolver el último punto de fricción en terreno para actividades colectivas (**Charlas de 5 Minutos, AST, Capacitaciones y Permisos de Trabajo**): permitir que cualquier trabajador presente en faena —sea de otro contrato, recién incorporado o subcontratista externo sin PWA instalada— **escanee un Código QR desde el celular del Relator**, se identifique con su RUT, firme con su PIN FES en 15 segundos y aparezca inmediatamente en el monitor en vivo y en el **PDF oficial consolidado DT**.

Adicionalmente, incorporar una **4ª pestaña ejecutiva dedicada** en `/validacion-seguridad` y `Seguridad → Verificación` (**`4. Firma Colectiva en Terreno (QR + DT)`**) que explique con claridad operacional y legal cómo opera este mecanismo ante auditorías de la Dirección del Trabajo, exhibiendo los **8 documentos colectivos de Seguridad** con sus **PDFs reales firmados por colectivo de 2+ participantes + Relator**.

---

## 2. Universo de los 8 Documentos Colectivos de Seguridad

| #ID | Código | Nombre del Formulario | Familia | Estado Actual en DEV |
| :---: | :--- | :--- | :--- | :--- |
| `#194` | `TPI-XXX-PRR-REG-004` | Charla Operacional Diaria | Charla Diaria | ✅ PDF real con 2 firmantes + Relator (`#7498`) |
| `#89` | `TPI-XXX-PRR-REG-003` | AST | AST | ⏳ Ejecutar colectivo 2 firmantes + cierre Relator |
| `#195` | `TPI-XXX-PRR-REG-001` | Registro de Asistencia y Comunicaciones | Capacitaciones | ⏳ Ejecutar con `body_seed` + colectivo 2 + cierre Relator |
| `#146` | `TPI-XXX-PRR-REG-023` | Permiso de Trabajo Altura | Permiso de Trabajo | ⏳ Ejecutar con `body_seed` + colectivo 2 + cierre Relator |
| `#147` | `TPI-XXX-PRR-REG-024` | Permiso de Trabajo Excavaciones y Zanja | Permiso de Trabajo | ⏳ Ejecutar con `body_seed` + colectivo 2 + cierre Relator |
| `#148` | `TPI-XXX-PRR-REG-025` | Permiso de Trabajo Sierra Circular | Permiso de Trabajo | ⏳ Ejecutar con `body_seed` + colectivo 2 + cierre Relator |
| `#149` | `TPI-XXX-PRR-REG-026` | Permiso de Trabajo Esmeril Angular | Permiso de Trabajo | ⏳ Ejecutar con `body_seed` + colectivo 2 + cierre Relator |
| `#150` | `TPI-XXX-PRR-REG-027` | Permiso de Bloqueo | Permiso de Trabajo | ⏳ Ejecutar colectivo 2 firmantes + cierre Relator |

---

## 3. Arquitectura de 3 Capas

### 3.1 Capa Base de Datos (`sch_leansurvey_dev`)
Migración aditiva e idempotente (con respaldo previo):
```sql
ALTER TABLE sch_leansurvey_dev.tflw_flows
  ADD COLUMN IF NOT EXISTS token_qr_colectivo UUID UNIQUE,
  ADD COLUMN IF NOT EXISTS qr_colectivo_expires_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_tflw_flows_token_qr_col
  ON sch_leansurvey_dev.tflw_flows(token_qr_colectivo)
  WHERE token_qr_colectivo IS NOT NULL;
```
* **Invariante de seguridad:** El `token_qr_colectivo` caduca automáticamente a las 12 horas o en el instante en que el Relator cierra la actividad (`POST /api/colectiva/cerrar`).
* **Prevención de duplicados:** Un mismo RUT normalizado no puede firmar dos veces en el mismo `id_flow` (`HTTP 409` idempotente).

### 3.2 Capa Backend (`lean-services-dev:3002`)
Archivos a extender: `src/models/colectivaModel.js`, `src/controllers/colectivaController.js`, `src/routes/colectivaRoutes.js`.

1. **`GET /api/colectiva/qr-sesion/:id_survey`** *(Relator PWA)*
   - Verifica que el survey exista, tenga flujo colectivo y no esté cerrado.
   - Si `token_qr_colectivo` es `NULL` o expiró, genera un UUID v4 nuevo con vigencia de 12h.
   - Retorna: `{ id_survey, id_flow, token_qr, url_qr: "${API_PUBLIC_URL}/colectiva/unirse/${token_qr}", expires_at, cerrado, total_firmados }`.
2. **`GET /colectiva/unirse/:token_qr`** *(Público — Vista Web Móvil Zero-Install)*
   - Renderiza HTML standalone responsivo (Dark Mode Terracon) con:
     - Resumen de la actividad (Nombre del documento, Proyecto, Fecha, Relator).
     - Paso 1: Campo **RUT** con botón/autocompletado (`GET /api/colectiva/buscar-rut?rut=...&token_qr=...`) que detecta si el trabajador ya existe en `tsec_users` (autocompleta Nombre, Cargo y Correo Particular) o si es nuevo/externo (habilita campos Nombre, Cargo/Empresa y Correo Particular — bloqueando correos `@terracon.cl` para cumplimiento DT Ord. 428 cuando el usuario ingresa correo manual).
     - Paso 2: Ingreso de **PIN FES (4 dígitos)** (cifrado SHA-256 en cliente vía Web Crypto; si es externo o no tiene PIN, permite definir su PIN FES en el mismo paso).
3. **`POST /api/colectiva/unirse`** *(Público validado por `token_qr`)*
   - Valida `token_qr` vigente y flujo abierto (`410 Gone` si la actividad ya fue cerrada por el Relator).
   - Valida RUT chileno (formato y dígito verificador) y bloquea duplicado en el mismo `id_flow` (`409 Conflict`).
   - Inserta en `tflw_fes_colectiva` con `canal_envio = 'QR_TERRENO'`, `estado_fes = true`, `fecha_fes = NOW()`, `pass_hash_fes`, `ip_firma`, `user_agent_firma`, `used = true`.
   - Retorna confirmación con código de verificación y hora exacta.
4. **Cierre del Relator (`POST /api/colectiva/cerrar`)**
   - Invalida `qr_colectivo_expires_at = NOW()` para cerrar admisión de nuevos asistentes.
   - Genera PDF consolidado vía Puppeteer (`verSurveyPrint.vue`) con matriz completa de firmantes (incluyendo método `PIN FES (QR_TERRENO)`), Hoja de Certificación Relator + Sello TSA RFC 3161 + Código QR verificable (`${WEB_URL}/verificar/${codigo}`).

### 3.3 Capa PWA (`src/components/FirmaColectivaSelector.vue`)
- Nuevo botón **`Mostrar QR en Terreno`** (color azul/ámbar de alto contraste) junto a `Cargar Cuadrilla` y `+ Agregar Externo`.
- Modal QR de pantalla limpia con:
  - Código QR en alta definición generado en cliente (`qrcode` / DataURL SVG) apuntando a `url_qr`.
  - Nombre de la actividad, proyecto y contador en vivo (`X firmados`, sincronizado con el polling de 5s).
  - Botones **`Copiar enlace QR`** y **`Abrir enlace (probar)`**.

### 3.4 Capa Web Ejecutiva (`lg-terracon-main`)
- Nuevo componente **`src/components/seguridad/FirmaColectivaDtTab.vue`**.
- Integrado como **4ª pestaña** en **`PortalValidacionSeguridad.vue`** (visible tanto en `/validacion-seguridad` como en `Seguridad → Verificación`):
  - **`4. Firma Colectiva en Terreno (QR + DT)`**
- Bloques de la pestaña:
  1. **Hero & Comparativa Operacional:** *Antes (cuadrillas rígidas, papel, externos fuera)* vs *Ahora (Nómina Dinámica + QR In-Situ + Magic Link Zero-Install)*.
  2. **Flujo Visual en 4 Pasos** (Relator abre actividad → Muestra QR o envía Link → Trabajador/Externo firma con RUT + PIN sin app → Cierre Relator + PDF Consolidado + TSA + QR SHA-256).
  3. **3 Modos de Incorporación de Asistentes** (Cuadrilla/Buscador Terracon, Magic Link Correo/WhatsApp, y **QR de Registro In-Situ en Faena**).
  4. **Respaldo Normativo DT** (Ley 19.799, Ord. DT N° 428/2026, doble factor, TSA RFC 3161, copia a correo particular y verificación QR al byte).
  5. **Los 8 Documentos Colectivos de Seguridad** con botones directos **`Ver PDF Colectivo Firmado`** y **`Ver Formato (Tri-Vista)`**.

---

## 4. Criterios de Aceptación y Verificación E2E (DEV)

1. **Gate Negativo:**
   - `POST /api/colectiva/unirse` con `token_qr` inválido → `404`.
   - `POST /api/colectiva/unirse` con RUT duplicado en la misma sesión → `409`.
   - `POST /api/colectiva/unirse` sobre actividad ya cerrada por el Relator → `410`.
2. **Flujo Real de Colectivo (2 Firmantes + Relator):**
   - Ejecutar los documentos colectivos pendientes en `DEV` con **`body_seed` real** + **2 asistentes firmando vía QR de Terreno** (1 trabajador interno Terracon + 1 subcontratista externo *Montajes Sur SpA*) + **Cierre del Relator (`SUP2`)**.
   - Auditar con `pdftotext` que cada PDF generado contenga: cuerpo real del formulario + tabla con ambos firmantes + cierre del Relator + QR verificable.
3. **Navegador Real:**
   - Verificar botón **`Mostrar QR en Terreno`** en PWA DEV (`v1.0.142+`).
   - Verificar vista móvil pública `/colectiva/unirse/:token_qr` y firma real con RUT + PIN.
   - Verificar 4ª pestaña **`4. Firma Colectiva en Terreno (QR + DT)`** en `/validacion-seguridad` y `Seguridad → Verificación` con **0 errores de consola y 0 errores de red**.
