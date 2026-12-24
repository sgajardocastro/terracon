# 📖 LA BIBLIA DEL PARTE DE PRODUCCIÓN DIARIA (PPD) — VERSIÓN 2.0
## Estándar Oficial de Arquitectura Transaccional Master-Detail, Flujo de Terreno, Sincronización Gantt y Firmas FES

Este documento constituye la especificación técnica definitiva y la fuente canónica de verdad sobre el funcionamiento del módulo de **Parte de Producción Diaria (PPD)** en el Ecosistema LeanGlobal / Terracon.

---

## 🏗️ 1. Filosofía Arquitectónica: Modelo Transaccional Master-Detail

El módulo de PPD opera bajo una arquitectura de **Separación de Responsabilidades** estructurada en tres capas relacionales:

```mermaid
graph TD
    A[Supervisores en Terreno - PWA] -->|Reportan Avances Granulares| B[(tppd_diario_actividad_detalle)]
    B -->|Agrupa en Jornada Única| C[(tppd_diario_actividad - Cabecera)]
    B -->|Sincronización Bidireccional| D[(tpry_gantt_tarea_v3 - Gantt)]
    
    C -->|Lectura Instantánea SQL| E[Dashboard V2 & Tabla Partes Producción]
    C -->|Consolidación Oficial del Día| F[Visor PPD / Protocolo Técnico]
    F -->|Flujo de Firma FES & Puppeteer| G[tflw_flows / PDF Sellado]
```

### A. La Capa Operativa Atómica (`tppd_diario_actividad_detalle`)
* **Propósito**: Almacena cada línea de actividad reportada individualmente por los supervisores en terreno (avances físicos por PK, horas máquina, horas hombre, cámaras atendidas, observaciones y fotos).
* **Concurrencia**: Permite que múltiples cuadrillas y supervisores reporten o modifiquen actividades simultáneamente para la misma fecha sin bloqueos ni sobreescrituras.

### B. La Capa de Documento y Cierre (`tppd_diario_actividad`)
* **Propósito**: Es la **cabecera única de la jornada** por proyecto y fecha (`UNIQUE(id_proyecto, fecha)`).
* **Gestión**: Controla el ciclo de vida del documento (`BORRADOR` $\rightarrow$ `EN_REVISION` $\rightarrow$ `FIRMADO`), los totales acumulados del día y la vinculación con el flujo de firmas electrónicas (`id_flow`) y el archivo PDF sellado (`id_archivo_pdf`).

### C. La Capa de Planificación e Inventario (`tpry_gantt_tarea_v3`)
* **Propósito**: Mantiene el inventario general del proyecto, la estructura EDT y el cronograma planificado vs ejecutado en su columna `json_data`, enlazando cada entrada con el `id_ppd_detalle` que le dio origen.

---

## 🗄️ 2. Modelo de Datos Relacional (PostgreSQL)

```mermaid
erDiagram
    tpry_proyecto ||--o{ tppd_diario_actividad : "1 Proyecto tiene N Jornadas"
    tppd_diario_actividad ||--|{ tppd_diario_actividad_detalle : "1 Jornada contiene N Actividades"
    tsec_users ||--o{ tppd_diario_actividad_detalle : "Supervisor reporta"
    tpry_gantt_tarea_v3 ||--o{ tppd_diario_actividad_detalle : "Planifica"
    tppd_diario_actividad ||--o| tflw_flows : "Instancia Flujo FES"
    tppd_diario_actividad ||--o| tfmg_archivo : "Genera PDF Oficial"
```

