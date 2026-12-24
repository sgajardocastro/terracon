# Proceso de Verificación y Carga de Observaciones de Seguridad (QA)

Este documento centraliza el procedimiento operativo, los endpoints, las consultas SQL y el prompt de ejecución para resolver las observaciones del archivo de trazabilidad en el ambiente de QA de Terracon.

---

## 🚨 Configuración del Entorno (QA)
* **Base de Datos**: `sch_leansurvey_qa`
* **ID Usuario Sergio (SST/Ejecutor)**: `327`
* **ID Proyecto de Pruebas**: `9`
* **Puerto Backend local**: `3003`
* **Endpoint de Creación**: `POST http://localhost:3003/api/survey`

---

## 🔄 Flujo de Trabajo para cada Encuesta (Sustento Real)

### Paso 1: Creación del Survey vía API
Para evitar corrupción de flujos, **NUNCA** hacer inserts manuales directos en `tsrv_survey`. Se debe invocar al backend local ejecutando un script de Node temporal en el servidor como usuario `nodeadmin`:

**Payload Base para el POST:**
```json
{
  "id_tipo_srv": 36,
  "id_template": 77, // Cambiar por el id correspondiente
  "id_user": 327,
  "id_user_creacion": 327,
  "id_empresa_cliente": 3,
  "estado_srv": "Creado",
  "header_seed": tmpl.header_seed,
  "body_seed": tmpl.body_seed,
  "approval_seed": tmpl.approval_seed,
  "header_exec": tmpl.header_seed,
  "body_exec": tmpl.body_seed,
  "approval_exec": tmpl.approval_seed,
  "fecha_plan_ini": "YYYY-MM-DD",
  "fecha_plan_fin": "YYYY-MM-DD",
  "id_proyecto": 9,
  "id_flow_tmpl": tmpl.id_flow_tmpl
}
```

### Paso 2: Asignación de Usuario en Flujo (SQL)
Inmediatamente tras obtener el `idSurvey` exitoso del paso anterior, se debe ejecutar la siguiente consulta en la base de datos de QA para asignar a Sergio (`327`) en todos los pasos del flujo generado:
```sql
UPDATE sch_leansurvey_qa.tflw_flow_steps 
SET id_user = 327 
WHERE id_flow = (SELECT id_flow FROM sch_leansurvey_qa.tflw_flows WHERE id_survey = {NUEVO_SURVEY_ID});
```

---

## 📋 Clasificación de Criterios para Resolución de Observaciones

Las observaciones contenidas en `excel_observations.json` se resolverán dividiéndose en los siguientes grupos:

### Grupo 1: Requieren Encuestas Reales en Base de Datos
Son checklists estándar donde las observaciones son subsanables en terreno. Se generará un Survey real para cada una mediante API y se registrará el ID devuelto en el JSON y la base de datos:
* **Capacitaciones / Charla Operacional Diaria** (Fila 21 / Template 180)
* **Capacitaciones / Registro de Asistencia** (Fila 22 / Template 175)
* **Inspecciones / Accesorios de Izaje** (Fila 25 / Template 96)
* **Inspecciones / Baños y Duchas** (Fila 26 / Template 100)
* **Inspecciones / Camión** (Fila 27 / Template 146)
* **Inspecciones / Extintores** (Fila 29 / Template 148)
* **Inspecciones / Inspección de Maquinarias** (Fila 31 / Template 150)
* **Inspecciones / Orden y Aseo** (Fila 32 / Template 143)
* **Inspecciones / Inspección Documentada de Seguridad** (Fila 33 / Template 102)
* **Permiso de Trabajo / Trabajo en Altura** (Fila 45 / Template 107)

### Grupo 2: Formularios Duplicados
No se crea un survey nuevo. En el campo `pointsState[0].note` de la trazabilidad, se registrará el ID de evidencia del formulario principal y se explicará que el duplicado fue depurado del catálogo del sistema:
* **Charla Operacional Diaria** (Fila 23) -> Duplicado de Fila 21
* **Inspecciones / AST** (Fila 24) -> Duplicado del AST principal

### Grupo 3: Justificación Técnica / Cambios en Calidad y Estructura
No requieren generar encuestas. La justificación de solución en `pointsState` será redactada en términos de ajustes estructurales (por ejemplo, corregir templates en BD o habilitar períodos válidos):
* **Listado de Verificación de Equipos** (Fila 34): "Se corrigió la codificación del template base en la base de datos de QA."
* **Listado de Verificación General** (Fila 35): "Se detallaron aspectos y eliminó ambigüedad en plantilla."
* **Herramientas Eléctricas** (Fila 36): "Se recargó la estructura JSON correcta en base de datos."
* **Seguridad Personalizados** (Fila 50): "Plantilla dinámica y períodos vigentes corregidos en el backend."

