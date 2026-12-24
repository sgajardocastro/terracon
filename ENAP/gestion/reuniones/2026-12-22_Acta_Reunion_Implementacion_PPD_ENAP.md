# 📝 Minuta de Reunión: Implementación PPD ENAP — Métricas de Avance, Tolerancias y Soldadura

**Proyecto / Contrato:** *"Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando de la Dirección de Almacenamiento y Oleoductos de ENAP Refinerías S.A."*  
**DA Mandante:** `DA 31090486`  
**Fecha y Hora:** Martes, 22 de Diciembre de 2026 — 16:00 hrs (CLT / GMT-03:00)  
**Canal:** Sesión Virtual Google Meet  

---

### 👥 Asistentes y Roles

| Nombre | Organización / Cargo | Correo Electrónico |
| :--- | :--- | :--- |
| **Lorena López Araya** | Terracon SpA — Programación y Control | `llopez@terracon.cl` |
| **Nicolás Gándara Briceño** | Terracon SpA — Encargado de Calidad / Terreno | `ngandara@terracon.cl` |
| **Sergio Gajardo** | Lean Global — Arquitectura de Software y Jefatura de Proyecto | `sgajardoc@gmail.com` |

### 📌 Stakeholders Mencionados
* **CCO (Empresa evaluadora externa):** Responsable de evaluar uniones circunferenciales en faena, cuya definición condiciona el volumen real de soldadura.
* **Felipe Julio y Cristian Aguilera:** Comité de seguimiento y administración del contrato Terracon.

