# PROMPT MAESTRO: RECONSTRUCCIÓN Y ESTANDARIZACIÓN ABSOLUTA DE TEMPLATES IRL (INDUCCIÓN DE RIESGOS LABORALES POR CARGO) - TERRACON PWA
## 1. OBJETIVO Y CONTEXTO DE NEGOCIO
Se requiere rehacer y estandarizar completamente el módulo de **Inducción de Riesgos Laborales por Cargo (IRL)** para la PWA Terracon. El sistema actual presenta errores de codificación de caracteres, falta de estandarización visual en los visores HTML, y estructuras JSON inconsistentes.
El flujo completo comprende:
1. **Saneamiento y formateo de documentos HTML de cargo y complementarios** (Diseño Premium V12).
2. **Carga física de archivos a la API REST** para obtener IDs únicos (`id_doc`).
3. **Generación del esquema JSON (3 Segmentos)** para cada uno de los 13 cargos respetando su matriz documental.
4. **Actualización masiva en Base de Datos SQL** (`tsrv_templates.body_seed`).
---
## 2. UBICACIÓN EXACTA DE ARCHIVOS Y RECURSOS EN DISCO
Todos los recursos se encuentran localizados en la estructura del proyecto local `Gestión de Templates`:
* 📂 **Directorio Raíz IRL**:
  `d:\SGajardo\Google Drive\Antigravity\Gestión de Templates\IRL`
* 📄 **Matriz de Aplicación Documental (JSON)**:
  `d:\SGajardo\Google Drive\Antigravity\Gestión de Templates\IRL\matriz_aplicacion.json`
* 📊 **Matriz de Aplicación Documental (Excel)**:
  `d:\SGajardo\Google Drive\Antigravity\Gestión de Templates\IRL\Matriz de Aplicación Documental.xlsx`
* 🌐 **Documentos HTML de Inducción por Cargo (13 Archivos)**:
  `d:\SGajardo\Google Drive\Antigravity\Gestión de Templates\IRL\IRL Tercera Iteración\IRL\IRL`
* 📑 **Documentos HTML Complementarios (31 Archivos)**:
  `d:\SGajardo\Google Drive\Antigravity\Gestión de Templates\IRL\IRL Tercera Iteración\Documentos Complementarios`
* 🛠️ **Script PowerShell de Generación Actual**:
  `d:\SGajardo\Google Drive\Antigravity\Gestión de Templates\IRL\generate_irl_templates.ps1`
* 📘 **Guía de Operación y Saneamiento Premium**:
  `d:\SGajardo\Google Drive\Antigravity\Gestión de Templates\IRL\GUIA_OPERACION_IRL_PREMIUM.md`
* 📁 **Carpeta de Salida de Plantillas V3 (JSON Generados)**:
  `d:\SGajardo\Google Drive\Antigravity\Gestión de Templates\IRL\Plantillas_Generadas_V3`