### A. Tabla Cabecera: `tppd_diario_actividad`
```sql
CREATE TABLE sch_leansurvey_qa.tppd_diario_actividad (
    id_ppd_diario         SERIAL PRIMARY KEY,
    id_proyecto           INTEGER NOT NULL REFERENCES sch_leansurvey_qa.tpry_proyecto(id_proyecto),
    id_empresa_cliente    INTEGER,
    fecha                 DATE NOT NULL,
    codigo_documento      VARCHAR(100),              -- Ej: PPD-SONACOL-2026-08-11
    
    -- Estado del Documento Diario
    estado                VARCHAR(50) DEFAULT 'BORRADOR', -- 'BORRADOR', 'EN_REVISION', 'FIRMADO', 'APROBADO'
    
    -- Métricas Consolidadas de la Jornada
    total_km              NUMERIC(10,3) DEFAULT 0,
    total_camaras         INTEGER DEFAULT 0,
    total_hh              NUMERIC(10,2) DEFAULT 0,
    total_actividades     INTEGER DEFAULT 0,
    
    -- Integración con Flujo de Firmas FES y Archivo PDF
    id_flow               INTEGER,                   -- FK a tflw_flows
    id_archivo_pdf        VARCHAR(100),              -- UUID o ID de tfmg_archivo
    url_pdf               TEXT,                      -- URL pública o protegida del PDF sellado
    
    -- Auditoría de Cierre
    fecha_cierre          TIMESTAMP,
    id_user_cierre        INTEGER REFERENCES sch_leansurvey_qa.tsec_users(id_user),
    created_at            TIMESTAMP DEFAULT NOW(),
    updated_at            TIMESTAMP DEFAULT NOW(),
    
    -- Unicidad de jornada por Proyecto y Fecha
    CONSTRAINT uq_ppd_proyecto_fecha UNIQUE (id_proyecto, fecha)
);

CREATE INDEX idx_ppd_diario_proj_fecha ON sch_leansurvey_qa.tppd_diario_actividad(id_proyecto, fecha);
CREATE INDEX idx_ppd_diario_estado ON sch_leansurvey_qa.tppd_diario_actividad(estado);
```

### B. Tabla Detalle: `tppd_diario_actividad_detalle`
```sql
CREATE TABLE sch_leansurvey_qa.tppd_diario_actividad_detalle (
    id_ppd_detalle        SERIAL PRIMARY KEY,
    id_ppd_diario         INTEGER NOT NULL REFERENCES sch_leansurvey_qa.tppd_diario_actividad(id_ppd_diario) ON DELETE CASCADE,
    id_user_supervisor    INTEGER NOT NULL REFERENCES sch_leansurvey_qa.tsec_users(id_user),
    
    -- Identificación de la Tarea / EDT
    id_tarea              VARCHAR(100) NOT NULL,     -- ID numérico Gantt (ej: '312') o '__manual_n3__:...'
    codigo_edt            VARCHAR(50),               -- Ej: 1.3.1, 1.3.2, 1.3.5
    nombre_tarea          VARCHAR(255) NOT NULL,     -- Nombre de la tarea o actividad
    partida               VARCHAR(255),              -- Ej: 'Tercera Mantención de servidumbre'
    segmento              VARCHAR(50) NOT NULL,      -- 'servidumbre', 'camaras', 'actividad'
    es_programada_gantt   BOOLEAN DEFAULT TRUE,      -- TRUE si venía de Gantt, FALSE si fue agregada
    
    -- Datos Operativos de Faena
    patrullas             VARCHAR(255),              -- Ej: 'Patrulla Sur', 'Cuadrilla 1'
    oleoducto             VARCHAR(50),               -- QCC, CCM, SFM, MAA, MB, etc.
    linea                 VARCHAR(50),               -- LPG, PL, etc.
    pk_inicio             VARCHAR(20),
    pk_final              VARCHAR(20),
    
    -- Avances y Horas
    km_avance             NUMERIC(10,3) DEFAULT 0,
    camaras_realizadas    INTEGER DEFAULT 0,
    camaras_seleccionadas JSONB,                     -- Array de códigos/nombres de cámaras atendidas
    horas_realizadas      NUMERIC(10,2) DEFAULT 0,
    horas_traslado        NUMERIC(10,2) DEFAULT 0,
    horas_planificadas    NUMERIC(10,2) DEFAULT 0,
    
    -- Sub-items adicionales de terreno
    total_calicatas       INTEGER DEFAULT 0,
    reposicion_pilar      INTEGER DEFAULT 0,
    total_hitos_pintados  INTEGER DEFAULT 0,
    instalacion_senaletica INTEGER DEFAULT 0,
    
    -- Observaciones y Geo
    observaciones         TEXT,
    latitud               NUMERIC(11,8),
    longitud              NUMERIC(11,8),
    
    created_at            TIMESTAMP DEFAULT NOW(),
    updated_at            TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_ppd_detalle_diario ON sch_leansurvey_qa.tppd_diario_actividad_detalle(id_ppd_diario);
CREATE INDEX idx_ppd_detalle_supervisor ON sch_leansurvey_qa.tppd_diario_actividad_detalle(id_user_supervisor);
CREATE INDEX idx_ppd_detalle_tarea ON sch_leansurvey_qa.tppd_diario_actividad_detalle(id_tarea);
```

---

