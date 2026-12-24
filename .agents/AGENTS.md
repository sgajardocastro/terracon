# Terracon App Credentials

Always use the following credentials to authenticate during browser automation or local testing:
- **Email/Username**: SUP2@terracon.cl
- **Password**: TRCsup2

# 📌 FUENTE OFICIAL DE TAREAS Y SEGUIMIENTO
La fuente de verdad y registro oficial de tareas activas, pendientes y completadas para este proyecto es:
* **`gestion/Tareas.md`** ([gestion/Tareas.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/Tareas.md))

Toda actualización de estado, avance o adición de requerimientos debe sincronizarse y consultarse directamente en este archivo.

# 🛡️ PROTOCOLO DE GOBERNANZA Y CERO SUPOSICIONES (CONSTITUCIÓN GSP)

1. **Principio Spec-Driven:** Un resumen es un error. Un detalle omitido es un fallo de seguridad. Todo desarrollo o cambio requiere verificación de las 3 capas (BD, PWA, verSurveyPrint.vue) ANTES de declarar el trabajo terminado.
2. **Gobernanza Absoluta del Usuario:** El agente NO toma decisiones sobre qué hacer, compilar o qué comandos ejecutar. EL USUARIO ES LA ÚNICA AUTORIDAD QUE AUTORIZA CUALQUIER MODIFICACIÓN.
3. **Protocolo Stop & Ask:** Ante cualquier ambigüedad, el agente SE DETIENE y pregunta. Queda estrictamente prohibido asumir, predecir o inventar componentes, campos o valores por defecto.
4. **Prohibición de Acciones Autónomas en Servidor/BD:** CUALQUIER intervención en backend, BD o compilaciones requiere la AUTORIZACIÓN EXPLÍCITA Y POR ESCRITO DEL USUARIO en el chat.
5. **Regla de Separación Estricta de Turnos (Cero Herramientas en Diagnóstico):** En cualquier turno de diagnóstico, propuesta o pregunta, queda ESTRICTAMENTE PROHIBIDO invocar cualquier herramienta de edición o script. Ese turno se responde ÚNICA Y EXCLUSIVAMENTE con texto en el chat.
6. **Verificación Empírica Obligatoria de 3 Capas para Survey Templates:**
   - [ ] Capa BD (`tsrv_templates`): `header_seed = NULL`, `id_flow_tmpl = 1`, `body_seed` con `isCustom: true` + `segmentos`.
   - [ ] Capa PWA (`ProtocoloCalicata.vue`): Formulario limpio con campos vacíos `""`.
   - [ ] Capa Visor PDF (`verSurveyPrint.vue`): Maqueta A4 completa para Puppeteer y `INLINE_EXCLUDED_TYPES`.


# 📋 SECUENCIA DE PRUEBA: GENERACIÓN Y FIRMA DE SURVEYS (TERRACON-QA)

Este documento define las reglas de conducta y la secuencia de pasos obligatoria que debe seguir la IA para generar surveys de prueba, asignarle el usuario del flujo, permitir que el usuario firme, y registrar las evidencias.

---

## 🚨 REGLA CRÍTICA: NO MEZCLAR PROYECTOS
**PROHIBICIÓN ABSOLUTA:** Tienes ESTRICTAMENTE PROHIBIDO leer, modificar, sincronizar, desplegar o consultar rutas, bases de datos o procesos relacionados con Transmac o cualquier otro proyecto externo. Tu alcance de lectura/escritura está bloqueado única y exclusivamente a:
* **Terracon PWA** (`terracon-pwa`) local.
* **Base de datos:** `sch_leansurvey_qa` y `sch_leansurvey_dev`.
* **Backend servidor:** `/home/nodeadmin/proyectos/lean-services-qa/` y `/home/nodeadmin/proyectos/lean-services-dev/`.

## 🛑 REGLA DE COMPORTAMIENTO: ÓRDENES DE DETENCIÓN
Si el usuario escribe **"DETENTE"**, **"PARA"**, o cualquier orden equivalente:
1. Debes abortar de inmediato cualquier plan de acción, ejecución de código o escritura de archivos.
2. Tienes estrictamente prohibido tomar acciones autónomas, crear archivos o adelantar pasos no solicitados.
3. Tu única función en ese momento será **responder textualmente a las preguntas** que el usuario haya hecho, sin dar rodeos ni ejecutar comandos.

Antes de tomar cualquier acción, identifica en qué directorio y base de datos estás parado:
* **Terracon PWA** (`terracon-pwa`): Base de datos de QA (`sch_leansurvey_qa`), usuario Sergio = `327`, puerto del backend = `3003`.

---

## 🔄 SECUENCIA DE TRABAJO (TESTING-FLOW)

La secuencia acordada para pruebas funcionales y reporte de hallazgos es estrictamente la siguiente:

```mermaid
graph TD
    A[Agente: Crear Survey via API Backend] --> B[Agente: Asignar Usuario en tflw_flow_steps]
    B --> C[Usuario: Ejecutar y firmar en la PWA]
    C --> D[Usuario: Dar OK en el Chat]
    D --> E[Agente: Registrar Evidencia PDF/Survey en JSON]
```

### Paso 1: Generar el Survey (Agente)
**NUNCA intentes insertar el survey con INSERT SQL manuales en frío**, ya que corrompe la integridad del flujo en la base de datos.
* Debes llamar al endpoint del backend local en el puerto **`3003`** (QA) o **`3002`** (DEV) a través del endpoint `POST /api/survey`.
* El backend generará de forma automática el flujo y los pasos asignados a los roles correspondientes.

