# Modelo Integral de Avance, BI Operacional y UX Ejecutiva — Contrato ENAP

**Contrato:** *"Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando de la Dirección de Almacenamiento y Oleoductos de ENAP Refinerías S.A."*  
**DA Mandante:** `DA 31090486`  
**Faena Piloto:** Santa Margarita (`C-215G` y `C-215H`) — `Gantt Faena C-215G y C-215H_Santa Margarita_ET01_rev0.mpp`  
**Fecha de Diseño:** 22 de Diciembre de 2026  
**Preparado para:** Revisión y prototipo visual del lunes 28 de diciembre de 2026 (10:00 hrs) con Lorena López (Programación y Control) y Nicolás Gándara (Calidad / Terreno).  
**Base Documental:** Guía de Reunión ENAP (`Guia_Reunion_Lorena_ENAP.md`), Análisis Gantt Santa Margarita (`Gantt_Santa_Margarita_Analisis.md`), Diseño BD PPD (`Diseno_Tablas_PPD_ENAP.md`), Maestro de 74 códigos (`PPD_Diseno_Propuesta_v4.html`) y Actas de Reunión del 13-Oct, 13-Nov, 17-Nov y 22-Dic-2026.

---

## 1. Arquitectura de Fuentes de Verdad y Regla Anti-Doble Conteo

El principal riesgo en proyectos de mantenimiento mayor de oleoductos es **sumar avances provenientes de fuentes que miden momentos distintos del mismo metro de cañería** (por ejemplo, sumar los metros diarios del PPD con los metros de un protocolo de excavación o revestimiento). Para evitarlo, la plataforma establece una **arquitectura de 4 fuentes con roles estrictamente separados** y **dos indicadores paralelos que nunca se suman entre sí**.

### 1.1. Rol Único de cada Fuente de Verdad

| Fuente | Instrumento / Tablas BD | Rol Oficial en el Modelo | Frecuencia | Responsable |
| :--- | :--- | :--- | :--- | :--- |
| **1. Plan (Línea Base)** | Carta Gantt MS Project (`.mpp`, 36 tareas Nivel 3) | Define **qué** se hace, **cuándo** (ventanas de fechas), la **meta física** (metros cuando existe) y el **peso relativo** de cada tarea. | Carga inicial + actualización semanal | Planificación (Lorena López) |
| **2. Avance Operativo y Recursos** | Parte de Producción Diario — PPD (`ENA02-18`, tablas `tppd_enap_*`) | **Única fuente oficial del avance físico diario/semanal** (metros, unidades, hitos) y del consumo de **HH y maquinaria** (Acuerdo 13-Oct). | Diaria (corte alerta no restrictiva 10:00 AM día sig.) | Supervisor Terreno (Juan Pablo Pérez) |
| **3. Cierre Certificado (QA/QC)** | 9 Protocolos Técnicos ENAP (`tsrv_*`, Flujos 13 y 14) | **NO mide avance diario.** Certifica calidad técnica y recepción formal ante la ITO ENAP para liberación de tramo y dossier de estado de pago. | Por tramo / lote / hito concluido | Terreno (`01,02,03,05`) y Calidad (`04,07,09,10,14`) + ITO (Marcelo Lara) |
| **4. Pista Especial Soldadura** | Registro de Tandas CCO + `EEOO001..003` + `FFDD006` | Mide el avance **no lineal** de uniones circunferenciales/camisas (estimadas vs. evaluadas CCO vs. soldadas vs. END) y las detenciones por corte de flujo. | Por tanda / evaluación CCO | Calidad / Piping (Nicolás Gándara) + Supervisor |

```mermaid
flowchart LR
    G["1. Carta Gantt (.mpp)<br/>36 Tareas Nivel 3<br/>Plan, Fechas y Pesos"] --> BI["Motor BI Operacional<br/>Terracon Web"]
    PPD["2. PPD Diario (tppd_enap_*)<br/>74 Códigos Maestro<br/>Metros, Hitos y HH"] --> P1["Pista A: Curva S<br/>% Avance Operativo<br/>(Con Banda de Tolerancia)"]
    PPD --> HH["Productividad HH<br/>40 Códigos fuera de Gantt<br/>(AAPP, AACC, AAFF, FFDD)"]
    PROT["3. 9 Protocolos ENAP (tsrv_*)<br/>Firmados Paso 3 ITO"] --> CERT["% Avance Certificado<br/>(QA/QC Recepcionado)"]
    CCO["4. Soldadura & CCO<br/>Uniones / Camisas / Flujo"] --> P2["Pista B: Tablero Soldadura<br/>Embudo por Tanda<br/>(SIN Curva S)"]
    P1 --> BI
    CERT --> BI
    P2 --> BI
    HH --> BI
```

### 1.2. Doble Indicador Oficial (Regla Anti-Doble Conteo)

