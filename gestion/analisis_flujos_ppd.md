# 📋 ANÁLISIS DE ARQUITECTURA: FLUJO DE APROBACIÓN Y FIRMA FES PARA PPD 2.0

**Proyecto:** Terracon PWA & Web App  
**Documento:** `gestion/analisis_flujos_ppd.md`  
**Fecha de Creación:** 2026-09-03  
**Estado:** Propuesta Técnica / En Revisión  

---

## 🎯 1. Contexto y Objetivos del Negocio

Los **Partes de Producción Diaria (PPD)** registran el avance físico de partidas de obra, dotación de personal, horas hombre, maquinaria y registros específicos (como PKs de oleoductos o cámaras de inspección) en proyectos de mantenimiento y construcción (ej. *Sonacol*, *ENAP*, *Metrogas*).

### Objetivos Clave:
1. **Desacople de Surveys:** Mantener el modelo transaccional ágil de tareas y cartas Gantt (`tppd_cabecera` / `tppd_detalle`), sin forzar la creación de encuestas genéricas.
2. **Flujo Formal de Aprobación:** Integrar una secuencia jerárquica de validación entre **Supervisor de Terreno (Emisor)** y **Administrador de Contrato (Aprobador)**.
3. **Firma Electrónica Simple (FES):** Estampar firmas digitales con valor legal probatorio, código QR de verificación, hash SHA-256 del documento y Sello de Tiempo RFC 3161 en un PDF oficial generado por el sistema.
4. **Bandeja Unificada de Pendientes:** Permitir que el Administrador de Contrato visualice y firme PPDs desde su bandeja habitual de firmas en Web App o PWA.

---

## 🔄 2. Diagrama de Secuencia del Flujo de Aprobación

```mermaid
sequenceDiagram
    autonumber
    actor Sup as 👷 Supervisor de Terreno
    actor Admin as 👨‍💼 Administrador de Contrato
    actor Ito as 🏢 ITO / Mandante (Opcional)
    participant PPD as 📱 Módulo PPD (PWA / Web)
    participant Motor as ⚙️ Motor de Flujos (tflw_*)
    participant PDF as 📄 Generador PDF & FES (Puppeteer/pdf-lib)

    Note over Sup,PPD: 1. Registro de Jornada en Terreno
    Sup->>PPD: Ingresa tareas, dotación, horas y recursos en ppd2.vue
    Sup->>PPD: Presiona "Cerrar Jornada y Firmar"
    PPD->>PDF: Genera PDF versión preliminar A4 (tfmg_file)
    Sup->>PPD: Firma Paso 1 con PIN OTP (4 dígitos hasheado SHA-256)
    PPD->>Motor: Paso 1 'APROBADO' ➔ Paso 2 'PENDIENTE'
    Motor-->>Admin: Encola notificación por email + Alerta en Bandeja

    Note over Admin,PPD: 2. Revisión de Contrato
    Admin->>PPD: Accede a Bandeja "Mis Firmas Pendientes"
    Admin->>PPD: Previsualiza PDF con datos y firma del Supervisor
    alt Si los datos tienen inconsistencias o errores
        Admin->>PPD: Presiona "Rechazar" + Ingresa Motivo/Observación
        PPD->>Motor: Paso 2 'RECHAZADO' ➔ Flujo devuelto
        Motor-->>Sup: Notificación de rechazo y jornada vuelve a 'BORRADOR'
    else Si los datos están conformes
        Admin->>PPD: Presiona "Aprobar" + Ingresa PIN OTP FES
        PPD->>PDF: Estampa 2da Firma FES + QR + Sello TSA RFC 3161
        PPD->>Motor: Paso 2 'APROBADO' ➔ Flujo 'FINALIZADO'
        Motor-->>Ito: (Opcional) Envío de PPD Oficial por correo al Cliente
    end
```

---

## 🏗️ 3. Ciclo de Vida y Estados de la Jornada

| Estado de Jornada | Estado de Flujo (`tflw_*`) | Acciones Permitidas | Responsable |
| :--- | :--- | :--- | :--- |
| **`BORRADOR`** | Sin flujo activo o `EN ESPERA` | Edición completa de tareas, cuadrillas y horas. | Supervisor de Terreno |
| **`PENDIENTE_VALIDACION`** | Paso 2: `PENDIENTE` | Lectura de datos. Bloqueo de edición para supervisores. | Administrador de Contrato |
| **`RECHAZADO`** | Paso 2: `RECHAZADO` | Desbloqueo de edición para corregir observaciones. | Supervisor de Terreno |
| **`VALIDADO_FIRMADO`** | Paso 2: `APROBADO` (Flujo Finalizado) | Documento cerrado inmutable. Solo descarga y consulta. | Auditoría / Cliente |

