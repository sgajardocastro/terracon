# Prompt Técnico para Replicar Generación de PDF + Diálogo UI + FES (Sin Flujo de Surveys)

Necesitamos implementar el flujo completo (Frontend y Backend) en Node.js/Express y Vue.js para generar documentos PDF a partir de HTML, previsualizar el documento y aplicar una Firma Electrónica Simple (FES) mediante contraseña o PIN OTP de 4 dígitos, registrándolo en la base de datos de archivos y firmas.

---

### Diagrama de Secuencia del Proceso

```mermaid
sequenceDiagram
    participant FE as Frontend (Vue.js)
    participant BE as Backend (Node.js/Express)
    participant DB as Base de Datos (PostgreSQL)
    participant TSA as Servidor TSA (FreeTSA)

    Note over FE: 1. Generación de PDF Temporal
    FE->>FE: Prepara el contenido HTML a exportar
    FE->>BE: POST /api/generar-pdf { htmlContent }
    BE->>BE: Puppeteer renderiza HTML a PDF en os.tmpdir()
    BE->>DB: Inserta registro en tfmg_file (estado: 'CREADO')
    BE-->>FE: Retorna { name_doc_interno, url_pdf }

    Note over FE: 2. Diálogo de Firma y Previsualización
    FE->>FE: Despliega FirmaDialog (<PdfViewer> + Panel de Firma)
    FE->>FE: Usuario ingresa PIN (4 dígitos) + Observaciones + Decisión (Aprueba/Rechaza)
    FE->>FE: Hashea PIN usando SHA-256 en cliente
    FE->>BE: POST /api/signature { pass_fes, name_doc_interno, decision, observaciones, ... }
    
    Note over BE: 3. Autenticación y Estampado del PDF (FES)
    BE->>DB: Verifica pass_fes contra tsec_users.pass_hash_fes
    BE->>BE: pdf-lib carga PDF y dibuja Pie de Página + Cuadro de Firma con QR
    BE->>BE: Calcula Hash SHA-256 del PDF final firmado
    BE->>TSA: Solicita Sello de Tiempo RFC 3161 (obtenerSelloTiempo)
    TSA-->>BE: Retorna tsa_token
    
    Note over BE: 4. Persistencia Final
    BE->>BE: Guarda PDF firmado físicamente en volumen permanente
    BE->>DB: Inserta registro de firma en tfes_signatures (con tsa_token e id_doc)
    BE-->>FE: Retorna { success: true, id_fes }
```

---

### 1. FRONTEND: DIÁLOGO DE PREVISUALIZACIÓN Y FIRMA (UI)

Debes construir o estructurar un componente de diálogo/modal (`FirmaDialog`) que realice lo siguiente:

#### A. Layout y Previsualización
- El modal debe tener un ancho amplio (ej: `width="1200"`).
- Divide la pantalla en dos columnas:
  - **Columna Derecha (Visor de PDF):** Incrusta un componente visor (`<PdfViewer>`) que reciba la URL del PDF temporal no firmado (`/api/archivo/terracon/${name_doc_interno}`) para que el usuario pueda examinar detenidamente el documento antes de firmar.
  - **Columna Izquierda (Panel de Firma):** Contiene los controles de decisión y autenticación.

#### B. Panel de Firma (Formulario)
1. **Observaciones:** Campo de texto (`textarea`) de máximo 2-3 filas.
2. **Decisión (Radios):** Opción excluyente entre "Aprueba" (`APRUEBA`) y "Rechaza" (`RECHAZA`).
3. **Motivo de Rechazo:** Si se selecciona "Rechaza", se despliega un combo selector (`select`) cargado desde el endpoint `/api/servicio/leanglobal/obtnerMotivosRechazo` (tabla `tflw_motivo_rechazo`).
4. **Contraseña FES (PIN OTP):** 
   - Un input para código OTP de 4 dígitos.
   - **IMPORTANTE:** Para resguardar la seguridad visual, el PIN debe ingresarse oculto mediante máscaras de contraseña (aplicando propiedades CSS como `-webkit-text-security: disc;` o `text-security: disc;` sobre los elementos de input).

#### C. Lógica de Envío desde Cliente
1. **Pre-procesado de clave:** Cuando el usuario hace clic en "Firmar", el frontend debe calcular inmediatamente el hash SHA-256 del PIN de 4 dígitos ingresado (`passFes.value`) en el navegador antes de enviarlo a la red:
   ```javascript
   async function hashSHA256(texto) {
     const encoder = new TextEncoder();
     const data = encoder.encode(texto);
     const hashBuffer = await crypto.subtle.digest('SHA-256', data);
     return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
   }
   ```