En lugar de mezclar PPD y Protocolos en un solo número, el sistema expone **dos curvas/barras independientes sobre la misma línea base de Gantt**:

1. **`% Avance Operativo (PPD)`:** Se calcula exclusivamente desde `tppd_enap_actividad` de partes en estado `FIRMADO`. Responde a la pregunta: *¿Cuánto trabajo físico ejecutó la cuadrilla en terreno a la fecha?* Alimenta la **Curva S Real**.
2. **`% Avance Certificado (Protocolos ENAP)`:** Se calcula exclusivamente desde protocolos `tsrv_*` con flujo cerrado (Paso 3 firmado por ITO P&A Marcelo Lara). Responde a la pregunta: *¿Cuánto de lo ejecutado está técnicamente aprobado y listo para estado de pago / dossier ENAP?*
3. **`Brecha de Certificación (WIP QA/QC)`:**
   $$\text{Brecha QA/QC} = \% \text{ Avance Operativo (PPD)} - \% \text{ Avance Certificado (Protocolos)}$$
   - **Regla estricta:** Jamás se suman ambos porcentajes. Un tramo excavado y reportado en el PPD suma inmediatamente al *Avance Operativo*; cuando se firma `ENA02-05` por la ITO, **no vuelve a sumar al Avance Operativo**, sino que cierra la *Brecha QA/QC* elevando el *Avance Certificado*.

### 1.3. Reglas Anti-Doble Conteo Internas (Multi-Capa y Multi-Código)

Existen tareas de la Gantt que en el PPD se desglosan en múltiples códigos secuenciales sobre los **mismos metros de oleoducto**:
* **Encintado tricapa (`1.8.1`, 180 ml):** En el PPD se registra en 3 códigos (`RRFF001` Primer, `RRFF002` Cinta 665 Int, `RRFF003` Cinta 665 Ext). Si se suman linealmente los metros de los 3 códigos, 60 m encintados aparecerían como 180 m (100% falso). **Regla:** Se aplica ponderación por capa (**20% Primer + 40% Cinta Int + 40% Cinta Ext = 100%** por metro lineal).
* **Tapado excavación (`1.10.1`):** En el PPD se registra en 3 capas (`NNZZ001` 1ª capa, `NNZZ002` 2ª capa, `NNZZ003` 3ª capa). **Regla:** Ponderación por capa (**30% + 35% + 35% = 100%**).
* **Subtareas IIFF que comparten código PPD (`1.2.1` y `1.2.3` → `IIFF001`; `1.2.5`, `1.2.6` y `1.2.7` → `IIFF005`):** Como la Gantt separa estas tareas en 0.4 a 1 día y no tienen metros, su avance operativo se marca como **hito discreto (0% / 100%)** al cierre de cada subtarea, evitando imputar doble avance por un mismo código PPD en un mismo día.

---

## 2. Matriz Unificada 360° — Santa Margarita (36 Tareas Nivel 3)

La Gantt `rev0` suma **62.8 días-tarea** en sus 36 tareas Nivel 3 (jornada de 9h/día):
* **Pista A (Curva S — Procesos Regulares + Hitos/Soporte):** 32 tareas = **56.8 días-tarea** (90.4% del esfuerzo planificado).
* **Pista B (Soldadura Especial — Excluida de Curva S):** 4 tareas (`1.7.1` a `1.7.4`) = **6.0 días-tarea** (9.6% del esfuerzo planificado).

> **Nota de pesos:** El peso `% Pista A` se calcula sobre los `56.8 días-tarea` de la Curva S regular (para que Pista A sume exactamente **100.0%**). Las 4 tareas de Pista B se excluyen del denominador de la Curva S conforme al acuerdo del 22-Dic-2026.

