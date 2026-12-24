# 🛡️ Auditoría Forense: Templates con Firma Colectiva y Estado de Verificación de Seguridad

**Proyecto:** Terracon PWA & Web App  
**Área Auditada:** Área 2 — Seguridad & Prevención de Riesgos  
**Fuentes de Verdad:** Base de Datos QA (`sch_leansurvey_qa.tsrv_trazabilidad`, `tsrv_templates`, `tflw_template_steps`), `VerificationTab.vue` y `excel_observations.json`  
**Fecha de Emisión:** 2026-10-20  
**Autor:** Sergio Gajardo / Antigravity  

---

## 📊 Resumen Ejecutivo

Se realizó una auditoría empírica cruzando la base de datos de QA, el código fuente de la PWA, el visor de impresión de Puppeteer (`verSurveyPrint.vue`) y la tabla de persistencia de trazabilidad (`tsrv_trazabilidad` llave `'seguridad'`).

```mermaid
pie title Estado de los 66 Registros de Seguridad (Trazabilidad QA)
    "Resueltos (Evidencia PDF OK)" : 22
    "En Curso / Subsanación Parcial" : 23
    "Pendientes Críticos (Sin Evidencia)" : 21
```

### Hallazgos Principales:
1. **Firma Colectiva (12 Templates Identificados):**
   * **3 Templates** ya están vinculados formalmente al Flujo Colectivo (`id_flow_tmpl = 2: FES Colectviva`).
   * **7 Templates** de alto riesgo (AST, Asistencia a Capacitaciones y 5 Permisos de Trabajo) son **operacionalmente colectivos por exigencia de faena**, pero hoy están configurados con flujos individuales de 1 firma.
   * **2 Templates** contienen atributos de selección de cuadrilla en su `body_seed`.
2. **Tablero de Verificación (66 Registros / 51 Observaciones Excel):**
   * **22 Templates (33.3%) RESUELTOS:** Cuentan con survey de prueba instanciado (`evidenceId`), PDF A4 generado y validado con Puppeteer (`pdfOk = true`), y observaciones del cliente cerradas.
   * **23 Templates (34.8%) EN CURSO:** Tienen correcciones en PWA o maquetas, pero carecen de PDF formal generado, o presentan observaciones de checklist pendientes.
   * **21 Templates (31.8%) PENDIENTES CRÍTICOS:** El 62% de este grupo (13 templates) corresponde a los **IRL por Cargo (DS 44)** que requieren el módulo de doble firma FES.

---

## 👥 PARTE 1: Universo de Templates que Implican Firma Colectiva

Al analizar `sch_leansurvey_qa.tflw_template_steps` (donde `flag_equipo = true`), `sch_leansurvey_qa.tsrv_templates` y los requerimientos de terreno del Excel, se determinaron tres categorías:

### 1.1 Configurados Formalmente con Flujo Colectivo (`id_flow_tmpl = 2`)
El **Flujo 2 (`FES Colectviva`)** consta de 3 pasos: *1. Emitido por (Supervisor) ➔ 2. Equipo Participante (`Eq-FESCOL`, `flag_equipo = true`) ➔ 3. Permite Cierre (Supervisor)*.

| ID Template | Código | Nombre del Template | Familia (Área 2) | Rol / Pasos | Estado Actual |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **82** | `TPI-XXX-PRR-REG-004` | **Charla Operacional Diaria** | 25 - Capacitaciones | Flujo 2 (Paso 2 Colectivo) | ✅ Funcional con evidencia #4128 |
| **194** | `TPI-XXX-PRR-REG-004` | **Charla Operacional Diaria** | 32 - Charla Diaria | Flujo 2 (Paso 2 Colectivo) | ✅ Funcional con evidencia #4130 |
| **94** | `TPI-XXX-PRR-REG-004` | **Charla Operacional Diaria** | 37 - Auxiliar | Flujo 2 (Paso 2 Colectivo) | ✅ Variante auxiliar duplicada |

> [!NOTE]
> Los templates 82, 194 y 94 corresponden al mismo formato de Charla Diaria de 5 Minutos instanciado en 3 familias distintas.

---

