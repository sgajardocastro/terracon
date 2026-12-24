# 📋 PLAN DE GESTIÓN Y VERIFICACIÓN DEL PROYECTO (TERRACON-PWA)

**Fecha:** 2026-06-23  
**Objetivo:** Certificar y validar el correcto funcionamiento de cada módulo antes del cierre final del proyecto esta semana.  
**Ubicación del Documento:** `gestion/gestion.md`

> [!WARNING]
> **Semana Crítica de Cierre:** Es indispensable certificar el correcto funcionamiento de cada área con evidencia real (surveys completados e impresión a PDF correcta) para asegurar una entrega sin fricciones al cliente final.

---

## 📈 1. Estado General por Área de Proyecto

| Área | Descripción / Foco | Estado de Integridad | Observaciones Técnicas |
| :--- | :--- | :--- | :--- |
| **Calidad** | Inspecciones técnicas en terreno, tendido de tuberías y control de soldadura. | **EN EVALUACIÓN** | Depende en gran medida del renderizado de matrices técnicas (Borewrap, Polypipe, etc.). |
| **Seguridad** | Checklists diarios, semanales, EPPs, charlas diarias, e inspección de equipos. | **CRÍTICO - EN CERTIFICACIÓN** | Se han integrado los renderizadores para `ArtefactosCheck` y `ListaInspeccionCamion` en la web y PDF. **PENDIENTE:** Verificación de descarga y apertura de informes SST y auditoría. |
| **Medio Ambiente** | Registros de hallazgos, residuos y mitigaciones. | **EN EVALUACIÓN** | Renderizado dependiente de la matriz de observaciones y recomendaciones. |
| **Avance (PPD)** | Partes de Producción Diaria, control de horas de cuadrillas y avance real vs planificado. | **EN EVALUACIÓN** | Lógica de cálculo y renderizado agrupado por cuadrillas en `verSurveyPrint.vue`. |

---

## 🛡️ 2. Checklist de Verificación y Trazabilidad: Módulo de Seguridad (Base de Datos)

Esta sección ha sido construida directamente desde los templates activos en la base de datos de desarrollo para el **Área de Seguridad** (`tpar_area.id_area = 2`), cruzando las familias (`tsrv_tipo_template`) y los templates (`tstv_templates`).

El JSON base (`body_seed`) se almacena en el template de la base de datos, y tras ser respondido en la PWA se guarda en `tsrv_surveys.body_exec`.