| EDT | Tarea Gantt (Nivel 3) | Días Plan | Peso % (Pista A) | Código(s) PPD | Protocolo ENAP (de los 9) | Pista | Unidad / Meta | Regla de Cálculo `%` Operativo (PPD) |
| :--- | :--- | :-: | :-: | :--- | :--- | :--- | :--- | :--- |
| **1.2.1** | Traslado materiales faena | 1.0 | 1.76% | `IIFF001` | `ENA02-01` (parcial) | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado en PPD |
| **1.2.2** | Traslado de contenedores | 1.0 | 1.76% | `IIFF002` | `ENA02-01` (parcial) | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.2.3** | Traslado equipos menores | 0.4 | 0.70% | `IIFF001` *(rev.)* | `ENA02-01` (parcial) | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.2.4** | Traslado excavadora | 0.4 | 0.70% | `IIFF003` | `ENA02-01` (parcial) | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.2.5** | Mejoras IIFF | 0.4 | 0.70% | `IIFF004`, `IIFF005` *(rev.)* | `ENA02-01` (parcial) | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.2.6** | Instalación techo IIFF | 0.4 | 0.70% | `IIFF005` *(rev.)* | `ENA02-01` (parcial) | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.2.7** | Habilitación IIFF | 0.4 | 0.70% | `IIFF005` | `ENA02-01` (**Cierre Etapa 1.2**) | Hito/Soporte (Curva S) | Hito | `0% / 100%` (Certifica toda Etapa 1.2 con `ENA02-01`) |
| **1.3.1** | Instalación cierre quiebra vista poniente | 2.4 | 4.23% | `CCPP002` *(rev.)* | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito / ml* | `0% / 50% / 100%` (o ml si se define meta) |
| **1.3.2** | Instalación tubo corrugado 400m deslinde predios | 1.0 | 1.76% | `TTCC003` *(rev.)* | No aplica *(foto PPD)* | **Curva S (Vol.)** | `ml` (400 m) | `min(100%, Σ ml_PPD / 400)` |
| **1.3.3** | Calicatas de inspección servicios | 0.4 | 0.70% | `IIOO002` *(rev.)* | `ENA02-02` | Hito/Soporte (Curva S) | `Und` / Hito | `0% / 100%` (o `Und ejecutadas / meta`) |
| **1.3.4** | Despeje franja servidumbre | 1.0 | 1.76% | *(Sin cód. — crear o usar `IIFF004`)* | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.4.1** | Ubicación y marcación oleoducto | 0.4 | 0.70% | `IIOO001` | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.4.2** | Calicatas de inspección oleoducto | 1.0 | 1.76% | `IIOO002` | `ENA02-02` | Hito/Soporte (Curva S) | `Und` / Hito | `0% / 100%` (Certifica con `ENA02-02`) |
| **1.5.1** | **Excavación mecánica 220ml** | 11.0 | **19.37%** | `CCFF001` | `ENA02-05` | **Curva S (Vol.)** | `ml` (220 ml) | `min(100%, Σ ml_CCFF001 / 220)` + registro Δml |
| **1.5.2** | Instalación tubos corrugados 400mm (3 regueros) | 1.4 | 2.46% | `TTCC003` | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | `Und` (3 reg.) | `min(100%, Und_PPD / 3)` |
| **1.5.3** | Instalación cruce peatonal de andamios | 1.0 | 1.76% | `CCFF005` *(rev.)* | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.5.4** | Instalación puente de pértigas | 1.0 | 1.76% | `PPRR002` | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.5.5** | **Retiro de brea asfáltica 180ml** | 4.0 | **7.04%** | `CCFF002` | No aplica *(verif. visual)* | **Curva S (Vol.)** | `ml` (180 ml) | `min(100%, Σ ml_CCFF002 / 180)` |
| **1.5.6** | **Limpieza mecánica de oleoducto 180ml** | 4.0 | **7.04%** | `CCFF003` | `ENA02-09` (Rugosidad) | **Curva S (Vol.)** | `ml` (180 ml) | `min(100%, Σ ml_CCFF003 / 180)` |
| **1.6.1** | Medición directa oleoducto | 1.0 | 1.76% | `IIDD001` | `ENA02-07`, `09`, `14` | Hito/Soporte (Curva S) | Hito / Ptos | `0% / 100%` (Certifica con `07`+`09`+`14`) |
| **1.6.2** | Medición directa zanja | 1.0 | 1.76% | `IIDD002` | `ENA02-04`, `ENA02-10` | Hito/Soporte (Curva S) | Hito / Ptos | `0% / 100%` (Certifica con `04`+`10`) |
| **1.7.1** | Etapa revisión cordones | 1.0 | *Excl.* | `EEOO001` | *Pendiente (Prot. Sold./END)* | **Soldadura Especial** | Uniones / Tanda | **Pista B:** Embudo Estado 1→2 (Evaluadas CCO) |
| **1.7.2** | Etapa evaluación | 1.0 | *Excl.* | `EEOO001` *(rev.)* | *Pendiente (Inf. CCO)* | **Soldadura Especial** | Uniones / Tanda | **Pista B:** Embudo Estado 2 (Dictamen CCO) |
| **1.7.3** | Etapa Soldadura camisas | 3.0 | *Excl.* | `EEOO002` | *Pendiente (Prot. Soldadura)* | **Soldadura Especial** | Uniones / Camisas | **Pista B:** Embudo Estado 3 (Soldadas) |
| **1.7.4** | Etapa END camisas de refuerzo oleoducto | 1.0 | *Excl.* | `EEOO003` | *Pendiente (Inf. END)* | **Soldadura Especial** | Uniones / Camisas | **Pista B:** Embudo Estado 4 (END Aprobado) |
| **1.8.1** | **Etapa Encintado tricapa 180ml** | 4.4 | **7.75%** | `RRFF001`, `002`, `003` | `ENA02-03` (+ Holiday) | **Curva S (Multi-capa)** | `ml` (180 ml) | `0.20·%RRFF001 + 0.40·%RRFF002 + 0.40·%RRFF003` |
| **1.8.2** | Instalación malla RockShield | 2.0 | 3.52% | `RRFF006` | `ENA02-03` (cierre rev.) | **Curva S (Vol.)** | `ml` (180 ml*) | `min(100%, Σ ml_RRFF006 / 180*)` *(supuesto)* |
| **1.9.1** | Bajada elástica oleoducto | 1.0 | 1.76% | `BBEE001` | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.9.2** | Topografía | 1.0 | 1.76% | `BBEE003` | No aplica *(registro top.)* | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.10.1** | **Tapado excavación** | 5.0 | **8.80%** | `NNZZ001`, `002`, `003` | No aplica *(foto PPD)* | **Curva S (Multi-capa)** | `ml` (220 ml*) | `0.30·%NNZZ001 + 0.35·%NNZZ002 + 0.35·%NNZZ003` |
| **1.10.2** | Retiro tubos corrugados 400mm | 1.4 | 2.46% | `TTCC005` | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | `Und` (3 reg.) | `min(100%, Und_PPD / 3)` |
| **1.10.3** | Retiro puente de pértigas | 0.4 | 0.70% | `PPRR003` | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |
| **1.10.4** | Retiro cierre perimetral | 2.0 | 3.52% | `CCPP003` | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito | `0% / 50% / 100%` |
| **1.10.5** | Normalización franja servidumbre | 2.0 | 3.52% | `NNZZ004` | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito / ml* | `0% / 50% / 100%` (o ml si se define meta) |
| **1.10.6** | Mejoras áreas excavación | 2.0 | 3.52% | `AACC003` *(rev.)* | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito | `0% / 50% / 100%` |
| **1.11.1** | Orden material de zanja en IIFF | 1.0 | 1.76% | `NNZZ005` | No aplica *(foto PPD)* | Hito/Soporte (Curva S) | Hito | `0% / 100%` al marcar completado |