---

## 🗄️ 4. Modelo de Datos y Vínculo con el Motor de Flujos (`tflw_*`)

### A. Cabecera de Flujo Desacoplada (`tflw_flows`)
Se incorpora el campo `id_ppd_cabecera` (o `tipo_origen = 'PPD'`) para vincular una instancia de flujo directamente a la jornada diaria del contrato:
* `id_flow`: Identificador secuencial de la instancia.
* `id_ppd_cabecera`: FK a la cabecera de la jornada diaria en `tppd_cabecera`.
* `id_flow_tmpl`: Plantilla de flujo configurada (ej. Template PPD Servidumbres).
* `estado_flow`: `'EN_PROCESO'`, `'APROBADO'`, `'RECHAZADO'`.

### B. Plantilla de Pasos (`tflw_template_steps`)
* **Paso 1 (Orden 1):** Rol `_EJEC` (Supervisor de Terreno asignado al proyecto).
* **Paso 2 (Orden 2, `flag_flow_fin = true`):** Rol `_APROB` (Administrador de Contrato).

### C. Instancia de Pasos (`tflw_flow_steps`)
* Registra el usuario específico, fecha de firma, decisión (`APRUEBA`/`RECHAZA`), observaciones, `id_doc_in` (PDF de entrada) e `id_doc_out` (PDF resultante con la firma estampada).

---

## 📄 5. Especificaciones del Documento PDF, Biblioteca y Estampado FES

1. **Maqueta Base (`PpdReportDocument.vue` / Puppeteer A4):**
   * **Encabezado Corporativo Obligatorio:** Debe renderizar el logotipo corporativo oficial de **Terracon Grupo** (`@/assets/logo.png`, inyectado como Data URI / URL absoluta para compatibilidad total entre navegador y Puppeteer `/exportar/generar-desde-html`). Queda estrictamente prohibido el uso de íconos genéricos simulados (`mdi-office-building` o `mdi-home-analytics`).
   * **Metadatos de Cabecera y Correlativo Oficial por Contrato (`correlativo_contrato`):** Nombre del proyecto (`MANTENCIÓN DE SERVIDUMBRE 2026`), fecha de la jornada, código de protocolo (`TPI-OTC-PRT-563-Rev.1`), revisión, norma aplicable y **Folio / N° Parte Diario correlativo del contrato** (`correlativo_contrato` en `tppd_diario_actividad`, anclado para Sonacol `id_proyecto = 1` en **`N° 835`** para la jornada del `25-11-2026`, numerando correlativamente hacia atrás las jornadas previas y `836, 837...` las siguientes).
   * **Cuerpo:** Apertura de actividades diarias, detalle de actividades de mantención y producción por oleoducto (PK Inicio/Término), KPI y totales detallados por actividad.
2. **Estructura en Biblioteca Documental (`gestionDocumentos.vue`):**
   * Bajo **Cliente: Sonacol (`id_empresa = 3`) ➔ Proyecto: MANTENCIÓN DE SERVIDUMBRE (`id_proyecto = 1`)**, se dispone la carpeta **`Partes de Producción Diaria (PPD)`**.
   * Dentro de dicha carpeta, los documentos se agrupan en subcarpetas mensuales (`Octubre 2026`, `Septiembre 2026`, ..., `Enero 2026`) ordenadas cronológicamente de forma descendente, permitiendo visualizar el documento (`Ver Doc` ➔ `<PpdReportDocument>`) y descargar el PDF firmado.
   * El árbol respeta el aislamiento RBAC por contrato del usuario conectado.
3. **Pie de Página y Cuadros de Firma (`pdf-lib` / `<FirmaDialog>`):**
   * **Cuadro Izquierdo (Emisor):** *Supervisor de Terreno* (Nombre, RUT, Fecha/Hora, Hash SHA-256, QR de validación).
   * **Cuadro Derecho (Validador):** *Administrador de Contrato* (Nombre, RUT, Fecha/Hora, Hash SHA-256, QR de validación).
4. **Sellado de Tiempo y Persistencia:**
   * Sello de Tiempo RFC 3161 obtenido vía TSA oficial.
   * Almacenamiento físico del PDF final en volumen permanente: `/u05/LeanDocs/ppd/{UUID}.pdf`.

---

## 📌 6. Definiciones Pendientes / Puntos de Acuerdo

1. **Multi-Supervisor:** Definir si en proyectos con más de un supervisor de terreno, cada uno cierra su cuadrilla individualmente o si existe un Supervisor Líder que consolida y firma la jornada completa.
2. **Firma Cliente / ITO:** Validar si en algún contrato específico se requiere un **Paso 3 opcional** para recepción conforme del Mandante (vía Magic Link / Portal Web).
