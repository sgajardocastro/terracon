# 📋 ACTA DE REUNIÓN DE COORDINACIÓN TÉCNICA
## Modelo Operativo PPD, Suite de Protocolos y Sincronización Gantt ENAP

**Proyecto / Contrato:** *"Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando de la Dirección de Almacenamiento y Oleoductos de ENAP Refinerías S.A."*  
**DA Mandante:** `DA 31090486`  
**Fecha y Hora:** Martes, 13 de Octubre de 2026 — 14:00 hrs  
**Canal:** Sesión Virtual Google Meet  
**Documento Base de Trabajo:** [Guía de Referencia y Dossier Técnico ENAP](https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/ENAP-puntos-seguimiento-20261013.html)

---

### 👥 Asistentes y Roles

| Nombre | Organización / Cargo | Correo Electrónico |
| :--- | :--- | :--- |
| **Lorena López Araya** | Terracon SpA — Programación y Control de Proyectos | `llopez@terracon.cl` |
| **Felipe Julio** | Terracon SpA — Dirección de Operaciones / Control | `fjulio@terracon.cl` |
| **Sergio Gajardo** | Lean Global — Arquitectura de Software y Jefatura de Proyecto | `sgajardoc@gmail.com` |

---

## 1. 🎯 Propósito y Resumen Ejecutivo

La sesión tuvo por objetivo revisar la propuesta de implementación de los protocolos de terreno y calidad en la plataforma Terracon PWA / Web App, y definir la arquitectura de captura del avance físico y control de recursos para el contrato de oleoducto ENAP.

### 💡 Hallazgo Clave de Arquitectura (Alineación Conceptual):
Se estableció una **diferenciación categórica entre Protocolos Técnicos y Partes de Producción Diaria (PPD)**:
1. **Los Protocolos Técnicos (Calidad e Inspección en Terreno):** NO son el instrumento para medir el avance físico acumulado del día a día. Su función es certificar la calidad final y la recepción formal de un tramo ante el mandante (ENAP / Marcelo Lara Gambi de P&A) al concluir una actividad o hito.
2. **El Parte de Producción Diario (PPD):** Es la **única fuente oficial del avance físico diario y semanal**. Es el registro operativo donde se asientan los metros lineales intervenidos, los recursos de mano de obra (HH) por cuadrilla y la maquinaria pesada empleada (retroexcavadoras, camiones tolva).

---

## 2. 📑 Acuerdos y Decisiones Adoptadas

### 2.1. Medición de Avance en PPD
* **Métrica Oficial de Avance:** El avance físico en terreno se computa en **metros lineales ($m$)** netos ejecutados de acuerdo con las condiciones del terreno, y **no en función de las horas hombre (HH)** gastadas.
* **Control de Recursos Integrado:** En el mismo PPD diario se desglosan las HH por ítem y el uso de maquinaria (equipos estándar y adicionales), pero su registro obedece a control de costos y rendimientos, sin alterar la fórmula lineal del avance físico.

### 2.2. Horario de Corte y Política de Alertas para PPD
* **Horario de Recepción:** Lorena López requiere contar con la información de producción consolidada en oficina al día siguiente a las **10:00 AM**.
* **Tipo de Alerta:** A propuesta de Felipe Julio, se acordó implementar una **alerta automatizada no restrictiva** a las 10:00 AM que notifique a Lorena sobre los PPDs pendientes de envío. Se **descarta cualquier bloqueo duro del sistema** que impida a los supervisores ingresar información fuera de hora.

### 2.3. Sincronización y Homologación con Cartas Gantt
* **Periodicidad:** La sincronización con las cartas Gantt se realizará de forma **semanal**.
* **Diagnóstico de Línea Base:** Las cartas Gantt actuales de las 4 faenas (Santa Ana C-147-3, Santa Elena C-210-A, Los Quillayes C-217-H y El Quelmén C-266BD1-266E) están estructuradas por días cronológicos y requieren ajustes continuos al diferir los metros reales del terreno frente a las estimaciones teóricas de ingeniería (ej. 300 metros proyectados).
* **Sesión de Trabajo Conjunta:** Se acuerda una reunión técnica específica el **Viernes 16 de Octubre a las 12:00 PM** entre Felipe Julio y Lorena López para alinear la EDT y probar un piloto de Carta Gantt integrada con los volúmenes del PPD.

