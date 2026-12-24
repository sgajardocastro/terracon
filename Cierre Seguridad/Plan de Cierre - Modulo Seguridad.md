# 📋 Plan de Cierre de Pendientes: Módulo de Seguridad

Este plan estructura la ejecución de mejoras y ajustes para el Módulo de Seguridad en sus tres ejes fundamentales: **Surveys Generales**, **Protocolo IRL** e **Informes de Seguridad (Web)**.

---

## 🎯 Resumen de los 3 Puntos del Plan

```mermaid
graph TD
    P1["1. Surveys Generales"] --> BD1["Capa 1: BD tsrv_templates"]
    P1 --> PWA1["Capa 2: PWA Componente Clean"]
    P1 --> PDF1["Capa 3: Visor verSurveyPrint A4"]
    
    P2["2. Protocolo IRL - DS 44"] --> DISP["Prevencionista Dispara IRL"]
    DISP --> EMAIL1["Correo Magic Link → Empleado"]
    EMAIL1 --> FIRMA1["Empleado Firma FES en Navegador"]
    FIRMA1 --> EMAIL2["Notificación → Prevencionista"]
    EMAIL2 --> FIRMA2["Prevencionista Firma FES (Web o Magic Link)"]
    FIRMA2 --> PDF2["PDF Final con Doble Estampado FES + TSA"]

    P3["3. Informes de Seguridad"] --> V1["VerificationTab.vue"]
    P3 --> V2["Dashboard SST"]
    P3 --> V3["Persistencia JSON"]
```

---

## 📌 Punto 1: Surveys Generales (Protocolos de Terreno)

### Alcance
Garantizar que todos los formularios de encuestas e inspecciones de terreno funcionen de forma punta a punta sin errores de renderizado ni volcados JSON crudos en los reportes impresos.

### Metodología de 3 Capas por Template
1. **Capa 1 (Base de Datos):**  
   * Verificar en `sch_leansurvey_qa.tsrv_templates` que `header_seed = NULL` para plantillas hardcoded.  
   * Asignar `id_flow_tmpl = 1` y `body_seed` con `isCustom: true` + arreglo `segmentos`.
2. **Capa 2 (PWA Frontend):**  
   * Formulario limpio en Vue 3 con campos iniciales vacíos `""`.  
   * Captura de fotografías con doble fallback (`base64` local / `url` pública).
3. **Capa 3 (Visor PDF - `verSurveyPrint.vue`):**  
   * Añadir identificador a `INLINE_EXCLUDED_TYPES`.  
   * Plantilla HTML A4 corporativa para Puppeteer.

---

## 📌 Punto 2: Protocolo IRL — Doble Firma FES vía Magic Link (DS 44)

> [!IMPORTANT]
> **Decisión de arquitectura:** Se descarta el flujo vía PWA instalada (APK Android). El empleado firma desde un **Magic Link en cualquier navegador** (Android, iOS, PC). El Prevencionista firma desde la **Web App** o desde un **segundo Magic Link por correo**.

### 2.1 Marco Legal y Requisito de Doble Firma

El **Decreto Supremo N.º 44** y el **Código del Trabajo (Art. 184)** exigen:
- Que el empleador **informe** los riesgos laborales al trabajador.
- Que el trabajador **acuse recibo** de la información.

Esto requiere **dos firmas** en el documento IRL:

| Orden | Firmante | Rol Legal | Acción |
|:---:|:---|:---|:---|
| 1 | **Empleado / Trabajador** | Acusa recibo de la información de riesgos | `EJECUTA` |
| 2 | **Prevencionista / Representante Terracon** | Certifica que entregó la información y el trabajador la comprendió | `APRUEBA` |

---

### 2.2 Diagrama de Secuencia Completo (Doble Firma)

