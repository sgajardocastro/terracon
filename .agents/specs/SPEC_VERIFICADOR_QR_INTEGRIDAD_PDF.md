# SPEC: Unificación de QR Criptográfico en PDFs y Verificador Público de Integridad Al Byte

**Proyecto:** Terracon (`lg-terracon-main` + `lean-services-dev`)  
**Ambiente Objetivo:** `DEV` (`sch_leansurvey_dev`, `lean-services-dev:3002`, `lg-terracon-dev`)  
**Aislamiento:** `QA` (`sch_leansurvey_qa`, `lean-services-qa:3003`, `lg-terracon-qa`) **100% intocado**.  
**Estado:** Especificación aprobada para implementación Spec-Driven (previo a codificación).

---

## 1. Problema Detectado y Objetivo

Los PDFs generados por los motores de **IRL D.S. N° 44** (`irlModel.js`) y **Firma Colectiva** (`colectivaModel.js`) todavía estampan:
1. Un QR apuntando al archivo crudo (`/api/archivo/terracon/{uuid}.pdf`), que al escanearse solo descarga el archivo sin comprobar integridad ni autenticidad.
2. Un texto de pie de página con la URL legacy `https://servidor.leanglobal.cl/validador-doc`.

Por su parte, la vista pública `/verificar/:codigo` ([verificarDocumento.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/verificarDocumento.vue)) aún no ofrece:
- **Validación al byte contra archivo local:** que un mandante o fiscalizador DT arrastre el PDF recibido por correo/WhatsApp para que el navegador calcule su `SHA-256` vía Web Crypto API y lo compare contra el hash custodiado en el servidor.
- **Vista previa controlada del documento original verificado:** para comparar visualmente la copia impresa contra el original custodiado cuando el código es válido.

---

## 2. Especificación Técnica por Capa

### Capa 1 — Backend (`lean-services-dev`)
1. **[irlModel.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/models/irlModel.js):**
   - Reemplazar `VALIDATION_URL` estática por `${getBaseWebUrl()}/verificar`.
   - En Paso 1 (`firmarEmpleadoIrl`) y Paso 2 (`aprobarPrevencionistaIrl`), generar el QR apuntando a **`${getBaseWebUrl()}/verificar/${codigoPaso1}`** y **`${getBaseWebUrl()}/verificar/${codigoFinal}`** respectivamente, y estampar `${getBaseWebUrl()}/verificar` en el pie de página.
2. **[colectivaModel.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/models/colectivaModel.js):**
   - Reemplazar `VALIDATION_URL` estática por `${getBaseWebUrl()}/verificar`.
   - En `cerrarActividadColectiva`, generar el QR apuntando a **`${getBaseWebUrl()}/verificar/${codigoDisplay}`** y estampar `${getBaseWebUrl()}/verificar` en el pie de página.
3. **[verificacionPublicaController.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/controllers/verificacionPublicaController.js) + [publicRoutes.js](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/backend/src/routes/publicRoutes.js):**
   - Agregar endpoint público de lectura controlada `GET /api/public/verificar/:codigo/pdf`:
     - Resuelve el mismo documento validado por `:codigo` (código 10 chars, UUID, código `DT-*` o hash `SHA-256` de 64 chars).
     - Verifica `existe_en_disco && integro` antes de servir el binario `application/pdf` (`inline`) con header `X-Content-SHA256`.
     - Si el código no existe → `HTTP 404`; si hay discrepancia de integridad → `HTTP 409`.
   - Incluir `pdf_verificado_url: '/public/verificar/' + encodeURIComponent(codigo) + '/pdf'` en la respuesta JSON de `GET /api/public/verificar/:codigo`.

### Capa 2 — Frontend Web (`lg-terracon-main`)
- **[verificarDocumento.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/pages/verificarDocumento.vue):**
  1. **Verificador de Archivo Local (Drag & Drop / `<v-file-input accept=".pdf">`):**
     - Calcula `SHA-256` del archivo en el navegador (`crypto.subtle.digest('SHA-256', arrayBuffer)` — 100% cliente, sin subir archivos).
     - Si ya hay un documento consultado por código, compara `shaLocal === resultado.documento.sha256_disco` mostrando alerta verde **"ARCHIVO IDÉNTICO AL BYTE CON EL ORIGINAL CUSTODIADO"** o roja **"ALERTA: EL ARCHIVO FUE MODIFICADO O NO CORRESPONDE"**.
     - Si no había código ingresado, consulta automáticamente `GET /api/public/verificar/${shaLocal}` para autenticar el PDF solo arrastrándolo.
  2. **Botón *"Ver PDF Original Custodiado"*:**
     - Despliega un panel/modal `<iframe />` con el PDF real obtenido desde `GET /api/public/verificar/:codigo/pdf` para cotejo visual frente a copias impresas.

### Capa 3 — Verificación Obligatoria (Sin Regresiones)
1. **Capa 0 (Gate Negativo):** `GET /api/public/verificar/NOEXISTE99/pdf` → `HTTP 404`.
2. **Capa 2 (API):** `GET /api/public/verificar/DT-AE0ADF237B` incluye `pdf_verificado_url` y `GET /api/public/verificar/DT-AE0ADF237B/pdf` devuelve `HTTP 200`, cabecera `%PDF-` y header `X-Content-SHA256` coincidente con `sha256_disco`.
3. **Capa 3 (Navegador Real `1440×900`):** Abrir `https://servidor.leanglobal.cl/lg-terracon-dev/verificar/DT-AE0ADF237B`, confirmar semáforo verde, selector de archivo PDF local (SHA-256 cliente) y apertura del visor *"Ver PDF Original Custodiado"* con `0` errores de consola.
4. **Aislamiento `QA`:** Confirmar `sch_leansurvey_qa` intacto.