### 1.2 Operacionalmente Colectivos (Deben Migrar al Estándar Colectivo)
Por normativa legal (DS 44, Código del Trabajo) y observaciones explícitas del cliente en el Excel, **toda la cuadrilla o los trabajadores involucrados deben estampar su firma**. Actualmente tienen asignados flujos individuales o de aprobación por cargos que bloquean la firma de los asistentes:

| ID Template | Código | Nombre del Template | Familia | Flujo Actual | Observación del Cliente en Excel | Requerimiento Colectivo |
| :---: | :--- | :--- | :--- | :---: | :--- | :--- |
| **89** | `TPI-XXX-PRR-REG-003` | **AST (Análisis Seguro de Trabajo)** | 17 - AST | Flujo 1 (Individual) | *Obs 1, Pto 8: "Habilitar firmas del personal involucrado con cargo asociado."* | Toda la cuadrilla que ejecuta la tarea debe firmar el AST antes de iniciar faena. |
| **195** | `TPI-XXX-PRR-REG-001` | **Registro de Asistencia y Comunicaciones** | 25 - Capacitaciones | Flujo 3 (Individual) | *Obs 22, Pto 3: "No permite identificar a participantes ni su firma."* | Lista oficial de asistencia donde cada trabajador participante debe registrar su FES. |
| **150** | `TPI-XXX-PRR-REG-027` | **PERMISO DE BLOQUEO** | 20 - Permiso de Trabajo | Flujo 7 (Paso Único) | *Obs 44: "Documento no entrega detalles como: Trabajadores asociados a actividad, firma de involucrados..."* | Bloqueo LOTO requiere firma de cada operario que coloca su candado. |
| **146** | `TPI-XXX-PRR-REG-023` | **PERMISO DE TRABAJO ALTURA** | 20 - Permiso de Trabajo | Flujo 7 (Paso Único) | *Obs 45: "No permite firma de personal involucrado."* | Todo operario que sube a faenas en altura debe firmar el permiso. |
| **147** | `TPI-XXX-PRR-REG-024` | **PERMISO DE TRABAJO EXCAVACIONES Y ZANJA** | 20 - Permiso de Trabajo | Flujo 7 (Paso Único) | *Exigencia ENAP/Sonacol* | Personal que ingresa físicamente a la excavación o zanja profunda. |
| **148** | `TPI-XXX-PRR-REG-025` | **PERMISO DE TRABAJO CIERRA CIRCULAR** | 20 - Permiso de Trabajo | Flujo 7 (Paso Único) | *Exigencia SST* | Operador del banco de sierra y ayudante directo. |
| **149** | `TPI-XXX-PRR-REG-026` | **PERMISO DE TRABAJO ESMERIL ANGULAR** | 20 - Permiso de Trabajo | Flujo 7 (Paso Único) | *Exigencia SST* | Operador de corte/desbaste y vigía de trabajos en caliente. |

---

### 1.3 Templates con Componente `asignarEquipo` en `body_seed`
Contienen en su formulario el atributo `type = "asignarEquipo"`:

| ID Template | Código | Nombre del Template | Familia | Propósito del Atributo |
| :---: | :--- | :--- | :--- | :--- |
| **186** | `TPI-PRR-REG-010` | **INSPECCIÓN DE MAQUINARIAS** | 33 - Inspecciones | Asignación de la cuadrilla / operador responsable del equipo pesado (retroexcavadora, camión tolva, etc.). |
| **9** | `TPI-xxx-PRT-APP` | **Apertura de Pistas** | 1 - Movimiento de tierras | Asignación de la cuadrilla de avance en terreno. |

---

## 📋 PARTE 2: Análisis Forense de la Pestaña Seguridad / Verificación

El tablero central de verificación (`VerificationTab.vue` / `tsrv_trazabilidad`) gestiona **66 registros** asociados a las **51 observaciones** de la planilla oficial de revisión.

A continuación se detalla la clasificación forense de cada uno:

---

### 🟢 2.1 Grupo 1: RESUELTOS Y VERIFICADOS (22 Templates)
Cuentan con formulario operativo en la PWA, maqueta A4 en `verSurveyPrint.vue`, survey ejecutado en QA con enlace PDF Puppeteer disponible y observaciones subsanadas:

