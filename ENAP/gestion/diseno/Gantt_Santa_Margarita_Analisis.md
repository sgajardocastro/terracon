# Gantt Santa Margarita (C-215G y C-215H): análisis y correlación con el PPD

Fuente: `Gantt Faena  C-215G y C-215H_Santa Margarita_ET01_rev0.mpp` (rev0). Leído en solo lectura el 7-Dic-2026 con MPXJ 10.14.0 (herramientas en `scratch/gantt_tools/`, fuera del proyecto).

## 1. Qué contiene
- **Plazo planificado:** 2-Nov-2026 a 24-Dic-2026.
- **Estructura:** 1 faena, 11 etapas (nivel 2) y **36 tareas (nivel 3)**, más 1 hito (Inspección Faena). Cumple el estándar de 3 niveles de LeanGlobal, así que **no necesita roll-up**.
- **Duración:** en horas, con **9 horas por día hábil** (por eso 9h = 1 día).
- **Cantidades:** no hay campo numérico de cantidad, costo ni trabajo. Las cantidades vienen **dentro del nombre** de la tarea (por ejemplo "Excavación mecánica 220ml").
- **Recursos y asignaciones:** hay 44 nombres de recurso y 37 asignaciones, pero los recursos son nombres de etapas y uno dice "FAENA SANTA ANA-2da", un resto de otra faena.
- **Predecesoras:** casi no hay vínculos entre tareas.

## 2. Tareas de nivel 3 y su correlación propuesta con el maestro del PPD
Resultado: **26 tareas con equivalente directo, 9 para revisar con Nicolás y 1 sin equivalente claro**, de 36.

| EDT | Tarea de la Gantt | Plan | Días | Cantidad | Códigos del PPD (propuestos) | Confianza |
| :--- | :--- | :--- | :-: | :-: | :--- | :-: |
| 1.2.1 | Traslado materiales faena | 2026-11-02 a 2026-11-02 | 1 | - | `IIFF001` | Directa |
| 1.2.2 | Traslado de contenedores | 2026-11-03 a 2026-11-03 | 1 | - | `IIFF002` | Directa |
| 1.2.3 | Traslado equipos menores | 2026-11-03 a 2026-11-03 | 0.4 | - | `IIFF001` | Revisar |
| 1.2.4 | Traslado excavadora | 2026-11-03 a 2026-11-03 | 0.4 | - | `IIFF003` | Directa |
| 1.2.5 | Mejoras IIFF | 2026-11-04 a 2026-11-04 | 0.4 | - | `IIFF004`, `IIFF005` | Revisar |
| 1.2.6 | Instalación techo IIFF | 2026-11-04 a 2026-11-04 | 0.4 | - | `IIFF005` | Revisar |
| 1.2.7 | Habilitación IIFF | 2026-11-05 a 2026-11-05 | 0.4 | - | `IIFF005` | Directa |
| 1.3.1 | Instalación cierre quiebra vista poniente | 2026-11-05 a 2026-11-09 | 2.4 | - | `CCPP002` | Revisar |
| 1.3.2 | Instalación tubo corrugado 400m deslinde predios | 2026-11-06 a 2026-11-06 | 1 | 400m | `TTCC003` | Revisar |
| 1.3.3 | Calicatas de inspección servicios | 2026-11-09 a 2026-11-09 | 0.4 | - | `IIOO002` | Revisar |
| 1.3.4 | Despeje franja serividumbre | 2026-11-09 a 2026-11-09 | 1 | - | (sin equivalente claro) | Sin equivalente |
| 1.4.1 | Ubicación y marcación oleoducto | 2026-11-09 a 2026-11-09 | 0.4 | - | `IIOO001` | Directa |
| 1.4.2 | Calicatas de inspección oleoducto | 2026-11-10 a 2026-11-10 | 1 | - | `IIOO002` | Directa |
| 1.5.1 | Excavación mecánica 220ml | 2026-11-11 a 2026-11-27 | 11 | 220ml | `CCFF001` | Directa |
| 1.5.2 | Instalación tubos corrugados 400mm (3 regueros) | 2026-11-12 a 2026-11-27 | 1.4 | 400mm | `TTCC003` | Directa |
| 1.5.3 | Instalación cruce peatonal de andamios | 2026-11-16 a 2026-11-16 | 1 | - | `CCFF005` | Revisar |
| 1.5.4 | Instalación puente de pértigas | 2026-11-23 a 2026-11-23 | 1 | - | `PPRR002` | Directa |
| 1.5.5 | Retiro de brea asfáltica 180ml | 2026-11-18 a 2026-11-27 | 4 | 180ml | `CCFF002` | Directa |
| 1.5.6 | Limpieza mecánica de oleoducto 180ml | 2026-11-24 a 2026-11-27 | 4 | 180ml | `CCFF003` | Directa |
| 1.6.1 | Medición directa oleoducto | 2026-12-01 a 2026-12-01 | 1 | - | `IIDD001` | Directa |
| 1.6.2 | Medición directa zanja | 2026-12-18 a 2026-12-18 | 1 | - | `IIDD002` | Directa |
| 1.7.1 | Etapa revisión cordones | 2026-11-30 a 2026-11-30 | 1 | - | `EEOO001` | Directa |
| 1.7.2 | Etapa evaluación | 2026-12-01 a 2026-12-01 | 1 | - | `EEOO001` | Revisar |
| 1.7.3 | Etapa Soldadura camisas | 2026-12-02 a 2026-12-04 | 3 | - | `EEOO002` | Directa |
| 1.7.4 | Etapa END camisas de refuerzo oleoducto | 2026-12-07 a 2026-12-07 | 1 | - | `EEOO003` | Directa |
| 1.8.1 | Etapa Encintado tricapa 180ml | 2026-12-02 a 2026-12-09 | 4.4 | 180ml | `RRFF001`, `RRFF002`, `RRFF003` | Directa |
| 1.8.2 | Instalación malla RockShield | 2026-12-07 a 2026-12-09 | 2 | - | `RRFF006` | Directa |
| 1.9.1 | Bajada elástica oleoducto | 2026-12-10 a 2026-12-10 | 1 | - | `BBEE001` | Directa |
| 1.9.2 | Topografía | 2026-12-03 a 2026-12-03 | 1 | - | `BBEE003` | Directa |
| 1.10.1 | Tapado excavación | 2026-12-11 a 2026-12-18 | 5 | - | `NNZZ001`, `NNZZ002`, `NNZZ003` | Directa |
| 1.10.2 | Retiro tubos corrugados 400mm | 2026-12-11 a 2026-12-17 | 1.4 | 400mm | `TTCC005` | Directa |
| 1.10.3 | Retiro puente de pértigas | 2026-12-15 a 2026-12-15 | 0.4 | - | `PPRR003` | Directa |
| 1.10.4 | Retiro cierre perimetral | 2026-12-22 a 2026-12-23 | 2 | - | `CCPP003` | Directa |
| 1.10.5 | Normalización franja servidumbre | 2026-12-18 a 2026-12-21 | 2 | - | `NNZZ004` | Directa |
| 1.10.6 | Mejoras áreas excavación | 2026-12-22 a 2026-12-23 | 2 | - | `AACC003` | Revisar |
| 1.11.1 | Orden material de zanja en IIFF | 2026-12-24 a 2026-12-24 | 1 | - | `NNZZ005` | Directa |

