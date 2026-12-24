# Manejo de Documentos PDF y Firma FES (Modelo No-Survey / Directo)

Este documento detalla el patrón arquitectónico simplificado empleado en el módulo **SST** (Seguridad y Salud en el Trabajo) para la generación de PDFs, validación de Firma Electrónica Simple (FES) y cierre de informes sin depender del flujo dinámico de inspecciones/flujos de aprobación tradicionales.

---

## 🏗️ Flujo de Trabajo (Arquitectura Directa)

```mermaid
sequenceDiagram
    participant FE as Frontend (Vue 3)
    participant BE as Backend (Express)
    participant DB as Base de Datos (PostgreSQL)

    Note over FE: 1. Generación del Documento
    FE->>FE: Compila HTML de Impresión (getSecurityReportHtml)
    FE->>BE: POST /sst/generate-pdf-html/:id_informe { htmlContent }
    BE->>BE: Genera PDF con Puppeteer (generarPDFDesdeHtml)
    BE->>BE: Registra archivo en disco y base de datos (tfmg_file)
    BE->>DB: UPDATE tsst_informes SET url_pdf = ...
    BE-->>FE: Retorna { url_pdf }

    Note over FE: 2. Validación de Firma Electrónica Simple (FES)
    FE->>FE: Muestra FirmaDialog con is-report="true"
    FE->>FE: Usuario ingresa su clave FES de 4 dígitos
    FE->>BE: POST /usuarios/verifyFes { id_user, pass_fes (hash SHA256) }
    BE->>DB: Verifica pass_fes contra la tabla tusr_usuarios
    BE-->>FE: Retorna { success: true }

    Note over FE: 3. Finalización y Cierre del Informe
    FE->>BE: POST /sst/informe/:id_informe { estado: 'TERMINADO', data_json: ... }
    BE->>DB: UPDATE tsst_informes SET estado = 'TERMINADO', data_json = ...
    BE-->>FE: Retorna informe actualizado
    FE->>FE: Dispara evento 'report-status-updated' para refrescar sidebar
```

---

## 🛠️ Detalle de Componentes y Endpoints

### 1. Generación de PDF desde HTML
* **Ruta de almacenamiento**: `/u05/LeanDocs/sst_informes/` (o `/u05/LeanDocs/auditoria/`).
* **Endpoint backend**: `POST /api/sst/generate-pdf-html/:id_informe`
  - Recibe el HTML completo generado en el cliente.
  - Llama a `generarPDFDesdeHtml(htmlContent, fileName)` en el servidor CentOS.
  - Guarda la ruta lógica usando el `archivoController.guardarArchivoDesdeRuta`.
  - Actualiza el campo `url_pdf` de `sch_leansurvey_dev.tsst_informes`.

### 2. Validación de Clave FES
* **Componente**: [FirmaDialog.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/FirmaDialog.vue) con la propiedad `:is-report="true"`.
* **Procesamiento**:
  - Obtiene el OTP de 4 dígitos, le aplica un hash `SHA256` en el cliente.
  - Realiza una llamada HTTP directa a `POST /usuarios/verifyFes` con el payload `{ id_user, pass_fes: hash }`.
  - Si el backend responde exitosamente (`200 OK`), el diálogo se cierra y emite `@firmado-directo`.

### 3. Actualización de Estado y Cierre
* **Endpoint backend**: `POST /api/sst/informe/:id_informe`
  - Recibe el estado (`TERMINADO`) y los datos serializados en `data_json`.
  - Actualiza la tabla `tsst_informes`.
* **Notificación de Estado**:
  - El frontend despacha un evento global en el navegador:
    ```javascript
    window.dispatchEvent(new CustomEvent('report-status-updated'));
    ```
  - El sidebar ([FileExplorer.vue](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/components/FileExplorer.vue)) escucha este evento para volver a consultar los estados de los informes mediante `GET /sst/informes-estados` y actualizar los chips de **Abierto** (verde) a **Cerrado** (gris con candado) inmediatamente.
