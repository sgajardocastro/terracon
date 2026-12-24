# 📝 Minuta de Reunión: Validación de la Maqueta del Parte de Producción Diaria (PPD) ENAP

**Proyecto / Contrato:** *"Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando de la Dirección de Almacenamiento y Oleoductos de ENAP Refinerías S.A."*  
**DA Mandante:** `DA 31090486`  
**Fecha y Hora:** Martes, 17 de Noviembre de 2026 — 18:11 hrs (CLT / GMT-03:00)  
**Canal:** Sesión Virtual Google Meet  

---

### 👥 Asistentes y Roles

| Nombre | Organización / Cargo | Correo Electrónico |
| :--- | :--- | :--- |
| **Nicolás Gándara Briceño** | Terracon SpA — Encargado de Calidad / Subrogante Planificación | `ngandara@terracon.cl` |
| **Sergio Gajardo** | Lean Global — Arquitectura de Software y Jefatura de Proyecto | `sgajardoc@gmail.com` |

### 📌 Stakeholders Mencionados
* **Juan Pablo Pérez Larenas:** Supervisor de Terreno, Faena Santa Margarita (usuario que firma el PPD).
* **Lorena López Araya, Felipe Julio, Cristian Aguilera:** Destinatarios habituales de las minutas del contrato.

### 🔗 Enlaces y Registros Oficiales
* **Evento Google Calendar:** no se adjuntó el enlace del evento en las notas recibidas.
* **Transcripción Oficial Google Docs:** [Registro Transcripción Google Meet](https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?usp=drive_web&tab=t.3nijs34fhgei)
* **Maqueta presentada (versión vigente v4):** [PPD-Diseno-Propuesta-v4.html](https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/PPD-Diseno-Propuesta-v4.html)

---

## 🎯 1. Resumen Ejecutivo y Contexto 360°

La sesión tuvo como propósito la **presentación y validación de la maqueta del Parte de Producción Diaria**, con calendario de partes, llenado detallado, fotografías georreferenciadas, funcionamiento sin conexión y firma con PIN. **Nicolás Gándara aprobó la maqueta.**

### Ejes Estructurales Abordados:
1. **Navegación y calendario de partes:** semana con días firmados en verde; al tocar un día se abre su PDF.
2. **Llenado del parte:** proyecto fijo, supervisor desde la sesión, horarios, coordenada de referencia y personal presente.
3. **Actividades, horas, equipos y fotografías con telemetría.**
4. **Operación sin conexión con sincronización automática.**
5. **Aprobación de la maqueta y compromisos pendientes de enrolamiento.**

---

## 📌 2. Acuerdos, Decisiones de Negocio y Reglas de Arquitectura

### 2.0. Matriz de Estado de Decisiones

| Decisión / Regla | Estado | Impacto Técnico / Spec |
| :--- | :---: | :--- |
| **Aprobación del diseño y estructura general de la maqueta del PPD** | ✅ Acordada | La maqueta v4 pasa a ser la referencia para implementar el PPD en la PWA. |
| **Operación sin conexión con sincronización automática al reconectarse** | ✅ Acordada | Cola local de partes y fotos, y envío automático al recuperar señal. |

---