## 3. Códigos del maestro que no tienen tarea en esta Gantt
Son actividades que el PPD sí registra (horas) pero que no avanzan la Gantt:
- **Actividades previas:** `AAPP001`
- **Construcción faena:** `CCFF004`
- **Evaluación Oleoducto:** `EEOO004`
- **Revestimiento en frío:** `RRFF004`, `RRFF005`, `RRFF007`
- **Bajada elástica:** `BBEE002`
- **Normalización zanja:** `NNZZ006`
- **Agotamiento de zanja:** `AAZZ001`, `AAZZ002`, `AAZZ003`, `AAZZ004`
- **Puente provisorio:** `PPRR001`
- **Cierre perimetral:** `CCPP001`
- **Obra de arte:** `OOAA001`, `OOAA002`, `OOAA003`, `OOAA004`, `OOAA005`
- **Tubos corrugados franja:** `TTCC001`, `TTCC002`, `TTCC004`, `TTCC006`
- **Granallado:** `GGOO001`, `GGOO002`
- **Adicional faena:** `AAFF001`
- **Adicional Enap:** `AAFF002`
- **Actividades complementarias:** `AACC001`, `AACC002`, `AACC004`, `AACC005`, `AACC006`
- **Faena detenida:** `FFDD001`, `FFDD002`, `FFDD003`, `FFDD004`, `FFDD005`, `FFDD006`, `FFDD007`, `FFDD008`

## 4. Observaciones
1. La Gantt es **rev0** y partió el 2-Nov. A la fecha de hoy (7-Dic) ya debería haber avanzado hasta la etapa de evaluación del oleoducto. El avance real a la fecha está en los PPD en Excel, no en la Gantt.
2. La jornada de la Gantt es de **9 horas**, no 8. Conviene confirmar la jornada del PPD.
3. Solo 7 de las 36 tareas traen un número en el nombre, y 2 de ellos son diámetros de tubo (400 mm), no longitud. Los metros lineales reales son: **220 ml** de excavación, **180 ml** de retiro de brea, **180 ml** de limpieza del oleoducto, **180 ml** de encintado y **400 m** de tubo corrugado en deslinde. Las demás tareas se medirían por hito (hecha o no hecha) o por días.