**Notas de la Matriz:**
* `*(rev.)*` indica las 9 correlaciones preliminares de `Gantt_Santa_Margarita_Analisis.md` pendientes de ratificación con Nicolás Gándara.
* `*(supuesto)*` en `1.8.2` (180 ml de RockShield) y `1.10.1` (220 ml de tapado): la Gantt no incluye metros en el nombre de esas tareas; se asume por defecto la misma longitud del encintado (180 ml) y de la excavación (220 ml), sujeto a validación el lunes 28-Dic.
* **Cobertura de los 9 Protocolos ENAP:** Los 9 templates existentes en QA quedan 100% trazados a la EDT (`01`→Etapa 1.2, `02`→1.3.3/1.4.2, `03`→1.8.1/1.8.2, `04`→1.6.2, `05`→1.5.1, `07`→1.6.1, `09`→1.5.6/1.6.1, `10`→1.6.2, `14`→1.6.1).

---

## 3. Modelo Matemático Claro y Pragmático

### 3.1. Normalización Multi-Unidad hacia `% Avance Global` (Pista A — Curva S)

Como el contrato mezcla metros lineales (`ml`), unidades (`Und`), tareas multi-capa y hitos discretos sin costos en el archivo `.mpp`, cada tarea $i$ de la Pista A ($i \in \{1..32\}$) recibe un **peso relativo $w_i$** basado en su duración planificada en Gantt:

$$w_i = \frac{D_i}{\sum_{j \in \text{Pista A}} D_j} \quad \text{donde } \sum_{j \in \text{Pista A}} D_j = 56.8 \text{ días-tarea}$$

> **Escalabilidad a Peso Económico:** El campo `peso_tarea` en el motor BI se parametriza con un selector de modo: `Modo 1: Duración Gantt (activo por defecto)` o `Modo 2: Peso Económico (Itemizado / Precio Unitario)`. Si Terracon entrega los precios unitarios del contrato, el cambio de ponderación no altera ninguna pantalla ni el PPD.

Con los pesos $w_i$ definidos, el **Avance Global Planificado** en la fecha de corte $t$ y el **Avance Global Operativo (Real)** se calculan de forma directa:

1. **Avance Planificado de la tarea $i$ a la fecha $t$** (distribución lineal entre $F_{\text{ini},i}$ y $F_{\text{fin},i}$ en días hábiles):
   $$P_i(t) = \text{clamp}\left(\frac{\text{días\_hábiles}(F_{\text{ini},i}, t)}{\text{días\_hábiles}(F_{\text{ini},i}, F_{\text{fin},i})},\ 0,\ 1\right)$$
   $$\%\text{Plan}(t) = \sum_{i \in \text{Pista A}} w_i \cdot P_i(t) \times 100$$

