# 📋 Pendientes de Seguridad y Estado de Trazabilidad (Auditoría DT)

**Fecha de Registro:** 2026-10-21  
**Objetivo:** Base de trabajo para retomar la sesión de cierre del Módulo de Seguridad.  
**Documento Fuente:** [`gestion/auditoria_seguridad_verificacion_y_firmas_colectivas.md`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/auditoria_seguridad_verificacion_y_firmas_colectivas.md)  
**Tablero Oficial:** [`gestion/Tareas.md`](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/Tareas.md) (Bloques B3, B3.5 y B4)

---

## 📊 Estado Resumido del Universo de Seguridad (66 Registros / 51 Observaciones)

* 🟢 **22 RESUELTOS (33.3%):** Cuentan con formulario en PWA, maqueta A4 en `verSurveyPrint.vue`, survey ejecutado en QA con evidencia PDF y observaciones subsanadas.
* 🟡 **23 EN CURSO (34.8%):** Maquetas o lógica lista, pero carecen de PDF formal generado en QA o tienen observaciones menores de checklist.
* 🔴 **21 PENDIENTES CRÍTICOS (31.8%):**
  * **13 Templates IRL por Cargo (DS 44, IDs 126 al 140):** Requieren la doble firma FES vía Magic Link (Bloque B3).
  * **8 Templates de Registros Auxiliares e Informes:** MINSAL (102), Accidentabilidad (106), Auditoría Legal (107), Reporte Flash (144), Protección Solar (79) y duplicados históricos (75, 99, 95).

---

## 👥 Universo de Firma Colectiva de Cuadrilla (12 Templates)

1. **Configurados Formalmente en Flujo 2 (`id_flow_tmpl = 2: FES Colectviva`):**
   * `ID 82` — Charla Operacional Diaria (Capacitaciones)
   * `ID 194` — Charla Operacional Diaria (Charla Diaria)
   * `ID 94` — Charla Operacional Diaria (Auxiliar)
2. **Operacionalmente Colectivos (Deben migrar al nuevo estándar colectivo tokenizado):**
   * `ID 89` — **AST (Análisis Seguro de Trabajo):** Firma obligatoria de cuadrilla antes de iniciar faena.
   * `ID 195` — **Registro de Asistencia y Comunicaciones:** Firma de participantes a capacitaciones.
   * **5 Permisos de Trabajo de Alto Riesgo:**
     * `ID 150` — Permiso de Bloqueo (LOTO)
     * `ID 146` — Permiso de Trabajo en Altura
     * `ID 147` — Permiso de Trabajo en Excavaciones y Zanjas
     * `ID 148` — Permiso de Trabajo Sierra Circular
     * `ID 149` — Permiso de Trabajo Esmeril Angular
3. **Con Componente `asignarEquipo` en `body_seed`:**
   * `ID 186` — Inspección de Maquinarias (asignación de cuadrilla / operador)
   * `ID 9` — Apertura de Pistas (Movimiento de tierras)

---

## 🎯 Plan de Acción Inmediato (Sesión de Mañana)

1. **Migración a Firma Colectiva:** Vincular `ID 89` (AST) y `ID 195` (Asistencia) a los nuevos endpoints de `tflw_fes_colectiva` desplegados en `lean-services-qa`.
2. **Generación de Evidencias Grupo 2:** Ejecutar testing-flow para pasar los 10 checklists auxiliares corregidos de amarillo a verde (`pdfOk = true`).
3. **Módulo IRL — DS 44 (Bloque B3):** Iniciar la arquitectura de doble firma FES para liquidar los 13 templates pendientes del Grupo 3.
