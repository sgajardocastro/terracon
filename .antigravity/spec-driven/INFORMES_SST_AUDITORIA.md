# 📄 SPEC: MÓDULO DE INFORMES (SST Y AUDITORÍA LEGAL)

Esta especificación rige el funcionamiento, estructura de datos y persistencia de los Informes Mensuales SST y Auditoría Legal SST, reemplazando cualquier referencia a plantillas de encuesta en terreno.

## 1. MODELO DE DATOS REACTIVO LITERAL (JSON)

### 1.1 Informe Mensual SST (`informeSSTData`)
Estructura íntegra que se almacena en la columna `data_json` de la tabla de persistencia.

```json
{
  "id_informe": "uuid-v4",
  "id_proyecto": 12,
  "periodo": "Abril 2026",
  "tipo_informe": "SST",
  "estado": "borrador",
  "url_pdf": null,
  "antecedentes": {
    "administrador": "Juan Pérez",
    "experto_asesor": "Carlos Ruiz",
    "hh_mes": 15000,
    "dotacion_promedio": 45
  },
  "indices_accidentabilidad": {
    "IF_periodo": 0.0,
    "IG_periodo": 0.0,
    "Tasa_acc_periodo": 0.0,
    "dias_perdidos": 0
  },
  "metricas_cumplimiento": [
    { "nombre": "Inspecciones", "cargo": "Supervisor", "evaluacion": 90, "promedio": 85, "cumplimiento": 95 }
  ],
  "actividades_preventivas": [
    { "descripcion": "Charla Integral", "programadas": 4, "ejecutadas": 4, "cumplimiento": 100 }
  ]
}
```

### 1.2 Auditoría Legal SST (`auditoriaData`)
```json
{
  "id_informe": "uuid-v4",
  "id_proyecto": 12,
  "periodo": "Abril 2026",
  "tipo_informe": "AUDITORIA",
  "estado": "borrador",
  "url_pdf": null,
  "fecha_auditoria": "2026-04-15",
  "auditor": "Empresa Externa S.A.",
  "cumplimiento_general": 92.5,
  "puntos_evaluados": [
    { "id_punto": "1.1", "descripcion": "Reglamento Interno", "cumple": true, "observacion": "" },
    { "id_punto": "1.2", "descripcion": "Comité Paritario", "cumple": false, "observacion": "Falta acta mes anterior" }
  ]
}
```

## 2. MALLA DE PONDERACIÓN

### 2.1 SST (Estadística Mensual)
El informe SST no evalúa un puntaje de auditoría, sino que calcula los Índices de Seguridad basados en las variables de entrada:
- **IF (Índice de Frecuencia):** `(N° de Accidentes con Tiempo Perdido * 1.000.000) / Horas Hombre Trabajadas (hh_mes)`.
- **IG (Índice de Gravedad):** `(Días Perdidos Totales * 1.000.000) / Horas Hombre Trabajadas (hh_mes)`.
- **Cumplimiento de Actividades (%):** `(Actividades Ejecutadas / Actividades Programadas) * 100`.

### 2.2 Auditoría Legal SST
El porcentaje de cumplimiento final (`cumplimiento_general`) se calcula dinámicamente en el front-end:
- **Fórmula:** `(Total de Puntos 'cumple' / Total de Puntos Evaluados) * 100`.
- Se omiten los puntos marcados explícitamente como `N/A`.

## 3. PROTOCOLO DE PERSISTENCIA Y FLUJO DE DATOS

1. **Tabla Destino:** Toda la data se persiste en PostgreSQL (`sch_leansurvey_qa.tr_informes`).
2. **Payload API (POST `/api/informes/actualizar`):**
   ```json
   {
     "estado": "TERMINADO",
     "fecha_finalizacion": "2026-04-30T23:59:59Z",
     "data_json": { ...objeto reactivo literal... }
   }
   ```
3. **Generación de Evidencia (PDF):**
   - Al hacer click en "Generar PDF y Firmar", el FE envía el layout HTML renderizado al endpoint genérico `/api/informes/generate-pdf-html/:id_informe`.
   - El BE guarda el PDF en `/u05/LeanDocs/<tipo>_informes/`.
   - Se actualiza la columna `url_pdf` en la BD.

## 4. REGLAS DE UI/UX (INTEGRACIÓN)

1. **Pestaña de Verificación (`VerificationTab.vue`):**
   - **ELIMINACIÓN DE VÍNCULO ERRÓNEO:** Se debe eliminar la inyección de los `informesTemplateIds` (IDs 102, 106, 144, 107, 180) de la sección "2. SECCIÓN: Informes". Esos templates de encuesta ya no se usan para Informes.
   - **NUEVA VINCULACIÓN:** La sección "Informes" en la pestaña de Verificación debe iterar sobre la misma estructura de periodos usada en `FileExplorer.vue`.
   - Al hacer click sobre "Informe Mensual SST" o "Auditoría Legal SST", se debe abrir directamente el componente Vue correspondiente (`FormularioEstadisticaMensual.vue` o `FormularioAuditoriaLegal.vue`) inyectando el `id_proyecto` y `periodo`, permitiendo su edición o revisión.

2. **Bloqueo Visual:**
   - Si `estado === 'TERMINADO'`, todos los inputs, textareas y selects dentro de `FormularioEstadisticaMensual` y `FormularioAuditoriaLegal` deben tener `:disabled="true"`.
   - La barra de navegación debe mostrar el candado `mdi-lock` y el badge gris oscuro ("Cerrado").