2. **Envío de datos:** Realiza un POST a `/api/signature/` con el siguiente payload JSON de ejemplo:
   ```json
   {
     "origenPath": "/u05/LeanDocs/terracon/archivo_no_firmado.pdf",
     "destinoFolder": "/u05/LeanDocs/terracon/",
     "id_flow_stp": 45,
     "id_flow": 12,
     "id_user": 101,
     "pass_fes": "[SHA-256 HASH DE LA CLAVE FES]",
     "aprueba_rechaza": "APRUEBA",
     "observaciones": "Aprobado sin novedades",
     "geo_latitude": -33.456,
     "geo_longitude": -70.648,
     "metodo_autenticacion": "OTP",
     "rut": "12.345.678-9",
     "nombre": "Juan Pérez",
     "rol_nombre": "Inspector de Seguridad"
   }
   ```

---

### 2. BACKEND: GENERACIÓN Y FIRMA DE DOCUMENTOS

#### A. Modelo de Datos PostgreSQL
Interactúa con las siguientes tablas:

*   **`tfmg_file` (Archivos):**
    - `id_doc` (SERIAL PK), `tipo_doc` (VARCHAR, ej. 'INFORME_SST'), `mimetype` (VARCHAR, ej. 'application/pdf'), `name_doc_orig` (VARCHAR), `name_doc_interno` (VARCHAR, UUID.pdf), `path_doc` (VARCHAR, ej. `/u05/LeanDocs/`), `id_user` (INTEGER), `estado` (VARCHAR).
*   **`tfes_signatures` (Firmas):**
    - `id_fes` (SERIAL PK), `id_user` (INTEGER), `id_doc` (INTEGER, FK a `tfmg_file`), `hash_pdf` (VARCHAR, SHA-256 del PDF firmado final), `codigo_validacion` (UUID), `observaciones` (TEXT), `aprueba_rechaza` (VARCHAR), `id_motivo_rechazo` (INTEGER), `ip_firma` (VARCHAR), `user_agent` (VARCHAR), `geo_latitude` (NUMERIC), `geo_longitude` (NUMERIC), `metodo_autenticacion` (VARCHAR), `tsa_token` (BYTEA), `fecha_firma` (TIMESTAMP).

#### B. Flujo del Servidor al Recibir la Petición
1. **Validación FES:** Compara el hash FES (`pass_fes`) recibido con el campo `pass_hash_fes` de la tabla `tsec_users` para el `id_user` indicado. Si no coincide, retorna un error de credenciales (`401 Unauthorized`).
2. **Generación / Carga del PDF:** Carga el PDF no firmado actual (`origenPath`).
3. **Modificación del PDF con `pdf-lib` (Estampas Visuales):**
   - **Pie de Página (Todas las páginas / Última página):**
     * Dibuja una barra horizontal azul oscuro (`RGB 0.16, 0.24, 0.40`) de 32px de alto en la base.
     * Escribe el texto institucional indicando la validez del documento, una URL de verificación (`https://servidor.leanglobal.cl/validador-doc`), un código corto (primeros 10 caracteres del UUID en mayúsculas sin guiones) y un código QR de 24x24 px a la derecha que apunte a la ruta de descarga pública del archivo.
   - **Cuadro de Firma Principal:**
     * Dibuja un rectángulo de 515x120 px con borde negro en la base de la última página (o añade una página extra de dimensiones `[595, 842]` si no hay espacio libre).
     * Coloca un código QR grande (100x100 px) a la izquierda y un bloque de texto a la derecha con: Nombre, RUT, Rol, Fecha de Firma, Autenticación (FES), UUID, Estado y las Observaciones provistas.
4. **Cálculo de Hash SHA-256:** Calcula el hash del PDF firmado resultante en disco para asegurar que no se manipule posteriormente.
5. **Timestamping TSA (Sello de Tiempo RFC 3161):**
   - Genera una query TSQ local usando el binario OpenSSL:
     `openssl ts -query -data <destinoPath> -no_nonce -sha256 -cert -out <tsqPath>`
   - Realiza un POST HTTP al servidor FreeTSA (`https://freetsa.org/tsr`) enviando los bytes del TSQ con el encabezado `'Content-Type: application/timestamp-query'`.
   - Recupera el token binario de respuesta (`tsa_token`).
6. **Persistencia y Registro:**
   - Mueve el PDF firmado a la ruta permanente con un nombre único basado en UUID.
   - Crea un registro del nuevo PDF firmado en `tfmg_file`.
   - Inserta la firma de auditoría en `tfes_signatures` incluyendo el `tsa_token` y el `hash_pdf`.
   - Retorna la respuesta de confirmación al cliente y actualiza el estado del flujo.
