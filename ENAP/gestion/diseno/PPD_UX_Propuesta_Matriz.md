# PPD ENAP: propuesta UX para la matriz trabajador x actividad

Contrato: Mantenimiento Mayor Oleoducto Hualpén - San Fernando (DA 31090486). Usuario que llena: Supervisor de Terreno (Juan Pablo Pérez), desde el celular, en faena. Único firmante (FES con PIN).
Maqueta: [PPD_Diseno_Propuesta_v2.html](PPD_Diseno_Propuesta_v2.html) (abre con doble clic). Reemplaza el enfoque de v1 (actividades como lista común para todo el equipo).

Fuente verificada: `TPI-OTC-PRT-ENA02-18 Parte de Producción_rev0.xlsx` (solo lectura). Hojas reales: `01`, `02`, `Actvidades de proceso` (así, con el typo).

---

## 1. Modelo de datos verificado contra el Excel

### 1.1 Lo que confirma el Excel (el modelo mental es correcto en lo esencial)

| Tu modelo | Excel real | Veredicto |
| :--- | :--- | :--- |
| Hoja 3 = maestro con códigos | Hoja "Actvidades de proceso": 74 códigos en 19 procesos. La columna G es la lista desplegable (74 valores, idéntica a los códigos del maestro). | Correcto |
| Códigos tipo `AAPP-001` | Se escriben **sin guion**: `AAPP001`, `IIFF004`, `CCFF001`, `TTCC001`, `GGOO001`, `AACC006`, `FFDD008`. | Corregir formato |
| Maestro agrupado por categoría | Tiene **3 niveles**: Proceso (ej. Construcción faena) > Código + Actividad operativa (ej. `CCFF001` Excavación de zanja) > "Contempla la actividad" (sub-ítems de texto libre, sin código, ej. Excavación mecánica / Instalación de pertigas). | Ampliar |
| Hoja 01: matriz trabajadores x slots 1..10 | Correcto. Filas: Item, Nombre trabajador, Cargo; columnas `1..10`; final `Total hh a cargo`. Hay **13 filas de trabajador**. Cargos precargados: Supervisor, APR, M1 (x7), Op EXC; las filas 11 a 13 vacías. | Correcto |
| Abajo, tabla de actividades específicas del día, ítem 1..10, apunta al maestro | Correcto, pero son **11 filas** (ítem 1 a 11) y no 10: hay 10 columnas de slot en la matriz y 11 filas de actividad. Columnas: `COD. ACT` (lista), `DESCRIPCION DE ACTIVIDAD OPERATIVAS` (viene del maestro), `AVANCE DÍA`, `AVANCE AC.`. El ítem 1 viene precargado con `AAPP001 Actividades previas - Inicio faena`. | Correcto, con una inconsistencia 10 vs 11 (pregunta abierta) |
| El slot 2 no tiene que ser AAPP-002 | Correcto. El número de slot es solo posición; el código se elige por ítem. | Correcto |
| Hoja 02 = otros recursos, relación con actividades | **No tiene relación con actividades.** No hay columnas por slot ni referencia a códigos. Son listas planas del día: Materiales e insumos (22 ítems en 2 bloques: 1 a 13 y 14 a 26, con varios vacíos), Equipos, herramientas y fletes (ítems 1 a 10 y 11 a 20), cada uno con `Unid.` y `Cant.`. Más Observaciones y el bloque de firmas. | **Difiere de lo que podría esperarse: recursos son a nivel de día** |

Otros campos de la hoja 01 que no estaban en el modelo mental: Faena, Supervisor, Hora inicio, Hora término, Fecha, Área (Civil, Mecánico, IIFF, Mantención, Administrativa), Especialidad (Mecánica Piping, Revestimiento, Civil Estructural, Topografía, Obras Civiles), Descripción general de la actividad, Observaciones de proceso. La hoja 02 trae 3 bloques de firma (Supervisor Terracon, Planificación y control / Jefe terreno / Adm. de obra, ITO Cliente); por acuerdo del 13-Nov solo firma el Supervisor (el flujo posterior lo maneja la plataforma).

Los slots 1..10 de la matriz no tienen el código en el encabezado: el Excel obliga a mirar abajo para saber qué actividad es la "3". Es la causa principal del error de lectura en el Excel y en v1.

### 1.2 Modelo de datos propuesto

