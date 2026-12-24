# 📋 DOSSIER TÉCNICO Y DOCUMENTO GUÍA DE REUNIÓN
## Implementación Plataforma Lean Global - Protocolos y PPD ENAP
**Contrato:** *"Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando de la Dirección de Almacenamiento y Oleoductos de ENAP Refinerías S.A."*  
**DA Mandante:** `DA 31090486`  
**Participantes:** Sergio Gajardo (Lean Global) & Lorena López Araya (Programación y Control - Key User Terracon/ENAP)  
**Fecha:** 13 de Octubre de 2026  

---

## 1. 🎯 Objetivos de la Sesión

1. **Presentar la suite completa de protocolos operativos:** Demostrar los **9 protocolos oficiales** (4 de Terreno + 5 de Calidad Especializada) ya implementados en la plataforma (PWA/Web) con generación oficial de PDFs idénticos al formato ENAP y flujos FES configurados.
2. **Definir la matriz de atributos de avance:** Acordar qué variables métricas y volumétricas de cada protocolo alimentan el avance físico real ($m^3$, $m$, $N°$).
3. **Consensuar el modelo del Parte de Producción Diario (PPD - `ENA02-18`):** Definir origen de datos (roll-up automático vs carga manual), horario de corte, consolidación de HH/equipos y responsable de envío.
4. **Aprobar la arquitectura de los Flujos de Aprobación FES:** Establecer los cargos y roles para firmas in-situ y remotas con la ITO mandante (Marcelo Lara Gambi / P&A).

---

## 2. 📑 Catastro General de Instrumentos ENAP (100% de Protocolos Operativos)

El universo completo del contrato contempla **10 instrumentos oficiales**, de los cuales **los 9 protocolos técnicos ya están 100% construidos, migrados a BD y desplegados en QA**:

```mermaid
graph TD
    subgraph A[1. Supervisión Terreno - Flujo 13]
        P01["ENA02-01: Instalación de Faena (ID 202)"]
        P02["ENA02-02: Calicatas de Inspección (ID 203)"]
        P03["ENA02-03: Revestimiento en Frío (ID 204)"]
        P05["ENA02-05: Excavación de Zanja (ID 205)"]
    end
    subgraph B[2. Ensayos y Calidad Especializada - Flujo 14]
        P04["ENA02-04: Medición de Resistividad (ID 206)"]
        P07["ENA02-07: Espesor de Oleoducto (ID 207)"]
        P09["ENA02-09: Medición de Rugosidad (ID 208)"]
        P10["ENA02-10: Medición de pH (ID 209)"]
        P14["ENA02-14: Protección Catódica (ID 210)"]
    end
    subgraph C[3. Control Diario y Producción]
        P18["ENA02-18: Parte de Producción Diario - PPD (En Definición)"]
    end
```

### Tabla de Estado, Disponibilidad y Evidencias en QA:

