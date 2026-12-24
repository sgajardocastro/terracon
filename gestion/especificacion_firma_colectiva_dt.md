# 📋 Especificación Técnica: Sistema de Firma Colectiva Dinámica y Despacho Multicanal (Estándar DT)

**Proyecto:** Terracon PWA & Web App  
**Módulos Afectados:** Charlas Diarias (5 Minutos), AST (Análisis Seguro de Trabajo), Capacitaciones de Faena e Inducciones Grupales  
**Marco Normativo:** Dirección del Trabajo (DT) — Dictámenes de Documentación Laboral Electrónica, Ley 19.799 y Decreto Supremo N.º 44  
**Tabla de Persistencia Oficial:** `sch_leansurvey_qa.tflw_fes_colectiva` (Evolución de la tabla existente)  
**Fecha:** 2026-10-20  
**Autor:** Sergio Gajardo / Antigravity  

---

## 1. 🎯 Diagnóstico y Justificación Operacional

### 1.1 El Problema Actual (Fricción en Faena)
El sistema heredado de firma colectiva presenta falencias estructurales que impiden su adopción en terreno:
1. **Rigidez de Nómina por "Equipo de Proyecto":** Exige que los trabajadores pertenezcan estrictamente a una cuadrilla predefinida (`id_equipo_proyecto`). En terreno, la dotación de una charla o AST es dinámica: concurren trabajadores de otros contratos, personal de apoyo temporal, incorporaciones del día y subcontratistas.
2. **Barrera de la PWA Obligatoria:** Asume que cada operario debe tener descargada e instalada la PWA en su celular personal, contar con cuenta activa y estar previamente logueado, lo cual es inviable en frentes de obra (batería baja, modelos incompatibles, falta de señal para descargas pesadas o resistencia del trabajador).
3. **Cero Cobertura para No Enrolados y Contratistas:** Personal externo o recién contratado queda marginado del registro digital, forzando a la empresa a duplicar el proceso en papel físico.

### 1.2 La Solución (Estándar GSP / LeanGlobal sobre `tflw_fes_colectiva`)
Adoptar la arquitectura probada en **Grúas San Pablo (GSP)** reutilizando y evolucionando la tabla oficial existente:
* **Nómina Dinámica "en Caliente":** El relator selecciona miembros sugeridos, busca a cualquier trabajador en el universo Terracon o agrega en 10 segundos a personal externo/nuevo (*Nombre, RUT, Empresa y Teléfono/Email*).
* **Zero-Install (Web Standalone Tokenizada):** El trabajador recibe un enlace unívoco de un solo uso (Magic Link con UUID v4) en su propio celular.
* **Modelo Legal de 2 Factores para la DT:**
  * **Factor 1 (Posesión/Canal):** Enlace único despachado a su **WhatsApp** o **Correo Electrónico**.
  * **Factor 2 (Conocimiento):** Ingreso del **PIN FES de 4 dígitos** (cifrado con SHA-256). Para nuevos o externos, se habilita un *Enrolamiento Express* de PIN en el mismo flujo.
* **Cierre del Relator y PDF Único Auditable DT:** El relator monitorea las firmas en tiempo real, sella con su firma de cierre y el motor backend genera un PDF consolidado con matrices de firma, sellos TSA RFC 3161 y código QR verificable.

---

## 2. 🔄 Flujo Operativo y Diagramas de Secuencia