## 📱 3. Flujo Operativo en Terreno (PWA)

```mermaid
sequenceDiagram
    autonumber
    actor Sup as Supervisor (PWA)
    participant PWA as PWA Terracon
    participant API as Backend API
    participant DB as PostgreSQL (Gantt & TPPD)

    Sup->>PWA: 1. Selecciona Proyecto y Fecha de la jornada
    PWA->>API: GET /api/ppd/jornada?id_proyecto=1&fecha=2026-08-11
    API->>DB: Lee tpry_gantt_tarea_v3 y tppd_diario_actividad_detalle
    DB-->>PWA: Retorna lista con estado (Reportadas vs Pendientes)
    
    Sup->>PWA: 2. Selecciona la actividad que ejecutó
    PWA->>PWA: 3. Abre formulario dinámico según segmento
    
    opt Actividad No Programada
        Sup->>PWA: 4. Presiona "+ Agregar Actividad" y define EDT / Partida
    end

    Sup->>PWA: 5. Presiona "Guardar Avance"
    PWA->>API: POST /api/ppd/actividad (Payload de la actividad)
    API->>DB: Asegura Cabecera + INSERT/UPDATE en tppd_diario_actividad_detalle
    API->>DB: Sincroniza json_data en tpry_gantt_tarea_v3 con id_ppd_detalle
    API-->>PWA: Confirmación exitosa (Actividad pasa a estado Reportada)
```

### Paso 1: Selección de Jornada
* El supervisor entra a la PWA y selecciona la **Fecha** a reportar.

### Paso 2: Listado de Actividades del Día
* El sistema muestra las actividades clasificadas en dos estados visuales:
  * 🟢 **Reportadas**: Ya cuentan con registros en `tppd_diario_actividad_detalle` para esa fecha.
  * 🟡 **Pendientes**: Tienen programación en Gantt (`plan > 0`) pero aún no han sido reportadas.

### Paso 3: Captura por Segmento
* El formulario despliega únicamente los campos pertinentes:
  * **Servidumbre / Oleoductos:** Oleoducto, Línea, PK Inicio, PK Final, Km Avance, Horas, Calicatas, Hitos, etc.
  * **Cámaras:** Selector múltiple de cámaras, cantidad realizada, horas y traslados.
  * **Otras Actividades:** Nombre descriptivo, horas y observaciones.

### Paso 4: Trabajos Adicionales (+ Agregar)
* Si la cuadrilla realizó labores fuera de programa, presiona **"+ Agregar Actividad"** y la vincula a la partida correspondiente.

### Paso 5: Guardado Atómico
* El guardado es transaccional por actividad. Múltiples supervisores pueden reportar al mismo tiempo sin colisión.

---

## 🔄 4. Sincronización con la Carta Gantt (`tpry_gantt_tarea_v3`)

### A. Estructura de `json_data` con Vínculo de Trazabilidad
Cada avance registrado en el PPD actualiza la entrada correspondiente en el arreglo `json_data` de la tarea en `tpry_gantt_tarea_v3`, incorporando el **`id_ppd_detalle`**:

```json
[
  {
    "fecha": "2026-08-11",
    "real": "1",
    "value": 0,
    "pk_avance_diario": "1",
    "id_ppd_detalle": 1051,
    "id_user": 206,
    "nombre_user": "Jonathan Antonio Pastene Toledo",
    "patrulla": "Patrulla Sur",
    "oleoducto": "QCC",
    "linea": "LPG",
    "pk_inicio": "006+000",
    "pk_final": "007+000",
    "horasRealizadas": 9,
    "horasTraslado": 2,
    "observaciones": "Desmalezado de servidumbre exceso de maleza"
  }
]
```

### B. Consolidación Multi-Cuadrilla
Si múltiples supervisores reportan sobre la misma tarea en la misma fecha (ej: Cuadrilla Norte 1 Km y Cuadrilla Sur 2 Km):
* `tppd_diario_actividad_detalle` guarda **2 filas independientes**.
* `tpry_gantt_tarea_v3.json_data` consolida el total diario (`real = 3`) y almacena el array de referencias `reportes_ppd: [1051, 1052]`.

---

## 📊 5. Consolidación Web, Dashboard y Visor PDF

### A. Consultas SQL Nativas de Alto Rendimiento
* **Dashboard Diario / Mensual:**
  ```sql
  SELECT fecha, estado, total_km, total_camaras, total_hh, total_actividades, url_pdf
  FROM sch_leansurvey_qa.tppd_diario_actividad
  WHERE id_proyecto = :id_proyecto AND fecha BETWEEN :desde AND :hasta
  ORDER BY fecha DESC;
  ```