| # | Código ENAP | Nombre del Protocolo | Template ID | Flujo FES | Ejecutor Primario | Estado QA | Enlace Visor Web QA | Evidencia PDF Local |
| :-: | :--- | :--- | :-: | :-: | :--- | :---: | :---: | :---: |
| **1** | `TPI-OTC-PRT-ENA02-01` | **Instalación de Faena** | 202 | Flujo 13 | Juan Pablo Pérez *(Sup. Terreno)* | ✅ **Activo** | [Ver Web (6094)](https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6094) | [PDF Muestra](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/PDFs_Muestra/TPI-OTC-PRT-ENA02-01_Survey_6094.pdf) |
| **2** | `TPI-OTC-PRT-ENA02-02` | **Calicatas de Inspección** | 203 | Flujo 13 | Juan Pablo Pérez *(Sup. Terreno)* | ✅ **Activo** | [Ver Web (6095)](https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6095) | [PDF Muestra](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/PDFs_Muestra/TPI-OTC-PRT-ENA02-02_Survey_6095.pdf) |
| **3** | `TPI-OTC-PRT-ENA02-03` | **Revestimiento en Frío** | 204 | Flujo 13 | Juan Pablo Pérez *(Sup. Terreno)* | ✅ **Activo** | [Ver Web (6096)](https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6096) | [PDF Muestra](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/PDFs_Muestra/TPI-OTC-PRT-ENA02-03_Survey_6096.pdf) |
| **4** | `TPI-OTC-PRT-ENA02-05` | **Excavación de Zanja** | 205 | Flujo 13 | Juan Pablo Pérez *(Sup. Terreno)* | ✅ **Activo** | [Ver Web (6097)](https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6097) | [PDF Muestra](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/PDFs_Muestra/TPI-OTC-PRT-ENA02-05_Survey_6097.pdf) |
| **5** | `TPI-OTC-PRT-ENA02-04` | **Medición de Resistividad** | 206 | Flujo 14 | Nicolás Gándara *(Calidad)* | ✅ **Activo** | [Ver Web (6098)](https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6098) | [PDF Muestra](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/PDFs_Muestra/TPI-OTC-PRT-ENA02-04_Survey_6098.pdf) |
| **6** | `TPI-OTC-PRT-ENA02-07` | **Espesor de Oleoducto** | 207 | Flujo 14 | Nicolás Gándara *(Calidad)* | ✅ **Activo** | [Ver Web (6099)](https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6099) | [PDF Muestra](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/PDFs_Muestra/TPI-OTC-PRT-ENA02-07_Survey_6099.pdf) |
| **7** | `TPI-OTC-PRT-ENA02-09` | **Medición de Rugosidad** | 208 | Flujo 14 | Nicolás Gándara *(Calidad)* | ✅ **Activo** | [Ver Web (6100)](https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6100) | [PDF Muestra](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/PDFs_Muestra/TPI-OTC-PRT-ENA02-09_Survey_6100.pdf) |
| **8** | `TPI-OTC-PRT-ENA02-10` | **Medición de pH** | 209 | Flujo 14 | Nicolás Gándara *(Calidad)* | ✅ **Activo** | [Ver Web (6101)](https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6101) | [PDF Muestra](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/PDFs_Muestra/TPI-OTC-PRT-ENA02-10_Survey_6101.pdf) |
| **9** | `TPI-OTC-PRT-ENA02-14` | **Protección Catódica** | 210 | Flujo 14 | Nicolás Gándara *(Calidad)* | ✅ **Activo** | [Ver Web (6102)](https://servidor.leanglobal.cl/lg-terracon-qa/verSurveyPrint?idInspeccion=6102) | [PDF Muestra](file:///d:/SGajardo/Google%20Drive/Antigravity/terracon-pwa/ENAP/PDFs_Muestra/TPI-OTC-PRT-ENA02-14_Survey_6102.pdf) |
| **10**| `TPI-OTC-PRT-ENA02-18` | **Parte Producción Diario (PPD)**| - | Flujo 15 | Supervisor / Planificación | ⏳ **A Definir** | Por consensuar | Pendiente acuerdo |

---

## 3. 📊 Matriz de Atributos para Medición de Avance Real

Para que la plataforma calcule avance real sin digitación redundante, los datos se capturan automáticamente de los formularios de cada protocolo:

| Protocolo | Atributo de Avance Extraído | Unidad | Cómo se calcula en la Plataforma |
| :--- | :--- | :---: | :--- |
| **Calicatas (`02`)** | Cantidad de calicatas y Volumen | `Und` / $m^3$ | Sumatoria automática de volumen $(P \times A \times L)$ por cada fila de calicata ejecutada. |
| **Excavación (`05`)** | Metraje lineal y Volumen zanja | $m$ / $m^3$ | Diferencia de PKs ($PK_{norte} - PK_{sur}$) y fórmula trapezoidal de perfiles $V = \frac{a+b}{2}\frac{c+d}{2}L$. |
| **Revestimiento (`03`)** | Metros lineales de cañería revestida | $m$ | Longitud neta encintada ($Metraje_{fin} - Metraje_{ini}$) con prueba Holiday OK (12.5 kV). |
| **Inst. Faena (`01`)** | % Habilitación de infraestructura | `%` / `Hito` | Cumplimiento del checklist de accesos, baños, jaulas suspel y oficinas. |
| **Espesores (`07`)** | Tramos inspeccionados por ultrasonido | $m$ / `Ptos` | Longitud inspeccionada y conteo de cuadrantes horarios (12h, 3h, 6h, 9h $\ge 5.5\text{ mm}$). |
| **Resistividad (`04`)** | Puntos de sondeo geoeléctrico | `Ptos` | Cantidad de perfiles de 4 pines Wenner ejecutados ($\rho = 2\pi a R$). |
| **Rugosidad (`09`)** | Metros de cañería granallada/preparada | $m$ | Longitud de cañería con perfil de anclaje angular verificado ($50 - 100\ \mu m$). |
| **pH (`10`)** | Ensayos de acidez de suelo | `Ensayos` | Muestras analizadas en zanja (lateral izq, lateral der, fondo). |
| **Catódica (`14`)** | Postes / Tramos evaluados | `Ptos` | Mediciones de potencial tubo-suelo $Cu/CuSO_4$ (polarizado $\ge 850\text{ mV}$). |

---

## 4. 📈 Integración con Avance Proyectado (Línea Base Gantt)

El avance real obtenido de los protocolos se contrastará contra las **Cartas Gantt en MS Project (`.mpp`)** que ENAP dispone para cada faena:

* **Faenas Base:**
  1. `Gantt Faena C-147-3 Santa Ana` (ET02)
  2. `Gantt Faena C-210-A Valle Frío - Santa Elena` (ET03)
  3. `Gantt Faena C-217-H Los Quillayes` (ET02 Tramo 3)
  4. `Gantt Faena C-266BD1-266E El Quelmén` (ET03)

* **Mecanismo de Roll-Up:**
  Las tareas de Nivel 3 de la EDT (ej. *Excavación de zanja PK 147.3*, *Aplicación de Primer y Cinta 665*) tienen asignada una meta física proyectada (metros lineales o $m^3$) y una ventana de fechas.  
  El sistema computa diariamente:
  $$\% \text{ Desviación} = \% \text{ Avance Real (Protocolos)} - \% \text{ Avance Programado (Gantt)}$$

---

## 5. 📑 Arquitectura de Flujos de Aprobación FES (Firma Electrónica Simple)

Para garantizar la validez legal y técnica ante ENAP, se estructuran **3 Flujos Determinísticos por Cargo**:

```mermaid
sequenceDiagram
    autonumber
    actor Ejecutor as 1. Ejecutor in-situ (Terreno/Calidad)
    actor Revisor as 2. Planificación / Jefatura (Terracon)
    actor ITO as 3. Inspección Técnica Mandante (ITO P&A)

    Note over Ejecutor: Llena formulario en tablet/PC y firma PIN FES
    Ejecutor->>Revisor: Notificación automática de Survey pendiente
    Note over Revisor: Valida cubicación, fotos, ensayos y especificaciones
    Revisor->>ITO: Aprobación con firma FES
    Note over ITO: Validación final mandante in-situ o web
    ITO-->>Ejecutor: Survey Cerrado y PDF oficial generado con código de integridad
```

### Matriz de Cargos y Firmantes:

| Flujo | Disciplina / Protocolos | Paso 1: Ejecución (in-situ) | Paso 2: Revisión Interna | Paso 3: Validación Mandante |
| :--- | :--- | :--- | :--- | :--- |
| **Flujo 13** | **Operaciones Terreno** (`01`, `02`, `03`, `05`) | **Supervisor Terreno**<br>*(Juan Pablo Pérez)* | **Jefe Terreno / Planificación**<br>*(Luciano Ortiz / Lorena López)* | **ITO P&A Mandante**<br>*(Marcelo Lara Gambi)* |
| **Flujo 14** | **Calidad Instrumental** (`04`, `07`, `09`, `10`, `14`) | **Encargado Calidad**<br>*(Nicolás Gándara)* | **Planificación y Control**<br>*(Lorena López Araya)* | **ITO P&A Mandante**<br>*(Marcelo Lara Gambi)* |
| **Flujo 15** | **Parte Diario (PPD)** (`18`) | **Supervisor Terreno**<br>*(Consolidado diario)* | **Planificación y Control**<br>*(Lorena López Araya)* | **ITO P&A Mandante**<br>*(Marcelo Lara Gambi)* |

---

## 6. 📝 Puntos de Decisión Clave para la Reunión con Lorena

| # | Punto de Decisión | Alternativa A (Recomendada) | Alternativa B |
| :-: | :--- | :--- | :--- |
| **1** | **Consolidación del PPD (`18`)** | **Roll-up automático:** El PPD se precarga con los $m^3$ y $m$ de los protocolos firmados del día. | **Carga manual:** El supervisor digita totales diarios en un formulario independiente. |
| **2** | **Horario de corte diario para PPD** | **19:00 hrs:** Permite cerrar protocolos del turno y emitir el PPD para revisión nocturna. | **08:00 hrs del día siguiente:** Se consolida a primera hora del turno entrante. |
| **3** | **Firmas de la ITO (Marcelo Lara)** | **Firma mixta:** In-situ con PIN OTP en tablet del supervisor o remota vía link web. | **Firma únicamente presencial** en la tablet en terreno. |
| **4** | **Frecuencia de sincronización Gantt** | **Carga semanal del `.mpp`** por parte de Planificación para actualizar fechas proyectadas. | **Línea base fija congelada** y control de variaciones quincenal. |
| **5** | **Validación de tolerancias de calidad** | **Bloqueo duro:** La plataforma no permite enviar el protocolo si no cumple norma (ej: espesor $< 5.5\text{ mm}$ o holiday discontinuidad $> 0$). | **Alerta blanda:** Permite enviar con bandera de no conformidad y justificación técnica. |
| **6** | **Desglose de Recursos (HH y Maquinaria)** | **PPD integrado:** Registro de dotación por cuadrilla y horas de excavadora/camión en el mismo PPD. | **Control separado:** Solo control de avance físico en la plataforma; recursos por Excel. |
