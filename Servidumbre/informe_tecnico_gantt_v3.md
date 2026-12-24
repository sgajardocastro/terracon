# 📄 Informe Técnico: Homologación de Planificación Gantt a Ecosistema Terracon (PWA V3)

> **Destinatario:** Cliente / Gerencia de Proyecto
> **Objetivo:** Alinear expectativas técnicas sobre el modelo de datos de la planificación (Gantt) y proponer una solución eficiente y escalable para la ingesta de los datos en la plataforma Terracon.

---

## 1. Contexto y Diagnóstico Arquitectónico

La correcta trazabilidad del progreso en terreno depende de que la herramienta de software y la planificación del proyecto hablen el mismo idioma. Actualmente, nos enfrentamos a un choque de paradigmas en el modelado de las tareas:

### A. El Paradigma Terracon (Partidas Agrupadas)
El Ecosistema Terracon (específicamente el módulo del Parte de Producción Diaria - PPD) fue diseñado, validado y optimizado en terreno bajo un modelo jerárquico estricto de **3 Niveles (EDT)**. 
En este modelo, una partida macro (Ej: *1.1.1 - Recorrido Pedestre*) representa una tarea extensa en el tiempo. El sistema está optimizado para que los supervisores reporten el avance incremental (día a día) sobre esta única entidad. Esto permite:
- Una interfaz ultra-rápida (3 clics) para el trabajador en terreno.
- La generación impecable de curvas de avance (Curva S) consolidadas en el Dashboard directivo.

### B. El Paradigma de la Nueva Gantt (Apertura Diaria)
La nueva versión de la carta Gantt provista presenta una "Micro-gestión" extremadamente detallada. La planificación ha sido desglosada hasta **6 niveles de profundidad (EDT)**, donde el 92% de las tareas (1.461 filas) viven en los subniveles 5 y 6. 
En la práctica, esto significa que la planificación asume que **1 Tarea = 1 Día de Trabajo** o un micro-tramo específico.

---

## 2. Impacto Técnico y Riesgos Operativos

Si se intentara cargar esta nueva Gantt directamente, "tal cual viene", a la plataforma actual, enfrentaríamos fallas sistémicas inmediatas:

1. **Colapso de Usabilidad en Terreno (Drill-down):** La PWA renderiza dinámicamente selectores en cascada hasta el Nivel 3. Al existir 6 niveles, los supervisores en terreno no podrían alcanzar las tareas ejecutables finales, dejándolos imposibilitados de reportar el PPD.
2. **Fragmentación del Avance:** En vez de reportar progreso continuo sobre una tarea padre (lo que genera una estadística clara), el supervisor tendría que buscar y seleccionar una sub-tarea distinta cada día (Ej: *Día 1*, *Día 2*). Esto destruiría la trazabilidad de la Curva S/ control de KPIs, ya que el avance quedaría fragmentado en cientos de entidades aisladas de un solo día.

---

## 3. Propuesta de Solución: "Roll-Up" Semántico (ETL)

Para que el proyecto fluya sin fricciones, **la solución no es prohibirle al cliente que planifique al detalle, ni tampoco reconstruir toda la plataforma Terracon**. La solución es que ambas partes converjan mediante una capa intermedia de transformación de datos (ETL).

**El Mecanismo ("Roll-Up" hacia el Nivel 3):**
Se propone construir (y se ha validado exitosamente) un script "puente" durante la etapa de importación. Este script toma el archivo original de 6 niveles y ejecuta una agrupación ("poda") bajo los siguientes **Criterios Técnicos de Reagrupación**:

1. **Aprovechamiento de la Consolidación Nativa:** En MS Project, las tareas padre o agrupadoras (Summary Tasks) ya contienen la sumatoria real y fidedigna de las horas, costos y porcentajes de avance de todas sus tareas hijas. Por tanto, no se requiere recalcular totales en el script, sino heredar el valor del padre.
2. **Corte Semántico en el Nivel 3 (Profundidad EDT):** El script lee el código de cada fila de la columna `EDT`. Si el código contiene hasta 3 bloques numéricos (Ej: `1.2.1`), la fila se conserva por completo (ya sea como Fase, Sub-fase o Partida Ejecutable). 
3. **Absorción de Micro-Tareas (Niveles 4, 5 y 6):** Cualquier fila cuyo código EDT exceda los 3 niveles de profundidad (Ej: `1.2.1.1` o `1.2.1.1.1.1`) es filtrada o eliminada del archivo a importar. Su existencia técnica queda contenida y absorbida por los totales de su tarea padre (Nivel 3).

El resultado transforma un archivo original de más de 1.500 micro-tareas en un bloque consolidado ultra-eficiente de aproximadamente 80 tareas macro (Partidas), listas para ser consumidas por Terracon.