### Casos Especiales (Procesamiento Manual)
* **SST / Informe Detallado** (Fila 17)
* **IRL / EPP** (Fila 38)
* **IRL / Administrador...** (Fila 39)
* **Auditoría / Informe de Auditoría** (Fila 51)


---

## 📊 Estado Actual del Avance (Julio 2026)

Tras la revisión del archivo `excel_observations.json`, se constata el siguiente estado de avance en las observaciones de seguridad:

### ✅ Con Evidencia y Resueltas (`isGreen: true`)
Se han completado y documentado con éxito 38 observaciones en el archivo de trazabilidad, incluyendo:
* **Checklists Auxiliares**: Betonera, Tecles, Martillo Demoledor, Vibropisón, Extensión Eléctrica, Ingreso a Zanja, Matriz de Recomendaciones, Vehículos y Equipos Móviles (Filas 7, 8, 9, 11, 12, 13, 18, 19, 20).
* **Capacitaciones**: Charla Operacional y Registro de Asistencias (Filas 21, 22, 23).
* **Inspecciones**: Accesorios de Izaje, Baños, Camiones, EPP, Extintores, Herramientas, Maquinarias, Orden y Aseo, Inspección de Seguridad, Equipos en General (Filas 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37).
* **Conducta**: Operación de Móviles, Supervisión, Maestros y Trabajos en Caliente (Filas 14, 15, 40, 41, 42, 43).
* **Permisos**: Trabajo en Altura, Cierra Circular, Esmeril Angular, Excavaciones y Zanja, Brechas de Control, Personalizados (Filas 45, 46, 47, 48, 49, 50).

### 🔴 Pendientes de Evidenciar e Integrar (`isGreen: false`)

#### A. Módulos Web de Informes
* **Fila 16: Registro de Accidentes e Incidentes (SST)**: Falta incorporar la lista desplegable de zonas corporales, opción "otro" para Sexo, cambio de Mutual por ACHS y corrección del botón en blanco.
* **Fila 17: Informe Detallado (SST)**: Falta el guardado correcto del nombre del Administrador y Prevencionista en el PDF, la suma de los días perdidos, automatización de la tasa y resolución del envío de métricas al dashboard.
* **Fila 51: Informe de Auditoría (Auditoría Legal SST)**: Falta parametrizar el límite de dotación del contrato para multas y alimentar el dashboard general.

#### B. Formularios y Checklist Tradicionales (PWA)
* **Fila 1: Documento / AST**: Requiere habilitar firmas para 3 roles (Supervisor, APR, ITO), campo de tareas, riesgos ISL y firmas del personal involucrado.
* **Fila 2: Charla Operacional Diaria**: Firmas del personal con cargo y firma de la ITO (Sonacol).
* **Fila 3: Checklist Betonera**: Falta identificar N° interno, marca, operario y código de color del mes.
* **Fila 4: Checklist Dispensador de Agua**: Especificar ubicación adecuada, ID del dispensador y reporte de anomalías en el PDF.
* **Fila 5: Checklist Equipos de Iluminación**: Habilitar registro de observaciones en el formulario finalizado y código de colores.
* **Fila 6: Checklist Herramientas Manuales**: Permitir registrar el estado de cada herramienta de manera individual.
* **Fila 10: Monofásico-Trifásico**: Validar marcas y colores del mes, resolver error de reparación y campo de N° interno.
* **Fila 44: Permiso de Bloqueo**: Integrar tramos bloqueados, herramientas usadas y flujo colectivo de firmas.

#### C. Categorías de Inspección de Terreno (IRL)
* **Fila 39: IRL / Administrador - Conductor...**: Falta firma de capacitado, corregir textos cortados en el reporte final y alinear la data del PDF.

---

## 🤖 Prompt de Contexto para el Asistente IA (Evitar Amnesia)

Cuando se inicie una nueva sesión para completar esta tarea, se debe alimentar al asistente con la siguiente instrucción:

> Lee el archivo [.antigravity/prompts/ProcesoVerificaciónObsSeguridad.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/.antigravity/prompts/ProcesoVerificaciónObsSeguridad.md) para comprender el flujo de creación de surveys, el método de asignación de usuario `327` y la clasificación de observaciones. 
> Escribe un script para procesar de forma masiva los elementos pendientes del **Grupo 1**, **Grupo 2** y **Grupo 3**, de acuerdo a los criterios declarados, actualizando los archivos JSON locales y ejecutando la migración correspondiente a la tabla `tsrv_trazabilidad` en la base de datos PostgreSQL de QA, sin alterar los informes especiales ni los de la categoría IRL.
