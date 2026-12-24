# 📝 Minuta de Reunión: Revisión de Detalle ENAP — PPD, Protocolos de Calidad y Definición de Flujos

**Proyecto / Contrato:** *"Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando de la Dirección de Almacenamiento y Oleoductos de ENAP Refinerías S.A."*  
**DA Mandante:** `DA 31090486`  
**Fecha y Hora:** Viernes, 13 de Noviembre de 2026 — 10:30 hrs (CLT / GMT-03:00)  
**Canal:** Sesión Virtual Google Meet  

---

### 👥 Asistentes y Roles

| Nombre | Organización / Cargo | Correo Electrónico |
| :--- | :--- | :--- |
| **Nicolás Gándara Briceño** | Terracon SpA — Encargado de Calidad / Subrogante Planificación | `ngandara@terracon.cl` |
| **Sergio Gajardo** | Lean Global — Arquitectura de Software y Jefatura de Proyecto | `sgajardoc@gmail.com` |

### 📌 Stakeholders y Comité Mencionados
* **Lorena López Araya:** Programación y Control Terracon *(en período de vacaciones legales hasta el 27-Nov-2026)*.
* **Felipe Julio:** Dirección de Operaciones / Control Terracon.
* **Cristian Aguilera:** Administrador de Contrato Terracon *(destinatario oficial de minutas)*.
* **Juan Pablo Pérez Larenas:** Supervisor de Terreno en Faena Santa Margarita.
* **Marcelo Lara Gambi:** Inspector Técnico de Obra Mandante (ITO P&A - ENAP Refinerías).