### 2.1. Presentación de la Maqueta: Calendario y Documento PDF
* **Trazabilidad:** [00:02:07](https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?tab=t.3nijs34fhgei#heading=h.2naamzgznji4) | [00:03:39](https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?tab=t.3nijs34fhgei#heading=h.q0f7ybikem73)
* **Descripción:** Sergio mostró un calendario semanal donde los días con parte firmado se ven en verde. Al elegir un día se abre su PDF con el inicio, las actividades, las horas totales y su distribución entre los participantes, además de herramientas, materiales, observaciones y fotografías.
* **Fotografías con telemetría:** Cada foto registra fecha, hora, minuto, segundo, coordenadas, actividad, comentario y un mapa de ubicación.
* **Pie de firma:** Según las notas de la reunión, el documento cierra con un pie de firma para tres personas. *Ver punto abierto 1 de la sección 2.6.*
* **Impacto en Plataforma:** El historial de partes y el PDF por día son parte de la estructura aprobada.

---

### 2.2. Llenado del Parte y Registro de Personal
* **Trazabilidad:** [00:04:43](https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?tab=t.3nijs34fhgei#heading=h.plrz95oc21n2)
* **Regla de Negocio:** Sergio revisó el llenado con el parte del lunes 16 como ejemplo:
  * El **proyecto es fijo**.
  * El **supervisor** es la persona que inició sesión.
  * Se registran **hora de inicio, hora de término, coordenada de referencia** y el **personal presente**, con opción de agregar a quienes falten.
* **Impacto en Plataforma:** El supervisor y el proyecto se completan automáticamente desde la sesión y la faena.

---

### 2.3. Actividades, Operación Sin Conexión y Equipos
* **Trazabilidad:** [00:06:07](https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?tab=t.3nijs34fhgei#heading=h.xo4ff54g25iv) | [00:07:17](https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?tab=t.3nijs34fhgei#heading=h.9gre1nza0hqh)
* **Actividades:** Hay actividades predeterminadas (por ejemplo, inicio de faena y grateado) y se pueden agregar otras mediante su código del maestro.
* **Sin conexión:** Nicolás consultó por la conectividad en terreno. Sergio confirmó que el sistema opera sin internet y envía automáticamente los archivos pendientes cuando vuelve la señal.
* **Horas y equipos:** Se mostró la asignación de horas por trabajador (por ejemplo, turnos de 8 horas) y la incorporación de equipos como retroexcavadoras.
* **Impacto en Plataforma:** Requiere almacenamiento local, cola de sincronización y estado visible de "pendiente de envío".

---

### 2.4. Fotografías y Firma con PIN
* **Trazabilidad:** [00:07:17](https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?tab=t.3nijs34fhgei#heading=h.9gre1nza0hqh)
* **Descripción:** La sección de fotografías muestra fecha, latitud, longitud, actividad asociada y comentarios. La firma se hace con un código PIN.
* **Nota de precisión:** Las notas de la reunión describen el comentario como opcional. En la maqueta v3 y v4 el comentario es obligatorio y bloquea la firma. *Ver punto abierto 2 de la sección 2.6.*

---

### 2.5. Aprobación de la Maqueta
* **Trazabilidad:** [00:07:17](https://docs.google.com/document/d/1kawzyJzvlDQHCDUfhCmEtaNSJzvtggVNcFQ27Qn3SSM/edit?tab=t.3nijs34fhgei#heading=h.9gre1nza0hqh)
* **Resultado:** Nicolás evaluó la maqueta y la aprobó. Se comprometió a reenviar el correo, que había rebotado, con ejemplos de otros protocolos y los datos necesarios para su enrolamiento.

---

### 2.6. Puntos Abiertos Detectados por Lean Global al Redactar la Minuta
*Estos puntos no se resolvieron en la reunión y requieren confirmación.*

| # | Punto abierto | Detalle |
| :-: | :--- | :--- |
| 1 | **Firmas del documento** | Las notas hablan de un pie de firma para tres personas. El acuerdo del 13-Nov establece que **firma solo el Supervisor**. La maqueta v4 tiene un solo firmante. Confirmar qué se mostró y si se espera más de una firma. |
| 2 | **Comentario de la foto** | Opcional según las notas; obligatorio en la maqueta. Definir cuál rige. |
| 3 | **Jornada y horas** | Cuántas HH es la jornada completa, y si se aceptan horas extra. |
| 4 | **Actividades por parte** | El Excel tiene 10 columnas de matriz y 11 filas de actividades. Definir el tope real. |
| 5 | **Unidad de avance** | Qué unidad lleva cada actividad (metros, calicatas, otra) y qué actividades no llevan avance. |
| 6 | **Campos de soldadura y END** | Pendientes del prototipo de Nicolás. No están en la maqueta. |
| 7 | **Firma con PIN sin conexión** | Definir si se puede validar el PIN sin señal. |
| 8 | **Medición de avance vs Gantt** | Punto abierto desde la reunión del 13-Nov. |

---

## 🤝 3. Compromisos y Próximos Pasos (Plan de Acción / TODOs)

### 3.1. Compromisos acordados en la reunión

| # | Tarea / Entregable | Responsable | Organización | Fecha Límite / Hito | Estado |
| :-: | :--- | :--- | :---: | :---: | :---: |
| **1** | **Reenviar correo de protocolos y datos de enrolamiento** (el envío anterior rebotó). | **Nicolás Gándara** | Terracon SpA | No definida | 📋 Pendiente |

### 3.2. Acciones derivadas propuestas por Lean Global (no mencionadas en la reunión)

| # | Tarea / Entregable | Responsable | Organización | Estado |
| :-: | :--- | :--- | :---: | :---: |
| **2** | Implementar el PPD en la PWA según la maqueta v4 aprobada (calendario, formulario por actividad, fotos georreferenciadas, PDF). | Sergio Gajardo | Lean Global | 📋 Por planificar |
| **3** | Implementar operación sin conexión: almacenamiento local, cola de sincronización y estado visible de pendiente. | Sergio Gajardo | Lean Global | 📋 Por planificar |
| **4** | Cargar el maestro de 74 códigos de actividad y generar el PDF del PPD en el servidor con el estándar de GSP. | Sergio Gajardo | Lean Global | 📋 Por planificar |
| **5** | Enrolar a Nicolás Gándara, Juan Pablo Pérez y Marcelo Lara en QA (depende del correo del punto 1). | Sergio Gajardo | Lean Global | ⏳ Bloqueado por punto 1 |
| **6** | Resolver los puntos abiertos de la sección 2.6 con Nicolás. | Sergio Gajardo / Nicolás Gándara | Lean Global / Terracon | 📋 Pendiente |

### 3.3. Arrastre de compromisos de la reunión del 13-Nov
* **Correo de Cristian Aguilera:** resuelto (`caguilera@terracon.cl`, según el correo de Lorena López del 19-Oct).
* **Datos de enrolamiento y prototipo/PDF de Nicolás:** siguen pendientes. El correo con los protocolos y datos de enrolamiento rebotó y se reenviará.

---

## 📅 4. Siguiente Reunión e Hito de Gobernanza

* **Fecha y Hora Propuesta:** por confirmar. Estaba tentativa una inducción el viernes 20-Nov.
* **Participantes Convocados:** Nicolás Gándara (Terracon) y Sergio Gajardo (Lean Global).
* **Foco Principal de la Sesión:**
  1. Definir los puntos abiertos de la sección 2.6.
  2. Revisar los protocolos de calidad y los datos de enrolamiento recibidos.
  3. Planificar la implementación del PPD en la PWA.

---

## 🖼️ Anexo: Capturas de la Maqueta v4 (vista celular)

Capturas de la versión vigente de la maqueta, con datos de ejemplo.

| Inicio: Hoy | Historial | Avance | Parte: Jornada |
| :---: | :---: | :---: | :---: |
| ![Inicio Hoy](img/maqueta_01_inicio_hoy.png) | ![Historial](img/maqueta_02_historial.png) | ![Avance](img/maqueta_03_avance.png) | ![Jornada](img/maqueta_04_jornada.png) |

| Parte: Actividades | Parte: Matriz | Parte: Fotos | Parte: Firma |
| :---: | :---: | :---: | :---: |
| ![Actividades](img/maqueta_05_actividades.png) | ![Matriz](img/maqueta_06_matriz.png) | ![Fotos](img/maqueta_07_fotos.png) | ![Firma](img/maqueta_08_firma.png) |

---

## 📄 Anexo: PDF Generado del Parte

Ejemplo del documento que se genera al firmar, con datos de ejemplo (parte del lunes 16). Archivo: [PPD-Ejemplo-20261116.pdf](img/PPD-Ejemplo-20261116.pdf). Versión web: `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/PPD-Ejemplo-20261116.pdf`

| Hoja 1: antecedentes, actividades, horas, equipos | Hoja 2: fotos georreferenciadas, mapa y firma |
| :---: | :---: |
| ![PDF hoja 1](img/pdf_01_hoja1.png) | ![PDF hoja 2](img/pdf_02_hoja2.png) |

---

## 🗂️ 5. Trazabilidad Documental y Publicación

* **Ubicación Local Markdown:** [ENAP/gestion/reuniones/2026-11-17_Acta_Reunion_Validacion_Maqueta_PPD.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/gestion/reuniones/2026-11-17_Acta_Reunion_Validacion_Maqueta_PPD.md)
* **Publicación Web Corporativa:** `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261117.html`
* **Bitácora General de Reuniones:** [ENAP/gestion/reuniones/README.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/gestion/reuniones/README.md)
* **Seguimiento en Tablero Maestro:** [gestion/Tareas.md](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/Tareas.md) *(Bloque 10.9)*