### 2.4. Simplificación del Método de Firma Digital (Rúbrica en Pantalla)
* **Evaluación de Rúbrica Táctil:** A propuesta de Sergio Gajardo, se evaluó reemplazar el flujo complejo de enrolamiento por correo y PIN OTP de 4 dígitos por una **firma gráfica a mano alzada en pantalla (Canvas Touch / Stylus)** para los protocolos de calidad y terreno.
* **Sustento Legal y Operativo:** El área de calidad no está afecta a fiscalización laboral por la Dirección del Trabajo (DT) y ENAP no exige un estándar criptográfico pesado para el terreno cotidiano. La firma en pantalla otorga agilidad extrema a la cuadrilla.
* **Estado:** Aceptado técnicamente; sujeto a la validación de disposición operativa con el personal en faena.

### 2.5. Flujos de Aprobación de Protocolos
* **Protocolos de Supervisión Terreno (`01` IIFF, `02` Calicatas, `03` Revestimiento, `05` Excavación):**
  * **Paso 1 (Ejecuta):** Supervisor de Terreno (Juan Pablo Pérez).
  * **Paso 2 (Revisión Interna):** Planificación y Control (Lorena López) / Jefatura de Terreno.
  * **Paso 3 (Validación Final Mandante):** Firma conjunta entre Juan Pablo Pérez (Terracon) y Marcelo Lara Gambi (ITO P&A - ENAP).
* **Protocolos de Calidad Instrumental (`04` Resistividad, `07` Espesor, `09` Rugosidad, `10` pH, `14` Catódica):**
  * Roles, umbrales de rechazo y aprobadores quedan a cargo de la definición técnica conjunta entre **Sergio Gajardo** y **Nicolás Gándara**.

---

## 3. 📌 Matriz de Compromisos y Próximos Pasos (Action Items)

| # | Tarea / Compromiso | Responsable | Fecha Límite / Hito | Estado |
| :-: | :--- | :--- | :---: | :---: |
| **1** | **Agendamiento Reunión Gantt:** Generar cita en Outlook para sesión de revisión Gantt vs PPD del Viernes a las 12:00 PM (Lorena y Felipe). | **Lorena López** | 14-Oct-2026 | 📋 Pendiente |
| **2** | **Envío de Casuística y Planillas:** Enviar 3 a 5 carpetas de ejemplo de faena y el formato Excel real del PPD con sus maquinarias y desglose de HH. | **Lorena López** | 14-Oct-2026 | 📋 Pendiente |
| **3** | **Coordinación de Calidad:** Coordinar flujos de aprobación y umbrales de no conformidad para civiles y mecánicos. | **Sergio Gajardo** y **Nicolás Gándara** | 15-Oct-2026 | 📋 Pendiente |
| **4** | **Sesión de Homologación Gantt:** Reunión interna de trabajo para alinear la EDT Nivel 3 y probar la carta Gantt adaptada a metros lineales (Sergio no participa). | **Lorena López** y **Felipe Julio** | **Viernes 16-Oct @ 12:00 PM** | 📅 Agendada |
| **5** | **Arquitectura de Alerta 10 AM:** Diseñar en backend la regla de notificación automática por correo a Lorena López para PPDs pendientes. | **Sergio Gajardo (LG)** | 16-Oct-2026 | 📋 Pendiente |
| **6** | **Componente Canvas de Firma:** Adaptar el diálogo de firma en PWA para admitir rúbrica directa en pantalla touch sin fricción de PIN. | **Sergio Gajardo (LG)** | 16-Oct-2026 | 📋 Pendiente |

---

## 4. 🗂️ Registro y Trazabilidad Documental

* **Ubicación Local del Acta:** `ENAP/gestion/reuniones/2026-10-13_Acta_Reunion_PPD_y_Protocolos_ENAP.md`
* **Publicación Web Corporativa:** `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261013.html`
* **Registro en Tablero Maestro:** [gestion/Tareas.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/Tareas.md) (Bloque 10: Acuerdos Reunión PPD ENAP).