```mermaid
sequenceDiagram
    participant PRV as Prevencionista (Web App)
    participant BE as Backend (lean-services-qa:3003)
    participant DB as PostgreSQL (sch_leansurvey_qa)
    participant SMTP as Servidor SMTP
    participant EMP as Empleado (Navegador Móvil)
    participant TSA as FreeTSA (RFC 3161)

    Note over PRV: ═══ FASE 1: DISPARO DEL PROCESO IRL ═══
    PRV->>BE: POST /api/irl/iniciar { id_user_empleado, id_template_irl, id_user_prevencionista }
    BE->>DB: INSERT tirl_tokens (token_uuid, id_user, id_template, id_user_prev, expires_at, used=false)
    BE->>DB: INSERT tsrv_survey (id_template, estado='CREADO')
    BE->>DB: INSERT tflw_flows (id_survey, id_flow_tmpl=2)
    BE->>DB: INSERT tflw_flow_steps x2 (Paso 1: empleado EJECUTA, Paso 2: prevencionista APRUEBA)
    BE->>BE: Puppeteer genera PDF inicial del IRL (3 segmentos del cargo)
    BE->>DB: INSERT tfmg_file (name_doc_interno, estado='CREADO')
    BE->>SMTP: Envía correo al empleado con Magic Link
    Note over SMTP: Plantilla dark mode (leanglobal_email_standards)<br/>Botón: "Revisar y Firmar IRL"<br/>URL: https://servidor.leanglobal.cl/lean-services-qa/irl/firmar?token=UUID
    SMTP-->>EMP: 📧 Correo recibido en celular
    BE-->>PRV: { success: true, id_survey, id_flow, token }

    Note over EMP: ═══ FASE 2: EMPLEADO FIRMA (PASO 1) ═══
    EMP->>BE: GET /irl/firmar?token=UUID
    BE->>DB: SELECT * FROM tirl_tokens WHERE token=$1 AND used=false AND expires_at > NOW()
    alt Token inválido o expirado
        BE-->>EMP: Página de error "Enlace expirado o ya utilizado"
    end
    BE->>DB: SELECT body_seed FROM tsrv_templates WHERE id_template = (token.id_template)
    BE->>DB: SELECT name_frst, apellido_pat, rut FROM tsec_users WHERE id_user = (token.id_user)
    BE-->>EMP: Página HTML responsive con visor de documentos IRL

    Note over EMP: Empleado navega los 3 segmentos del IRL
    EMP->>EMP: Segmento 1: Verifica EPPs entregados (7 comboBox)
    EMP->>EMP: Segmento 2: Lee documento de Inducción del Cargo (verDoc)
    EMP->>EMP: Segmento 3: Revisa Documentación Complementaria (~23 verDoc)
    
    Note over EMP: Empleado firma
    EMP->>EMP: Ingresa email + contraseña + PIN FES (4 dígitos)
    EMP->>EMP: crypto.subtle.digest('SHA-256', PIN) → pass_fes hash
    EMP->>BE: POST /api/irl/firmar { token, email, password, pass_fes, decision: 'ACEPTA', datos_epp: {...} }
    
    Note over BE: Validación de identidad (3 factores)
    BE->>DB: SELECT * FROM tsec_users WHERE email=$1
    BE->>BE: bcrypt.compare(password, password_hash) → OK?
    BE->>DB: Verifica pass_fes === tsec_users.pass_hash_fes → OK?
    
    Note over BE: Estampado FES #1 (Empleado)
    BE->>BE: pdf-lib abre PDF del IRL
    BE->>BE: Dibuja Cuadro FES #1 (Nombre, RUT, Cargo, Fecha, UUID FES, QR)
    BE->>BE: SHA-256 del PDF firmado
    BE->>TSA: Solicita sello de tiempo RFC 3161
    TSA-->>BE: tsa_token_1
    BE->>DB: INSERT tfes_signatures (id_flow_stp=paso1, firmante=empleado, hash, tsa_token)
    BE->>DB: UPDATE tflw_flow_steps SET estado='EJECUTADO' WHERE orden=1
    BE->>DB: UPDATE tflw_flow_steps SET estado='PENDIENTE' WHERE orden=2 (activa paso del prevencionista)
    BE->>DB: UPDATE tirl_tokens SET used=true WHERE token=$1
    BE-->>EMP: ✅ Página de confirmación "Firma registrada exitosamente"

    Note over BE: ═══ FASE 3: NOTIFICACIÓN AL PREVENCIONISTA ═══
    BE->>DB: SELECT email FROM tsec_users WHERE id_user = (token.id_user_prev)
    BE->>SMTP: Envía correo al Prevencionista
    Note over SMTP: Asunto: "IRL Firmado por [Nombre Empleado] - Pendiente su Aprobación"<br/>Botón: "Revisar y Aprobar IRL"<br/>URL: Magic Link o enlace directo a la Web App

    Note over PRV: ═══ FASE 4: PREVENCIONISTA FIRMA (PASO 2) ═══
    alt Opción A: Desde la Web App (lg-terracon-main)
        PRV->>PRV: Abre Bandeja de Aprobaciones Pendientes
        PRV->>PRV: Ve el PDF con la firma del empleado estampada
        PRV->>PRV: Ingresa PIN FES → SHA-256
        PRV->>BE: POST /api/signature { pass_fes, id_flow_stp, decision: 'APRUEBA' }
    else Opción B: Desde Magic Link del correo
        PRV->>BE: GET /irl/aprobar?token=UUID_PREV
        PRV->>PRV: Ve el PDF con la firma del empleado estampada
        PRV->>PRV: Ingresa PIN FES → SHA-256
        PRV->>BE: POST /api/irl/aprobar { token, pass_fes, decision: 'APRUEBA' }
    end

    Note over BE: Estampado FES #2 (Prevencionista)
    BE->>BE: pdf-lib abre PDF (ya con firma del empleado)
    BE->>BE: Dibuja Cuadro FES #2 (Prevencionista, RUT, Cargo, Fecha, UUID FES, QR)
    BE->>BE: SHA-256 del PDF doblemente firmado
    BE->>TSA: Solicita segundo sello de tiempo RFC 3161
    TSA-->>BE: tsa_token_2
    BE->>DB: INSERT tfes_signatures (id_flow_stp=paso2, firmante=prevencionista, hash, tsa_token)
    BE->>DB: UPDATE tflw_flow_steps SET estado='APROBADO' WHERE orden=2
    BE->>DB: UPDATE tflw_flows SET estado='COMPLETADO'
    BE->>DB: UPDATE tsrv_survey SET estado='FINALIZADO'
    BE->>DB: Guarda PDF final en /u05/LeanDocs/terracon/
    BE-->>PRV: ✅ "IRL completado y archivado"
```

