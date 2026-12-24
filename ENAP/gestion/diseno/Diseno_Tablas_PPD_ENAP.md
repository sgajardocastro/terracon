# Diseño propuesto de tablas: PPD ENAP (para aprobación)

Fecha: 18-Nov-2026. **Estado: EJECUTADO en `sch_leansurvey_qa` el 18-Nov-2026 11:43 (aprobado por Sergio).** No se tocó DEV.

Resultado de la ejecución:
- 8 tablas `tppd_enap_*` creadas (maestro_actividad, persona, parte, parte_persona, actividad, hh, recurso, foto).
- Maestro cargado con 74 códigos.
- Proyecto creado: `id_proyecto = 11`, código `ENAP-HSF-2026`, "Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando". Empresa ejecutora: Terracon (id 2). **Cliente:** empresa `ENAP` creada en `tpar_empresas` (`id_empresa = 17`, RUT de relleno `9-5`, igual que las demás empresas de QA) y vinculada al proyecto 11 el 18-Nov-2026 13:19. El RUT real se carga antes de producción.
- Los RUT de la dotación se registran en `tppd_enap_persona.rut` (opcional).
- El tope de actividades por parte quedó en 11 (restricción `orden` entre 1 y 11), igual que las filas del Excel. Ajustable.
- Script usado: `scripts/qa_sql/crear_tablas_ppd_enap.js` (generado por `scripts/generar_sql_ppd_enap.cjs`).

Texto original de la propuesta:

## 1. Hallazgos de la consulta de solo lectura a QA

| Hallazgo | Detalle |
| :--- | :--- |
| Tablas `tppd_*` actuales | Solo `tppd_diario_actividad` (cabecera) y `tppd_diario_actividad_detalle`. La cabecera es genérica (proyecto, fecha, estado, total_hh, total_actividades, flujo, PDF, `approval_exec` jsonb). El detalle es específico de servidumbres (PK, km, cámaras, hitos, calicatas). |
| Datos existentes | 82 partes en la cabecera, todos del proyecto 1 (`SON-06`, Mantención de Servidumbre), desde el 19-Ene hasta el 17-Nov-2026. |
| Proyectos en `tpry_proyecto` | `-1` (consentimiento), `1` SON-06 Servidumbre, `3` prueba Metrogas, `9` prueba de seguridad, `10` SON-12 "Mejoramiento Integridad Oleoductos CC-M y QCC, Instalación placas Overpipe 2026". |
| **Proyecto ENAP Hualpén - San Fernando** | **No aparece** en `tpry_proyecto`. Falta crearlo o identificar si es el proyecto 10. |
| Gantt cargada | Solo para el proyecto 1 (28 tareas). La Gantt de Santa Margarita no está cargada. |
| Plantillas | Las plantillas de protocolos ENAP (206 a 210) existen según el tablero de tareas. No se verificó su vínculo con un proyecto. |

## 2. Decisión de diseño propuesta

**Tablas propias con prefijo `tppd_enap_`**, sin tocar `tppd_diario_actividad` ni su detalle, para no afectar los 82 partes de servidumbre.

Alternativa descartada: reutilizar la cabecera existente. Permitiría reutilizar `firmar` y `reabrir`, pero mezcla dos modelos distintos y arriesga datos de producción de servidumbre.

## 3. Tablas propuestas

| Tabla | Propósito | Columnas principales |
| :--- | :--- | :--- |
| `tppd_enap_maestro_actividad` | Maestro de las 74 actividades del Excel | `codigo` (PK, ej. `CCFF001`), `proceso`, `actividad`, `contempla` (jsonb), `activo`, `orden` |
| `tppd_enap_persona` | Dotación por proyecto | `id_persona`, `id_proyecto`, `nombre`, `cargo`, `rut` (opcional), `activo` |
| `tppd_enap_parte` | Cabecera del parte, uno por proyecto y día | `id_parte`, `id_proyecto`, `id_empresa_cliente`, `fecha`, `folio` (único), `estado` (`BORRADOR`, `FIRMADO`), `id_user_supervisor`, `hora_inicio`, `hora_termino`, `jornada_hh`, `lat_ref`, `lon_ref`, `observaciones`, `total_hh`, `total_actividades`, `total_fotos`, `id_flow`, `id_archivo_pdf`, `url_pdf`, `hash_sha256`, `approval_exec` (jsonb), `fecha_cierre`, `id_user_cierre`, `uuid_cliente`, `created_at`, `updated_at`. Restricción única: (`id_proyecto`, `fecha`) |
| `tppd_enap_parte_persona` | Personal presente en el parte | `id_parte`, `id_persona`, `presente` |
| `tppd_enap_actividad` | Actividades del día (hasta el tope que se defina) | `id_actividad`, `id_parte`, `orden`, `codigo` (FK al maestro), `avance_dia`, `unidad_avance`, `observacion` |
| `tppd_enap_hh` | Horas por persona y actividad | `id_actividad`, `id_persona`, `horas` (>= 0). Única por (`id_actividad`, `id_persona`) |
| `tppd_enap_recurso` | Equipos, herramientas y materiales del día | `id_recurso`, `id_parte`, `tipo` (`EQUIPO` o `MATERIAL`), `nombre`, `unidad`, `cantidad` |
| `tppd_enap_foto` | Fotografías con metadatos | `id_foto`, `id_parte`, `id_actividad` (opcional), `id_archivo`, `tomada_en` (con segundos), `latitud`, `longitud`, `precision_m`, `comentario` (obligatorio), `uuid_cliente` |

Notas:
- `uuid_cliente` permite que la segunda entrega (sin conexión) reenvíe sin duplicar.
- El código de actividad se escribe sin guion, igual que en el Excel (`CCFF001`).
- Los totales de HH se calculan al guardar y se validan en el backend.
- La firma usa el mismo patrón FES actual: se guarda en `approval_exec`, junto con la huella SHA-256 del contenido.

## 4. Validaciones del backend
- Una persona no puede superar la jornada en HH (rojo: bloquea la firma).
- Actividad sin código bloquea la firma.
- Foto sin comentario bloquea la firma.
- Una persona con HH libres o una actividad sin personal da aviso (ámbar), no bloquea.
- Un parte firmado no se edita.

## 5. Decisiones que necesito de ti
1. **Proyecto:** ¿el ENAP Hualpén - San Fernando es el proyecto 10 (SON-12) o hay que crear uno nuevo? Si no existe, ¿cómo se llama y con qué código?
2. **Diseño de tablas:** ¿apruebas la propuesta con prefijo `tppd_enap_` y tablas propias?
3. **Tope de actividades** (10 u 11), **jornada en HH** y **unidad de avance**: sigo con los valores del Excel (tope 10, jornada 8 HH, unidad por definir) mientras Nicolás responde.
4. **RUT en la dotación:** ¿se registra o solo nombre y cargo, como en el Excel?
