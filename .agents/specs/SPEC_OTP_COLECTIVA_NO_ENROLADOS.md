# Especificación Técnica Nivel Absoluto: Firma Colectiva en Terreno para Usuarios No Enrolados vía OTP + Deep Link + Firma Combinada DT

- **ID:** `SPEC-B14-OTP-COLECTIVA-NO-ENROLADOS`
- **Producto / Alcance:** Terracon (`terracon-pwa` + `lg-terracon-main` + `lean-services-dev:3002` + `sch_leansurvey_dev`). **`QA` 100% intacto.**
- **Estándares Corporativos Cumplidos:**
  - `leanglobal_notification_standard` (Cero hardcoding de URLs, Web Pública Tokenizada, `tnot_notification_log`, plantilla corporativa estructurada con Deep Link).
  - `leanglobal_approval_flow_standard` (Ley N° 19.799, Ord. DT N° 82/2025 `tipo_firma = 'COMBINADA'`, Ord. DT N° 428/2026 correo particular, cadena inmutable `id_doc_in -> id_doc_out`, `/u05/LeanDocs/` + `tfmg_file` cero Base64 en BD, TSA RFC 3161).
  - `leanglobal_file_storage_standard` (almacenamiento físico de `firma.png` y PDFs en `/u05/LeanDocs/terracon/`, catalogado en `tfmg_file`).
- **Predecesores:** `SPEC_FIRMA_COLECTIVA_QR_TERRENO.md` (`B13`) y `SPEC_DT428_DS44_HABILITACION_LEGAL.md` (`B11`).
- **Estado:** Especificado — **Pendiente aprobación explícita del usuario antes de implementar.**

---

## 1. Problema de Negocio y Criterio Legal (DT / Ley N° 19.799)

Cuando un trabajador **no enrolado** (contratista externo, trabajador recién incorporado o usuario sin `pass_hash_fes` registrado en `tsec_users`) escanea el **Código QR de Registro en Terreno** durante una Charla de 5 Minutos, AST, Capacitación o Permiso de Trabajo:
- **No tiene PIN FES previo** en la plataforma.
- Permitirle inventar un PIN en el aire sin verificar su identidad **no cumple el estándar de doble factor** exigido por la Dirección del Trabajo ni el estándar de la industria (DocuSign, Talana, Buk, FirmaVirtual).

### Solución Estándar de Industria (Alineada a GSP / Transmac / Ord. DT N° 82 & 428)
1. **Factor 1 (Posesión de canal personal verificado):** Emisión de un **código OTP de 6 dígitos de un solo uso** (criptográfico, TTL 10 min, máximo 5 intentos, almacenado únicamente como `SHA-256`) enviado al **correo particular** del firmante (bloqueando `@terracon.cl` según Ord. DT N° 428/2026) mediante correo HTML corporativo Dark Mode con **código grande visible + botón Deep Link** (`/colectiva/unirse/:token_qr?rut=...&otp=...`) y trazabilidad obligatoria en `tnot_notification_log`.
2. **Factor 2 (Confirmación expresa + Firma Combinada Ord. DT N° 82/2025):** El trabajador valida el OTP (digitándolo o abriendo el Deep Link del correo), estampa su **trazo táctil en canvas** (opcionalmente guardado como `.png` físico en `/u05/LeanDocs/terracon/` → `tfmg_file.id_doc`, **cero Base64 en BD**) y confirma expresamente su firma electrónica simple (`tipo_firma = 'COMBINADA'` o `'PIN_OTP'`).
3. **Respaldo y Entrega Automática (Ord. DT N° 428/2026):** Al cerrar el Relator (`POST /api/colectiva/cerrar`), el documento PDF consolidado (`id_doc_in -> id_doc_out`) incluye la tabla de firmantes indicando el método (`OTP_EMAIL_DT + CANVAS`), sello TSA RFC 3161, código QR verificable SHA-256 al byte, y se despacha copia automática al **correo particular verificado** de cada asistente.

---

## 2. Flujo End-to-End (Diagrama de Secuencia)

