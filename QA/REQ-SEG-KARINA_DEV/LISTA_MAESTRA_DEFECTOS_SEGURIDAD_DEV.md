# Lista Maestra de Defectos Reales — Auditoría Integral Seguridad Terracon (`DEV`)

**Fecha:** 28 de diciembre de 2026  
**Ambiente Auditado:** `DEV` (`lg-terracon-dev v1.0.128`, `pwa-terracon-dev v1.0.124`, `lean-services-dev`, `sch_leansurvey_dev`)  
**`QA`:** 100% intacto (`0` cambios).  
**Portal saneado (`GATE 0`):** `66` total · `2` resueltos con PDF real (`#194` y `#132`) · `64` pendientes honestos.

---

## 1. Defectos Reales Detectados (`D1–D17`)

### A. Módulos Web SST, Dashboard y Backend (`GATE 1` — Verificados en navegador real)
| ID | Módulo | Defecto real verificado | Prioridad |
|---|---|---|---|
| **D1** | Backend / Tab `Informes` | `GET /lean-services-dev/api/sst/informes-estados` devuelve **`HTTP 404`** al abrir el tab `Informes`. | Alta |
| **D2** | Seguridad Personalizados (`Obs. #50`) | El selector `Periodo Mensual *` del modal solo muestra **`Marzo 2026`** y **`Abril 2026`** (vencidos). Sin períodos vigentes/futuros. | Crítica |
| **D3** | Informe Mensual SST (`WEB-SST`) | En `1. ANTECEDENTES GENERALES`, `TASA ACCIDENTABILIDAD`, `TASA SINIESTRALIDAD`, `INDICE FRECUENCIA` y `PROM. TRABAJADORES TERRACON` muestran **`-`** (aunque `7. ÍNDICES` sí calcula `561,17 / 1.402,92 / 11,11`). En `Resumen Ejecutivo > CUMPLIMIENTO BONO OBRA` muestra **`0 DÍAS PERDIDOS`** vs **`5` reales**. | Alta |
| **D4** | Dashboard Seguridad (`sstController.js`) | Card `Última Auditoría Legal SST` muestra **`0% / 1 no conf. / 30 UTM`** (toma la última fila vacía en BD) en vez de la auditoría evaluada (`78/78`, `73%`, `840 UTM`), y el divisor del `%` incluye `noAplica`. | Alta |

### B. PWA Autónoma y Bandeja (`GATE 2` — Verificados en PWA `390×844` + BD)
| ID | Módulo | Defecto real verificado | Prioridad |
|---|---|---|---|
| **D5** | PWA Creación autónoma (`#143` y `#144`) | El modal `Registrar Protocolo` muestra **`Asignación de Flujo` con roles de Calidad** (`Supervisor Terreno`, `Encargado Control y Gestión`, `Administrador Contrato`), aunque ambos tienen `id_flow_tmpl = 7` (`FES Seguridad GASANDES`, paso único `rol = 26`). | Crítica |
| **D6** | BD `#143` (`body_seed`) | `comboBox` con etiqueta vacía (`""`) y salto de numeración de segmentos (`1, 2, 5, 6`). | Baja |
| **D7** | Bandeja PWA `SUP2@terracon.cl` | Tiene **`0` encuestas de Seguridad** asignadas; para certificar con PDF real hay que crear/asignar encuestas de prueba a `id_user = 327`. | Operativa |