* **Visor PPD Consolidado (Modal y PDF):**
  ```sql
  SELECT c.*, d.*, u.name_frst, u.apellido_pat
  FROM sch_leansurvey_qa.tppd_diario_actividad c
  JOIN sch_leansurvey_qa.tppd_diario_actividad_detalle d ON d.id_ppd_diario = c.id_ppd_diario
  LEFT JOIN sch_leansurvey_qa.tsec_users u ON u.id_user = d.id_user_supervisor
  WHERE c.id_proyecto = :id_proyecto AND c.fecha = :fecha
  ORDER BY d.codigo_edt, d.id_ppd_detalle;
  ```

### B. Reglas de Renderizado en el Documento Oficial
1. **Línea / Oleoducto**: Debe presentarse combinado cuando ambos valores existan (ej: `CCM / LPG`).
2. **Observaciones Unificadas**: Cada fila de actividad despliega su propia observación en la tabla principal; se elimina la tabla redundante al pie de página.
3. **Firmas y Trazabilidad**: El reporte lista todas las cuadrillas y supervisores que participaron en la jornada.

---

## 🔐 6. Ciclo de Cierre y Firma Electrónica (FES) PPD 2.0

```mermaid
sequenceDiagram
    autonumber
    actor U as Supervisor / Usuario FES
    participant V as PpdReportDocument.vue (Frontend)
    participant E as POST /api/exportar/generar-desde-html
    participant S as POST /api/ppd/firmar (Backend)
    participant BD as tppd_diario_actividad (PostgreSQL)

    U->>V: Ingresa PIN OTP y pulsa "Firmar Parte de Producción"
    V->>V: Inyecta firma local con QR (UUID pre-generado)
    V->>E: Envía HTML enriquecido con maqueta A4
    E-->>V: Retorna PDF generado en /u05/LeanDocs/ppd/{UUID}.pdf
    V->>S: Invoca POST /api/ppd/firmar con payload de firma y pdfDocName
    S->>BD: UPDATE tppd_diario_actividad (estado='APROBADO', approval_exec, url_pdf, fecha_cierre)
    BD-->>S: Confirma actualización de cabecera
    S-->>V: Retorna status 200 OK con cabecera firmada
    V->>V: Actualiza estado a APROBADO y habilita botón "Ver PDF"
```

1. **Aislamiento de Dominio**: Los endpoints `POST /api/ppd/firmar` y `POST /api/ppd/reabrir` operan exclusivamente sobre `tppd_diario_actividad`, garantizando cero impacto e interferencia con los flujos de surveys tradicionales (`tsrv_survey` / `/signature/UpdApprovalExec` / `/survey/ReopenSurvey`).
2. **`BORRADOR`**: Edición abierta para todos los supervisores asignados al proyecto. El botón **"Firmar Parte de Producción"** permanece visible para usuarios autorizados (`AVAN_APRB` / Rol 35).
3. **`EN_REVISION`**: Se congela el ingreso de datos en la PWA; el Administrador valida la sábana consolidada.
4. **`APROBADO` / `FIRMADO`**: Documento sellado con firma FES, `url_pdf` asignado y persistido en `approval_exec` de `tppd_diario_actividad`. Se habilita el botón **"Ver PDF"** y, si el usuario tiene permisos de reapertura (`AVAN_VERIF` / Rol 34), el botón **"Reabrir Parte de Producción"**.
5. **Reapertura a `BORRADOR` (`POST /api/ppd/reabrir`)**: Resetea `estado = 'BORRADOR'`, vacía `approval_exec = '[]'`, elimina `url_pdf = NULL` y limpia `fecha_cierre` e `id_user_cierre`, permitiendo editar y volver a firmar.

---

## 📜 7. Glosario de Tablas y Correspondencia

| Tabla | Capa | Función Principal |
| :--- | :--- | :--- |
| `tppd_diario_actividad` | Master | Cabecera del PPD diario, totales de jornada, estado de firma y enlace al PDF sellado. |
| `tppd_diario_actividad_detalle` | Detail | Registro atómico de cada actividad ejecutada por supervisor y patrulla. |
| `tpry_gantt_tarea_v3` | Plan / Gantt | Cronograma EDT, fechas planificadas y avance real acumulado con puntero `id_ppd_detalle`. |
| `tflw_flows` | Firma FES | Motor de flujo de aprobación y firmas electrónicas. |
| `tfmg_archivo` | Archivos | Repositorio de almacenamiento de evidencias y PDFs finales. |