```mermaid
sequenceDiagram
    autonumber
    actor REL as Relator (PWA Faena)
    participant BE as Backend Node.js (lean-services-qa:3003)
    participant DB as PostgreSQL (sch_leansurvey_qa)
    participant NOTIF as notificationEngine (WhatsApp / SMTP)
    actor WRK as Trabajadores de Cuadrilla (Navegador Móvil)
    participant TSA as Servidor TSA (RFC 3161)

    Note over REL: 1. Apertura de Actividad (Charla 5 min / AST)
    REL->>REL: Define tema, faena y observaciones
    REL->>REL: Selecciona cuadrilla base + busca otros usuarios + agrega externos
    REL->>BE: POST /api/colectiva/iniciar { id_survey, participantes: [...] }
    
    Note over BE,DB: 2. Generación Transaccional en tflw_fes_colectiva
    BE->>DB: INSERT/UPSERT en tflw_fes_colectiva (con token UUID por persona)
    BE->>NOTIF: Despacho multicanal masivo (WhatsApp prioritario + Email formal)
    NOTIF-->>WRK: 📲 Enlace de firma unívoco recibido en celular
    BE-->>REL: { success: true, total_solicitados: N }

    Note over WRK: 3. Firma Express en Navegador Móvil (Zero-Install)
    WRK->>BE: GET /colectiva/firmar/:token
    BE-->>WRK: Renderiza Web Móvil (Tema, Relator, Cuadrilla, PIN FES)
    WRK->>WRK: Ingresa PIN FES (o crea PIN express si es externo/nuevo)
    WRK->>BE: POST /api/colectiva/firmar { token, pin_hash_sha256 }
    BE->>DB: UPDATE tflw_fes_colectiva SET estado_fes=true, fecha_fes=NOW() WHERE token=$1
    BE-->>WRK: ✅ Confirmación en pantalla "Firma Registrada"

    Note over REL: 4. Monitoreo en Vivo y Cierre de Actividad
    REL->>BE: GET /api/colectiva/estado/:id_survey
    BE-->>REL: Lista de estados (🟢 Firmados / ⚪ Pendientes / ❌ Excluidos)
    REL->>REL: Revisa dotación presente e ingresa su PIN FES de cierre
    REL->>BE: POST /api/colectiva/cerrar { id_survey, pin_relator }

    Note over BE,TSA: 5. Generación de PDF Consolidado Auditable DT
    BE->>DB: Valida PIN relator y marca paso de flujo como APROBADO
    BE->>BE: Puppeteer genera PDF A4 con matriz de firmas de cuadrilla
    BE->>TSA: Solicita Sello de Tiempo RFC 3161 sobre el hash SHA-256 del PDF
    BE->>DB: Almacena PDF final y registra auditoría en tfes_signatures
    BE-->>REL: ✅ PDF sellado disponible en visor y biblioteca documental
```

---

## 3. 🗄️ Modelo de Datos: Evolución de `tflw_fes_colectiva`

En lugar de crear tablas huérfanas, se amplía y flexibiliza la tabla existente `sch_leansurvey_qa.tflw_fes_colectiva`:

```sql
-- 1. Flexibilizar restricciones heredadas (permitir externos y cuadrillas ad-hoc)
ALTER TABLE sch_leansurvey_qa.tflw_fes_colectiva 
    ALTER COLUMN id_equipo_proyecto DROP NOT NULL,
    ALTER COLUMN id_usuario DROP NOT NULL;

-- 2. Incorporar identificadores de transporte y tokenización de un solo uso
ALTER TABLE sch_leansurvey_qa.tflw_fes_colectiva 
    ADD COLUMN IF NOT EXISTS token UUID NOT NULL DEFAULT gen_random_uuid(),
    ADD COLUMN IF NOT EXISTS nombre_participante VARCHAR(255),
    ADD COLUMN IF NOT EXISTS rut_participante VARCHAR(20),
    ADD COLUMN IF NOT EXISTS cargo_empresa VARCHAR(150),
    ADD COLUMN IF NOT EXISTS es_externo BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS canal_envio VARCHAR(20) NOT NULL DEFAULT 'WHATSAPP',
    ADD COLUMN IF NOT EXISTS telefono VARCHAR(30),
    ADD COLUMN IF NOT EXISTS email VARCHAR(120),
    ADD COLUMN IF NOT EXISTS pass_hash_fes VARCHAR(64),
    ADD COLUMN IF NOT EXISTS ip_firma VARCHAR(45),
    ADD COLUMN IF NOT EXISTS user_agent_firma TEXT,
    ADD COLUMN IF NOT EXISTS tsa_token TEXT,
    ADD COLUMN IF NOT EXISTS used BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- 3. Índices de alta velocidad para consulta por token y survey
CREATE UNIQUE INDEX IF NOT EXISTS idx_tflw_fes_col_token ON sch_leansurvey_qa.tflw_fes_colectiva(token);
CREATE INDEX IF NOT EXISTS idx_tflw_fes_col_flow ON sch_leansurvey_qa.tflw_fes_colectiva(id_flow, id_flow_step);
CREATE INDEX IF NOT EXISTS idx_tflw_fes_col_rut ON sch_leansurvey_qa.tflw_fes_colectiva(rut_participante);
```