| ID | Código Template | Nombre del Template | Familia | ID Evidencia QA | Resumen de Resolución |
| :---: | :--- | :--- | :--- | :---: | :--- |
| **82** | `TPI-XXX-PRR-REG-004` | Charla Operacional Diaria | Capacitaciones | `#4128` | Duración en minutos rotulada, firma de relator habilitada y PDF A4 OK. |
| **94** | `TPI-XXX-PRR-REG-004` | Charla Operacional Diaria (Auxiliar) | Auxiliar | `#4128` | Variante auxiliar verificada. |
| **194** | `TPI-XXX-PRR-REG-004` | Charla Operacional Diaria | Charla Diaria | `#4130` | Mapeo multi-familia verificado. |
| **195** | `TPI-XXX-PRR-REG-001` | Registro de Asistencia y Comunicaciones | Capacitaciones | `#4129` | Tabla de asistentes estructurada en visor. |
| **143** | `TPI-XXX-PRR-REG-007` | Reporte Brecha de Control / Paralización | Seguridad | `#4086` | Eliminado cargo redundante de Administrador de Obra en Pto 6. |
| **146** | `TPI-XXX-PRR-REG-023` | Permiso de Trabajo Altura | Permiso de Trabajo | `#4144` | Formato A4 de chequeo de arnés y líneas de vida con evidencia. |
| **149** | `TPI-XXX-PRR-REG-026` | Permiso de Trabajo Esmeril Angular | Permiso de Trabajo | `#4094` | Eliminadas referencias erróneas a madera y espesores. |
| **74** | `TPI-XXX-PRR-REG-015` | Observación de Conducta / Maestros | Obs. Conducta | `#4123` | Corregidos errores ortográficos ("aérea", "los trabajadores"). |
| **77** | `TPI-XXX-PRR-REG-013` | Obs. Conducta - Operación de Móviles | Obs. Conducta | `#4124` | Inversión de puntaje en 3.8 y 3.11 (respuesta "No" favorable). |
| **86** | `TPI-XXX-PRR-REG-002` | Vehículos y Equipos Móviles | Inspecciones | `#4127` | Horómetros numéricos y corrección de Km/Hr duplicado. |
| **101** | `TPI-XXX-PRR-REG-009` | Inspección Herramientas Manuales | Inspecciones | `#4136` | Chequeo individual B/M/NA por herramienta. |
| **104** | `TRC-XXXXX-GE-SSO-RE-XXX` | Listado de Verificación Equipos | Inspecciones | `#4140` | Eliminados volcados de código crudo en formulario. |
| **105** | `TRC-GO032024-GE-SSO-RE-010` | Verificación Herramientas Eléctricas | Inspecciones | `#4142` | Mapeo limpio de ítems eléctricos en PWA y visor. |
| **108** | `TPI-XXX-PRR-REG-008` | Inspección de Camión | Inspecciones | `#4134` | Fechas de vigencia en documentos y control de neumáticos. |
| **180** | `TPI-PRR-REG-006` | Inspección Documentada de Seguridad | Inspecciones | `#4139` | Exclusión del cálculo de respuestas "NA" (ya no penaliza con 0%). |
| **186** | `TPI-PRR-REG-010` | Inspección de Maquinarias | Inspecciones | `#4137` | Integrado en Flujo 12 y visor de impresión A4. |
| **187** | `REG-018` | Inspección Accesorios de Izaje | Inspecciones | `#4132` | Identificación de Rigger y firma de creador. |
| **189** | `REG-022` | Inspección de Orden y Aseo | Inspecciones | `#4138` | Campo de sector en terreno habilitado. |
| **197** | `TPI-XXX-PRR-REG-016` | Inspección de Extintores | Inspecciones | `#4135` | N° interno de cilindro identificado en reporte. |
| **198** | `TPI-XXXX-GE-SSO-RE-0XX` | Listado de Verificación General | Inspecciones | `#4141` | Criterios normativos estructurados. |
| **200** | `TPI-XXX-PRR-REG-019` | Inspección de Baños y Duchas | Inspecciones | `#4133` | Identificación de sector y punto de trabajo en faena. |
| **201** | `TPI-MET-PRR-REG-001` | Análisis de Trabajo Seguro (ATS Metrogas)| AST | `#4131` | Formato ATS específico de mandante con PDF A4 OK. |

