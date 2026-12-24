# 🏛️ ESPECIFICACIÓN TÉCNICA: CONSOLA DE SETUP DE PROYECTOS, MATRIZ Y ÁREA DE STAGING

**Módulo:** Consola de Administración / Aprovisionamiento de Proyectos (Portal Web)  
**Ubicación del Documento:** `.antigravity/prompts/spec-driven/spec_project_setup.md`  
**Estado:** Activo / Propuesta de Extensión (Junio 2026)

Este documento define la especificación técnica para la Consola de Setup de Proyectos del ecosistema Terracon. Detalla la arquitectura de una **Matriz de Control de Proyectos** y un **Área de Staging (Borrador)**, que permite a los responsables configurar y validar modularmente cada etapa de un nuevo proyecto de servicio antes de que los datos impacten las tablas relacionales activas del sistema.

---

## 🔄 1. Arquitectura y Ciclo de Vida del Staging

Para evitar inconsistencias en las bases de datos de producción durante el proceso manual y asíncrono de configuración (carga de nóminas, estructuración de cuadrillas e importación de Gantts), el sistema adopta una arquitectura basada en **Staging en la columna json_field** de la tabla `tpry_proyecto`:

```mermaid
graph TD
    A["Matrix Dashboard (Matriz de Control) <br> Visualiza estados por Proyecto y Etapa"] -->|1. Clic en celda / etapa| B["Wizard de Configuración <br> (Datos, Nómina, Equipos, Gantt, HSEQ)"]
    B -->|2. Botón 'Guardar Borrador'| C["Staging Area (Base de Datos) <br> Guarda en json_field.stage_drafts"]
    B -->|3. Botón 'Marcar OK y Sincronizar'| D["Promoción / Sincronización <br> Ejecuta llamadas API reales y marca stage_ok = true"]
    D -->|4. Impacto Real| E["Tablas Relacionales SQL <br> (tpry_proyecto, tsec_usuario, tpry_equipo_proyecto, etc.)"]
    D -->|5. Actualiza UI| A
```

### A. Estados de una Etapa en la Matriz
Cada celda en la matriz interseca un **Proyecto** y una **Etapa** (Datos Generales, Nómina, Equipos, Gantt, Calidad, Medio Ambiente, Seguridad), pudiendo tener tres estados:
1. `➖ Pendiente`: No existen datos en el borrador ni se ha sincronizado nada.
2. `✏️ Borrador`: Existen datos guardados temporalmente en `json_field.stage_drafts`. No se han gatillado las acciones de negocio reales (ej: envío de correos, enrolamientos FES o creación de grupos de tareas Gantt).
3. `✅ OK`: La etapa fue validada por el responsable y se gatilló la sincronización. Los datos ya están persistidos en el modelo relacional real.

---

## 📋 2. Esquema de Datos del Staging (`json_field`)

Toda la persistencia de borradores y estados se centraliza en la columna `json_field` de la tabla `tpry_proyecto` utilizando el siguiente esquema JSON estándar:

```json
{
  "setup_status": "in_progress | completed",
  "stage_ok": {
    "general": false,
    "roster": false,
    "teams": false,
    "gantt": false,
    "calidad": false,
    "medioAmbiente": false,
    "seguridad": false
  },
  "stage_drafts": {
    "general": {
      "nombre_proyecto": "Servicio Losetas Sonacol",
      "codi_proyecto": "SON-LOS-01",
      "centro_costo": "CC-908",
      "fecha_plan_ini": "2026-07-01",
      "fecha_plan_fin": "2026-12-31",
      "objetivo_proyecto": "...",
      "observacion_proyecto": "..."
    },
    "roster": [
      {
        "rut": "12.345.678-9",
        "nombre": "Juan Pérez",
        "correo": "juan.perez@leanglobal.cl",
        "rolesIds": [14]
      }
    ],
    "teams": [
      {
        "nombre_equipo": "Cuadrilla Excavación A",
        "descripcion_equipo": "Encargados de cámaras",
        "id_usuario_lider": 124,
        "miembros": [128, 132]
      }
    ],
    "gantt": [
      {
        "edt": "1.1",
        "nombre": "Excavación y Trazado",
        "unidad": "m3",
        "cantidad": 150.0,
        "recurso": "Cuadrilla Excavación A",
        "jsonData": [
          { "fecha": "2026-07-05", "value": 15, "real": 0 }
        ]
      }
    ],
    "calidad": {
      "templates": [56, 190],
      "kpis": {
        "meta_cumplimiento_protocolos": 95,
        "limite_desviaciones": 5,
        "frecuencia_auditorias_dias": 30
      }
    },
    "medioAmbiente": {
      "templates": [68],
      "kpis": {
        "meta_clasificacion_residuos": 90,
        "limite_incidentes_ambientales": 0,
        "frecuencia_inspecciones_dias": 15
      }
    },
    "seguridad": {
      "templates": [82, 89],
      "kpis": {
        "meta_asistencia_charlas": 100,
        "meta_elaboracion_asts": 100,
        "meta_inspecciones_seguridad": 90,
        "frecuencia_inspeccion_herramientas_dias": 7
      }
    }
  }
}
```