---

### 2.3 Estructura de Datos

#### Tabla Nueva: `tirl_tokens` (Tokens de Magic Link)

```sql
CREATE TABLE sch_leansurvey_qa.tirl_tokens (
    id_token        SERIAL PRIMARY KEY,
    token           UUID NOT NULL DEFAULT gen_random_uuid(),
    id_user         INTEGER NOT NULL REFERENCES tsec_users(id_user),        -- Empleado firmante
    id_template     INTEGER NOT NULL REFERENCES tsrv_templates(id_template), -- Template IRL del cargo
    id_user_prev    INTEGER NOT NULL REFERENCES tsec_users(id_user),        -- Prevencionista responsable
    id_survey       INTEGER REFERENCES tsrv_survey(id_survey),              -- Survey instanciado
    id_flow         INTEGER REFERENCES tflw_flows(id_flow),                 -- Flujo instanciado
    tipo            VARCHAR(20) NOT NULL DEFAULT 'EMPLEADO',                -- 'EMPLEADO' o 'PREVENCIONISTA'
    used            BOOLEAN NOT NULL DEFAULT false,
    expires_at      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '72 hours'),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_tirl_tokens_token ON sch_leansurvey_qa.tirl_tokens(token);
```

#### Tabla de Flujo: `tflw_template_steps` (Template de Flujo IRL = 2 Pasos)