```mermaid
sequenceDiagram
    autonumber
    actor WRK as Trabajador No Enrolado (Celular en Faena)
    participant API as Backend DEV (lean-services-dev:3002)
    participant DB as PostgreSQL (sch_leansurvey_dev)
    participant MAIL as Motor Notificaciones (msmtp + Plantilla Terracon)
    participant FS as Storage (/u05/LeanDocs/terracon/)

    WRK->>API: Escanea QR -> GET /colectiva/unirse/:token_qr
    API-->>WRK: Vista móvil Zero-Install (Resumen actividad + campo RUT)
    WRK->>API: GET /api/colectiva/buscar-rut?token_qr=T&rut=15432198-7
    API->>DB: Busca en tsec_users y verifica duplicado en tflw_fes_colectiva
    API-->>WRK: { encontrado: false, tiene_pin: false, requiere_otp: true }

    Note over WRK,MAIL: Fase 1 — Emisión de OTP + Deep Link Bonito
    WRK->>API: POST /api/colectiva/solicitar-otp { token_qr, rut, nombre, cargo_empresa, email_particular }
    API->>DB: Valida sesión abierta, RUT, bloquea @terracon.cl (422), rate-limit (429)
    API->>DB: Invalida OTPs previos no usados + INSERT tflw_colectiva_otp (SHA-256, TTL 10m)
    API->>MAIL: Envía Correo Dark Mode Terracon (OTP 6 dígitos + Botón Deep Link)
    MAIL->>DB: INSERT tnot_notification_log (canal='EMAIL', evento='COLECTIVA_OTP_TERRENO')
    API-->>WRK: { ok: true, expires_in_seconds: 600, masked_email: "ju***@gmail.com" }

    Note over WRK,FS: Fase 2 — Validación OTP + Firma Combinada (Canvas + OTP)
    WRK->>API: POST /api/colectiva/unirse { token_qr, rut, nombre, cargo_empresa, email_particular, otp_code, firma_canvas_png? }
    API->>DB: Valida SHA-256(otp_code) vigente, no usado, intentos <= 5
    API->>FS: Si viene firma_canvas_png (>350B): escribe UUID.png en /u05/LeanDocs/terracon/
    API->>DB: INSERT tfmg_file (id_doc_firma) + UPDATE tflw_colectiva_otp SET used=true
    API->>DB: INSERT tflw_fes_colectiva (canal_envio='QR_OTP_TERRENO', tipo_firma='COMBINADA'|'PIN_OTP', id_doc_firma, ip, user_agent)
    API-->>WRK: 201 { ok: true, codigo_comprobante, total_firmados }
```

---

## 3. Modelo de Datos (`sch_leansurvey_dev`)

### 3.1 Tabla `sch_leansurvey_dev.tflw_colectiva_otp`
*(Tabla dedicada a códigos OTP de un solo uso para no enrolados en sesiones QR colectivas; idempotente, con permisos explícitos a `usr_dev`)*:

```sql
CREATE TABLE IF NOT EXISTS sch_leansurvey_dev.tflw_colectiva_otp (
  id_otp SERIAL PRIMARY KEY,
  id_flow INTEGER NOT NULL,
  rut_norm VARCHAR(20) NOT NULL,
  email_particular VARCHAR(150) NOT NULL,
  otp_hash VARCHAR(64) NOT NULL,
  intentos INTEGER NOT NULL DEFAULT 0,
  max_intentos INTEGER NOT NULL DEFAULT 5,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN NOT NULL DEFAULT false,
  ip_solicitud VARCHAR(45),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tflw_col_otp_lookup
  ON sch_leansurvey_dev.tflw_colectiva_otp(id_flow, rut_norm, used);
```
*Nota: Si la tabla ya existe sin `intentos`, `max_intentos` o `ip_solicitud`, aplicar `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`.*

### 3.2 Columnas aditivas en `sch_leansurvey_dev.tflw_fes_colectiva`
Para cumplir `leanglobal_approval_flow_standard` (cero Base64 en BD, FK física a `tfmg_file` y clasificación `tipo_firma`):