| Familia | ID Temp | Template / Checklist | Código | Render en PWA | Evidencia (ID Survey) | PDF OK? |
| :--- | :---: | :--- | :--- | :--- | :---: | :---: |
| **25 - Capacitaciones (CAP)** | 82 | Charla Operacional Diaria | `TPI-XXX-PRR-REG-004` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **25 - Capacitaciones (CAP)** | 195 | Registro de Asistencia y Comunicaciones | `TPI-XXX-PRR-REG-001` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **16 - Seguridad (HPR)** | 143 | REPORTE BRECHA DE CONTROL / PARALIZACIÓN DE FAENA | `TPI-XXX-PRR-REG-007` | Dinámico (Pure DB / Semilla) | 4086 | [x] Sí / [ ] No |
| **17 - AST (AST)** | 89 | AST | `TPI-XXX-PRR-REG-003` | Custom component: `<atsBloquesToggle>` | | [ ] Sí / [ ] No |
| **20 - Permiso de Trabajo (PTR)** | 146 | PERMISO DE TRABAJO ALTURA | `TPI-XXX-PRR-REG-023` | Dinámico (Pure DB / Semilla) | 4091 (Firma Colectiva)* | [ ] Sí / [ ] No |
| **20 - Permiso de Trabajo (PTR)** | 147 | PERMISO DE TRABAJO EXCAVACIONES Y ZANJA | `TPI-XXX-PRR-REG-024` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **20 - Permiso de Trabajo (PTR)** | 148 | PERMISO DE TRABAJO CIERRA CIRCULAR | `TPI-XXX-PRR-REG-025` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **20 - Permiso de Trabajo (PTR)** | 150 | PERMISO DE BLOQUEO | `TPI-XXX-PRR-REG-027` | Dinámico (Pure DB / Semilla) | 4092 | [ ] Sí / [ ] No |
| **20 - Permiso de Trabajo (PTR)** | 149 | PERMISO DE TRABAJO ESMERIL ANGULAR | `TPI-XXX-PRR-REG-026` | Dinámico (Pure DB / Semilla) | 4094 | [x] Sí / [ ] No |
| **22 - Observaciones de Conducta (OBC)** | 74 | OBSERVACION DE CONDUCTA / MAESTROS | `TPI-XXX-PRR-REG-015` | Dinámico (Pure DB / Semilla) | 4100 | [ ] Sí / [ ] No |
| **22 - Observaciones de Conducta (OBC)** | 76 | OBSERVACIÓN DE CONDUCTA TRABAJOS EN CALIENTE | `TPI-XXX-PRR-REG-014` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **22 - Observaciones de Conducta (OBC)** | 78 | OBSERVACION DE CONDUCTA / LINEA DE CONTROL - SUPERVISIÓN | `TPI-XXX-PRR-REG-012` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **22 - Observaciones de Conducta (OBC)** | 77 | OBSERVACIÓN DE CONDUCTA - OPERACIÓN DE MÓVILES | `TPI-XXX-PRR-REG-013` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **32 - Charla Diaria  (CHD)** | 194 | Charla Operacional Diaria | `TPI-XXX-PRR-REG-004` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 109 | EPP | `XXX` | Custom component: `<checkEpp>` | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 126 | IRL-Administrador | `TPI-PRR-IRL-013` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 128 | IRL-Conductor | `TPI-PRR-IRL-011` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 136 | IRL-Encargado de Control y Gestion de Proyectos | `TPI-PRR-IRL-005` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 137 | IRL-Encargado de Estudio y Evaluacion de Proyectos | `TPI-PRR-IRL-004` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 139 | IRL-Gerente de Proyectos | `TPI-PRR-IRL-002` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 132 | IRL-Inspector de Terreno | `TPI-PRR-IRL-008` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 138 | IRL-Jefe de Proyectos | `TPI-PRR-IRL-003` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 135 | IRL-Maestro de Primera | `TPI-PRR-IRL-006` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 133 | IRL-Maestro de Segunda | `TPI-PRR-IRL-007` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 129 | IRL-Operador Maquinaria | `TPI-PRR-IRL-010` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 127 | IRL-Prevencionista | `TPI-PRR-IRL-012` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 131 | IRL-Soldador | `TPI-PRR-IRL-009` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **35 - IRL (IRL)** | 140 | IRL-Supervisor Terreno | `TPI-PRR-IRL-001` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **31 - Aplicación Protector Solar UV  (FUV)** | 79 | Aplicación de protector solar / altas temperaturas | `TPI-XXX-PRR-REG-005` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 180 | INSPECCIÓN DOCUMENTADA DE SEGURIDAD | `TPI-PRR-REG-006` | Custom component: `<condicionesSeguridadTrabajo>` | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 86 | Vehículos y Equipos Móviles | `TPI-XXX-PRR-REG-002` | Custom component: `<inspeccionCamion>` | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 108 | Inspección de Camión | `TPI-XXX-PRR-REG-008` | Custom component: `<ListaInspeccionCamion>` | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 198 | Listado de Verificación general | `TPI-XXXX-GE-SSO-RE-0XX` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 197 | Inspección de Extintores | `TPI-XXX-PRR-REG-016 ` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 199 | INSPECCIÓN DE ELEMENTOS DE PROTECCIÓN PERSONAL | `TPI-XXXX-GE-SSO-RE-0XX` | Custom component: `<checkEpp>` | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 200 | INSPECCIÓN DE BAÑOS Y DUCHAS | `TPI-XXX-PRR-REG-019 ` | Custom component: `<checkBanosInstalaciones>` | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 186 | INSPECCIÓN DE MAQUINARIAS | `TPI-PRR-REG-010` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 187 | INSPECCIÓN ACCESORIOS DE IZAJE (REG-018) | `REG-018` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 104 | Listado de Verificación Equipos | `TRC-XXXXX-GE-SSO-RE-XXX` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 105 | Listado de Verificación Herramientas Eléctricas | `TRC-GO032024-GE-SSO-RE-010` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 101 | Inspección de Herramientas Manuales | `TPI-XXX-PRR-REG-009` | Custom component: `<checkListHerramientasManuales>` | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 189 | INSPECCIÓN DE ORDEN Y ASEO (REG-022) | `REG-022` | Dinámico (Pure DB / Semilla) | | [ ] Sí / [ ] No |
| **33 - Inspecciones  (INS)** | 201 | ANÁLISIS DE TRABAJO SEGURO (ATS) | `TPI-MET-PRR-REG-001` | Custom component: `<atsBloquesToggle>` | | [ ] Sí / [ ] No |

## 📝 3. Observaciones Consolidadas del Cliente (Excel - Hoja "Rev. 5 Junio 2026")

Hemos extraído y consolidado un total de **50 observaciones** sobre las plantillas y el funcionamiento general del módulo de Seguridad. El listado completo y detallado por plantilla se encuentra en el archivo [excel_observations.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/excel_observations.md).

### Resumen de Focos Críticos Detectados:
1. **Flujo de Firmas y Roles:** Problemas recurrentes en plantillas de IRL, Charla Diaria y AST (falta identificar firmas de participantes, ejecutores o roles específicos).
2. **Identificación de Equipos/Zonas:** Plantillas como Extintores, Betonera, Herramientas Manuales, Martillo Demoledor, Baños y Zanjas carecen de campos específicos para identificar el ID del equipo, patente, ubicación o sector evaluado.
3. **Cálculos y Respuestas NA:** La plantilla de "Inspección Documentada de Seguridad" calcula respuestas "NA" como 0% de cumplimiento en lugar de excluirlas del porcentaje total.
4. **Errores de Redacción y Duplicidad:** Errores de tipeo menores en Observaciones de Conducta y plantillas duplicadas de Charla Diaria y AST.