2. **Avance Real Operativo de la tarea $i$ a la fecha $t$ ($R_i(t)$):**
   * **Tarea Volumétrica Simple** (ej. `1.5.1` Excavación 220 ml):
     $$R_i(t) = \min\left(1,\ \frac{\sum_{\tau \le t} m_{i,\tau}}{M_{i,\text{plan}}}\right)$$
     *Nota anti-distorsión:* Si la excavación real termina siendo **245 ml** frente a 220 ml proyectados, $R_i(t)$ se **topa en 100%** para no inflar artificialmente el avance global de la faena (evitando ocultar retrasos de otras tareas), pero el tablero muestra aparte el indicador **Variación Volumétrica $\Delta m = +25\text{ ml} (+11.4\%)$**.
   * **Tarea Multi-Capa** (ej. `1.8.1` Encintado tricapa 180 ml):
     $$R_{1.8.1}(t) = 0.20 \cdot \min\left(1, \frac{\Sigma m_{\text{RRFF001}}}{180}\right) + 0.40 \cdot \min\left(1, \frac{\Sigma m_{\text{RRFF002}}}{180}\right) + 0.40 \cdot \min\left(1, \frac{\Sigma m_{\text{RRFF003}}}{180}\right)$$
     *(Misma lógica para `1.10.1` Tapado excavación con `0.30 / 0.35 / 0.35` sobre `NNZZ001 / 002 / 003`.)*
   * **Tarea Hito / Discreta:**
     - Duración $\le 1$ día: `0%` (No iniciada) o `100%` (Completada).
     - Duración $> 1$ día sin meta en metros (ej. `1.3.1`, `1.10.4`, `1.10.5`, `1.10.6`): `0%` (No iniciada) → `50%` (En curso, al primer PPD con horas en ese código) → `100%` (Completada).

   $$\%\text{Real\_Operativo}(t) = \sum_{i \in \text{Pista A}} w_i \cdot R_i(t) \times 100$$

3. **Avance Certificado QA/QC a la fecha $t$:**
   Se calcula sobre el subconjunto de tareas que tienen protocolo ENAP asociado (o sobre el 100% de la Pista A dando por recepcionadas automáticamente las tareas sin protocolo al cerrar el PPD):
   $$\%\text{Certificado}(t) = \frac{\sum_{i \in \text{Con Protocolo}} w_i \cdot C_i(t)}{\sum_{i \in \text{Con Protocolo}} w_i} \times 100$$
   donde $C_i(t)$ proviene de los metros/hitos de los protocolos `tsrv_*` en estado **Firmado Paso 3 (ITO ENAP)**.

### 3.2. Banda de Tolerancia en Curva S (Sin Justificaciones Obligatorias)

Conforme al acuerdo del 22-Dic-2026, los metros proyectados en visita previa suelen diferir del terreno real y **el sistema NO exigirá justificaciones ni bloqueos** por desviaciones.

* **Definición de la Banda:** Se dibuja una franja sombreada alrededor de la Curva S Planificada con un parámetro configurable por faena $\delta$ (valor propuesto por defecto: **$\delta = \pm 10\%$ relativo sobre el plan**, con piso mínimo visual de $\pm 3$ puntos porcentuales al inicio de la obra para evitar falsas alarmas cuando el plan es bajo):
  $$\text{Límite Superior}(t) = \min\Big(100\%,\ \%\text{Plan}(t) \cdot (1 + \delta)\Big)$$
  $$\text{Límite Inferior}(t) = \max\Big(0\%,\ \%\text{Plan}(t) \cdot (1 - \delta)\Big)$$
* **Semáforo Operativo de la Curva S:**
  * 🟢 **Dentro de Tolerancia:** $\%\text{Real}(t) \ge \text{Límite Inferior}(t)$ → Operación normal; no requiere acción.
  * 🟡 **En Observación (Desvío Moderado):** $\text{Límite Inferior}(t) - 5\text{ pp} \le \%\text{Real}(t) < \text{Límite Inferior}(t)$ → Aviso visual informativo en el tablero de Planificación (sin pedir justificación al supervisor).
  * 🔴 **Fuera de Banda (Desvío Crítico):** $\%\text{Real}(t) < \text{Límite Inferior}(t) - 5\text{ pp}$ → Alerta destacada para reunión semanal de control (Lorena / Cristian).
* **Variación Volumétrica Real vs. Proyectada ($\Delta m$):** En cada partida volumétrica (`Excavación`, `Retiro brea`, `Limpieza`, `Encintado`) se muestra una píldora limpia: `220 ml plan | 238 ml real (+8.2% — En tolerancia)`. Sin casilla obligatoria de explicación.

### 3.3. Modelo Especial de Soldadura & CCO (Pista B — Sin Curva S)

La soldadura (`1.7.1` a `1.7.4`) no es lineal ni predecible por calendario porque depende de: (1) cuántas uniones circunferenciales decide evaluar **CCO** en cada tanda (ej. de 21 uniones pueden evaluarse 1, 16 o las 21), y (2) los **cortes temporales de flujo** del oleoducto.

