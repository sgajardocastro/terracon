# 📖 LA BIBLIA DEL PARTE DE PRODUCCIÓN DIARIA (PPD)
## Guía Definitiva de Arquitectura, Flujo de Datos, Estados y Reglas Técnicas

Este documento constituye la especificación técnica definitiva y la fuente de verdad sobre el funcionamiento del módulo de **Parte de Producción Diaria (PPD)** en el Ecosistema HSEC de Terracon. 

---

## 🏗️ 1. Filosofía Arquitectónica: Modelo de Doble Capa

El módulo de PPD funciona bajo un patrón de desacoplamiento de datos de avance y flujos de aprobación en dos tablas independientes de la base de datos PostgreSQL:

```mermaid
graph TD
    A[Datos Reales de Avance] -->|Viven en| B(tpry_gantt_tarea_v3 / V2)
    A -->|Columna JSONB| C[json_data]
    
    D[Flujo de Aprobación y Firma] -->|Vive en| E(tsrv_survey)
    D -->|Plantilla ID: 87| F[estado_srv / id_flow]
    
    E -->|Contenedor Temporal| G[body_exec.ppd_web.tasks]
```

### A. La Capa de Avance Físico (La Gantt)
* **Tabla Principal**: `sch_leansurvey_dev.tpry_gantt_tarea_v3` (o `tpry_gantt_tarea_V2` según corresponda).
* **Propósito**: Es el registro de inventario permanente del proyecto. Guarda la planificación general de partidas y el avance diario acumulado en la columna `json_data` (tipo `JSONB`).
* **Persistencia**: Los avances diarios, horas trabajadas por personal, observaciones técnicas y fotos se graban en cada fila de tarea específica. **Aquí vive la verdad del avance de la obra.**

### B. La Capa de Firma y Control (El Survey)
* **Tabla Principal**: `sch_leansurvey_dev.tsrv_survey`.
* **Propósito**: Actúa como un **contenedor o sobre temporal**. No es el almacenamiento definitivo de los avances, sino el vehículo para:
  1. Instanciar y controlar el flujo de firmas electrónicas (`id_flow` mediante `tflw_flow_steps`).
  2. Almacenar el borrador de trabajo del día en `body_exec.ppd_web.tasks`.
  3. Servir de base para compilar el HTML que se renderiza a PDF con Puppeteer.
  4. Bloquear o desbloquear la edición de la fecha seleccionada.

---

## 🗂️ 2. Estructura y Esquemas JSON

### A. El JSON de la Tarea en la Gantt (`tpry_gantt_tarea_v3.json_data`)
Almacena un arreglo de objetos donde cada elemento representa la declaración de producción de un día específico.

#### Esquema de Objeto Diario en `json_data`:
```json
[
  {
    "fecha": "2026-06-23",
    "value": 1,
    "real": "4",
    "linea": "LPG",
    "oleoducto": "CCM",
    "pk_inicio": "000+000",
    "pk_final": "004+000",
    "horasTraslado": 2,
    "observaciones": "zxzcz zx cczcz",
    "horasRealizadas": 3,
    "totalHorasActividad": 3
  }
]
```

| Campo | Tipo | Descripción |
| :--- | :---: | :--- |
| `fecha` | String | Fecha de la declaración en formato `YYYY-MM-DD`. Actúa como clave primaria lógica dentro del arreglo. |
| `value` | Number | Cantidad planificada para ese día específico (horas planificadas). |
| `real` | String / Number | Cantidad real ejecutada en ese día (ej: metros lineales, hitos, cámaras realizadas, etc.). |
| `linea` | String | Línea o tramo seleccionado (ej: `LPG`, `PL`). |
| `oleoducto` | String | Oleoducto o ducto principal seleccionado (ej: `CCM`, `SFM`, `QCC`, `MAA`, `MB`). |
| `pk_inicio` | String | Cota de inicio del avance. |
| `pk_final` | String | Cota de término del avance. |
| `observaciones` | String | Observaciones o comentarios ingresados por el supervisor. |

---

### B. El JSON del Survey (`tsrv_survey.body_exec`)
Representa el borrador diario completo de la PPD compilado para el enrutador de firmas.