---

## 🚀 8. Registro de Implementación, Migración y Verificación Empírica (Walkthrough)

### A. Resultados de la Migración Histórica (ETL)
Se realizó la ingesta y transformación completa desde la estructura legacy (`tsrv_survey.body_exec`) hacia el modelo relacional Master-Detail:

* **QA (`sch_leansurvey_qa`)**:
  * **15 Jornadas** diarias consolidadas en `tppd_diario_actividad`.
  * **142 Actividades** atómicas registradas en `tppd_diario_actividad_detalle`.
  * Verificación de la jornada del **11 de Agosto de 2026**:
    * **16 Actividades** concurrentes de **5 Supervisores** (Jonathan Pastene, Carolina Labraña, Nicolás Hidalgo, Miguel Meneses, Supervisor Obra).
    * **Métricas Consolidadas:** `160.000 KM` | `18 Cámaras` | `135.00 HH`.
* **DEV (`sch_leansurvey_dev`)**:
  * **49 Jornadas** diarias migradas.
  * Replicación de esquemas DDL y aislamiento de `search_path`.

### B. Endpoints de la API Transaccional (`/api/ppd/*`)
* `GET /api/ppd/jornada`: Retorna tareas planificadas (`tpry_gantt_tarea_v3`) vs reportadas en terreno para una fecha y proyecto.
* `POST /api/ppd/actividad`: **Upsert Inteligente** por terna `(id_ppd_diario, id_user_supervisor, id_tarea)` y por `id_ppd_detalle`. Recalcula totales de jornada atómicamente y actualiza `tpry_gantt_tarea_v3.json_data`.
* `GET /api/ppd/diario`: Documento completo consolidado de la jornada para el visor web y Puppeteer.
* `GET /api/ppd/resumen`: Listado histórico de jornadas con subtotales agregados para Dashboard y tablas.
* `DELETE /api/ppd/actividad`: Eliminación granular por ID o por clave `(id_proyecto, fecha, id_tarea, id_user_supervisor)` con recálculo inmediato de cabecera y limpieza en Gantt.

### C. Reglas de Interfaz y Experiencia de Usuario (UI/UX)
1. **Tabla de Partes de Producción (`PartesProduccionTable.vue`)**:
   * Encabezado de actividades expandidas: `EDT | Partida | Actividad | Geoloc | Oleoducto | Supervisor | Patrulla | Km Mantención | Cámaras`.
   * Despliegue y Visor Modal de Geolocalización:
     * El chip de coordenadas `📍 Lat, Lon` es interactivo.
     * Al hacer clic, abre un modal centrado en OpenStreetMap con marcador exacto, popup con detalles de la actividad (EDT, Partida, Supervisor, Oleoducto/Línea) y enlace directo a **Google Maps**.
   * Botón **VER PDF**: se renderiza de inmediato en la columna "Acceso al informe" cuando la jornada tiene `url_pdf` registrado (apuntando a `/archivo/ppd/{UUID}.pdf`).
   * Refresco automático: la tabla recarga datos en caliente al recibir el evento `@signed` o al cerrar el modal visor.
2. **Visor de Reporte y Protocolo Oficial (`PpdReportDocument.vue`)**:
   * Carga directa desde `/api/ppd/diario` con soporte multi-supervisor.
   * Renderizado condicional resiliente sobre `reportSurveyData || ppdDiarioData`.
   * Despliegue explícito del supervisor por actividad (`row.supervisor || row.entry?.supervisor_nombre`), eliminando el fallback ciego *"Sin registrar"*.
   * Control de botones en toolbar: `isAlreadySigned` evalúa el estado del PPD 2.0 y la existencia de firmas FES / `url_pdf`. Una vez firmado, el botón morado **"Firmar Parte de Producción"** se oculta automáticamente, mostrando únicamente el botón verde **"Ver PDF"**.
3. **Captura en Terreno (`Ppd2View.vue`)**:
   * Captura de geolocalización por tarjeta (`getGeoState(task.idTarea)` con fallback a `geoUser`).
   * Filtrado inteligente de borradores vacíos al cargar jornadas planificadas.
   * Eliminación sincronizada bidireccional mediante `DELETE /api/ppd/actividad`.