Se requiere un nuevo `id_flow_tmpl` (ej. `id_flow_tmpl = 2`) con 2 pasos:

| id_flow_tmpl | orden | rol | accion | descripcion |
|:---:|:---:|:---|:---|:---|
| 2 | 1 | `EJEC` | `EJECUTA` | Empleado firma acuse de recibo IRL |
| 2 | 2 | `APROB` | `APRUEBA` | Prevencionista certifica entrega |

#### Templates IRL Existentes (13 cargos V4 en QA)

| ID | Código | Cargo | Seg.1 (EPP) | Seg.2 (Cargo) | Seg.3 (Docs) |
|:---|:---|:---|:---:|:---:|:---:|
| 140 | `TPI-PRR-IRL-001` | Supervisor Terreno | 7 comboBox | 1 verDoc | ~23 verDoc |
| 139 | `TPI-PRR-IRL-002` | Gerente de Proyectos | 7 comboBox | 1 verDoc | ~23 verDoc |
| 138 | `TPI-PRR-IRL-003` | Jefe de Proyectos | 7 comboBox | 1 verDoc | ~23 verDoc |
| 137 | `TPI-PRR-IRL-004` | Enc. Estudio y Evaluación | 7 comboBox | 1 verDoc | ~23 verDoc |
| 136 | `TPI-PRR-IRL-005` | Enc. Control y Gestión | 7 comboBox | 1 verDoc | ~23 verDoc |
| 135 | `TPI-PRR-IRL-006` | Maestro de Primera | 7 comboBox | 1 verDoc | ~23 verDoc |
| 133 | `TPI-PRR-IRL-007` | Maestro de Segunda | 7 comboBox | 1 verDoc | ~23 verDoc |
| 132 | `TPI-PRR-IRL-008` | Inspector de Terreno | 7 comboBox | 1 verDoc | ~23 verDoc |
| 131 | `TPI-PRR-IRL-009` | Soldador | 7 comboBox | 1 verDoc | ~23 verDoc |
| 129 | `TPI-PRR-IRL-010` | Operador Maquinaria | 7 comboBox | 1 verDoc | ~23 verDoc |
| 128 | `TPI-PRR-IRL-011` | Conductor | 7 comboBox | 1 verDoc | ~23 verDoc |
| 127 | `TPI-PRR-IRL-012` | Prevencionista | 7 comboBox | 1 verDoc | ~23 verDoc |
| 126 | `TPI-PRR-IRL-013` | Administrador | 7 comboBox | 1 verDoc | ~23 verDoc |

---

### 2.4 Endpoints del Backend (lean-services-qa)

#### A. Disparo del IRL por el Prevencionista

```
POST /api/irl/iniciar
```
**Body:**
```json
{
  "id_user_empleado": 450,
  "id_template_irl": 132,
  "id_user_prevencionista": 327
}
```
**Acciones del backend:**
1. Valida que el empleado exista, esté activo y tenga `pass_hash_fes` (enrolado).
2. Instancia `tsrv_survey` con el `id_template`.
3. Genera PDF inicial del IRL con Puppeteer (3 segmentos del cargo).
4. Instancia `tflw_flows` con `id_flow_tmpl = 2`.
5. Crea 2 `tflw_flow_steps` (empleado orden 1 PENDIENTE, prevencionista orden 2 INACTIVO).
6. Genera token UUID en `tirl_tokens` (tipo `EMPLEADO`, expiración 72h).
7. Envía correo al empleado con Magic Link usando plantilla `leanglobal_email_standards`.

**Response:**
```json
{
  "success": true,
  "id_survey": 5001,
  "id_flow": 4700,
  "token": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "mensaje": "IRL enviado al empleado por correo electrónico"
}
```

