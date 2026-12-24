# 🏛️ CONSTITUCIÓN: METODOLOGÍA SPEC-DRIVEN (TERRACON-PWA)

**Misión:** Garantizar que la documentación técnica sea la Verdad Única (SSoT) y permita la reconstrucción total de los módulos sin ambigüedades.

## 1. PRINCIPIOS FUNDAMENTALES
- **Prohibición de la Síntesis:** Está terminantemente prohibido usar puntos suspensivos (`...`), resúmenes o comentarios de "relleno". Si una estructura tiene 100 preguntas, se listan las 100 preguntas.
- **Grado de Restauración:** Una especificación es válida **SOLO SI** permite reconstruir el código fuente desde cero basándose únicamente en el documento.
- **Inmutabilidad del Formulario:** No se modifica la lógica de negocio ni la estructura de los formularios sin actualizar previamente el plano técnico.
- **Prioridad Técnica sobre Estética:** Aunque la estética es LEANGLOBAL (Industrial/Premium), la integridad del dato y su persistencia son la prioridad número uno.

## 2. ESTRUCTURA OBLIGATORIA DE UNA SPEC
Toda especificación de módulo debe contener:
1.  **Modelo de Datos Reactivo Literal:** El objeto JSON/JavaScript íntegro con todos sus campos.
2.  **Malla de Ponderación:** Explicación matemática exacta de cómo se llega al Score Final (promedios, pesos, penalizaciones).
3.  **Protocolo de Persistencia:** Definición de la estructura del payload que recibe la API.
4.  **Reglas de UI/UX:** Comportamiento de tabs, modales de selección y lógica de generación de PDFs.

## 3. FLUJO DE TRABAJO (AI PROTOCOL)
1.  **Lectura de Spec:** Antes de tocar una sola línea de código, el agente debe leer la spec correspondiente en `.antigravity/prompts/spec-driven/`.
2.  **Validación de Cambio:** Si el cambio solicitado por el usuario diverge de la spec, el agente debe advertirlo.
3.  **Actualización Dual:** Todo cambio aprobado debe reflejarse primero en la Spec y luego en el Código. Nunca al revés.
4.  **Resiliencia de ID:** En cada operación de guardado, se debe asegurar la captura del ID retornado por el backend para prevenir duplicados.

## 4. ESTÁNDAR VISUAL LEANGLOBAL
- **Paleta:** Zinc, Slate, Emerald para éxitos, Rose para errores, Amber para advertencias.
- **Densidad:** Información compacta, apta para entornos industriales y tablets en terreno.
- **Feedback:** Gráficos Highcharts y barras de progreso con gradientes dinámicos.

---
**RECUERDA:** Un resumen es un error. Un detalle omitido es un fallo de seguridad. La especificación ES el producto.