```mermaid
erDiagram
    ACTIVIDAD_MAESTRO ||--o{ PPD_ACTIVIDAD : "se elige en"
    PPD ||--o{ PPD_ACTIVIDAD : "tiene 1..10"
    PPD ||--o{ PPD_PERSONA : "dotación del día"
    PPD_PERSONA ||--o{ ASIGNACION : "tiene"
    PPD_ACTIVIDAD ||--o{ ASIGNACION : "recibe"
    PPD ||--o{ PPD_RECURSO : "equipos y materiales del día"
    PPD ||--o{ PPD_FOTO : "fotos"
    PPD_ACTIVIDAD |o--o{ PPD_FOTO : "opcional"
    ACTIVIDAD_MAESTRO {
      string codigo "CCFF001 (sin guion)"
      string proceso "Construccion faena"
      string actividad_operativa "Excavacion de zanja"
      string[] contempla "texto informativo"
    }
    PPD_ACTIVIDAD {
      int slot "posicion 1..10"
      string codigo FK
      number avance_dia
      number avance_acumulado "calculado"
    }
    ASIGNACION {
      number horas_hombre "HH"
    }
```

Reglas del modelo:

1. **Maestro (solo lectura en terreno):** `codigo`, `proceso`, `actividad_operativa`, `contempla[]`. La descripción de la actividad en el PPD **nunca se escribe a mano**: sale del maestro (igual que el Excel).
2. **Actividad del día** (`PPD_ACTIVIDAD`): `slot` (solo posición, se renumera sola), `codigo`, `avance del día` y `avance acumulado` (el acumulado lo calcula el sistema sumando PPD anteriores de la misma actividad en la faena; unidad pendiente de confirmar, el acta del 13-Oct dice metros lineales).
3. **Asignación** (`ASIGNACION`): tripleta persona x actividad del día x `Horas hombre (HH)`. Es la celda de la matriz del Excel. Celda vacía = 0 = no existe registro.
4. **Total por persona** = suma de sus asignaciones (columna "Total hh a cargo" del Excel). **Total por actividad** = suma de la columna (dato nuevo, útil para costos y rendimiento).
5. **Dotación del día:** personas presentes. Precarga desde el último PPD de la faena (smart default). Quien no está presente no aparece en la matriz.
6. **Equipos y materiales:** a nivel de día, `descripción`, `unidad`, `cantidad`, como en hoja 02. No se enlazan a actividad (ver pregunta 6).
7. **Fotos:** nivel de día; enlace a una actividad del día **opcional**.
8. **Avance físico:** metros lineales por actividad, independiente de las HH (acta 13-Oct).

---

## 2. El problema de interacción

La matriz tiene hasta 13 personas x 10 actividades = 130 celdas. En un celular, con guantes, una tabla editable no es viable. Casos reales a cubrir:

- Una persona todo el día en una sola actividad (el caso más frecuente).
- Una persona repartida en 2 o 3 actividades.
- Cuadrilla completa en la misma actividad.
- Persona que trabajó menos que la jornada (5 h en una actividad, el resto libre).

Medidas por escenario (ejemplo del brief): supervisor 8 HH en la 1; APR 4 HH en la 2 y 4 HH en la 4; trabajador 3 con 5 HH en la 6; trabajador 5 con 8 HH en la 6.

---

## 3. Alternativas de interacción móvil

### Alternativa A: tarjeta por actividad, con asignación de gente (recomendada)

Una tarjeta por actividad del día: código y nombre del maestro, lista de personas asignadas con stepper de HH, y chips para agregar más gente. Botón "Toda la cuadrilla".

| Pros | Contras |
| :--- | :--- |
| Coincide con cómo piensa el supervisor: "hoy hicimos zanja con estos 3, grateado con estos 4". | Para ver cuánto lleva una persona en total hay que mirar otra vista (se resuelve con la matriz y el contador por persona en cada fila). |
| La actividad se elige una vez y la gente se asigna debajo: no hay códigos repetidos por persona. | Con 10 actividades la lista es larga (se mitiga con tarjetas colapsadas que muestran HH y alertas). |
| Caso mayoritario (cuadrilla completa) = 1 toque. | |
| Escala bien: la cantidad de personas por actividad es menor que 13 x 10. | |

### Alternativa B: tarjeta por persona con chips de actividad

Lista de personas; al tocar una se abre su tarjeta con chips de las actividades del día (previamente definidas) y HH por chip.

| Pros | Contras |
| :--- | :--- |
| Control directo de jornada por persona (suma de HH visible). | Exige definir primero las actividades; luego visitar 8 a 13 personas. Más toques por cuadrilla (13 personas x 1 a 3 chips). |
| Bueno para ajustes de última hora de un trabajador. | La asignación masiva ("los 5 de revestimiento") es lenta. |
| | Los chips muestran códigos de 7 letras sin sentido para el usuario si no hay nombre al lado. |

### Alternativa C: vista matriz compacta horizontal

Tabla editable: filas personas, columnas actividades (con código en el encabezado), toque en celda abre teclado numérico.