---

#### B. Página de Firma del Empleado (GET)

```
GET /irl/firmar?token=UUID
```
**Acciones del backend:**
1. Valida token: existe, `used = false`, `expires_at > NOW()`.
2. Resuelve `id_template` → carga `body_seed` (3 segmentos).
3. Carga datos del empleado (nombre, RUT, cargo).
4. Renderiza y sirve **página HTML responsive standalone** con:
   - Header corporativo Terracon.
   - Navegador de segmentos con visor de documentos PDF embebido.
   - Formulario de autenticación y firma (email + password + PIN FES).
   - Botón "Firmar Acuse de Recibo".

---

#### C. Firma del Empleado (POST)

```
POST /api/irl/firmar
```
**Body:**
```json
{
  "token": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "juan.perez@terracon.cl",
  "password": "miContrasena123",
  "pass_fes": "a3f2b1c0d4e5...sha256hash...",
  "decision": "ACEPTA",
  "datos_epp": {
    "casco": "Entregado",
    "zapatos": "Entregado",
    "guantes": "Entregado",
    "lentes": "Entregado",
    "chaleco": "Entregado",
    "protector_auditivo": "Entregado",
    "bloqueador": "No Aplica"
  }
}
```
**Acciones del backend:**
1. Valida token (no expirado, no usado).
2. Autentica email + password (3 factores).
3. Verifica `pass_fes` contra `tsec_users.pass_hash_fes`.
4. Actualiza `body_data` del survey con `datos_epp`.
5. Abre PDF con `pdf-lib`, estampa Cuadro FES #1 del empleado (Nombre, RUT, Cargo, Fecha, UUID FES, QR).
6. Calcula SHA-256 del PDF, solicita sello TSA RFC 3161.
7. Inserta en `tfes_signatures`.
8. Marca `tflw_flow_steps` orden 1 como `EJECUTADO`.
9. Activa `tflw_flow_steps` orden 2 (`PENDIENTE` para el prevencionista).
10. Marca token como `used = true`.
11. Genera segundo token en `tirl_tokens` (tipo `PREVENCIONISTA`, expiración 72h).
12. Envía correo de notificación al Prevencionista con Magic Link de aprobación.
13. Retorna página de confirmación al empleado.

---

#### D. Página de Aprobación del Prevencionista (GET) — *Opcional vía Magic Link*

```
GET /irl/aprobar?token=UUID_PREV
```
**Acciones:** Idéntico al GET del empleado pero muestra el PDF **ya firmado** por el empleado y un formulario simplificado (solo PIN FES del prevencionista + decisión APRUEBA/RECHAZA).

---

#### E. Firma del Prevencionista (POST)

```
POST /api/irl/aprobar
```
**Body:**
```json
{
  "token": "x9y8z7w6-v5u4-3210-fedc-ba0987654321",
  "pass_fes": "b4g3c2d1e6f7...sha256hash...",
  "decision": "APRUEBA",
  "observaciones": ""
}
```
**Acciones del backend:**
1. Valida token del prevencionista.
2. Verifica `pass_fes` contra `tsec_users.pass_hash_fes` del prevencionista.
3. Abre PDF (ya con firma del empleado), estampa Cuadro FES #2 del prevencionista.
4. Calcula SHA-256, solicita segundo sello TSA.
5. Inserta en `tfes_signatures`.
6. Marca `tflw_flow_steps` orden 2 como `APROBADO`.
7. Marca `tflw_flows` como `COMPLETADO`.
8. Marca `tsrv_survey` como `FINALIZADO`.
9. Guarda PDF definitivo doblemente firmado en `/u05/LeanDocs/terracon/`.
10. Marca token como `used = true`.

---

### 2.5 Diseño de la Página Web Responsive (Firma del Empleado)