Se mide mediante un **Embudo Operativo por Frente y Tanda** con 4 estados secuenciales:

| Estado del Embudo | Variable | Origen del Dato | Significado Operativo |
| :--- | :---: | :--- | :--- |
| **1. Proyectadas / Detectadas** | $U_{\text{proy}}$ | Estimación inicial de frente / inspección visual (`EEOO001`) | Universo total de uniones circunferenciales o puntos candidatos en la zanja (ej. 21 uniones). |
| **2. Evaluadas por CCO** | $U_{\text{eval}}$ | Dictamen CCO por tanda (`EEOO001`) | Uniones efectivamente evaluadas; se bifurcan en: **Requiere Soldadura/Camisa** ($U_{\text{req}}$) vs. **Liberada sin Soldadura** ($U_{\text{lib}}$). |
| **3. Soldadas** | $U_{\text{sold}}$ | PPD diario (`EEOO002`) / futuro protocolo soldadura | Uniones o camisas de refuerzo ejecutadas por cuadrilla Piping. |
| **4. END Aprobado (Cerradas)** | $U_{\text{end}}$ | Evaluación END camisas (`EEOO003`) | Uniones/camisas con Ensayo No Destructivo aprobado y listas para revestimiento. |

* **Indicadores clave de Pista B (sin eje de tiempo teórico):**
  1. **Avance de Evaluación CCO:** $\%_{\text{CCO}} = \frac{U_{\text{eval}}}{U_{\text{proy}}} \times 100$
  2. **Avance de Ejecución Soldadura (sobre universo confirmado):** $\%_{\text{Sold}} = \frac{U_{\text{sold}}}{U_{\text{req}}} \times 100$
  3. **Cierre END:** $\%_{\text{END}} = \frac{U_{\text{end}}}{U_{\text{req}}} \times 100$
  4. **Impacto por Corte de Flujo del Oleoducto:** Total de **Horas Detenidas** y **HH perdidas** imputadas por falta de flujo/espera CCO (`FFDD006` / `FFDD005`), mostradas como KPI directo junto al embudo para deslindar responsabilidad de la cuadrilla frente a ENAP.

### 3.4. Explotación de los 40 Códigos PPD Fuera de Gantt (Productividad HH)

Los 40 códigos del maestro `tppd_enap_maestro_actividad` que no mapean a tareas de la Gantt `rev0` no se descartan: alimentan el **Tablero de Productividad y Distribución de HH**, clasificando el 100% de las HH firmadas en `tppd_enap_hh` en **4 cubetas excluyentes**:

| Cubeta HH | Códigos del Maestro PPD (74 totales) | Qué mide y para qué sirve |
| :--- | :--- | :--- |
| **1. HH Productivas (En Gantt)** | 34 códigos mapeados a las 36 tareas de Santa Margarita (`IIFF*`, `IIOO*`, `CCFF001-003/005`, `IIDD*`, `EEOO001-003`, `RRFF001-003/006`, `BBEE001/003`, `NNZZ001-005`, `PPRR002-003`, `CCPP002-003`, `TTCC003/005`, `AACC003`) | Esfuerzo directo que mueve el avance físico y la soldadura. Permite calcular rendimiento real (`HH / ml excavado`, `HH / ml encintado`). |
| **2. HH Soporte e Indirectas** | `AAPP001` (charla/permisos), `AACC001/002/004/005` (traslados, logística, mantención), `BBEE002`, `RRFF004` (Holiday), `RRFF005`, `PPRR001`, `CCPP001`, `TTCC001/002/004/006` | Costo operativo base necesario para operar con seguridad y logística. |
| **3. HH Contingentes / Adicionales** | `AAFF001` (Adicional faena/propietario), `AAFF002` (Adicional ENAP), `AAZZ001-004` (agotamiento agua en zanja), `OOAA001-005` (obra de arte), `GGOO001-002` (granallado), `CCFF004`, `EEOO004`, `RRFF007`, `NNZZ006` | Trabajos fuera del alcance base `rev0`. **Clave comercial** para respaldar adicionales y órdenes de cambio ante ENAP. |
| **4. HH No Productivas / Detenciones** | `FFDD001` (clima), `FFDD002` (falta ITO), `FFDD003` (falta mat.), `FFDD004` (falla equipo), `FFDD005` (indefinición), `FFDD006` (solicitud mandante / corte flujo), `FFDD007` (capacitación), `FFDD008` (falta permisos), `AACC006` (maquinaria sin movimiento) | **Índice de Detenciones / Stand-by** con Pareto de causas (separando causas imputables a ENAP/externos vs. internas Terracon). |