| Pros | Contras |
| :--- | :--- |
| Idéntica al Excel, 0 curva de aprendizaje para quien lo conoce. | Celdas pequeñas, scroll en dos ejes, error de dedo con guantes y sol. |
| Visión global de todo en una pantalla. | 130 celdas posibles; sin atajo de carga masiva. |
| | Edición por celda abre teclado: muchos toques. |

### Comparación

| Criterio (terreno, una mano, guantes) | A: por actividad | B: por persona | C: matriz editable |
| :--- | :---: | :---: | :---: |
| Toques para el caso típico (cuadrilla en 1 actividad) | Bajo | Alto | Alto |
| Toques para repartir una persona en 2 actividades | Medio | Bajo | Medio |
| Control visual de jornada por persona | Medio (en cada fila) | Alto | Alto |
| Legibilidad con guantes y sol | Alta | Alta | Baja |
| Riesgo de error de carga | Bajo | Medio | Alto |
| Coincidencia con el modelo mental del supervisor | Alta | Media | Alta (Excel) |

---

## 4. Recomendación

**Híbrido con A como vista de captura y C como vista de resumen de solo lectura.**

1. **Captura = Alternativa A** (pestaña "Actividades"). Es la que minimiza toques y errores en el caso típico.
2. **Resumen = Alternativa C en solo lectura** (pestaña "Matriz"). El supervisor y el revisor ven toda la matriz (HH por persona, por actividad y totales), con color por estado de jornada. Tocar una celda lleva a la actividad para editar. No se edita en la tabla: se evita el error de dedo y se conserva la visión del Excel.
3. **Control por persona (B) no es una vista aparte:** se incrusta en cada fila de A como "Jornada: 5 de 8 HH (libres 3)". Cubre el beneficio de B sin la pantalla extra.

Justificación: las dos preguntas del supervisor al cerrar el día son "¿qué hicimos y con quién?" (A) y "¿quedó alguien sin horas o pasado?" (C). Cada vista contesta una.

### 4.1 Atajos y valores por defecto

| Atajo | Comportamiento |
| :--- | :--- |
| Dotación precargada | Personas del último PPD de la faena, con cargo. Se desmarca a los ausentes (1 toque). |
| Agregar persona a una actividad | Asigna **sus HH libres** (jornada menos lo ya asignado) con 1 toque. Persona sin HH libres aparece atenuada. |
| "Toda la cuadrilla" | Agrega a todos los presentes con HH libres, con sus HH libres. Para la actividad principal del día es 1 toque. |
| "Quitar a todos" | Limpia la actividad. |
| Stepper de HH | Pasos de 0,5 h, botones de 44 px, campo numérico para valores directos. |
| Selector de actividad | Hoja inferior con buscador (código o texto), chips por proceso, y el texto "Contempla" como ayuda. Códigos ya usados aparecen deshabilitados ("Ya usada en la actividad 2"). |
| Jornada de referencia | 8 HH por defecto, editable por parte (ver pregunta 1). |
| Actividad nueva | Abre el selector de inmediato. |
| Descripción de actividad | Siempre del maestro; nunca texto libre. |

### 4.2 Validaciones (en vivo)

| Regla | Severidad | Efecto |
| :--- | :---: | :--- |
| HH de una persona mayor que la jornada | Error (rojo) | Bloquea la firma. Mensaje: "X tiene 9 HH y la jornada es de 8 HH. Sobra 1 HH". |
| Actividad sin código | Error | Bloquea la firma. |
| HH de una persona menor que la jornada | Aviso (ámbar) | Permite firmar. "X: faltan 3 HH por asignar (5 de 8)". Puede ser real (salió antes). |
| Actividad con código y sin personal | Aviso | Permite firmar. Puede ser maquinaria sin movimiento (AACC006) o faena detenida (FFDD...). |
| Código repetido en dos actividades | Bloqueado en el selector | Ver pregunta 3. |
| Más de 10 actividades | Bloqueado | Igual al Excel (ver pregunta 2). |
| Persona ausente con HH cargadas | Aviso al marcar ausente | Se ocultan sus HH, con mensaje. |
| Incoherencia con código | Futuro | Si el código es `FFDD...` (faena detenida) y hay avance en metros, advertir (pendiente de validar con ENAP). |

Los contadores rojo/ámbar aparecen en las pestañas Actividades, Matriz y Firma, para no esperar a la firma.

### 4.3 Manejo offline

- **Autoguardado local en cada cambio** (IndexedDB), sin botón "Guardar". El indicador superior dice "Guardado en el equipo HH:MM" o "Sin señal - guardado local".
- **Maestro de actividades, catálogos de equipos y materiales, dotación y último PPD** se descargan en el equipo y se refrescan cuando hay señal. Sin ellos no se puede elegir actividad en faena.
- **Validación 100% local** (no requiere servidor).
- **Firmar sin señal:** el PIN se valida contra el credencial FES local ya enrolado (a definir con backend); el parte queda "Firmado, pendiente de envío" y se sube al volver la conexión. Fotos en cola aparte con compresión local.
- **Cola de envío** visible: "1 parte y 3 fotos pendientes". Si el parte ya fue enviado, la edición posterior es una corrección (fuera de alcance de esta propuesta).
- **Alerta 10:00 (acta 13-Oct):** no restrictiva, sin bloqueo.

