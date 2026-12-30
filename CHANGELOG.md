# Historial de Cambios (Changelog) - Terracon PWA & Web App

Todas las modificaciones, mejoras y correcciones realizadas en el sistema se registran en este documento durante el proceso de despliegue.

---

## [2026-12-30] - PWA v1.0.149 / Web v1.0.152
- **Ambiente:** DEV
- **Cambios:** B15 fix: auto-asignacion Relator en Paso Cierre Relator (usuariosOrdenados + deteccion cierre)


## [2026-12-30] - PWA v1.0.148 / Web v1.0.151
- **Ambiente:** DEV
- **Cambios:** B15: Flujo colectivo 2 pasos en Web CrearInspeccion.vue (Relator auto-asignado a cierre + equipo base opcional)


## [2026-12-29] - PWA v1.0.147 / Web v1.0.150
- **Ambiente:** DEV
- **Cambios:** Agregar boton Ir al Sistema (Terracon DEV) en barra superior de /validacion-seguridad


## [2026-12-29] - PWA v1.0.146 / Web v1.0.149
- **Ambiente:** DEV
- **Cambios:** Ocultar agrupador temporal Auxiliar en Pestana 1: 100% cumplimiento oficial (44/44 con PDF real)


## [2026-12-29] - PWA v1.0.145 / Web v1.0.148
- **Ambiente:** DEV
- **Cambios:** B14 Visual: Flujo completo Caso A (Enrolado) + Caso B (No enrolado con Correo Dark Mode OTP + Deep Link + Firma Tactil) en Pestana 4


## [2026-12-29] - PWA v1.0.144 / Web v1.0.147
- **Ambiente:** DEV
- **Cambios:** B14: OTP 6 digitos + Deep Link + Firma Combinada DT para no enrolados + limpieza maqueta A4 TriVista (42/42 PDFs reales)


## [2026-12-29] - PWA v1.0.143 / Web v1.0.146
- **Ambiente:** DEV
- **Cambios:** B13 Visual: Recorrido visual con pantallas moviles QR + 2 hojas PDF reales #7498 con zoom en FirmaColectivaDtTab


## [2026-12-29] - PWA v1.0.142 / Web v1.0.145
- **Ambiente:** DEV
- **Cambios:** B13: Firma Colectiva en Terreno con QR In-Situ (PWA + 4a pestana ejecutiva DT en Web)


## [2026-12-29] - PWA v1.0.141 / Web v1.0.144
- **Ambiente:** DEV
- **Cambios:** VisorTriVistaSurvey: Maqueta A4 real cuando no existe PDF ejecutado + exclusion de borradores vacios en backend DEV


## [2026-12-29] - PWA v1.0.140 / Web v1.0.143
- **Ambiente:** DEV
- **Cambios:** Portal Validacion Seguridad unificado (3 pestanas: Observaciones, Estructura Seguridad y Estandar DT 428) en /validacion-seguridad y Seguridad->Verificacion


## [2026-12-29] - PWA v1.0.139 / Web v1.0.142
- **Ambiente:** DEV
- **Cambios:** Opcion B: limpieza de 36 PDFs vacios y boton Ver Formato Tri-Vista en Validacion Seguridad


## [2026-12-29] - PWA v1.0.138 / Web v1.0.141
- **Ambiente:** DEV
- **Cambios:** Agrega explicacion funcional QR al byte y Muestra Interactiva Tri-Vista de formularios en informe Karina (validacion-seguridad)


## [2026-12-29] - PWA v1.0.137 / Web v1.0.140
- **Ambiente:** DEV
- **Cambios:** Unificacion QR en IRL/Colectiva y Verificador Publico PDF SHA-256 al byte (SPEC_VERIFICADOR_QR_INTEGRIDAD_PDF)


## [2026-12-29] - PWA v1.0.136 / Web v1.0.139
- **Ambiente:** DEV
- **Cambios:** Pestana Estandar DT Ord 428 con PDF oficial en validacion-seguridad y Visor Tri-Vista de Surveys en Mantenedores