---
## 3. MATRIZ DE APLICACIÓN DOCUMENTAL POR CARGO (DOCUMENTOS COMPLEMENTARIOS SECTORIZADOS)
Cada uno de los 13 cargos debe incluir en su **Segmento III (Documentación Complementaria)** la lista exacta de documentos que se especifica a continuación:
### 🏢 GRUPO A: CARGOS ADMINISTRATIVOS DE OFICINA
Cargos incluidos:
- **Gerente de Proyectos** `(TPI-PRR-IRL-002)`
- **Jefe de Proyectos** `(TPI-PRR-IRL-003)`
- **Encargado de Estudio y Evaluación de Proyectos** `(TPI-PRR-IRL-004)`
- **Encargado de Control y Gestión de Proyectos** `(TPI-PRR-IRL-005)`
**Documentos Complementarios Requeridos (8 documentos)**:
1. Plan de Emergencias
2. Política SGI
3. Riesgos Psicosociales
4. Riesgos TMERT
5. RIOHS
6. Capacitación Procedimiento Acc
7. Capacitación Procedimiento EPP
8. Capacitación Procedimiento IPER
---
### 💻 GRUPO B: ADMINISTRADOR
Cargo incluido:
- **Administrador** `(TPI-PRR-IRL-013)`
**Documentos Complementarios Requeridos (12 documentos)**:
1. Plan de Emergencias
2. Política SGI
3. Riesgos Psicosociales
4. Riesgos RUV
5. Riesgos TMERT
6. RIOHS
7. Capacitación Procedimiento Acc
8. Capacitación Procedimiento EPP
9. Capacitación Procedimiento IPER
10. Capacitación Procedimiento RUV
11. Control de Cambio
12. Difusión Matriz IPER
---
### 👷 GRUPO C: CARGOS OPERATIVOS Y TERRENO
Cargos incluidos:
- **Supervisor Terracon / Terreno** `(TPI-PRR-IRL-001)`
- **Maestro de Primera** `(TPI-PRR-IRL-006)`
- **Maestro de Segunda** `(TPI-PRR-IRL-007)`
- **Inspector de Terreno** `(TPI-PRR-IRL-008)`
- **Soldador** `(TPI-PRR-IRL-009)`
- **Operador de Maquinaria** `(TPI-PRR-IRL-010)`
- **Conductor** `(TPI-PRR-IRL-011)`
- **Prevencionista / Prevención de Riesgos** `(TPI-PRR-IRL-012)`
**Documentos Complementarios Requeridos (23 documentos)**:
1. Plan de Emergencias
2. Política SGI
3. Riesgos MMC
4. Riesgos Psicosociales
5. Riesgos Ruido
6. Riesgos RUV
7. Riesgos Sílice
8. Riesgos TMERT
9. Riesgos Vibraciones
10. RIOHS
11. Capacitación Procedimiento Acc
12. Capacitación Procedimiento EPP
13. Capacitación Procedimiento MMC
14. Capacitación Procedimiento 3
15. Capacitación Procedimiento AST
16. Capacitación Procedimiento Equi
17. Capacitación Procedimiento Inv
18. Capacitación Procedimiento IPER
19. Capacitación Procedimiento RUV
20. Capacitación Procedimiento Vibr
21. Capacitación Procedimiento
22. Control de Cambio
23. Difusión Matriz IPER
---
## 4. ESQUEMA TÉCNICO DEL TEMPLATE JSON (ESTRUCURA EN 3 SEGMENTOS)
Cada plantilla JSON debe contener la propiedad raíz `"segmentos"` con 3 segmentos strictly:
```json
{
  "segmentos": [
    {
      "label": "I. GESTION DE ELEMENTOS DE PROTECCION PERSONAL",
      "posicion": 1,
      "touch": true,
      "collapsible": false,
      "attributes": [
        /* 7 ítems de EPP tipo comboBox (SI, NO, NA) */
      ]
    },
    {
      "label": "II. INDUCCION, REGLAMENTO Y LOGISTICA (IRL) DEL CARGO",
      "posicion": 2,
      "touch": true,
      "collapsible": false,
      "attributes": [
        /* 1 ítem tipo verDoc con el id_doc del HTML del cargo específico */
      ]
    },
    {
      "label": "III. DOCUMENTACION COMPLEMENTARIA",
      "posicion": 3,
      "touch": true,
      "collapsible": false,
      "attributes": [
        /* Lista de ítems tipo verDoc correspondientes a los documentos del cargo */
      ]
    }
  ]
}
```
Detalle de Atributos por Segmento:
Segmento I: EPP (7 preguntas obligatorias)
Atributos requeridos: Casco de Seguridad, Lentes de Seguridad, Calzado de Seguridad, Guantes, Chaleco Reflectante, Proteccion Auditiva, Proteccion Respiratoria.