---

## 4. ✉️ Estrategia y Plantillas de Despacho Multicanal

### 4.1 Canal WhatsApp (Prioridad en Terreno)
* **Texto Directo y Funcional:**
  > *TERRACON OPERACIONES*  
  > Hola **{{nombre}}**, se requiere tu firma de asistencia a la siguiente actividad:  
  > 📋 **Actividad:** {{tipo_actividad}} ({{tema}})  
  > 👷 **Relator:** {{nombre_relator}}  
  > 📍 **Faena / Proyecto:** {{nombre_proyecto}}  
  > 
  > Firma aquí en 10 segundos con tu PIN FES:  
  > 👉 https://servidor.leanglobal.cl/lean-services-qa/colectiva/firmar/{{token}}

### 4.2 Canal Correo Electrónico (Estándar B2B Elegante `leanglobal_email_standards`)
* **Diseño Dark Mode Responsivo:**
  * Fondo: `#08090c` | Caja contenedora: `#0f1116` con bordes redondeados (`20px`) y sombra profunda.
  * Cabecera: Gradiente corporativo ámbar Terracon (`linear-gradient(135deg, #d97706 0%, #b45309 100%)`).
  * Logotipo: Embebido en alta definición.
  * Caja de Contenido (`#14171f`):
    * **Actividad:** Charla de Seguridad Diaria / AST.
    * **Tema Tratado:** Análisis de interferencias en cruce de oleoducto.
    * **Relator:** Sergio Gajardo (Administrador de Contrato).
    * **Fecha y Hora:** 20 de Octubre de 2026 - 08:00 AM.
  * Botón CTA destacado (`.btn` color `#d97706`): **REVISAR Y FIRMAR ASISTENCIA**.
  * Pie de firma: Identificación legal de Terracon Servicios de Ingeniería y nota de auditoría laboral DT.

---

## 5. 📱 Interfaz Web Móvil del Trabajador (Zero-Install)

Servida bajo la ruta pública tokenizada: `GET /colectiva/firmar/:token`.

### Características de Diseño:
* **100% Standalone (Sin dependencias pesadas):** Carga ultra-rápida incluso con conectividad 3G en terreno.
* **Resumen Visual de la Actividad:** Identificación de la faena, relator y temas clave tratados.
* **Lista de Compañeros de Cuadrilla:** Muestra a los asistentes convocados para otorgar transparencia colectiva.
* **Formulario de Firma en 2 Pasos:**
  1. Si el trabajador está enrolado: Solo solicita su **PIN FES (4 dígitos)**.
  2. Si es externo o nuevo: Solicita confirmar su nombre/empresa y definir su **PIN FES (4 dígitos)** para enrolamiento express.
* **Cifrado en Cliente:** El navegador calcula `crypto.subtle.digest('SHA-256', pin)` antes de enviarlo por HTTPS.

---

## 6. 🖥️ Experiencia del Relator en PWA (`InspeccionBHP.vue`)

