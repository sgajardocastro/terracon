# 📄 SPEC: MÓDULO DE CONEXIÓN Y TRATAMIENTO DE RECLAMOS (METROGAS)

Esta especificación define el comportamiento, reglas de negocio y restricciones técnicas para el desarrollo y mantenimiento del módulo de Conexión, específicamente en el tratamiento de **Reclamos** (Template ID 153).

## 1. REGLAS DE NEGOCIO Y ESTADOS DE RECLAMOS

- **Creación de Reclamos:** Todo reclamo nuevo debe crearse obligatoriamente en el estado **`Creado`**. Nunca debe dejarse en estado `Pre Creado`, ya que esto impide que la aplicación móvil (PWA) lo reconozca como activo.
- **Flujos de Aprobación (tflw_flow_steps):** El backend de LeanGlobal genera los pasos del flujo automáticamente al instanciar el template 153. Sin embargo, los usuarios responsables de cada paso no se asignan por defecto.
- **Automatización de Asignación:** La asignación de responsables (Técnico, Supervisor, Contratista) no debe depender de un botón manual en la interfaz web. Debe ejecutarse **automáticamente por detrás** al momento de crear un reclamo o editar sus asignaciones.

## 2. LÓGICA DE ASIGNACIÓN AUTOMÁTICA (Frontend Web)

Cada vez que se interactúe con el guardado de un Reclamo (`Crear y Guardar` o `Guardar Cambios`), se debe ejecutar la función `autoAsignarYActivarFlujo` que realiza la siguiente secuencia mediante la API:

1. Obtener el `id_flow` asociado al `id_survey` recién creado o editado (`GET /servicio/leanglobal/flujosAprobacion`).
2. Obtener los pasos (steps) del flujo (`GET /servicio/leanglobal/flujosAprobacionSteps?id_flow=...`).
3. Mapear e inyectar el ID de usuario a los pasos correspondientes según su rol:
   - `CNX-TRC-TEC` o `TECNICO` -> ID del Técnico.
   - `CNX-TRC-SUP` o `SUPERVISOR` -> ID del Supervisor Terracon.
   - `CNX-CTRA` o `CONTRATISTA` -> ID del Contratista / Empresa que conectó.
4. Actualizar cada paso individualmente a través de `PUT /survey/UpdUserFlow`.
5. Asegurar el estado del survey en `Creado` enviando `POST /survey/UpdSurveyEstado`.

*La implementación de referencia de esta lógica se encuentra en `ReclamosConexion.vue`.*

## 3. COMPORTAMIENTO DE LA PWA (Móvil)

- **Visibilidad:** La PWA filtra estrictamente los procesos activos. Para que a un usuario (ej: Javier Moyano) le aparezca un reclamo en su bandeja de entrada (menú Reclamos), se deben cumplir **dos condiciones concurrentes**:
  1. El reclamo (`tsrv_surveys`) debe estar en estado **`Creado`** o en un estado de avance superior (Nunca `Pre Creado`).
  2. El ID del usuario logueado en la PWA debe coincidir con el `id_user` asignado activamente en los pasos del flujo de aprobación en la tabla `tflw_flow_steps`.

## 4. REGLAS TÉCNICAS Y RESTRICCIONES (CRÍTICO)

- **Modificación de Base de Datos:** Si se detectan encuestas (Reclamos) "atascados" en la base de datos (por ejemplo, en estado `Pre Creado`), la corrección masiva debe hacerse siempre consumiendo las APIs del sistema (`UpdSurveyEstado`, `UpdUserFlow`) mediante scripts Node. **ESTÁ ESTRICTAMENTE PROHIBIDO ejecutar `UPDATE` manuales por SQL en frío** sobre la tabla `tsrv_surveys` sin pasar por la capa de lógica, ya que corrompe el historial y la integridad de la base de datos.
- **Entornos:** No mezclar QA con Dev. Los endpoints deben dirigirse al puerto correcto según corresponda a QA (`3003`) o Dev (`3004`).
- **Nomenclatura:** Mantener consistencia al resolver los IDs de los usuarios desde la lista desplegable de la web (combobox) usando validación por nombre de usuario (ej: `resolveTecnicoId`).