La página servida en `GET /irl/firmar?token=UUID` es **standalone** — NO forma parte de la PWA ni del SPA de `lg-terracon-main`. Es una página HTML completa renderizada por el backend.

#### Estructura Visual:

```
┌─────────────────────────────────────────────┐
│  🔶 TERRACON — Información de Riesgos       │
│     Laborales (IRL)                          │
│  Empleado: Juan Pérez R. | RUT: 12.345.678-9│
│  Cargo: Inspector de Terreno                 │
├─────────────────────────────────────────────┤
│  [Tab 1: EPP] [Tab 2: Cargo] [Tab 3: Docs]  │
├─────────────────────────────────────────────┤
│                                             │
│  ┌─────────────────────────────────────┐    │
│  │  📄 Visor de Documento PDF          │    │
│  │  (iframe/embed del PDF del segmento │    │
│  │   activo, scroll nativo)            │    │
│  │                                     │    │
│  │                                     │    │
│  └─────────────────────────────────────┘    │
│                                             │
│  Segmento 1 - EPP:                          │
│  ┌─────────────────────────────────────┐    │
│  │ Casco:     [Entregado ▼]            │    │
│  │ Zapatos:   [Entregado ▼]            │    │
│  │ Guantes:   [Entregado ▼]            │    │
│  │ Lentes:    [Entregado ▼]            │    │
│  │ Chaleco:   [Entregado ▼]            │    │
│  │ Prot.Aud:  [Entregado ▼]            │    │
│  │ Bloqueador:[No Aplica ▼]            │    │
│  └─────────────────────────────────────┘    │
├─────────────────────────────────────────────┤
│  🔐 FIRMA ELECTRÓNICA SIMPLE (FES)          │
│  ┌─────────────────────────────────────┐    │
│  │ Email:    [_________________________]│    │
│  │ Clave:    [_________________________]│    │
│  │ PIN FES:  [● ● ● ●]                │    │
│  └─────────────────────────────────────┘    │
│  [ ✅ FIRMAR ACUSE DE RECIBO ]              │
├─────────────────────────────────────────────┤
│  Terracon Servicios de Ingeniería            │
│  Documento generado por LeanGlobal Platform  │
└─────────────────────────────────────────────┘
```

#### Requisitos Técnicos:
- **Responsive:** Funciona en pantallas de 320px (celular) hasta 1920px (desktop).
- **Zero-install:** HTML + CSS + JS vanilla servido por Express. Sin dependencia de Vue, Vuetify ni node_modules del frontend.
- **Seguridad:** PIN FES hasheado con `crypto.subtle.digest('SHA-256')` en el navegador antes de enviar al backend. Contraseña enviada por HTTPS.
- **Compatibilidad:** Chrome, Safari, Firefox — Android e iOS.

---

### 2.6 Correos Electrónicos (2 Despachos por IRL)

#### Correo 1: Al Empleado (Disparo del IRL)

| Campo | Valor |
|:---|:---|
| **De** | `"Terracon Operaciones" <notificaciones.gsp@leanglobal.cl>` |
| **Para** | Email del empleado |
| **Asunto** | `Información de Riesgos Laborales (IRL) - Terracon` |
| **Título** | `Estimado/a [Nombre Empleado]` |
| **Subtítulo** | `Se le ha asignado el proceso de Información de Riesgos Laborales para su cargo de [Nombre Cargo]. Por favor revise los documentos y firme digitalmente.` |
| **Botón** | `REVISAR Y FIRMAR IRL` → `https://servidor.leanglobal.cl/lean-services-qa/irl/firmar?token=UUID` |
| **Plantilla** | Dark mode `leanglobal_email_standards` con `primaryColor: '#d97706'` (Terracon) |

#### Correo 2: Al Prevencionista (Tras firma del empleado)