## [2026-12-29] - PWA v1.0.135 / Web v1.0.138
- **Ambiente:** DEV
- **Cambios:** Fix ESLint no-empty y route guard Mis Documentos DT en PWA


## [2026-12-29] - PWA v1.0.134 / Web v1.0.137
- **Ambiente:** DEV
- **Cambios:** Fix route guard auth check para Mis Documentos DT en PWA


## [2026-12-29] - PWA v1.0.133 / Web v1.0.136
- **Ambiente:** DEV
- **Cambios:** Habilitacion Legal DT Ord. 428/2026, Mis Documentos, Portal Fiscalizacion DT y Ciclo Permanente IRL D.S. 44


## [2026-12-29] - PWA v1.0.132 / Web v1.0.135
- **Ambiente:** DEV
- **Cambios:** Cierre Capa 2: 56/57 PDFs reales unicos en DEV y denominador limpio en VerificationTab


## [2026-12-28] - PWA v1.0.131 / Web v1.0.134
- **Ambiente:** DEV
- **Cambios:** Fix URL PDF en CierreFirmas.vue usando BASE_API (elimina 404 en Cierre Docs. Colectivos)


## [2026-12-28] - PWA v1.0.130 / Web v1.0.133
- **Ambiente:** DEV
- **Cambios:** Fix getSpecialObs obsByDay en verSurveyPrint.vue (#172 y checklists semanales)


## [2026-12-28] - PWA v1.0.129 / Web v1.0.132
- **Ambiente:** DEV
- **Cambios:** Ola 2: Fix D5 flujo autonomo PWA Seguridad y D6/D8-D17 templates BD DEV


## [2026-12-28] - PWA v1.0.128 / Web v1.0.131
- **Ambiente:** QA
- **Cambios:** Dashboard ENAP v1: Curva S PPD, Track B Soldadura CCO y Protocolos informativos


## [2026-12-28] - PWA v1.0.127 / Web v1.0.130
- **Ambiente:** QA-ENAP
- **Cambios:** PPD ENAP v2: jornada 9 HH, paralelismo Civil/Piping y camisas PK


## [2026-12-28] - PWA v1.0.126 / Web v1.0.129
- **Ambiente:** DEV
- **Cambios:** Ola 1: Fix D1 informes-estados, D2 periodos personalizados, D3 tasas/dias SST, D4 auditoria dashboard


## [2026-12-28] - PWA v1.0.125 / Web v1.0.128
- **Ambiente:** DEV
- **Cambios:** Bloque 0: Saneamiento honesto VerificationTab sin fallback falso ni IDs cruzados en DEV


## [2026-12-28] - PWA v1.0.124 / Web v1.0.127
- **Ambiente:** DEV
- **Cambios:** Rediseño ejecutivo VerificationTab y portal publico validacion-seguridad en DEV


## [2026-12-28] - PWA v1.0.123 / Web v1.0.126
- **Ambiente:** DEV
- **Cambios:** Cierre integral Informes SST, Auditoria Legal, Dashboard, Checklists y Tablero Ejecutivo en DEV


## [2026-12-24] - PWA v1.0.122 / Web v1.0.125
- **Ambiente:** DEV
- **Cambios:** Implementacion Firma Colectiva DT e IRL DS 44 Doble Firma en DEV


## [2026-12-23] - PWA v1.0.122 / Web v1.0.124
- **Ambiente:** QA, DEV
- **Cambios:** B6.14: Optimización operación Conexión Metrogas con índice tcnx_operacion_idx, paginación server-side, lazy-load detalle y consultas históricas


## [2026-11-26] - PWA v1.0.121 / Web v1.0.123
- **Ambiente:** QA
- **Cambios:** Correlativos contrato Sonacol (Protocolos 173 y PPD 835), Fecha Ejecucion en PDF, 3 protocolos directos en PWA y auto-carga Dashboard Calidad


## [2026-11-20] - PWA v1.0.120 / Web v1.0.122
- **Ambiente:** QA-ENAP
- **Cambios:** PWA de validacion del PPD ENAP en ruta aparte (misma API de QA); no modifica pwa-terracon-qa


## [2026-11-19] - PWA v1.0.119 / Web v1.0.121
- **Ambiente:** QA, DEV
- **Cambios:** Restriccion RBAC de modificacion de estado de direccion en Conexion solo para CNX-TRC-ADMIN, CNX-TRC-GTE, CNX-TRC-PLAN y CNX-TRC-XADMIN


## [2026-11-19] - PWA v1.0.118 / Web v1.0.120
- **Ambiente:** QA, DEV
- **Cambios:** Trazabilidad y visor de historial de cambios de estado por direccion en Conexion y regla de proteccion de estado Asignado


## [2026-11-18] - PWA v1.0.117 / Web v1.0.119
- **Ambiente:** QA
- **Cambios:** Habilitacion de flujo autonomo id_flow_tmpl 12 para los 4 protocolos de Sonacol (10, 175, 176, 178) y filtrado de plantillas ENAP


## [2026-11-13] - PWA v1.0.116 / Web v1.0.118
- **Ambiente:** QA
- **Cambios:** Incorporacion de PK 046+000 y catalogo pksServidumbre en PPD2 Web/PWA y pre-carga automatica de contrato/flujo en protocolos autonomos


## [2026-11-04] - PWA v1.0.115 / Web v1.0.117
- **Ambiente:** QA, DEV
- **Cambios:** PWA Conexion: mostrar nombre del tecnico y orden Metrogas real en tarjeta, visibilidad de asignaciones para supervisor CNX-TRC-SUP (jocastillo) y conexion de modulo de videos en FotoCapture/FotoCaptureConexion


## [2026-10-20] - PWA v1.0.114 / Web v1.0.116
- **Ambiente:** QA
- **Cambios:** UX PWA: unificacion de protocolos asignados y firmas pendientes en bandeja principal


## [2026-10-20] - PWA v1.0.113 / Web v1.0.115
- **Ambiente:** QA
- **Cambios:** Mejoras UX: recargar tabla, eliminacion Consulta sidebar y proteccion de sesion calidad


## [2026-10-20] - PWA v1.0.112 / Web v1.0.114
- **Ambiente:** QA
- **Cambios:** Correccion detector firma colectiva en visor PDF verSurveyPrint


## [2026-10-20] - PWA v1.0.111 / Web v1.0.113
- **Ambiente:** QA
- **Cambios:** Ajuste diálogo asignación monopaso por cargo y unificación ejecutor


## [2026-10-20] - PWA v1.0.110 / Web v1.0.112
- **Ambiente:** QA
- **Cambios:** Nombre de protocolo con codigo segun planilla oficial


## [2026-10-20] - PWA v1.0.109 / Web v1.0.111
- **Ambiente:** QA
- **Cambios:** Filtrado de templates por proyecto segun json_field de BD


## [2026-10-20] - PWA v1.0.108 / Web v1.0.110
- **Ambiente:** QA
- **Cambios:** Cascada Cliente Proyecto Protocolo en CrearInspeccion


## [2026-10-19] - PWA v1.0.107 / Web v1.0.109
- **Ambiente:** QA
- **Cambios:** Correccion anchos de columna en matrizCheck verSurveyPrint


## [2026-10-15] - PWA v1.0.106 / Web v1.0.108
- **Ambiente:** QA
- **Cambios:** Fix observaciones Carolina Labrana: logo corporativo PPD, filtro RBAC biblioteca y firmas por contrato


## [2026-10-14] - PWA v1.0.105 / Web v1.0.107
- **Ambiente:** QA
- **Cambios:** Agregar entrada de PDFs PPD separados por mes en Biblioteca Sonacol Mantencion de Servidumbre


## [2026-10-14] - PWA v1.0.104 / Web v1.0.106
- **Ambiente:** QA
- **Cambios:** Fix Dashboard Sonacol Servidumbre barChartData iterable y sincronizacion con ppd resumen


## [2026-10-14] - PWA v1.0.103 / Web v1.0.105
- **Ambiente:** QA, DEV
- **Cambios:** Agregar KPIs V2 con vista mixta y deduplicar KPIs V1 por IC único


## [2026-10-14] - PWA v1.0.102 / Web v1.0.104
- **Ambiente:** QA, DEV
- **Cambios:** Ajustar ventana de búsqueda por defecto a 2 días en Planificación Conexión


## [2026-10-13] - PWA v1.0.101 / Web v1.0.103
- **Ambiente:** QA
- **Cambios:** feat: Implementacion completa de los 5 protocolos de calidad ENAP (Resistividad, Espesor, Rugosidad, pH, Proteccion Catodica)


## [2026-10-09] - PWA v1.0.100 / Web v1.0.102
- **Ambiente:** QA
- **Cambios:** feat: Implementacion de 4 protocolos de terreno ENAP (Calicatas, Excavacion, Revestimiento, IIFF)


## [2026-10-08] - PWA v1.0.99 / Web v1.0.101
- **Ambiente:** QA
- **Cambios:** B6.8: Correccion integral exportacion excel todas las hojas (eager tabs, fallback cargas, ventana trimestral y soporte artefactos string)


## [2026-10-07] - PWA v1.0.98 / Web v1.0.100
- **Ambiente:** QA
- **Cambios:** Apertura de columnas de artefactos comodato y conversion en exportacion Excel de Asignaciones


## [2026-10-07] - PWA v1.0.97 / Web v1.0.99
- **Ambiente:** QA
- **Cambios:** Sincronizar cruce de reclamos y rendimiento de tecnicos en KPIs


## [2026-10-07] - PWA v1.0.96 / Web v1.0.98
- **Ambiente:** QA
- **Cambios:** Reemplazo de tab Conexion por KPIs y correccion de persistencia de estados en Web y PWA


## [2026-10-03] - PWA v1.0.95 / Web v1.0.97
- **Ambiente:** QA
- **Cambios:** Fix disponibilidad PK 020+000 y alias oleoducto QCC en PPD2


## [2026-09-16] - PWA v1.0.94 / Web v1.0.96
- **Ambiente:** DEV
- **Cambios:** Conexion: Incluir personal Maria Duarte, orden planilla, cargo Tecnico en Conversion, dar de baja y empresa contratista


## [2026-09-16] - PWA v1.0.93 / Web v1.0.95
- **Ambiente:** QA
- **Cambios:** Conexion: Incluir personal Maria Duarte, orden planilla, cargo Tecnico en Conversion, dar de baja y empresa contratista


## [2026-09-15] - PWA v1.0.92 / Web v1.0.94
- **Ambiente:** DEV
- **Cambios:** Soporte de empresa en mantenedor usuarios


## [2026-09-15] - PWA v1.0.91 / Web v1.0.93
- **Ambiente:** QA
- **Cambios:** Soporte de empresa en mantenedor usuarios


## [2026-09-09] - PWA v1.0.90 / Web v1.0.92
- **Ambiente:** QA
- **Cambios:** Fix visualizacion equipos moviles sin filtro restrictivo de fechas


## [2026-09-09] - PWA v1.0.89 / Web v1.0.91
- **Ambiente:** QA
- **Cambios:** Restauracion catalogo servicios conexion y blindaje defensivo documentos


## [2026-09-07] - PWA v1.0.88 / Web v1.0.90
- **Ambiente:** QA, DEV
- **Cambios:** Alineacion de creacion y enrolamiento de usuarios con id_cargo


## [2026-09-07] - PWA v1.0.87 / Web v1.0.89
- **Ambiente:** QA, DEV
- **Cambios:** Alineación de creación y enrolamiento de usuarios con id_cargo


## [2026-09-04] - PWA v1.0.86 / Web v1.0.88
- **Ambiente:** QA
- **Cambios:** Corrección de guardado y sincronización POST en PPD2


## [2026-09-04] - PWA v1.0.85 / Web v1.0.87
- **Ambiente:** QA
- **Cambios:** Mejoras de flujos por cargo, asignacion Control de Gestion y selector PPD2 en PWA


## [2026-09-04] - PWA v1.0.84 / Web v1.0.86
- **Ambiente:** QA
- **Cambios:** Habilitar catalogo tsec_cargos en modal Editar Usuario


## [2026-09-03] - PWA v1.0.83 / Web v1.0.85
- **Ambiente:** DEV
- **Cambios:** Homologacion Web App Conexion fallback V3


## [2026-09-03] - PWA v1.0.82 / Web v1.0.84
- **Ambiente:** QA
- **Cambios:** Correccion fallback V3 en CrearInspeccionConexion y ResumenCarga


## [2026-09-03] - PWA v1.0.81 / Web v1.0.83
- **Ambiente:** QA
- **Cambios:** Fix selector proyectos cabecera dashboard calidad


## [2026-09-03] - PWA v1.0.80 / Web v1.0.82
- **Ambiente:** QA
- **Cambios:** Habilitada firma in-situ FES en ejecucion de surveys PWA


## [2026-09-02] - PWA v1.0.79 / Web v1.0.81
- **Ambiente:** QA
- **Cambios:** Filtrar ejecutores por cargo y resolver pasos de flujo en asignacion completa


## [2026-09-02] - PWA v1.0.78 / Web v1.0.80
- **Ambiente:** QA, DEV
- **Cambios:** Unificacion de tsec_cargos como catalogo maestro dinamico


## [2026-09-01] - PWA v1.0.77 / Web v1.0.79
- **Ambiente:** QA
- **Cambios:** Sanitizacion de usuario ejecutor por cargo en asignacion completa


## [2026-09-01] - PWA v1.0.76 / Web v1.0.78
- **Ambiente:** QA
- **Cambios:** Soporte dinamico de ejecutor por cargo en asignacion completa


## [2026-08-31] - PWA v1.0.75 / Web v1.0.77
- **Ambiente:** QA, DEV
- **Cambios:** Despliegue integral PPD 2.0 y actualizaciones generales QA y DEV


## [2026-08-28] - PWA v1.0.74 / Web v1.0.76
- **Ambiente:** QA
- **Cambios:** Filtro de clientes operacionales en CrearInspeccion


## [2026-08-14] - PWA v1.0.73 / Web v1.0.75
- **Ambiente:** DEV
- **Cambios:** Exclusión de tabla PPD en dashboard y retiro de PPD del menú lateral


## [2026-08-14] - PWA v1.0.72 / Web v1.0.74
- **Ambiente:** QA
- **Cambios:** Exclusión de tabla PPD en dashboard y retiro de PPD del menú lateral


## [2026-08-14] - PWA v1.0.71 / Web v1.0.73
- **Ambiente:** QA
- **Cambios:** Rediseño UX/UI PPD 2.0: Tira de jornadas inteligentes, Hub del Día, modo enfoque y reapertura atómica


## [2026-08-11] - PWA v1.0.70 / Web v1.0.72
- **Ambiente:** QA
- **Cambios:** Despliegue verSurveyPrint con plantilla Calicata A4


## [2026-08-11] - PWA v1.0.69 / Web v1.0.71
- **Ambiente:** QA
- **Cambios:** Despliegue verSurveyPrint con plantilla Calicata A4


## [2026-08-11] - PWA v1.0.68 / Web v1.0.70
- **Ambiente:** QA
- **Cambios:** Despliegue verSurveyPrint con plantilla Calicata A4


## [2026-08-10] - PWA v1.0.67 / Web v1.0.69
- **Ambiente:** QA
- **Cambios:** Sincronizacion oficial: integracion de modulo de videos de conexion, galeria media, visor de documentos y capacitaciones IRL


## [2026-07-30] - PWA v1.0.66 / Web v1.0.68
- **Ambiente:** DEV
- **Cambios:** Homologación DEV desde QA


## [2026-07-30] - PWA v1.0.65 / Web v1.0.67
- **Ambiente:** QA
- **Cambios:** Corrección código oleoducto SFM, soporte múltiples actividades por partida en PPD2 y fix subtítulo tareas Otros


## [2026-07-29] - PWA v1.0.64 / Web v1.0.66
- **Ambiente:** QA
- **Cambios:** fix(conexion): allow technician execution when survey has no children (v1.0.65)


## [2026-07-23] - PWA v1.0.63 / Web v1.0.63
- **Ambiente:** DEV
- **Cambios:** Implementado visualizador de fotos y buscador en reclamos


## [2026-07-23] - PWA v1.0.62 / Web v1.0.62
- **Ambiente:** QA
- **Cambios:** Implementado visualizador de fotos y buscador en reclamos


## [2026-07-22] - PWA v1.0.61 / Web v1.0.61
- **Ambiente:** DEV
- **Cambios:** Edicion de reclamos por rol y visibilidad PWA


## [2026-07-21] - PWA v1.0.60 / Web v1.0.60
- **Ambiente:** DEV
- **Cambios:** Fix: Corrección de fecha en tabla resumen de Equipos Móviles (Web)


## [2026-07-21] - PWA v2.0.88 / Web v1.0.60
- **Ambiente:** QA
- **Cambios:** Fix: Corrección de fecha en tabla resumen de Equipos Móviles (Web)


## [2026-07-21] - PWA v2.0.87 / Web v1.0.59
- **Ambiente:** QA
- **Cambios:** Fix EquiposMoviles list filtering and add PDF document support


## [2026-07-21] - PWA v2.0.86 / Web v1.0.58
- **Ambiente:** DEV
- **Cambios:** Fix EquiposMoviles list filtering and add PDF document support


## [2026-07-21] - PWA v2.0.84 / Web v1.0.57
- **Ambiente:** QA
- **Cambios:** Fix loop en seleccion PPD y ajuste de visualizacion de pk/oleoductos


## [2026-07-21] - PWA v2.0.83 / Web v1.0.56
- **Ambiente:** DEV
- **Cambios:** Fix loop en seleccion PPD y ajuste de visualizacion de pk/oleoductos


## [2026-07-15] - PWA v2.0.81 / Web v1.0.55
- **Ambiente:** QA
- **Cambios:** Filtros de fecha en asignaciones y correccion de roles en PWA


## [2026-07-14] - PWA v2.0.80 / Web v1.0.54
- **Ambiente:** QA
- **Cambios:** Corrige bug en Conexión Metrogas: Omitido el filtro de fecha restrictivo para listar los Equipos Móviles


## [2026-07-14] - PWA v2.0.79 / Web v1.0.53
- **Ambiente:** DEV
- **Cambios:** Corrige bug en Conexión Metrogas: Omitido el filtro de fecha restrictivo para listar los Equipos Móviles


## [2026-07-08] - PWA v2.0.78 / Web v1.0.52
- **Ambiente:** QA
- **Cambios:** --web-only


## [2026-07-08] - PWA v2.0.77 / Web v1.0.51
- **Ambiente:** DEV
- **Cambios:** --web-only


## [2026-07-08] - PWA v2.0.76 / Web v1.0.50
- **Ambiente:** DEV
- **Cambios:** --web-only


## [2026-07-08] - PWA v2.0.75 / Web v1.0.49
- **Ambiente:** QA
- **Cambios:** --web-only


## [2026-07-08] - PWA v2.0.74 / Web v1.0.48
- **Ambiente:** QA
- **Cambios:** --web-only


## [2026-07-07] - PWA v2.0.73 / Web v1.0.47
- **Ambiente:** QA
- **Cambios:** --web-only


## [2026-07-07] - PWA v2.0.72 / Web v1.0.46
- **Ambiente:** QA
- **Cambios:** --web-only


## [2026-07-07] - PWA v2.0.71 / Web v1.0.45
- **Ambiente:** QA
- **Cambios:** --web-only


## [2026-07-07] - PWA v2.0.70 / Web v1.0.44
- **Ambiente:** QA
- **Cambios:** --web-only


## [2026-07-03] - PWA v2.0.69 / Web v1.0.43
- **Ambiente:** QA
- **Cambios:** Actualizacion de evidencia en json observaciones


## [2026-07-03] - PWA v2.0.68 / Web v1.0.42
- **Ambiente:** QA
- **Cambios:** Migracion de observaciones a base de datos


## [2026-07-03] - PWA v2.0.67 / Web v1.0.41
- **Ambiente:** QA
- **Cambios:** Buster de cache al cargar JSON de observaciones


## [2026-07-03] - PWA v2.0.66 / Web v1.0.40
- **Ambiente:** QA
- **Cambios:** Ajustar anchos de columnas en PDF a proporcion 1,3,2,2,3


## [2026-07-02] - PWA v2.0.65 / Web v1.0.39
- **Ambiente:** DEV
- **Cambios:** Aislar bypass de roles por modulo, resolver rolesNames en login y limpiar localStorage


## [2026-07-02] - PWA v2.0.64 / Web v1.0.38
- **Ambiente:** QA
- **Cambios:** Roles resueltos en tiempo real en Seguimiento


## [2026-07-02] - PWA v2.0.63 / Web v1.0.37
- **Ambiente:** QA
- **Cambios:** Agregar rol APRB a bypass y corregir mapeo de rolesNames en login


## [2026-07-02] - PWA v2.0.62 / Web v1.0.36
- **Ambiente:** QA
- **Cambios:** Aislar bypass de roles por modulo y limpiar localStorage completo en logout


## [2026-07-02] - PWA v2.0.61 / Web v1.0.35
- **Ambiente:** QA
- **Cambios:** Corregir bypass de roles para seleccion de proyectos en dashboards


## [2026-07-02] - PWA v2.0.60 / Web v1.0.34
- **Ambiente:** QA
- **Cambios:** Corregir bypass de roles para seleccion de proyectos en dashboards


## [2026-07-02] - PWA v2.0.59 / Web v1.0.33
- **Ambiente:** QA
- **Cambios:** Restringir acceso y redireccion para usuarios conexion


## [2026-07-02] - PWA v2.0.57 / Web v1.0.32
- **Ambiente:** QA
- **Cambios:** Corregir reactividad en prefijo de matriz check


## [2026-07-02] - PWA v2.0.56 / Web v1.0.31
- **Ambiente:** QA
- **Cambios:** Corregir numeracion en matriz check de PWA


## [2026-07-02] - PWA v2.0.55 / Web v1.0.30
- **Ambiente:** QA
- **Cambios:** Carga dinamica de excel_observations.json


## [2026-07-02] - PWA v2.0.54 / Web v1.0.29
- **Ambiente:** QA
- **Cambios:** Carga dinamica de excel_observations.json


## [2026-07-02] - PWA v2.0.53 / Web v1.0.28
- **Ambiente:** QA
- **Cambios:** Actualizar evidencia caso 143


## [2026-07-02] - PWA v2.0.52 / Web v1.0.27
- **Ambiente:** QA
- **Cambios:** Actualización de trazabilidad


## [2026-07-01] - PWA v2.0.51 / Web v1.0.26
- **Ambiente:** QA
- **Cambios:** Ajuste: Ocultar texto Ambiente QA en cabecera


## [2026-07-01] - PWA v2.0.50 / Web v1.0.25
- **Ambiente:** QA
- **Cambios:** Ajuste: Hacer dinamico el numero de version en Header desde package.json


## [2026-07-01] - PWA v2.0.49 / Web v1.0.24
- **Ambiente:** DEV
- **Cambios:** Ajuste: Hacer dinamico el numero de version en Header desde package.json


## [2026-07-01] - PWA v2.0.48 / Web v1.0.23
- **Ambiente:** QA
- **Cambios:** Ajuste: Inicializar Dashboard de Seguimiento en Sonacol/Servidumbre y corrección de carga en Setup de Proyectos



## [2026-07-01] - PWA v2.0.47 / Web v1.0.22
- **Ambiente:** DEV
- **Cambios:** Ajuste: Inicializar Dashboard de Seguimiento en Sonacol/Servidumbre y corrección de carga en Setup de Proyectos



## [2026-07-01] - PWA v2.0.46 / Web v1.0.21
- **Ambiente:** QA
- **Cambios:** Despliegue a QA con respaldos automatizados y plan de rollback integrado


## [2026-07-01] - PWA v2.0.45 / Web v1.0.20
- **Ambiente:** DEV
- **Cambios:** Primera prueba de versionamiento con Changelog automático