### Componente de Nómina Dinámica (`FirmaColectivaSelector.vue`):
1. **Selector de Cuadrilla Sugerida:** Carga los integrantes habituales del proyecto asignado.
2. **Buscador Global con Autocompletado:** Permite buscar por nombre o RUT a cualquier integrante de Terracon, sin importar a qué faena esté asignado contractualmente.
3. **Modal "+ Agregar Externo / Subcontratista":**
   * Nombre completo (obligatorio).
   * RUT o DNI (obligatorio, con validador de formato).
   * Empresa / Cargo (ej: *Metrogas*, *MACRI*, *Sodexo*).
   * Teléfono móvil (WhatsApp) o Correo.
4. **Monitor de Avance en Tiempo Real:**
   * Grid dinámico de tarjetas con semáforo:
     * 🟢 *Firmado (con hora exacta de firma).*
     * 🟡 *Enlace entregado / Abierto.*
     * ⚪ *Pendiente.*
     * ❌ *Botón de exclusión rápida (por si un trabajador debió retirarse antes de la charla).*
5. **Cierre de Actividad:**
   * Botón visible: **"Cerrar y Firmar Actividad"**.
   * Abre diálogo PIN FES del Relator. Al validar, congela la nómina e inicia la compilación del PDF oficial.

---

## 7. 📄 Generación del PDF Consolidado Oficial (Auditable DT)

### Estructura del Documento A4 (`verSurveyPrint.vue` / Puppeteer):
1. **Encabezado Institucional:**
   * Logo oficial Terracon en Base64.
   * Código de documento formal (ej: `TPI-PRR-REG-004`).
   * Título: *Registro Oficial de Asistencia a Charla de Seguridad / AST*.
2. **Metadatos de la Actividad:**
   * Proyecto, Faena/Ubicación exacta, Fecha, Hora de inicio y término, Tiempo de duración.
   * Nombre, RUT y Cargo del Relator responsable.
3. **Tabla de Firmas de Participantes (Matriz DT):**
   * Columnas:
     1. `N°`
     2. `Nombre del Trabajador`
     3. `RUT`
     4. `Cargo / Empresa`
     5. `Canal de Notificación` (*WhatsApp / Email*)
     6. `Fecha y Hora Firma` (HH:mm:ss)
     7. `Hash FES` (Primeros 12 caracteres del SHA-256)
     8. `Sello TSA` (*RFC 3161 Certificado*)
     9. `Estado` (*FIRMADO*)
4. **Bloque de Cierre y Certificación del Relator:**
   * Declaración jurada de veracidad según exigencias de la DT.
   * Cuadro formal de Firma FES del Relator.
   * **Código QR Dinámico:** Al escanearlo, redirige al validador público en el servidor para comprobar la autenticidad e integridad del PDF original.

---

## 8. 🚀 Plan de Implementación por Fases

| Fase | Ámbito | Descripción de Entregables |
| :---: | :--- | :--- |
| **Fase 1** | **Base de Datos** | Ejecución de `ALTER TABLE` sobre `sch_leansurvey_qa.tflw_fes_colectiva` e índices. |
| **Fase 2** | **Backend API** | Refactorizar `surveyModel.js` y `signatureModel.js` para usar las nuevas columnas y tokens. |
| **Fase 3** | **Web Standalone** | Vista web móvil responsive ultraliviana para firma del trabajador (Zero-Install). |
| **Fase 4** | **PWA Frontend** | Componente de nómina dinámica y monitor en vivo para el relator en `InspeccionBHP.vue`. |
| **Fase 5** | **Visor & PDF DT** | Maqueta A4 en `verSurveyPrint.vue` leyendo desde `tflw_fes_colectiva`, sellado TSA RFC 3161 y código QR auditable. |
| **Fase 6** | **Testing QA** | Prueba end-to-end con Sergio (Relator) y simulación de participantes mixtos (Terracon + Externos). |