#### Esquema Completo de `body_exec`:
```json
{
  "meta": {
    "fecha": "2026-06-23",
    "id_user": 34,
    "id_proyecto": 1,
    "id_template": 87,
    "id_empresa_cliente": 3
  },
  "tasks": [
    {
      "id_tarea": "190",
      "codigo_edt": "1.3.5",
      "nombre_tarea": "San Fernado -Maipú (0-134 km)",
      "contexto_nivel": "Segunda Mantención de Servidumbres",
      "recursos": ["P.Sur /P.Apoyo"]
    }
  ],
  "ppd_web": {
    "tasks": {
      "190": {
        "enabled": false,
        "primeraMantencion": [
          {
            "linea": "LPG",
            "oleoducto": "CCM",
            "pkInicio": "000+000",
            "pkFinal": "004+000",
            "horasTraslado": 2,
            "observaciones": "zxzcz zx cczcz"
          }
        ]
      }
    }
  }
}
```

---

## 🔄 3. Ciclo de Vida y Transiciones de Estado

El estado de bloqueo de la interfaz de la PWA para una fecha depende del valor de la columna `estado_srv` del survey de esa fecha.

```mermaid
stateDiagram-v2
    [*] --> Inexistente : Sin registro en DB
    Inexistente --> PreCreado : Abrir pantalla por primera vez (Auto-create)
    PreCreado --> Ejecucion : Supervisor guarda borrador temporal (Guardar)
    Ejecucion --> Verificacion : Supervisor finaliza y firma (Enviar PPD)
    Verificacion --> Aprobado : Aprobación final por el ITO / Cliente
    Aprobado --> [*]
    
    note right of PreCreado: EDITABLE (Gantt abierta)
    note right of Ejecucion: EDITABLE (Gantt abierta)
    note right of Verificacion: BLOQUEADO (Solo Lectura)
    note right of Aprobado: BLOQUEADO (Solo Lectura)
```

### Detalle de Estados de `estado_srv`:

1. **`Pre Creado` (Editable)**:
   * Se genera automáticamente al entrar a la pantalla si no existe registro previo para el día.
   * Se le asigna inmediatamente un `id_flow` en la base de datos.
   * La Gantt es completamente modificable.
2. **`Ejecución` (Editable)**:
   * El usuario ha hecho clic en "Guardar" para persistir el avance parcial.
   * Permite seguir editando valores y guardando cambios.
3. **`VERIFICACION` (Bloqueado - Solo Lectura)**:
   * El usuario hizo clic en "Enviar PPD".
   * Se congela el ingreso de datos en el cliente.
   * Se dispara el compilador de PDF.
4. **`APROBADO` / `FIRMADO` / `TERMINADO` (Bloqueado - Solo Lectura)**:
   * El flujo de firma electrónica simple (FES) ha finalizado exitosamente.
   * No se permite ninguna modificación física a los datos de la Gantt para esa fecha.

---

## 🚦 4. Matriz de Reglas y Validaciones Críticas

### 1. Regla del Candado de Edición (Frontend - `Ppd2View.vue`)
* **Regla**: La interfaz solo debe bloquearse si el estado del survey es estrictamente de control o firma final.
* **Validación**:
  ```javascript
  const isDataReadonly = computed(() => {
    if (isPageReadonly.value) return true
    const surveys = Object.values(ppdSurveyByTaskKey.value)
    if (surveys.length > 0) {
      const s = surveys[0]
      const estado = String(s?.estado_srv || '').toUpperCase().trim()
      // No bloquear por la existencia de id_flow. Solo bloquear si ya fue enviado a flujo o firmado.
      return ['APROBADO', 'FIRMADO', 'TERMINADO', 'VERIFICACION'].includes(estado)
    }
    return false
  })
  ```

### 2. Regla de Sincronización e Hidratación de Campos entre Tareas y Survey (La Capa de Reconciliación)
* **Regla**: Al cargar o recargar la PWA, los valores que se muestran en el formulario deben provenir siempre de la verdad de avance en la Gantt (`tpry_gantt_tarea_v3.json_data`).
* **Mecanismo**: 
  1. Al restaurar el borrador del survey desde `body_exec.ppd_web.tasks` (por ejemplo, en `upsertManualTasksFromSurveys`), se debe forzar `taskContextHydrated = false` en el objeto restaurado.
  2. Esto obliga a `getPpdDraft` a ejecutar el método `applyEntryToDraft(draft, entry, task)`, el cual reconcilia el borrador en memoria con los valores reales y persistidos de `json_data` (como `oleoducto`, `linea`, `observaciones`, `horasTraslado`, etc.).
  3. Si esto se omite, el PWA usará los valores antiguos del `body_exec` (los cuales pueden estar en `null` o desactualizados) y los sobrescribirá de vuelta en la base de datos al guardar de nuevo.

---

## 📄 5. Especificaciones del PDF de Reporte PPD (`PpdReportDocument.vue`)

El PDF generado y firmado debe seguir reglas estrictas de consistencia de datos y limpieza visual:

### A. Columnas Unificadas
* **Columna Línea/Oleoducto**: La columna debe mostrar la combinación clara de ambos valores cuando aplique (ej: `CCM / LPG`), no solo uno.
  * *Fórmula de renderizado*: `{{ [row.oleoducto, row.linea].filter(v => v && v !== 'N/A').join(' / ') || 'N/A' }}`
  * *Origen de datos*: Se debe mapear la clave `linea` tanto para tareas normales (desde `entry.linea`) como para manuales (desde `act.linea`) en la propiedad computada `selectedDateRows`.

### B. Remoción de Tablas Redundantes
* **Bloque de Observaciones al Final**: El reporte no debe duplicar la información de observaciones en una tabla solitaria al final del documento. Debido a que cada fila de actividad ya posee su propia columna de observaciones ("Observación" en el primer grid), la sección final de "Observaciones y Comentarios" debe eliminarse por completo.

---

## 🔗 6. Flujo de Datos en el Despliegue de Cambios

Para realizar cambios en el comportamiento de esta lógica, el flujo de despliegue en DEV es:

```mermaid
sequenceDiagram
    participant LOCAL as Workspace Local
    participant BE_DEV as Backend dev (servidor.leanglobal.cl)
    participant PM2 as PM2 (nodeadmin)

    Note over LOCAL: 1. Modificar archivos locales
    LOCAL->>LOCAL: Edita en lg-terracon-main/lean-services-dev/...
    
    Note over LOCAL: 2. Sincronizar con el Servidor
    LOCAL->>BE_DEV: Ejecuta: node scripts/deploy_backend.mjs
    Note over BE_DEV: Sube solo los archivos modificados
    
    Note over BE_DEV: 3. Reiniciar PM2
    BE_DEV->>PM2: sudo -u nodeadmin pm2 restart lean-services-dev
    Note over PM2: Cambios aplicados en caliente en DEV
```

> [!IMPORTANT]
> Nunca uses comandos de despliegue general (`npm run deploy:dev`) para subir cambios del backend. Utiliza el script focalizado `deploy_backend.mjs` para evitar alteración de versiones del frontend y tiempos de caída innecesarios.

---

## 🌳 7. Mapeo de Tareas Gantt y Jerarquía de EDTs (Implementación V3)

En la implementación actual (V3), las tareas provienen del backend (Gantt) y se estructuran estrictamente en una jerarquía de **3 niveles (EDT)** dentro de la vista `ppd2.vue`. Esta estructura permite una navegación controlada ("drill-down") al momento de que el supervisor añade nuevas tareas manuales al reporte diario.

### A. Estructura de 3 Niveles
El sistema construye los selectores en cascada leyendo la base de datos `tpry_gantt_tarea_v3`:

1. **Nivel 1 (Tareas Raíz):**
   * **Filtro:** Son tareas que **no tienen padre** (`id_tarea_padre === null`, `undefined` o `''`).
   * **Comportamiento:** Constituyen las fases macro del proyecto (Ej: *1. Movimiento de Tierra*, *2. Obras Civiles*). Ordenadas alfanuméricamente por su `codigo_edt`.
2. **Nivel 2 (Fases Secundarias):**
   * **Filtro:** Son tareas cuyo `id_tarea_padre` coincide con el ID de la tarea seleccionada en el Nivel 1.
3. **Nivel 3 (Actividades Finales / Partidas):**
   * **Filtro:** Tareas cuyo `id_tarea_padre` coincide con la selección del Nivel 2.

### B. Formato de Visualización (UI)
En todos los selectores de la interfaz, las tareas se presentan uniendo su código EDT y su nombre:
* **Formato:** `[codigo_edt] - [nombre_tarea]` (Ej: `"1.3.5 - San Fernando - Maipú (0-134 km)"`).

### C. Generación Dinámica de Tareas "Otros" (Manuales)
Para otorgar flexibilidad sin corromper la carta Gantt original, el **Nivel 3** tiene una regla especial:
* Si al cargar los hijos del Nivel 2 **no existe** una tarea explícitamente llamada "Otros", el frontend inyecta dinámicamente una opción virtual (`__manual_n3__:[parentID]:otros`).
* **Auto-Secuencia EDT:** El código EDT de este "Otros" virtual se calcula automáticamente leyendo los sufijos de los hermanos existentes y sumando `+1`. Por ejemplo, si el Nivel 2 (`1.3`) tiene hijos `1.3.1` y `1.3.2`, el sistema autogenerará el código `1.3.3 Otros`.
* Cuando el usuario selecciona esta opción e ingresa información, la tarea se guarda localmente en memoria (`manualCreatedTasks`) para luego persistirse en el survey como una actividad válida.