**KPI Principal de Productividad:**
$$\text{Índice de Productividad Directa} = \frac{\text{HH Productivas (Gantt)} + \text{HH Adicionales Facturables}}{\text{Total HH Pagadas (PPD)}} \times 100$$
$$\text{Tasa de Stand-by / Detención} = \frac{\text{HH en } \texttt{FFDD*} + \texttt{AACC006}}{\text{Total HH Pagadas (PPD)}} \times 100$$

---

## 4. Propuesta UX Ejecutiva (Especificación para el Prototipo HTML del Lunes 28-Dic)

### 4.1. Qué ve el Supervisor en la PWA Móvil (Juan Pablo Pérez)

Principio rector (Acuerdos 13-Nov y 22-Dic): **cero fricción, cero cálculo de porcentajes y cero justificaciones obligatorias**.
1. **En la pestaña `Actividades` del PPD (ya aprobada en v4):**
   * Al elegir un código volumétrico (`CCFF001`, `CCFF002`, `CCFF003`, `RRFF001-003`, `NNZZ001-003`, `TTCC003`), el campo `Avance del día` muestra la **unidad automática** (`ml` o `Und`) y al lado el acumulado referencial (ej. `Acum: 165 / 220 ml`). Si supera los 220 ml, **no bloquea ni pide excusa**: solo muestra en azul informativo `235 ml (+15 ml sobre plan)`.
   * Al elegir un código de hito (`IIFF*`, `IIOO001`, `BBEE001`, etc.), en vez de pedir un número absurdo, muestra un switch simple: **`[ ] Marcar tarea como terminada hoy`** (equivalente a 100%).
   * Al elegir un código de soldadura (`EEOO001..003`), despliega un micro-contador opcional: `Uniones evaluadas / soldadas / END hoy` + botón rápido `Registrar detención por corte de flujo (FFDD006)`.
2. **En la pestaña `Avance` del Inicio móvil (resumen de 10 segundos):**
   * Solo 3 tarjetas limpias: (1) Barra de ritmo semanal de metros ejecutados en los 4 procesos clave (`Excavación`, `Retiro brea`, `Limpieza`, `Encintado`), (2) Conteo de uniones soldadura/CCO cerradas, y (3) Semáforo de PPDs firmados en la semana. Sin gráficos densos de Curva S en pantalla de teléfono.

### 4.2. Qué ven Lorena, Nicolás y Cristian en el Tablero Web / BI

El prototipo HTML de escritorio (1280px+ responsive) para la reunión del lunes 28-Dic se estructura en una **barra superior fija** (Selector de Faena: `Santa Margarita C-215G/H`, Corte al día `DD-MM-YYYY`, Toggle de Ponderación `Duración Gantt / Económico`, Configuración `Tolerancia ±10%`) y **3 Vistas Navegables por Pestañas**:

#### Vista 1: Resumen Ejecutivo y Curva S (Pista A — Procesos Regulares)
* **Fila de 4 KPI Cards (sin mezclar pistas):**
  1. **Avance Operativo (PPD — Pista A):** Ej. `68.4%` vs. Plan `71.0%` → Badge verde `Dentro de tolerancia (-2.6 pp)`.
  2. **Avance Certificado (Protocolos ITO):** Ej. `52.0%` → Subtítulo ámbar `Brecha QA/QC: 16.4 pp por firmar`.
  3. **Soldadura & CCO (Pista B — Especial):** Ej. `14 / 16 uniones END OK` (`21 detectadas · 2 tandas · 18 h det. flujo`).
  4. **Productividad HH:** Ej. `74.2% Productivas` (`9.8% Detenciones FFDD · 5.4% Adicionales AAFF`).
* **Gráfico Principal (70% ancho): Curva S Plan vs. Real con Banda de Tolerancia (±10%):**
  * Línea gris punteada: **Curva S Planificada (Gantt `rev0`)**.
  * Franja sombreada suave verde/celeste: **Banda de Tolerancia ($\pm 10\%$ configurable)**.
  * Línea azul sólido: **Avance Operativo Real (PPD firmados)**.
  * Línea verde delgada o área inferior: **Avance Certificado (Protocolos firmados ITO)**.
  * Tooltip semanal limpio: Plan %, Real %, Certificado %, Desviación pp, Estado (`En tolerancia` / `En observación`).
* **Panel Lateral (30% ancho): Avance Volumétrico de los 5 Procesos Medibles en Metros:**
  * Barras horizontales con marca vertical de meta planificada para: `Excavación (220 ml)`, `Retiro Brea (180 ml)`, `Limpieza (180 ml)`, `Encintado Tricapa (180 ml con sub-barras Primer/Int/Ext)` y `Tubo Corrugado (400 m)`. Muestra $\Delta m$ sin alertas rojas ni textos de justificación.