| Campo | Valor |
|:---|:---|
| **De** | `"Terracon Operaciones" <notificaciones.gsp@leanglobal.cl>` |
| **Para** | Email del prevencionista |
| **Asunto** | `IRL Firmado por [Nombre Empleado] - Pendiente su Aprobación` |
| **Título** | `El empleado [Nombre] ha firmado su IRL` |
| **Subtítulo** | `El trabajador ha completado la revisión y firma del IRL para el cargo [Cargo]. Requiere su aprobación como representante de Terracon.` |
| **Botón** | `REVISAR Y APROBAR IRL` → Magic Link o enlace a `lg-terracon-main/seguridad/aprobaciones` |

---

### 2.7 Validez Legal

| Aspecto | Cumplimiento |
|:---|:---|
| **DS 44** | ✅ Empleador informa (Prevencionista dispara) + Trabajador acusa recibo (Firma FES) |
| **Ley 19.799 (FES)** | ✅ Firma Electrónica Simple válida para documentos laborales |
| **Doble firma** | ✅ Empleado firma Paso 1, Prevencionista firma Paso 2 |
| **No repudio** | ✅ 3 factores (email + password + PIN FES SHA-256) |
| **Integridad** | ✅ Hash SHA-256 del PDF + Sello de Tiempo RFC 3161 |
| **Trazabilidad** | ✅ `tfes_signatures` + `tirl_tokens` + `tpry_traza_envios` |
| **Token un solo uso** | ✅ `used = true` tras firma, expiración 72h |

---

### 2.8 Skills Reutilizados

| Skill | Uso en IRL |
|:---|:---|
| `leanglobal_email_standards` | Plantilla de correo dark mode, Magic Link, configuración SMTP |
| `generar_pdf_fes_sin_survey` | Generación PDF Puppeteer + estampado FES pdf-lib + sello TSA |
| `enrolamiento_usuario_fes` | Patrón SHA-256 del PIN en cliente, verificación `pass_hash_fes` |
| `leanglobal_pdf_standards` | Formato A4, logos Base64, bordes corporativos |
| `leanglobal_rbac_standard` | Roles EJEC/APROB en flujo de 2 pasos |

---

## 📌 Punto 3: Informes de Seguridad (Desarrollo Web Frontend)

### Alcance
Desarrollo web exclusivo en la Consola de Administración (`lg-terracon-main`), sin participación de surveys ni flujos FES.

### Componentes y Tareas
1. **Tabla de Trazabilidad de Observaciones (`VerificationTab.vue`):**  
   * Sincronizar y formatear la tabla de observaciones de seguridad por familia (`tsrv_tipo_template`).  
   * Gestión de estados de verificación (`pointsState`: Cumple, No Aplica, Pendiente).  
   * Enlaces directos de evidencia PDF.  
   * Edición y guardado de notas de terreno.
2. **Persistencia de Datos:**  
   * Sincronización bidireccional entre almacenamiento local y archivos JSON centralizados ([public/excel_observations.json](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/public/excel_observations.json) y [src/assets/excel_observations.json](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/assets/excel_observations.json)).
3. **Dashboard de Seguridad SST (`dashboardSeguridad.vue`):**  
   * Actualizar histogramas y gráficos Highcharts para accidentabilidad, incidentes e informes mensuales.

---

## 🛠️ Plan de Verificación

### Compilación
* `npm run build` limpio en `lg-terracon-main` (Vite).
* `npm run build` limpio en `terracon-pwa` (Vue CLI).

### Despliegue QA
* `node lg-terracon-main/scripts/deploy_environments.mjs qa`.

### Pruebas End-to-End del Flujo IRL
1. Prevencionista dispara IRL desde la Web App.
2. Empleado recibe correo, abre Magic Link en celular (Android/iOS).
3. Empleado navega los 3 segmentos y firma con PIN FES.
4. Prevencionista recibe notificación y firma segunda vez.
5. Verificar PDF final con doble estampado FES + sellos TSA.
6. Verificar registros en `tfes_signatures` y `tirl_tokens`.