---

## 📅 4. Plan de Pruebas y Certificación esta Semana

Para dar de baja con seguridad la fase de desarrollo y certificar que la aplicación está 100% libre de pantallas vacías de cara al usuario, sugerimos ejecutar el siguiente procedimiento:

1. **Llenado en Terreno (PWA):**
   * Usar la PWA local en [http://localhost:8080](http://localhost:8080) para crear e ingresar datos reales de prueba en al menos un survey por cada una de las 21 familias enlistadas arriba.
   * Finalizar la inspección y registrar el `id_survey` resultante en esta bitácora.
2. **Revisión en Consola Web:**
   * Abrir cada survey en la consola de administración web [http://localhost:3000/lg-terracon-dev/verSurveyPrint?idInspeccion=ID_SURVEY](http://localhost:3000/lg-terracon-dev/verSurveyPrint?idInspeccion=ID_SURVEY).
   * Validar que la tabla se renderice con los datos capturados y las firmas en su lugar.
3. **Validación del PDF:**
   * Disparar la generación del reporte (vía la opción del portal o invocando al backend Node.js).
   * Confirmar que el PDF resultante en la ruta del servidor CentOS sea legible, que los colores condicionales (verde/rojo) se impriman correctamente y no se presenten tablas cortadas en saltos de hoja.
   * [ ] **BUG CRÍTICO (PENDIENTE):** Resolver por qué los PDF firmados no se están generando con el código QR estampado.
4. **Validación de Informes SST y Auditoría (PENDIENTE):**
   * Verificar la descarga y apertura de los informes mensuales SST y Auditorías Legales en producción, confirmando que las URLs `/archivo/sst_informes/{id_informe}.pdf` respondan correctamente sin errores.
5. **Certificación y Verificación del Proceso QA y Rollback (NUEVO - PENDIENTE):**
   * Verificar que la Web App en QA (versión `v1.0.21`) y la PWA en QA (versión `v2.0.46`) carguen correctamente en sus respectivas URLs.
   * Confirmar por SSH en el servidor la existencia de los archivos de respaldo `lg-terracon-qa_BKP.tar.gz` y `pwa-terracon-qa_BKP.tar.gz` en `/var/www/html/`.
   * Probar el funcionamiento del script local de rollback (`node lg-terracon-main/scripts/rollback_qa.mjs`) para asegurar que la reversión a la versión respaldada sea correcta y transparente.
6. **Ajustes de UI y Configuración Inicial (PENDIENTE):**
   * [x] **Dashboard de Seguimiento y Avance:** Modificar la lógica para que el dashboard de "Seguimiento y Avance" se inicialice por defecto con el proyecto/filtro seleccionado en "Sonacol / Servidumbre".
7. **Limpieza y Depuración de Datos (PENDIENTE):**
   * [ ] Realizar limpieza y depuración de registros (datos de prueba/obsoletos) en las entidades de: Empresas, Proyectos y Personas.
8. **Configuración y Setup de Proyectos (PENDIENTE):**
   * [x] **BUG CRÍTICO:** En el módulo de Setup de Proyectos no se está guardando nada de lo ingresado. Debe mostrar y listar los proyectos existentes en el sistema de manera correcta.
9. **Incidente en Módulo de Reclamos (PWA) (NUEVO - PENDIENTE):**
   * [ ] **BUG:** Incidente de conexión en la PWA; no se están visualizando los reclamos.
10. **Limpieza de Historial (NUEVO - COMPLETADO):**
    * [x] **Limpieza Historia:** Realizar la limpieza del historial en el sistema.
11. **Flujo de Firma Rápida en PWA (FES) (NUEVO - PENDIENTE):**
    * [ ] Cuando el usuario que está ejecutando un survey en la PWA sea el mismo que debe firmar el documento generado, se le debe ofrecer ingresar su PIN de firma (FES) directamente. El PDF solo se le debe mostrar si el usuario solicita ver la previsualización de forma explícita.
12. **Modificación de Equipos en Flujo de Firma (NUEVO - PENDIENTE):**
    * [ ] Modificar equipos durante el proceso de firma, incorporando otros participantes en templates de firma colectiva (como el Permiso de Trabajo en Altura - ID 146). Este tipo de flujo debe ser asignado al template.
13. **Incidente / Pérdida de Acceso a Vista Detallada de Flujos (NUEVO - PENDIENTE):**
    * [ ] Localizar y restituir la pantalla que muestra todos los flujos de firma asociados a los surveys en una vista detallada, donde para cada `id_survey` e `id_flow` se puede expandir un chevron que despliega la secuencia de pasos (`flow_steps`), usuarios asignados, estado de cada paso, y los documentos entrantes y salientes (`doc_in` y `doc_out`) de cada fase. Esta opción en el menú lateral aparece actualmente en blanco (sin ícono).