#### Vista 2: Tablero Especial de Soldadura & CCO (Pista B) + Productividad HH
* **Sección Superior — Embudo de Soldadura & Tandas CCO (Sin Curva S):**
  * **Embudo visual de 4 etapas:** `21 Proyectadas/Detectadas` → `17 Evaluadas CCO (16 req. soldadura / 1 liberada)` → `14 Soldadas` → `12 END Aprobado`.
  * **Tabla de Tandas CCO:** Tanda 1 (10 uniones, cerrada), Tanda 2 (7 uniones, en curso), Pendiente CCO (4 uniones).
  * **Tarjeta de Impacto por Corte de Flujo del Oleoducto:** Horas de faena detenida, HH perdidas de cuadrilla Piping, fechas de corte y vínculo directo a los PPDs `FFDD006` que lo respaldan.
* **Sección Inferior — Productividad HH y Códigos Fuera de Gantt (40 códigos):**
  * **Gráfico de Barras Apiladas Semanal (4 cubetas):** Productivas Gantt vs. Soporte/Indirectas (`AAPP`, `AACC`) vs. Adicionales/Contingentes (`AAFF`, `AAZZ`) vs. Detenciones (`FFDD`).
  * **Pareto de Detenciones (`FFDD001..008` + `AACC006`):** Ranking de causas en HH (destacando cuáles son atribuibles a mandante/externos vs. internas) y tabla resumen de HH Adicionales (`AAFF001/002`) listas para respaldo comercial.

#### Vista 3: Matriz Ejecutado vs. Certificado por Protocolo ENAP (Control QA/QC)
* **Objetivo:** Dar a Nicolás (Calidad) y Lorena (Control) trazabilidad 1 a 1 entre la Gantt, el PPD y los **9 Protocolos ENAP** sin salir de la pantalla.
* **Tabla Maestra Interactiva (filtrable por Etapa, Pista y Estado):**
  * Columnas: `EDT` | `Tarea Gantt` | `Peso %` | `Meta` | `Ejecutado PPD` | `Certificado Protocolo (ITO)` | `Brecha WIP` | `Protocolo(s) Asociado(s)` | `Estado`.
  * **Indicadores de acción rápida:** Si una tarea tiene `100% PPD` y `0% Protocolo`, resalta en ámbar el botón `Ver Protocolo ENA02-XX pendiente de firma ITO` (enlace directo al visor/flujo FES).
  * **Resumen de los 9 Protocolos Oficiales:** Grid compacto con el estado de cada uno de los 9 protocolos (`ENA02-01` a `ENA02-14`) mostrando cuántos están `En Borrador`, `En Revisión Interna` y `Cerrados ITO` con acceso al PDF oficial.

---

## 5. Brechas y Preguntas Cortas para Validar el Lunes 28-Dic

Para cerrar el modelo en la reunión de 1 hora del lunes 28-Dic-2026 sin frenar el desarrollo, se plantean **6 preguntas cerradas** (cada una con la recomendación por defecto de LeanGlobal lista para aprobar):

1. **Banda de tolerancia en Curva S:** ¿Confirmamos **$\pm 10\%$** como banda de tolerancia por defecto para Santa Margarita (configurable por faena en el tablero), sin exigir justificaciones por desviaciones?
2. **Jornada oficial de referencia:** La Gantt `rev0` usa **9 horas/día**, mientras que la maqueta PPD y el Excel base usan **8 HH/día**. ¿Cuál es la jornada estándar real en Santa Margarita (8 o 9 HH) para validar las HH del PPD?
3. **Metas de metros implícitas en 2 tareas de la Gantt:** En la Gantt no figuran metros para `1.8.2` (*Malla RockShield*) ni `1.10.1` (*Tapado excavación*). ¿Asumimos por defecto **180 ml** (igual al encintado) y **220 ml** (igual a excavación) respectivamente, o se miden como hito por días?
4. **Ponderación interna de tareas multi-capa (anti-doble conteo):** ¿Aprueban ponderar **Encintado Tricapa** (`RRFF001/002/003`) como **20% Primer / 40% Cinta Int / 40% Cinta Ext**, y **Tapado** (`NNZZ001/002/003`) como **30% / 35% / 35%**?
5. **Unidad base del Tablero de Soldadura (Pista B) y registro de Corte de Flujo:** ¿Medimos el embudo en **Uniones Circunferenciales / Camisas** (en 4 estados: Detectadas → Evaluadas CCO → Soldadas → END OK) y registramos los cortes de flujo del oleoducto usando el código existente `FFDD006` (*Solicitud de mandante*), o prefieren agregar un código dedicado `FFDD009 — Corte de flujo oleoducto`?
6. **Ratificación de mapeo Gantt ↔ PPD (10 tareas):** ¿Podemos confirmar en 5 minutos con Nicolás las 9 tareas marcadas como *(rev.)* en la matriz (ej. `1.2.3`, `1.2.5`, `1.3.1`, `1.3.2`, `1.3.3`, `1.5.3`, `1.7.2`, `1.10.6`) y asignar código a `1.3.4` (*Despeje franja servidumbre*)?