### Paso 2: Ejecución y Firma (Usuario)
El usuario entra a la PWA logueado con su cuenta, completa la ejecución y la firma con su PIN. Al terminar, le da el **OK** al agente en el chat.

### Paso 3: Registrar Evidencia (Agente)
Una vez que el usuario da el OK, el agente debe:
1. Obtener el ID de la encuesta ejecutada y el enlace al PDF generado por el backend (`https://servidor.leanglobal.cl/lean-services-qa/api/archivo/terracon/{UUID}.pdf`).
2. Actualizar los campos `"evidenceId"` y `"pointsState"` (con la nota correspondiente de la evidencia) en los archivos JSON de observaciones:
   * [public/excel_observations.json](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/public/excel_observations.json)
   * [src/assets/excel_observations.json](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/lg-terracon-main/src/assets/excel_observations.json)

---

## 🚨 MAPEO ARQUITECTÓNICO DE SERVIDOR (NO CONFUNDIR)
**NUNCA asumas rutas o puertos.** El servidor `servidor.leanglobal.cl` (puerto SSH 1295, root) tiene servicios legacy en `/opt/` (Ej: `api-server`). **NO LOS TOQUES.** 
Los backends reales corren bajo el usuario Linux **`nodeadmin`** y se administran con `pm2` bajo esa sesión.

### 1. Terracon PWA
* **QA:** 
  * Ruta Servidor: `/home/nodeadmin/proyectos/lean-services-qa/`
  * PM2 Process: `lean-services-qa`
  * Puerto Interno: `3003` (o `3080` vía Nginx `location /lean-services-qa/`)
  * Base de Datos: `sch_leansurvey_qa`
  * Usuario BD: `usr_qa` (search_path = `sch_leansurvey_qa, public`)
* **DEV:** 
  * Ruta Servidor: `/home/nodeadmin/proyectos/lean-services-dev/`
  * PM2 Process: `lean-services-dev`
  * Puerto Interno: `3002` (o `3090` vía Nginx `location /lean-services-dev/`)
  * Base de Datos: `sch_leansurvey_dev`
  * Usuario BD: `usr_dev` (search_path = `sch_leansurvey_dev, public`)

---

## 🛡️ PROTOCOLO DE AISLAMIENTO DE AMBIENTES (QA vs DEV)

Para evitar la contaminación cruzada entre QA y DEV en futuras iteraciones:

1. **Hardcoding en Configuración de BD:**
   - Todo archivo de conexión (ej: `src/config/dbConfig.js`, `src/config/postgresPool.js`) **DEBE** utilizar variables de entorno (`process.env.DB_USER`, `process.env.DB_PASSWORD`) o defaults específicos del entorno.
   - **NUNCA** hardcodear `usr_qa` o `pass_qa_123` en el código fuente de DEV.

2. **Auditoría Post-Sincronización (Rsync):**
   - Si se realiza un `rsync` de código desde QA hacia DEV (`/home/nodeadmin/proyectos/lean-services-qa/` -> `/home/nodeadmin/proyectos/lean-services-dev/`), es **OBLIGATORIO** ejecutar inmediatamente un reemplazo de schemas:
     `find /home/nodeadmin/proyectos/lean-services-dev/src -type f -name "*.js" -exec sed -i "s/sch_leansurvey_qa/sch_leansurvey_dev/g" {} +`
   - Revisar `src/config/dbConfig.js` para asegurar que apunte a `usr_dev`.

3. **Garantía de Schema por Rol en PostgreSQL:**
   - La base de datos debe mantener los `search_path` de rol configurados:
     - `ALTER ROLE usr_dev SET search_path TO sch_leansurvey_dev, public;`
     - `ALTER ROLE usr_qa SET search_path TO sch_leansurvey_qa, public;`

---

## 🚀 PROTOCOLO OBLIGATORIO DE COMPILACIÓN Y DESPLIEGUE (WEB Y PWA)

**PROHIBICIÓN ABSOLUTA:** Queda estrictamente prohibido compilar o desplegar manualmente ejecutando `npm run build` o scripts ad-hoc de subida SSH sin pasar por el pipeline oficial.

Todo despliegue a QA o DEV **DEBE** ejecutarse mediante el script de despliegue oficial:
```bash
node lg-terracon-main/scripts/deploy_environments.mjs [qa|dev|all] "Descripción obligatoria del cambio"
```

### Reglas del Pipeline de Despliegue:
1. **Incremento de Versión (SemVer Patch):** El script incrementa automáticamente la versión de `package.json` tanto en la Web App (`lg-terracon-main`) como en la PWA (`terracon-pwa`).
2. **Historial de Cambios (Changelog):** Registra obligatoriamente la fecha, versiones y descripción del cambio en `CHANGELOG.md`.
3. **Aislamiento Estricto de Variables de Entorno:** Ejecuta `switch-env.mjs <env>` para garantizar que cada build compile con sus URLs base y endpoints específicos:
   - **QA:** Web `/lg-terracon-qa/`, PWA `/pwa-terracon-qa/`, Backend `/lean-services-qa/api`.
   - **DEV:** Web `/lg-terracon-dev/`, PWA `/pwa-terracon-dev/`, Backend `/lean-services-dev/api`.
4. **Compilación Limpia:** Limpia carpetas `dist` antes de cada compilación para evitar artefactos residuales o cruzados.
5. **Transferencia SSH:** Sube cada build a su directorio destino correspondiente en `/var/www/html/`.