Estructura de cada EPP:
```json
{
  "default": "",
  "label": "NOMBRE_EPP",
  "posicion": N,
  "type": "comboBox",
  "nullable": false,
  "values": {
    "quest": "NOMBRE_EPP",
    "selected": null,
    "options": [
      { "label": "SI", "value": "SI" },
      { "label": "NO", "value": "NO" },
      { "label": "N/A", "value": "NA" }
    ]
  }
}
```
Segmento II: IRL del Cargo (verDoc)
Un único atributo apuntando al documento HTML renderizable del cargo cargado en la API:
```json
{
  "label": "IRL - Cargo Especifico (TPI-PRR-IRL-XXX)",
  "posicion": 1,
  "type": "verDoc",
  "id_doc": ID_NUMERICO_DEVUELTO_POR_API,
  "src": "",
  "nullable": false
}
```
Segmento III: Documentación Complementaria (verDoc)
Cada documento de la matriz según el cargo:
```json
{
  "label": "Nombre del Documento Complementario",
  "posicion": N,
  "type": "verDoc",
  "id_doc": ID_NUMERICO_COMPLEMENTARIO,
  "src": "",
  "nullable": false
}
```
5. ESTÁNDAR VISUAL Y SANEAMIENTO DE DOCUMENTOS HTML (FASE 1)
Los documentos HTML que corresponden a las inducciones de cada cargo deben cumplir con el diseño Premium V12:

Tipografía y Fuentes (Google Fonts):
Importar obligatoriamente: Montserrat (peso 600/700 para títulos) y Outfit (peso 400/500 para cuerpo).
Encabezado y Branding:
Caja contenedora superior (header-box) con el logo corporativo de Terracon centrado y estilizado.
Tablas Responsivas (.irl-table):
Eliminar anchos fijos heredados de MS Word (width="...", style="width:...pt").
Aplicar clase CSS .irl-table con width: 100%, bordes limpios, padding de 8px-12px y comportamiento responsivo en móviles.
Codificación de Caracteres (CRÍTICO):
Guardar todos los archivos HTML en UTF-8 puro SIN BOM ([System.Text.Encoding]::UTF8 sin firmas byte 0xEF, 0xBB, 0xBF).
Meta tag explícito en HTML: <meta charset="UTF-8">.

6. CARGA DE ARCHIVOS A LA API REST (FASE 2)
Para publicar los documentos HTML y obtener sus id_doc:

Endpoint API (QA/DEV): POST https://servidor.leanglobal.cl/lean-services-qa/api/archivo/imagen
Parámetros Multipart/Form-Data:
file: Archivo .html (o .pdf si corresponde).
tipo_doc: "DOCUMENTO"
mimetype: "application/pdf" (Requerimiento histórico del visor PWA para renderizado).
path_doc: "/u05/LeanDocs/terracon"
Respuesta esperada: Objeto JSON devolviendo el identificador asignado id_doc.
Resultado de Fase 2: Guardar un mapa JSON documentos_ids.json asociando "NombreArchivo.html": id_doc.

7. ENSAMBLADO Y ACTUALIZACIÓN EN BASE DE DATOS (FASE 3)
Unir la información de matriz_aplicacion.json y documentos_ids.json.
Generar el JSON final estructurado para cada uno de los 13 cargos.
Actualizar la tabla de plantillas (tsrv_templates) inyectando el objeto generado en el campo body_seed:
```sql
UPDATE tsrv_templates 
SET body_seed = '{"segmentos":[...]}' 
WHERE id_template = ID_CORRESPONDIENTE_AL_CARGO;
```
Nota de Escapado SQL: Al insertar via script SQL, se deben escapar todas las comillas simples dentro del string JSON reemplazando ' por ''.

8. CHECKLIST DE CALIDAD Y PUNTOS DE CONTROL (GOTCHAS)
- Sin UTF-8 BOM: Verificar que Node.js no falle al parsear JSON con caracteres no imprimibles. En scripts Node usar .replace(/^\uFEFF/, '').
- Visibilidad de Bordes de Tablas: Garantizar que el selector CSS .irl-table td, .irl-table th contenga bordes visibles (border: 1px solid #e0e0e0).
- Posicionamiento Secuencial: Las posiciones dentro de attributes deben ser estrictamente numéricas y ascendentes (1, 2, 3...).
- Campos nulos habilitados: Todos los ítems verDoc deben llevar "nullable": false y "src": "".