```sql
ALTER TABLE sch_leansurvey_dev.tflw_fes_colectiva
  ADD COLUMN IF NOT EXISTS tipo_firma VARCHAR(20) NOT NULL DEFAULT 'PIN_OTP',
  ADD COLUMN IF NOT EXISTS id_doc_firma INTEGER REFERENCES sch_leansurvey_dev.tfmg_file(id_doc);
```
*Valores permitidos para `tipo_firma`:* `'PIN_OTP'`, `'CANVAS_TACTIL'`, `'COMBINADA'`.

---

## 4. Contrato de Endpoints Backend (`lean-services-dev:3002`)

Archivos a modificar:
- `src/models/colectivaModel.js`
- `src/controllers/colectivaController.js`
- `src/routes/colectivaRoutes.js`

### 4.1 `GET /api/colectiva/buscar-rut?token_qr={uuid}&rut={rut}` *(Actualización)*
Retorna explícitamente el modo de firma requerido:
```json
{
  "ok": true,
  "rut": "15432198-7",
  "ya_firmado": false,
  "encontrado": false,
  "es_externo": true,
  "tiene_pin": false,
  "requiere_otp": true,
  "nombre": "",
  "cargo_empresa": "",
  "email_particular": ""
}
```
- Regla: `requiere_otp = !(encontrado && tiene_pin)`.
  - Trabajador Terracon enrolado con PIN → `requiere_otp: false` (firma directa con su PIN FES de 4 dígitos).
  - Trabajador nuevo sin PIN o contratista externo → `requiere_otp: true` (flujo obligatorio de verificación OTP por correo particular).

### 4.2 `POST /api/colectiva/solicitar-otp` *(Nuevo)*
- **Request:**
  ```json
  {
    "token_qr": "uuid-v4",
    "rut": "15432198-7",
    "nombre": "Juan Pérez González",
    "cargo_empresa": "Maestro 1ra — Montajes Sur SpA",
    "email_particular": "juan.perez@gmail.com"
  }
  ```
- **Validaciones estrictas (Gates Negativos):**
  1. `token_qr` inexistente → **`404`**.
  2. Actividad ya cerrada (`estado_srv = 'APROBADO'`) o QR expirado → **`410 Gone`**.
  3. RUT inválido o formato incorrecto → **`400`**.
  4. RUT ya firmó en esta actividad (`tflw_fes_colectiva.estado_fes = true`) → **`409 Conflict`**.
  5. `email_particular` vacío o formato inválido → **`400`**.
  6. `email_particular` termina en `@terracon.cl` (o dominio corporativo empleador) → **`422 Unprocessable Entity`** (*Ord. DT N° 428/2026*).
  7. Rate limit: máximo **3 solicitudes de OTP cada 10 minutos** por `(id_flow, rut_norm)` → **`429 Too Many Requests`**.
- **Proceso transaccional:**
  1. Genera código criptográfico de 6 dígitos (`crypto.randomInt(100000, 999999)`).
  2. Calcula `otp_hash = SHA-256(otp_code)`.
  3. Marca `used = true` en cualquier OTP anterior pendiente del mismo `(id_flow, rut_norm)` para que solo el último código enviado sea válido.
  4. Inserta en `tflw_colectiva_otp` con `expires_at = NOW() + INTERVAL '10 minutes'`.
  5. Construye URL Deep Link sin hardcoding usando `getApiPublicUrl()`:
     `${API_PUBLIC_URL}/colectiva/unirse/${token_qr}?rut=${encodeURIComponent(rutNorm)}&otp=${otpCode}`
  6. Genera correo HTML Dark Mode Terracon usando `obtenerPlantillaTerraconHTML(...)` con:
     - Título: `Código de Verificación OTP — Firma Colectiva Terracon`
     - Bloque visual destacado con el **código de 6 dígitos en tipografía 32px con `letter-spacing: 8px`** y aviso *"Válido por 10 minutos — No compartas este código"*.
     - Detalles estructurados (`Actividad`, `Proyecto / Faena`, `Relator`, `Participante`, `RUT`).
     - Botón CTA Deep Link: **`VERIFICAR Y FIRMAR ASISTENCIA`** apuntando a la URL del punto 5.
  7. Despacha vía `messageModel.enviarYRegistrarCorreo(...)` (respeta `DEV_EMAIL_OVERRIDE` en `DEV`) y registra auditoría en `tnot_notification_log` (`evento = 'COLECTIVA_OTP_TERRENO'`, `canal = 'EMAIL'`, `destinatario = email_particular`).