### 🔗 Enlaces y Registros Oficiales
* **Evento Google Calendar:** [Implementación PPD - ENAP](https://calendar.google.com/calendar/event?eid=MWc3ZzJpY2FsY2NpZDFtMGxoaGpucG1scTMgc2dhamFyZG9jQG0)
* **Transcripción Oficial Google Docs:** [Registro Transcripción Google Meet](https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?usp=drive_web&tab=t.10zs93v0demq)
* **Maqueta PPD vigente (v4):** [PPD-Diseno-Propuesta-v4.html](https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/PPD-Diseno-Propuesta-v4.html)

---

## 🎯 1. Resumen Ejecutivo y Contexto 360°

La sesión tuvo como objetivo revisar el estado de desarrollo de las pantallas de inspecciones, calidad, protocolos y parte de producción diaria (PPD), y destrabar la definición de las **métricas de avance** del contrato ENAP. Se acordó separar la medición en **dos enfoques diferenciados**: Curva S con margen de tolerancia para procesos regulares proyectables, y un tratamiento especial sin Curva S para **soldadura**, debido a su comportamiento no lineal.

### Ejes Estructurales Abordados:
1. **Estado de Pantallas y Pendientes Clave:** Confirmación de pantallas desarrolladas; foco pendiente en nómina de usuarios (enrolamiento) y métricas de avance.
2. **Comportamiento No Lineal de la Soldadura:** Dependencia de evaluaciones de CCO y cortes de flujo del oleoducto.
3. **Modelo Dual de Métricas:** Curva S para procesos regulares vs. control de volúmenes estimados/reales para soldadura.
4. **Variabilidad en Terreno y Tolerancias:** Margen de tolerancia en excavación y reparación sin exigir justificaciones formales.
5. **Prototipo de Métricas de Avance:** Compromiso de presentar prototipo operativo el lunes 28 de diciembre a las 10:00 hrs.

---

## 📌 2. Acuerdos, Decisiones de Negocio y Reglas de Arquitectura

### 2.0. Matriz de Estado de Decisiones

| Decisión / Regla | Estado | Impacto Técnico / Spec |
| :--- | :---: | :--- |
| **Separación de enfoque para métricas de soldadura** | ✅ Acordada | Dos vistas/modelos: Curva S para procesos proyectables generales y tablero especial (volúmenes estimados vs. reales) para soldadura. |
| **Margen de tolerancia en excavaciones y reparaciones** | ✅ Acordada | Incorporar banda de tolerancia entre metros proyectados y reales en el indicador de avance. |
| **Exención de justificación por desviaciones operativas** | ✅ Acordada | La plataforma no exigirá comentarios ni justificaciones obligatorias cuando los metros reales difieran de la proyección inicial. |

---

### 2.1. Estado de Pantallas y Pendientes de Implementación
* **Trazabilidad:** [00:01:25](https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?tab=t.10zs93v0demq#heading=h.a03m0zg7k6br)
* **Situación:** Se confirmó que las pantallas destinadas a inspecciones, calidad, protocolos y el Parte de Producción Diaria ya están desarrolladas.
* **Pendientes identificados:**
  1. Carga de la nómina de usuarios participantes (enrolamiento).
  2. Definición y validación visual de las métricas de avance.

---

### 2.2. Medición de Soldadura y Modelo Dual (Curva S vs. Caso Especial)
* **Trazabilidad:** [00:02:45](https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?tab=t.10zs93v0demq#heading=h.q3n6pwa9yu9z) | [00:03:53](https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?tab=t.10zs93v0demq#heading=h.n8baeaqs0qw) | [00:05:04](https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?tab=t.10zs93v0demq#heading=h.45d2shv7uu0g)
* **Diagnóstico Operativo:** Nicolás Gándara explicó que la soldadura no tiene un avance lineal ni medible por cortes temporales estándar:
  * Está sujeta a las evaluaciones en terreno de la empresa **CCO**.
  * Se trabaja en dos o más tandas variables; por ejemplo, ante 21 uniones circunferenciales en un frente, pueden evaluarse solo 1, 16 o la totalidad.
  * La falta de flujo en el oleoducto por cortes temporales del producto detiene la soldadura de cañería, generando detenciones ajenas al rendimiento de la cuadrilla.
* **Decisión de Arquitectura:** Se descartó forzar la soldadura a una Curva S. Se estructurarán **dos pistas de medición**:
  1. **Procesos regulares proyectables** (excavación, limpieza, revestimiento, protocolos paso a paso): medición con **Curva S** y avance semanal.
  2. **Soldadura (caso especial):** medición por **volúmenes estimados vs. reales** (uniones/camisas evaluadas y ejecutadas), registrando además detenciones por falta de flujo.

---

### 2.3. Variabilidad en Terreno, Tolerancias y Exención de Justificaciones
* **Trazabilidad:** [00:06:05](https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?tab=t.10zs93v0demq#heading=h.nrtyl7axebwr) | [00:07:09](https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?tab=t.10zs93v0demq#heading=h.b1ik41qqti1n) | [00:08:43](https://docs.google.com/document/d/1Ap90X7fWug03vvZwlyC0r6770PcjzgTV52zNxwUOo30/edit?tab=t.10zs93v0demq#heading=h.xrb17qqfu057)
* **Regla de Negocio:** En las visitas previas a nuevos frentes se proyectan metros de excavación y reparación que frecuentemente difieren del volumen real, el cual solo se conoce con certeza al terminar la excavación.
* **Acuerdo:**
  * Incorporar un **margen de tolerancia** en el tablero para absorber estas variaciones sin disparar falsas alertas.
  * **No exigir explicaciones ni justificaciones obligatorias** en el sistema cuando los metros reales difieran de la proyección inicial.
  * Los demás protocolos paso a paso permiten medir el avance semanal sin inconvenientes.

---

## 🤝 3. Compromisos y Próximos Pasos (Plan de Acción / TODOs)

| # | Tarea / Entregable | Responsable | Organización | Fecha Límite / Hito | Estado |
| :-: | :--- | :--- | :---: | :---: | :---: |
| **1** | **Desarrollar y presentar prototipo de métricas de avance:** Modelo dual con Curva S (y margen de tolerancia) para procesos regulares + tablero especial de soldadura. | **Sergio Gajardo** | Lean Global | Lunes 28-Dic-2026 10:00 | 🔄 En curso |
| **2** | **Agendar reunión de revisión del prototipo:** Cita de 1 hora con Lorena López y Nicolás Gándara. | **Sergio Gajardo** | Lean Global | Lunes 28-Dic-2026 10:00 | 📋 Pendiente |
| **3** | **Entrega de nómina de usuarios participantes** para ejecutar el enrolamiento en plataforma. | **Nicolás Gándara / Lorena López** | Terracon SpA | Antes de puesta en marcha | 📋 Pendiente |

---

## 📅 4. Siguiente Reunión e Hito de Gobernanza

* **Fecha y Hora:** Lunes, 28 de Diciembre de 2026 — 10:00 hrs (1 hora de duración).
* **Participantes Convocados:** Lorena López (Terracon), Nicolás Gándara (Terracon) y Sergio Gajardo (Lean Global).
* **Foco Principal de la Sesión:**
  1. Presentación y validación del prototipo visual de métricas de avance (Curva S con tolerancia + caso especial soldadura).
  2. Revisión de correlación entre Gantt, PPD y Protocolos de Calidad.
  3. Cierre de nómina de usuarios para enrolamiento.

---

## 🗂️ 5. Trazabilidad Documental y Publicación

* **Ubicación Local Markdown:** [ENAP/gestion/reuniones/2026-12-22_Acta_Reunion_Implementacion_PPD_ENAP.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/gestion/reuniones/2026-12-22_Acta_Reunion_Implementacion_PPD_ENAP.md)
* **Publicación Web Corporativa:** `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261222.html`
* **Bitácora General de Reuniones:** [ENAP/gestion/reuniones/README.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/gestion/reuniones/README.md)
* **Seguimiento en Tablero Maestro:** [gestion/Tareas.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/Tareas.md) *(Bloque 10.11)*