### 🔗 Enlaces y Registros Oficiales
* **Evento Google Calendar:** [Revisión detalle ENAP / PPD - Calidad](https://calendar.google.com/calendar/event?eid=NDJxMHZra2RidWo4dGdtdDJhZWM3NWx1M2cgc2dhamFyZG9jQG0)
* **Transcripción Oficial Google Docs:** [Registro Transcripción Google Meet](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?usp=drive_web&tab=t.prwo1zbuadz2)
* **Dossier Base de Trabajo:** [Guía de Referencia y Dossier Técnico ENAP](https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/ENAP-puntos-seguimiento-20261013.html)

---

## 🎯 1. Resumen Ejecutivo y Contexto 360°

La sesión tuvo como propósito evaluar el estado operacional del contrato ENAP con **Nicolás Gándara** (quien actúa como subrogante de Lorena López durante su receso legal), revisar el prototipo funcional de control interno desarrollado por el equipo de calidad, y definir la arquitectura de autenticación, firma digital y puesta en marcha para la **Faena Santa Margarita (C-215G y C-215H)**.

### Ejes Estructurales Abordados:
1. **Contexto Operacional de Terracon:** Análisis del impacto de la contingencia diaria en el avance de definiciones estratégicas y licitaciones paralelas.
2. **Prototipo Digital de Producción y Calidad:** Demostración por parte de Nicolás de un prototipo beta de control interno para el PPD y protocolos técnicos.
3. **Flujos de Aprobación y Arquitectura de Autenticación:** Criterio determinista de dominios autorizados (`@terracon.cl` y `@gmail.com`) y descarte explícito de `@enap.cl`.
4. **Simplificación de Firmas en PPD:** Eliminación de firmas colectivas de cuadrilla, concentrando la responsabilidad legal exclusivamente en el Supervisor de Terreno.
5. **Plan de Enrolamiento y Pruebas en Faena Santa Margarita:** Cronograma de incorporación de usuarios y calendario de inducción técnica.

---

## 📌 2. Acuerdos, Decisiones de Negocio y Reglas de Arquitectura

### 2.0. Matriz de Estado de Decisiones

| Decisión / Regla | Estado | Impacto Técnico / Spec |
| :--- | :---: | :--- |
| **Autenticación restringida a `@terracon.cl` y `@gmail.com`** | ✅ Acordada | Configuración de whitelist en backend auth; descarte de integración `@enap.cl`. |
| **Firma exclusiva del Supervisor en el PPD** | ✅ Acordada | El PPD no exige firmas de cuadrilla (M1, operadores); sólo firma Supervisor (Paso 1). |
| **Adopción de atributos del prototipo de Nicolás** | ✅ Acordada | Integración de campos de soldadura, END, insumos y camiones en maqueta PPD 2.0. |
| **Enrolamiento individual FES con PIN** | ✅ Acordada | Registro de Nicolás en BD con credenciales FES y rol Encargado de Calidad. |
| **Metodología de medición de avance vs Gantt** | ⏳ Requiere debate | Se debe diseñar una fórmula consistente ante la relatividad de fechas de la Gantt. |

---

### 2.1. Estado Operacional y Diagnóstico de Gestión
* **Trazabilidad:** [00:03:28](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.5ejxdyz19bf0)
* **Diagnóstico:** Se constató que las operaciones de Terracon se ven absorbidas por la contingencia diaria (resolución de emergencias e inspecciones en faena), lo que dificulta mantener el ritmo de definiciones técnicas previas. Adicionalmente, la plana mayor y el área comercial (Felipe Julio) se encuentran evaluando nuevas licitaciones.
* **Impacto en Proyecto:** Se requiere que la plataforma LeanGlobal simplifique al máximo los pasos administrativos y formularios de terreno para no sobrecargar a los supervisores ni a la oficina técnica.

---

### 2.2. Prototipo Beta de Producción y Protocolos de Calidad
* **Trazabilidad:** [00:06:59](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.222f7pdw8hch) | [00:10:23](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.1xra38g9z0ad) | [00:11:25](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.8i4ppzsjapa0)
* **Demostración:** Nicolás compartió pantalla exhibiendo un prototipo digital interactivo desarrollado para control interno (orientado a superar limitaciones históricas de JotForm).
* **Campos y Módulos Presentados:**
  * Dotación de personal: nombres, cargos, HH y especialidad de faena (*Mecánica Piping*).
  * Catálogo de actividades operativas: códigos estandarizados (actividades previas, dimensionado, corte, soldadura, Ensayos No Destructivos END).
  * Recursos asignados: maquinaria pesada, camiones, insumos consumidos.
  * Registro fotográfico integrado y observaciones de jornada.
  * Pestañas especializadas para condiciones técnicas, mediciones directas y protocolos de soldadura.
* **Acuerdo de Traspaso:** Nicolás enviará a Sergio la carpeta comprimida del servidor interno y el PDF generado como muestra de referencia ([00:14:43](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.nvlnmrx4sct)) para homologar la experiencia en la PWA oficial de Terracon.

---

### 2.3. Autenticación y Restricción de Dominios (Regla de Arquitectura)
* **Trazabilidad:** [00:18:53](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.kmu9p75vi5j7) | [00:20:10](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.rquowvo782eq)
* **Regla de Negocio:** La autenticación de usuarios en la plataforma Terracon PWA y Web App operará bajo dos modalidades exclusivas:
  1. **Dominio Corporativo `@terracon.cl`:** Validación directa contra el servidor de correos IMAP/SMTP de Terracon sin almacenamiento de contraseñas en la base de datos de LeanGlobal.
  2. **Cuentas `@gmail.com`:** Habilitadas para inspectores externos, asesores o personal que no disponga de casilla `@terracon.cl`.
* **Descarte de Dominio Mandante (`@enap.cl`):** Se descarta tajantemente solicitar autenticación delegada o integración con el directorio activo de ENAP, considerando los excesivos tiempos burocráticos del departamento de TI de empresas estatales (referenciando la experiencia previa de más de 4 meses con Codelco).

---

### 2.4. Flujo de Firmas en el Parte de Producción Diario (PPD)
* **Trazabilidad:** [00:21:38](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.rp1046f8fkl9)
* **Regla Operativa:** Se ratifica que **los trabajadores de cuadrilla (maestros M1, operadores, etc.) NO firman el PPD**.
* **Responsabilidad de Firma:** La firma del PPD recae de manera **única y exclusiva en el Supervisor de Terreno** (Juan Pablo Pérez u homólogo), quien valida la jornada completa. Posteriormente, el documento sigue su flujo hacia Planificación y la ITO de ENAP (Marcelo Lara).

---

### 2.5. Puesta en Marcha: Faena Santa Margarita y Enrolamiento
* **Trazabilidad:** [00:22:42](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.lxon2ulj6ca) | [00:23:45](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.qnbe6prwp5ep)
* **Definición de Faena:** La puesta en marcha de los protocolos y el PPD se concentrará en la **Faena Santa Margarita (C-215G y C-215H)**.
* **Actores Operativos en Terreno:**
  * **Supervisor Terracon:** Juan Pablo Pérez Larenas.
  * **ITO Mandante ENAP:** Marcelo Lara Gambi.
* **Cronograma de Enrolamiento e Inducción:**
  * **Lunes 16-Nov:** Nicolás enviará sus antecedentes personales (RUT, nombre y correo) para su enrolamiento en la plataforma.
  * **Miércoles 18-Nov:** Nicolás estará abocado a una prueba hidrostática de larga duración.
  * **Jueves 19-Nov:** Visitas técnicas a terreno.
  * **Viernes 20-Nov:** Se coordinará una inducción breve de 20 minutos con Nicolás para revisar los protocolos en la plataforma antes de la reincorporación de Lorena López.

---

### 2.6. Medición de Avances vs Carta Gantt (Punto Abierto)
* **Trazabilidad:** [00:24:50](https://docs.google.com/document/d/1G9N1FzXyTP1YabqgICWP2CSG-YzLK0xhq6jQ7Ax_84A/edit?tab=t.prwo1zbuadz2#heading=h.ollgmsf0lnd8)
* **Problema Identificado:** Ambas partes coinciden en que el avance de obras lineales en oleoductos no es lineal y sufre constantes desviaciones respecto de la Carta Gantt teórica (la cual se planifica en días cronológicos y no en metros reales).
* **Acuerdo de Solución:** Se requiere modelar una metodología de ponderación que permita contrastar el avance físico real ($m$ lineales del PPD) contra las ventanas de tiempo de la Gantt sin generar falsas alarmas de retraso cuando existan contingencias climáticas o de terreno.

---

## 🤝 3. Compromisos y Próximos Pasos (Plan de Acción / TODOs)

| # | Tarea / Entregable | Responsable | Organización | Fecha Límite / Hito | Estado |
| :-: | :--- | :--- | :---: | :---: | :---: |
| **1** | **Envío de Datos de Enrolamiento:** Proporcionar RUT, nombre y correo oficial para alta en el sistema. | **Nicolás Gándara** | Terracon SpA | Lunes 16-Nov-2026 | 📋 Pendiente |
| **2** | **Envío de Prototipo y PDF Muestra:** Compartir carpeta comprimida del prototipo beta y PDF de referencia para homologación. | **Nicolás Gándara** | Terracon SpA | Lunes 16-Nov-2026 | 📋 Pendiente |
| **3** | **Facilitar Contacto Administrador:** Entregar casilla de correo de Cristian Aguilera para sumarlo al comité. | **Nicolás Gándara** | Terracon SpA | Inmediato | 📋 Pendiente |
| **4** | **Emisión y Despacho de Minuta:** Redactar y enviar acta oficial a Lorena López, Felipe Julio, Cristian Aguilera y Nicolás. | **Sergio Gajardo** | Lean Global | Viernes 13-Nov-2026 | ✅ Completado |
| **5** | **Alta y Habilitación de Perfil Calidad:** Enrolar a Nicolás en `sch_leansurvey_qa` y habilitar permisos de visualización. | **Sergio Gajardo** | Lean Global | Martes 17-Nov-2026 | 📋 Pendiente |
| **6** | **Sesión de Inducción Técnica:** Realizar sesión remota de 20 min sobre la plataforma con Nicolás antes del regreso de Lorena. | **Sergio Gajardo** | Lean Global | Viernes 20-Nov-2026 | 📅 Agendada |

---

## 📅 4. Siguiente Reunión e Hito de Gobernanza

* **Fecha y Hora Propuesta:** Viernes, 20 de Noviembre de 2026 — 11:30 hrs (tentativo).
* **Participantes Convocados:** Nicolás Gándara (Terracon) y Sergio Gajardo (Lean Global).
* **Foco Principal de la Sesión:** 
  1. Revisión de los 5 protocolos de Calidad Instrumental en QA (`Resistividad`, `Espesor`, `Rugosidad`, `pH`, `Catódica`).
  2. Ajuste de campos del PPD 2.0 según la maqueta de referencia de Nicolás.
  3. Verificación de credenciales de firma digital FES para Juan Pablo Pérez y Marcelo Lara.

---

## 🗂️ 5. Trazabilidad Documental y Publicación

* **Ubicación Local Markdown:** [ENAP/gestion/reuniones/2026-11-13_Acta_Reunion_Detalle_ENAP_PPD_Calidad.md](file:///D:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/gestion/reuniones/2026-11-13_Acta_Reunion_Detalle_ENAP_PPD_Calidad.md)
* **Publicación Web Corporativa:** `https://servidor.leanglobal.cl/lg-terracon-qa/ENAP/reuniones/Acta-Reunion-20261113.html`
* **Bitácora General de Reuniones:** [ENAP/gestion/reuniones/README.md](file:///D:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/gestion/reuniones/README.md)
* **Seguimiento en Tablero Maestro:** [gestion/Tareas.md](file:///D:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/gestion/Tareas.md) *(Bloque 10.8)*