---

## 5. Otros ajustes sobre v1 que recoge v2

- **Etiquetas explícitas:** "Horas hombre (HH)", "Avance del día (m)", "Jornada: 5 de 8 HH", "Cant.". Nunca números sueltos.
- **Una actividad = una tarjeta propia con su personal** (v1 las trataba como lista común).
- **Blancos de 44 px** y texto base de 12,5 a 15 px (v1 usaba steppers de 26 px).
- **Código siempre visible en el encabezado de columna de la matriz**, corrige el defecto del Excel de slots numerados sin nombre.
- Fotos y firma: se mantienen como en v1 (firma solo del Supervisor). Soldadura y END del prototipo de Nicolás **no se incluyeron en v2** hasta confirmar sus campos (pregunta 8); el diseño los admite como secciones adicionales.

---

## 6. Preguntas abiertas

1. **Jornada y HH:** ¿cuántas horas es la jornada completa (8, 9, otra)? ¿Se calcula de Hora inicio y Hora término menos colación, o es un valor fijo? Define el umbral de las validaciones. ¿Se aceptan horas extra (más que la jornada), con qué tope?
2. **Tope de actividades:** el Excel tiene 10 columnas de slot en la matriz, pero 11 filas de actividades. ¿El tope real es 10 u 11? ¿Es una restricción de papel o un límite de negocio?
3. **Repetir código:** ¿puede aparecer el mismo código dos veces en un parte (ej. dos tramos de CCFF001)? v2 lo bloquea.
4. **HH sin asignar al firmar:** ¿se permite firmar con personas con menos de la jornada? ¿Se exige un motivo (ausencia parcial, permiso, traslado)? En v2 es solo aviso.
5. **Avance:** ¿unidad por actividad (metros lineales para zanja, otra para obra de arte, cantidad de calicatas)? ¿Hay actividades sin avance (inicio de faena, faena detenida)? ¿El acumulado lo calcula el sistema o lo digita el supervisor? En v2 se muestran "Avance del día (m)" y "Avance acumulado (m)" (automático).
6. **Equipos y materiales vs. actividad:** en el Excel son del día. ¿Se necesita asignar equipos o materiales a actividades (rendimientos)? Si sí, serían un segundo enlace análogo a HH. ¿Hay horas de uso de equipo, o solo cantidad? ¿Qué unidades se usan en la columna `Unid.` (vacía en el formato)?
7. **Dotación:** ¿quién mantiene la lista de trabajadores por faena y cargo? El Excel trae 13 filas con cargos pre-escritos; ¿el supervisor puede agregar a alguien que no está en la lista (ej. refuerzo del día)? ¿Es un cargo por persona fijo o puede cambiar según el día (un M1 que opera excavadora)?
8. **Soldadura y END (prototipo de Nicolás):** ¿qué campos exactos y en qué actividades aplican? No hay códigos de soldadura en el maestro actual (hay `EEOO001` Apoyo empresa evaluadora, `EEOO002` Apoyo Soldadura). ¿Son secciones condicionales por código?
9. **Área y Especialidad** (hoja 01): ¿se mantienen como selección de la faena o se derivan de las actividades elegidas? ¿Se filtra el maestro por especialidad (pregunta abierta de v1)?
10. **Códigos duplicados y errores en el maestro del Excel:** `GGOO001` y `GGOO002` no tienen la columna de código de agrupación; `CCFF001` tiene el nombre "Excavación de zanja" pero su ítem "Contempla" incluye instalación de pertigas, tecles y carga de combustible; `FFDD` y `AACC006` son estados, no actividades productivas. ¿Se debe tratar `FFDD...` (faena detenida) distinto (HH sin avance, motivo obligatorio)?
11. **Códigos nuevos:** ¿cómo se agrega un código al maestro (quién autoriza, cada cuánto cambia)? Afecta la sincronización offline.
12. **Quién ve la matriz:** ¿Planificación y ITO ven la misma matriz en el PDF o solo totales por persona y por actividad? ¿El PDF replica el formato del Excel (matriz con slots) o se rediseña?
13. **Hora de corte:** el ITO firma el mismo día o al día siguiente; no afecta a esta propuesta pero sí al estado "firmado sin enviar" offline.
14. **PIN offline:** ¿FES permite validar PIN sin conexión? Define si se puede firmar en faena sin señal.