---

### 🟡 2.2 Grupo 2: EN CURSO / SUBSANACIÓN PARCIAL (23 Templates)
Templates que tienen avances o maquetas desarrolladas, pero que **carecen de PDF oficial sellado en QA** o mantienen observaciones operacionales abiertas:

| ID | Código Template | Nombre del Template | Familia | Estado Actual | Cuello de Botella Pendiente |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **89** | `TPI-XXX-PRR-REG-003` | AST | AST | ⏳ Sin Evidencia | Falta vincularlo al Flujo Colectivo de cuadrilla (Bloque 3.5). |
| **150** | `TPI-XXX-PRR-REG-027` | Permiso de Bloqueo | Permiso de Trabajo | ⏳ Evidencia #4092 parcial | Requiere firma de cuadrilla involucrada (LOTO). |
| **147** | `TPI-XXX-PRR-REG-024` | Permiso Excavaciones y Zanja | Permiso de Trabajo | ⏳ Maqueta OK | Falta generar survey de prueba y PDF en QA. |
| **148** | `TPI-XXX-PRR-REG-025` | Permiso Cierra Circular | Permiso de Trabajo | ⏳ Maqueta OK | Falta generar survey de prueba y PDF en QA. |
| **76** | `TPI-XXX-PRR-REG-014` | Obs. Conducta Trabajos en Caliente | Obs. Conducta | ⏳ Maqueta OK | Falta generar survey de prueba y PDF en QA. |
| **78 / 96** | `TPI-XXX-PRR-REG-012` | Obs. Conducta Línea de Control | Obs. Conducta | ⏳ Maqueta OK | Falta generar survey de prueba y PDF en QA. |
| **100** | `TPI-XXX-PRR-REG-015` | Obs. Conducta Maestros | Obs. Conducta | ⏳ Maqueta OK | Falta certificar PDF de evidencia. |
| **109** | `XXX` | EPP (Entrega de EPP) | EPP | ⏳ Maqueta OK | Bloqueado por DS 44 (Segmento I del IRL). |
| **199** | `TPI-XXXX-GE-SSO-RE-0XX` | Inspección de EPP | Inspecciones | ⏳ Maqueta OK | Falta generar evidencia PDF. |
| **165** | `CHK-TEC` | CheckList Tecles | Auxiliar | ⏳ Maqueta OK | Corregido título "Chack", falta PDF en QA. |
| **166** | `ING-ZAN` | Ingreso a Zanja | Auxiliar | ⏳ Maqueta OK | Habilitada cota/ubicación, falta PDF en QA. |
| **167** | `CHK-EXT-ELE` | Chequeo Extensión Eléctrica | Auxiliar | ⏳ Maqueta OK | Detalle por tramo integrado, falta PDF en QA. |
| **168** | `CHK-MONO-TRI` | Check Monofásico-Trifásico | Auxiliar | ⏳ Formulario pendiente | Obs 10: falta código de colores y N° interno. |
| **169** | `CHK-VIB` | CheckList Vibropisón | Auxiliar | ⏳ Maqueta OK | Bueno/Malo/NA implementado, falta PDF en QA. |
| **170** | `CHK-BET` | CheckList Betonera | Auxiliar | ⏳ Formulario pendiente | Obs 3: falta N° interno, operador y color de mes. |
| **171** | `CHK-MART` | CheckList Martillo Demoledor | Auxiliar | ⏳ Maqueta OK | N° de equipo integrado, falta PDF en QA. |
| **172** | `CHK-ILUM` | CheckList Equipos Iluminación | Auxiliar | ⏳ Formulario pendiente | Obs 5: observaciones quedan en blanco en reporte. |
| **173** | `CHK-AGUA` | CheckList Dispensador de Agua | Auxiliar | ⏳ Formulario pendiente | Obs 4: falta caseta hidratación y anomalías. |
| **174** | `CHK-HERR` | CheckList Herramientas Manuales | Auxiliar | ⏳ Formulario pendiente | Obs 6: no permite cerrar proceso al rechazar. |
| **175** | `MAT-OBS-REC` | Matriz Obs. y Recomendaciones | Auxiliar | ⏳ Maqueta OK | Campo responsable integrado, falta PDF en QA. |
| **WEB-SST** | `WEB-MOD-SST` | Módulo Web: Informe Mensual SST | Consola Web | ⏳ Pendiente | Tareas del Bloque B4 (gráficos accidentabilidad). |
| **WEB-AUD** | `WEB-MOD-AUD` | Módulo Web: Auditoría Legal SST | Consola Web | ⏳ Pendiente | Obs 51: cálculo de tramos de dotación para multas. |