### 🌟 Beneficio Bidireccional
- **Para el Cliente:** Conserva la libertad total de planificar, iterar y controlar en MS Project al máximo nivel de micro-detalle que su PMO requiera, sin restricciones impuestas por el software.
- **Para Terracon:** Asimila esta enorme cantidad de datos condensándola de forma inteligente, manteniendo la PWA ágil para el trabajador y garantizando reportes limpios y consolidados a nivel gerencial.

---

## 4. Impacto en Esfuerzo de Desarrollo (Trade-Off)

Es vital transparentar el esfuerzo técnico que subyace a esta decisión arquitectónica:

| Estrategia | Descripción | Esfuerzo / Impacto | Viabilidad |
| :--- | :--- | :--- | :--- |
| **Opción A (Reingeniería PWA)** | Reescribir el Ecosistema Terracon para soportar "N" niveles de profundidad. Implica modificar modelos de BD, refactorizar la UI offline de los supervisores y reescribir los generadores de PDF. | **Crítico** (>3-4 semanas). Alto riesgo de inestabilidad y resistencia al cambio en terreno por exceso de menús. | ❌ Descartada |
| **Opción B (Capa Puente ETL / Roll-Up)** | La App en terreno y los dashboards quedan **intactos y estables**. Se desarrolla un script en backend (Node.js) exclusivo para la importación inicial que agrupe y sume la Gantt a 3 niveles antes de insertarla. | **Bajo/Medio** (2 a 3 días de ingeniería de datos). Aisla el problema al área de administración. | ✅ **Recomendada** |

**Conclusión Final:** Ejecutar la Opción B nos permite acoger la sofisticación técnica de la nueva planificación del cliente, protegiendo la estabilidad operativa del proyecto y los tiempos de respuesta del equipo de desarrollo.

---

## 5. Regla de Calendario Hábil y Re-planificación 4ta Mantención & Cámaras (Octubre–Diciembre 2026)

Por instrucción y aprobación del Administrador de Contrato (**Alejandro Marchant**, `2026-10-28`), toda programación diaria en `tpry_gantt_tarea_v3` (`id_proyecto = 1`) se rige por las siguientes reglas operacionales:

1. **Calendario Estricto Lunes a Viernes (Sin Fines de Semana ni Feriados Legales):**
   - Queda prohibido asignar unidades planificadas (`value > 0`) en días **sábado** (`day = 6`), **domingo** (`day = 0`) o **feriados legales de Chile** que caigan entre lunes y viernes (en el período Oct–Dic 2026: **Martes `2026-12-08`** Inmaculada Concepción y **Viernes `2026-12-25`** Navidad).
2. **Intocabilidad del Avance Real Histórico:**
   - Todos los registros en `json_data` con avance real reportado (`real > 0` o vinculados mediante `id_ppd_detalle` a `tppd_diario_actividad_detalle`) se preservan intactos.
3. **Tasas de Avance Planificado y Fechas de Término (Desde `2026-10-28`):**
   - **`1.1.2` y `1.2.2` (1ra y 2da Mantención CC - MA):** Se depuran las colas futuras (`>= 2026-10-28`) sin avance real para evitar colisión en las tarjetas diarias de `ppd2.vue`.
   - **`1.4.1` (4ta Mantención: Oleoducto Q - CC PK 0 a PK 22):** Saldo pendiente de **16 PK** a razón de **3 PK/día hábil** (5 días $\times$ 3 PK + 1 día $\times$ 1 PK), desde el **`2026-10-28`** hasta el **`2026-11-04`**.
   - **`1.4.2` (4ta Mantención: Oleoducto CC - MA PK 0 a PK 135):** Saldo pendiente de **122 PK** a razón de **3 PK/día hábil** (40 días $\times$ 3 PK + 1 día $\times$ 2 PK), desde el **`2026-10-28`** hasta el **`2026-12-24`**.
   - **`1.4.3` (4ta Mantención: Oleoducto SF - MA PK 0 a PK 133):** Saldo pendiente de **100 PK** a razón de **3 PK/día hábil** (33 días $\times$ 3 PK + 1 día $\times$ 1 PK), desde el **`2026-10-28`** hasta el **`2026-12-15`**.
   - **`1.4.4` (4ta Mantención: Oleoducto MA - AAMB PK 0 a PK 17):** Partida 100% ejecutada en octubre (`17 PK` entre `2026-10-05` y `2026-10-09`); se depuran los días vacíos previos de septiembre.
   - **`1.5.2` (Segunda Mantención de Cámaras SONACOL):** Programada desde el **`2026-10-28`** de lunes a viernes (sin feriados) a razón de **3 cámaras/día** (107 cámaras en 36 días hábiles, cerrando el **`2026-12-17`**).