---

## ⚙️ 3. Reglas de Negocio por Etapa

### Etapa 1: Datos Generales
* **Borrador**: Guarda el payload en `json_field.stage_drafts.general`. Si el proyecto no existe en la base de datos, se crea un registro base en `tpry_proyecto` en estado *Planificación* para poder obtener un `id_proyecto`.
* **OK & Sincronizar**: Valida campos obligatorios (`nombre_proyecto`, `codi_proyecto`). Sincroniza campos nativos de la tabla `tpry_proyecto` y marca `stage_ok.general = true`.

### Etapa 2: Nómina (Carga de Personal)
* **Borrador**: Permite cargar un archivo Excel `.xlsx`. Mapea columnas, normaliza RUT y asocia roles tentativos (Supervisor, Operador, Prevencionista, Planificador). Guarda la lista estructurada en `json_field.stage_drafts.roster`. No gatilla llamadas de enrolamiento.
* **OK & Sincronizar**: Itera sobre la lista de la nómina y ejecuta una llamada `POST /usuarios/inicioEnrolamiento/` por cada integrante que no esté registrado, enviándole su invitación del ecosistema FES. Setea `stage_ok.roster = true`.

### Etapa 3: Equipos y Cuadrillas
* **Borrador**: Permite crear nombres de cuadrillas virtuales, definir sus supervisores (líderes) and asignar los trabajadores de la nómina aprobada (tanto enrolados antiguos como nuevos). Guarda el árbol de cuadrillas en `json_field.stage_drafts.teams`.
* **OK & Sincronizar**: Ejecuta llamadas reales:
  1. `POST /proyectos/crearEquipoProyecto` para registrar la cuadrilla.
  2. `PUT /equipos/updEquipos` para vincular los miembros correspondientes.
  Setea `stage_ok.teams = true`.

### Etapa 4: Carga Gantt
* **Borrador**: Parseador Excel client-side (SheetJS). Valida la EDT, partida/actividad, recursos (asociando contra los nombres de cuadrillas del Paso 3) y distribuciones diarias. Almacena en `json_field.stage_drafts.gantt`.
* **OK & Sincronizar**: Consolida la Gantt definitiva de planificación de avance diario e impacta las bases de datos de tareas. Setea `stage_ok.gantt = true`.

### Etapa 5: Calidad (Protocolos y KPIs)
* **Borrador**: Permite seleccionar plantillas maestras de Calidad (Protocolos) y configurar metas/parámetros clave (KPIs de calidad: meta de cumplimiento %, límites de desviación y frecuencias de auditoría). Guarda en `json_field.stage_drafts.calidad`.
* **OK & Sincronizar**: Registra los vínculos de plantillas oficiales e impacta la configuración de KPIs del proyecto. Setea `stage_ok.calidad = true`.

### Etapa 6: Medio Ambiente (Protocolos y KPIs)
* **Borrador**: Permite seleccionar plantillas maestras de Medio Ambiente y configurar metas/parámetros clave (KPIs de medio ambiente: meta de residuos %, límites de incidentes tolerados y frecuencias de inspección). Guarda en `json_field.stage_drafts.medioAmbiente`.
* **OK & Sincronizar**: Registra los vínculos de plantillas oficiales e impacta la configuración de KPIs del proyecto. Setea `stage_ok.medioAmbiente = true`.

### Etapa 7: Seguridad y SST (Protocolos y KPIs)
* **Borrador**: Permite seleccionar plantillas maestras de Seguridad/SST y configurar metas/parámetros clave (KPIs de seguridad: asistencia a charlas %, elaboración de ASTs %, inspecciones de herramientas/seguridad y límites de incidentes). Guarda en `json_field.stage_drafts.seguridad`.
* **OK & Sincronizar**: Registra los vínculos de plantillas oficiales de Seguridad para el proyecto y marca el `setup_status = "completed"`. Setea `stage_ok.seguridad = true`.


---

## 🔬 4. Especificación de Verificación (Spec-Driven Test Suit)

Para verificar el cumplimiento del Staging sin comprometer la interfaz de usuario directamente, se ha dispuesto de un set de tests integrados en `lg-terracon-main/scripts/setup-proyecto-smoke.mjs`.

### Comandos de Ejecución:
```powershell
# Cambiar ambiente a DEV (apunta a https://servidor.leanglobal.cl/lean-services-dev/api)
npm run env:dev

# Ejecutar especificación técnica automatizada
npm run test:setup-proyecto-smoke
```

El validador de spec-driven debe comprobar:
1. **PASS** en el filtrado y listado de proyectos clientes específicos.
2. **PASS** al crear un borrador temporal en base de datos.
3. **PASS** al modificar las propiedades internas de `stage_drafts` y comprobar que las tablas relacionales de producción permanecen intactas hasta marcar `stage_ok` como `true`.