---

### 🔴 2.3 Grupo 3: PENDIENTES CRÍTICOS (21 Templates)
Sin evidencia generada y con dependencias mayores de arquitectura:

#### A. Subgrupo IRL por Cargo — DS 44 (13 Templates)
Dependen 100% de la implementación del **Bloque B3 (Protocolo IRL — Doble Firma FES vía Magic Link)**:
* `ID 126` — IRL-Administrador (`TPI-PRR-IRL-013`)
* `ID 127` — IRL-Prevencionista (`TPI-PRR-IRL-012`)
* `ID 128` — IRL-Conductor (`TPI-PRR-IRL-011`)
* `ID 129` — IRL-Operador Maquinaria (`TPI-PRR-IRL-010`)
* `ID 131` — IRL-Soldador (`TPI-PRR-IRL-009`)
* `ID 132` — IRL-Inspector de Terreno (`TPI-PRR-IRL-008`)
* `ID 133` — IRL-Maestro de Segunda (`TPI-PRR-IRL-007`)
* `ID 135` — IRL-Maestro de Primera (`TPI-PRR-IRL-006`)
* `ID 136` — IRL-Encargado de Control y Gestión (`TPI-PRR-IRL-005`)
* `ID 137` — IRL-Encargado de Estudio y Evaluación (`TPI-PRR-IRL-004`)
* `ID 138` — IRL-Jefe de Proyectos (`TPI-PRR-IRL-003`)
* `ID 139` — IRL-Gerente de Proyectos (`TPI-PRR-IRL-002`)
* `ID 140` — IRL-Supervisor Terreno (`TPI-PRR-IRL-001`)

#### B. Subgrupo Registros Auxiliares e Informes (8 Templates)
* `ID 79` — Aplicación de protector solar / altas temperaturas (`TPI-XXX-PRR-REG-005`)
* `ID 75` y `ID 99` — Registro de Observación de Conducta (duplicados históricos que requieren depuración)
* `ID 95` — Vehículos y Equipos Móviles (duplicado bajo Familia Auxiliar)
* `ID 102` — Registro de Informes MINSAL (Obs 17: falta plazo para levantamiento de medidas)
* `ID 106` — Registro de Informes Accidentabilidad (Obs 16: falta formulario de parámetros e índices)
* `ID 107` — Registro de Informes Auditoría de Seguridad (Obs 16: falta resumen de índices)
* `ID 144` — Reporte Flash (`TRV-PRR-REG-040`)

---

## 💡 Conclusiones y Plan de Acción Recomendado para el Jueves

1. **Firma Colectiva (Bloque 3.5):**
   * Migrar los templates **89 (AST)** y **195 (Registro de Asistencia)** al nuevo flujo de firma colectiva tokenizada que acabamos de desplegar en el backend.
   * Evaluar si los 5 Permisos de Trabajo (`IDs 146, 147, 148, 149, 150`) adoptarán el mismo mecanismo para la cuadrilla involucrada.
2. **Generación de Evidencias en Grupo 2 (23 Templates En Curso):**
   * Ejecutar la secuencia oficial de prueba (`POST /api/survey` ➔ firma ➔ Puppeteer) para los 10 checklists auxiliares que ya tienen su código corregido pero no tienen PDF sellado registrado en `tsrv_trazabilidad`.
3. **Desarrollo del Bloque B3 (IRL - DS 44):**
   * Una vez resuelta la firma colectiva, abordar los 13 templates IRL para cerrar en bloque los 13 registros pendientes del Grupo 3.