- **Response `200 OK`:**
  ```json
  {
    "ok": true,
    "rut": "15432198-7",
    "masked_email": "ju***@gmail.com",
    "expires_in_seconds": 600,
    "mensaje": "Código OTP de 6 dígitos enviado a tu correo particular."
  }
  ```

### 4.3 `POST /api/colectiva/unirse` *(Actualización con Enforcement OTP + Canvas)*
- **Request:**
  ```json
  {
    "token_qr": "uuid-v4",
    "rut": "15432198-7",
    "nombre": "Juan Pérez González",
    "cargo_empresa": "Maestro 1ra — Montajes Sur SpA",
    "email_particular": "juan.perez@gmail.com",
    "pass_fes": "1234",
    "otp_code": "482910",
    "firma_canvas_base64": "data:image/png;base64,..."
  }
  ```
- **Reglas de autenticación (Zero-Bypass):**
  - **Caso A — Trabajador Terracon Enrolado (`tsec_users` con `pass_hash_fes`):**
    - Valida `pass_fes` contra `pass_hash_fes` (`401` si incorrecto). No requiere OTP.
    - `canal_envio = 'QR_TERRENO'`.
  - **Caso B — Trabajador No Enrolado o Externo (sin `pass_hash_fes`):**
    - **OBLIGATORIO** presentar `otp_code` (6 dígitos numéricos). Si falta → **`401 Unauthorized`** (`"Requiere verificación OTP enviada a tu correo particular"`).
    - Consulta el último registro activo en `tflw_colectiva_otp` (`used = false AND expires_at > NOW()`). Si no existe o expiró → **`401`** (`"Código OTP expirado. Solicita uno nuevo."`).
    - Si `intentos >= max_intentos` (5) → **`429`** (`"Demasiados intentos fallidos. Solicita un nuevo código OTP."`).
    - Compara `SHA-256(otp_code)` con `otp_hash`:
      - Si no coincide → incrementa `intentos = intentos + 1` y retorna **`401`** (`"Código OTP incorrecto."`).
      - Si coincide → marca `used = true` en `tflw_colectiva_otp`.
    - `canal_envio = 'QR_OTP_TERRENO'`.
    - `pass_hash_fes` almacena el hash del OTP verificado (o del PIN opcional de 4 dígitos si el trabajador eligió definir uno).
- **Firma Táctil Canvas (Ord. DT N° 82/2025 — Cero Base64 en BD):**
  - Si `firma_canvas_base64` viene informado:
    - Decodifica PNG y valida anti-blanco (`Buffer.length >= 350` bytes).
    - Guarda físicamente en `/u05/LeanDocs/terracon/${uuid}.png`.
    - Registra en `tfmg_file` (`tipo_doc = 'FIRMA'`, `mimetype = 'image/png'`, `sha256_hash`) → obtiene `id_doc_firma`.
    - `tipo_firma = 'COMBINADA'`.
  - Si no viene canvas → `tipo_firma = 'PIN_OTP'`, `id_doc_firma = NULL`.
- **Persistencia:** Inserta en `tflw_fes_colectiva` con `estado_fes = true`, `fecha_fes = NOW()`, `email_particular`, `canal_envio`, `tipo_firma`, `id_doc_firma`, `ip_firma`, `user_agent_firma`, `used = true`.

---

## 5. Interfaz Móvil Zero-Install (`GET /colectiva/unirse/:token_qr`)

1. **Soporte Deep Link con precarga automática:**
   - Al abrir `/colectiva/unirse/:token_qr?rut=15432198-7&otp=482910` desde el botón del correo bonito, el script detecta `rut` y `otp` en `URLSearchParams`, precarga automáticamente ambos campos, dispara `buscarRut()` y deja la pantalla lista en el paso de firma (1 toque para firmar!).