### C. Mentiras Detectadas en la Trazabilidad Antigua (`GATE 3` — Verificados en `sch_leansurvey_dev`)
| ID | Template | Lo que decía el antiguo JSON | Realidad en `sch_leansurvey_dev` | Prioridad |
|---|---|---|---|---|
| **D8** | `#86` Vehículos y Equipos Móviles | "Se agregó barra antivuelco" | **`antivuelco` NO existe** en `body_seed` (`mantención` aparece 2x). | Alta |
| **D9** | `#108` Inspección de Camión | "Se agregaron fechas de vigencia" | **`datePicker` NO existe** en `body_seed`. | Alta |
| **D10** | `#186` Inspección de Maquinarias | "Se incorporaron patente / N° interno" | **`patente`/`interno` NO existe** en `body_seed`. | Alta |
| **D11** | `#187` Accesorios de Izaje (REG-018) | "Se agregó bloque Rigger + adjunto Plan de Izaje" | **`rigger`, `plan de izaje` y `fileUpload` NO existen** en `body_seed`. | Alta |
| **D12** | `#189` Inspección Orden y Aseo (REG-022) | "Se incluyó campo sector/área" | **`lugar`/`sector`/`terreno` NO existe** en `body_seed`. | Media |
| **D13** | `#201` ATS (duplicado de AST) | "Se expandió pasos + N° Permiso de Trabajo" | **`paso` y `permiso`/`PT` NO existen** en `body_seed`. | Media |
| **D14** | `#77` Obs. Conducta Móviles | "Reformulada pregunta 'Cumple con no fumar...'" | **`3.8` sigue diciendo `"Fuma en el interior de la máquina."`** y **`3.11` sigue diciendo `"Habla por teléfono mientras conduce."`** (puntúan al revés). | Crítica |
| **D15** | `#126` IRL-Administrador (`vw_irl_docs`) | "Control de cambios eliminado" | **`Control de Cambio` sigue vinculado** en `vw_irl_docs`. | Media |
| **D16** | Duplicados en catálogo | "Catálogo depurado" | **`#82/#94/#194`** (3× Charla), **`#74/#100`** (2× Obs. Maestros) y **`#78/#96`** (2× Obs. Supervisión) siguen **todos con `estado='A'`**. | Media |
| **D17** | `#109` EPP | Se le había pegado el PDF de `#7499` | Tiene **`id_flow_tmpl = 21` (IRL Doble Firma)** y `0` docs en `vw_irl_docs` — no es un IRL. | Alta |

---

## 2. Lo que SÍ está corregido en código/BD (pendiente solo de generar y auditar PDF real)
- **`WEB-AUD`** (`TPI-AUD-LGL-001`): Tramos `420/840/1260 UTM` OK, 26 ajustes literales OK, `0` términos prohibidos, PDF real `HTTP 200` (`d4c24d0c-060f-4b1d-8666-2c3f36d67cdd.pdf`).
- **`WEB-SST`** (`TPI-PRR-INF-001`): Accidentes (19 zonas, Sexo `Otro`, `Ingreso ACHS`), Incidentes (botón visible, Sexo `Otro`, 11 `Grupo de Procesos`), 6 Relatorías, evidencia Campaña SST, promedio MINSAL `100%`, `IF/IG/IA` en `7. ÍNDICES`.
- **`#74`** Obs. Conducta Maestros (`aérea` y `el trabajador` corregidos).
- **`#149`** Permiso Esmeril Angular (sin `madera`/`espesor`).
- **`#143`**, **`#144`**, **`#150`**, **`#89`**, **`#168`**, **`#170`**, **`#172`** (campos nuevos presentes en BD/Vue/`verSurveyPrint.vue`).
- **`#180`** (`equipo`, `zanja`, `área`), **`#197`** (`N° extintor`), **`#200`** (`sector/ubicación`), **`#195`** (`minuto/hora`, `flow=2`), **`#146`** (`flow=2`), **`#165`** (sin typo `chack`), **`#166`** (`referenciaUbicacion`), **`#171`** (`FotoCapture`).
- **`#194`** (`7498`) y **`#132`** (`7499`): **únicos 2 ya certificados con PDF real en `DEV`**.

---

## 3. Definiciones que siguen dependiendo del cliente (Karina)
1. **`#89` AST:** confirmar si el flujo final es 3 firmas (Supervisor → APR → ITO) o Firma Colectiva Dinámica DT.
2. **`#143` Brecha de Control (pto 3):** confirmar si requiere paso intermedio de derivación a responsable antes del cierre.
3. **`#173` Dispensador de Agua:** confirmar si se crea documento separado para Caseta de Hidratación / agua embotellada y lavado de manos.