2. **Flujo dinámico según resultado de `buscar-rut`:**
   - **Si `requiere_otp === false` (Enrolado con PIN):** muestra sus datos verificados + campo **PIN FES (4 dígitos)** + **Canvas táctil opcional** + botón **`Firmar Asistencia con FES`**.
   - **Si `requiere_otp === true` (No enrolado / Externo):**
     - Paso 2A: Campos **Nombre Completo**, **Cargo / Empresa**, **Correo Particular** *(obligatorio, alerta clara de que no puede ser `@terracon.cl`)* + botón **`Enviar Código OTP a mi Correo`**.
     - Paso 2B *(se despliega al enviarse el OTP o al llegar por Deep Link)*:
       - Banner verde: *"Código de 6 dígitos enviado a `ju***@gmail.com` (vigencia 10 min)"* + enlace *"Reenviar código"*.
       - Campo **Código OTP (6 dígitos)** (`inputmode="numeric"`, `maxlength="6"`).
       - **Pad de Firma Táctil HTML5 Canvas** (*"Dibuja tu firma con el dedo — Ord. DT N° 82/2025"*, con botón *Limpiar*).
       - Botón ámbar **`Verificar OTP y Firmar Asistencia`**.

---

## 6. Capa Visor PDF (`verSurveyPrint.vue`) y Pestaña Web (`FirmaColectivaDtTab.vue`)

1. **`verSurveyPrint.vue` (Capa PDF Puppeteer):**
   - En la matriz de firmantes colectivos (`getIntegrantesGrupo`), mostrar claramente el método de autenticación real:
     - `PIN FES (QR Terreno)` para enrolados.
     - `OTP Correo + Firma Táctil (Ord. DT 82/428)` cuando `canal_envio = 'QR_OTP_TERRENO'` y `tipo_firma = 'COMBINADA'`.
2. **`FirmaColectivaDtTab.vue` (Pestaña 4 en Web):**
   - Actualizar el Paso 2 y el bloque de Blindaje Legal DT para reflejar explícitamente el estándar real:
     - *Trabajador enrolado:* RUT + PIN FES.
     - *Trabajador nuevo o subcontratista externo (no enrolado):* RUT + Correo Particular → **Correo HTML Dark Mode con Código OTP (6 dígitos) + Botón Deep Link** → Validación OTP + Trazo Táctil Canvas (Ord. DT N° 82/2025).

---

## 7. Criterios de Aceptación y Pruebas E2E (4 Capas en `DEV`)

1. **Capa 0 — Gate Negativo (6 pruebas obligatorias):**
   - `POST /api/colectiva/solicitar-otp` con `token_qr` inválido → **`404`**.
   - `POST /api/colectiva/solicitar-otp` con correo `@terracon.cl` → **`422`**.
   - `POST /api/colectiva/solicitar-otp` sobre sesión cerrada → **`410`**.
   - `POST /api/colectiva/unirse` no enrolado **sin** `otp_code` → **`401`**.
   - `POST /api/colectiva/unirse` no enrolado con `otp_code` incorrecto → **`401`** (e incrementa `intentos`).
   - `POST /api/colectiva/solicitar-otp` 4ª vez en <10 min → **`429`**.
2. **Capa 2 — Flujo E2E API + Correo + Storage + PDF:**
   - Solicitar OTP real para un RUT externo (`18999888-7`) → verificar registro en `tflw_colectiva_otp` y despacho en `tnot_notification_log`.
   - Firmar vía `POST /api/colectiva/unirse` con el OTP real + PNG táctil → verificar **`201`**, archivo físico `.png` en `/u05/LeanDocs/terracon/`, registro `id_doc_firma` en `tfmg_file`, `used = true` en `tflw_colectiva_otp` y `tipo_firma = 'COMBINADA'` en `tflw_fes_colectiva`.
   - Reintentar mismo OTP/RUT → **`409`**.
3. **Capa 3 — Navegador Real (`390×844`):**
   - Abrir `/colectiva/unirse/:token_qr` y Deep Link `/colectiva/unirse/:token_qr?rut=...&otp=...` → verificar precarga automática, dibujo en canvas táctil, firma exitosa y aparición en vivo en el monitor de la PWA.
   - **0 errores de consola y 0 errores de red**.
