<template>
  <div class="print-page">
    <!-- ✅ CABECERA FIJA ARRIBA -->
    <div class="fixed-header">
      <div class="logo">
        <img
          v-if="imagenEmpresaTerracon"
          :src="`${API_BASE_URL}/archivo/terracon/${imagenEmpresaTerracon}`"
          alt="Logo Terracon"
        >
      </div>
      <div class="report-title">
        <h1>{{ surveyDetailStore.surveyDetail[0]?.desc_template_srv ?? '' }}</h1>
      </div>
      <div class="logo">
        <img
          v-if="imagenEmpresa"
          :src="`${API_BASE_URL}/archivo/terracon/${imagenEmpresa}`"
          alt="Logo Empresa"
        >
      </div>
    </div>

    <!-- ✅ CONTENIDO -->
    <div class="content">
      <!-- INFO GENERAL: dos tablas lado a lado -->
      <!-- TÍTULO ÚNICO -->
      <h2 class="info-title">
        Datos Generales del Protocolo
      </h2>

      <!-- DOS TABLAS LADO A LADO -->
      <div class="info-row">
        <div class="info-block">
          <table class="info-table">
            <tr>
              <td><strong>Área:</strong></td>
              <td>{{ surveyDetailStore.surveyDetail[0]?.name_area ?? '' }}</td>
            </tr>
            <tr>
              <td><strong>Familia:</strong></td>
              <td>
                {{ surveyDetailStore.surveyDetail[0]?.name_tipo_srv ?? '' }}
                ({{ surveyDetailStore.surveyDetail[0]?.codi_tipo_srv ?? '' }})
              </td>
            </tr>
            <tr>
              <td><strong>Código Documento:</strong></td>
              <td>{{ surveyDetailStore.surveyDetail[0]?.codi_template_srv ?? '' }}</td>
            </tr>
            <tr>
              <td><strong>Nombre:</strong></td>
              <td>{{ surveyDetailStore.surveyDetail[0]?.name_template_srv ?? '' }}</td>
            </tr>
            <tr>
              <td><strong>N° Protocolo:</strong></td>
              <td>{{ surveyDetailStore.surveyDetail[0]?.correlativo_contrato || surveyDetailStore.surveyDetail[0]?.id_survey || '' }}</td>
            </tr>
          </table>
        </div>

        <div class="info-block">
          <table class="info-table">
            <tr>
              <td><strong>Empresa / Proyecto:</strong></td>
              <td>
                {{ surveyDetailStore.surveyDetail[0]?.name_empresa_cliente ?? '' }} /
                {{ surveyDetailStore.surveyDetail[0]?.nombre_proyecto ?? '' }}
              </td>
            </tr>
            <tr>
              <td><strong>Fecha de Ejecución:</strong></td>
              <td>
                {{
                  formatDate(surveyDetailStore.surveyDetail[0]?.fecha_real_ini || surveyDetailStore.surveyDetail[0]?.fecha_plan_ini)
                }}
                <template v-if="surveyDetailStore.surveyDetail[0]?.fecha_ejec_fin && formatDate(surveyDetailStore.surveyDetail[0]?.fecha_ejec_fin) !== formatDate(surveyDetailStore.surveyDetail[0]?.fecha_real_ini || surveyDetailStore.surveyDetail[0]?.fecha_plan_ini)">
                  - {{ formatDate(surveyDetailStore.surveyDetail[0]?.fecha_ejec_fin) }}
                </template>
              </td>
            </tr>
            <tr>
              <td><strong>Usuario:</strong></td>
              <td>
                {{
                  (user.name_frst ?? '') + ' ' +
                    (user.apellido_pat ?? '') + ' ' +
                    (user.apellido_mat ?? '')
                }}
              </td>
            </tr>
          </table>
        </div>
      </div>

      <!-- ================== PPD: Parte Producción Diaria ================== -->
      <template v-if="isPPD">
        <h2 class="segment-title">
          Partidas
        </h2>

        <div
          v-for="(grupo, gIdx) in cuadrillasPPD"
          :key="'ppd-cuadrilla-' + gIdx"
          class="ppd-cuadrilla"
        >
          <!-- Header Cuadrilla -->
          <div class="ppd-cuadrilla-header">
            <span class="ppd-cuadrilla-title">
              {{ grupo.cuadrilla }}
            </span>
            <span class="ppd-chip">
              {{ grupo.partidas }} partidas
            </span>
            <span class="ppd-chip">
              {{ grupo.totalHoras }} hrs
            </span>
          </div>

          <!-- Partidas de la cuadrilla (todas desplegadas) -->
          <div
            v-for="(tarea, tIdx) in grupo.tareas"
            :key="'ppd-tarea-' + tIdx"
            class="ppd-partida-block"
          >
            <h3 class="ppd-partida-title">
              {{ tarea.partida }}
            </h3>

            <table class="data-table">
              <tbody>
                <tr>
                  <td
                    class="label-cell"
                    style="width: 25%;"
                  >
                    Planificado
                  </td>
                  <td
                    class="value-cell"
                    style="width: 25%;"
                  >
                    {{ tarea.plan ?? '—' }} {{ tarea.unidad || '' }}
                  </td>
                  <td
                    class="label-cell"
                    style="width: 25%;"
                  >
                    Avance Real
                  </td>
                  <td
                    class="value-cell"
                    style="width: 25%;"
                  >
                    {{ tarea.real ?? '—' }} {{ tarea.unidad || '' }}
                  </td>
                </tr>

                <tr>
                  <td class="label-cell">
                    Motivo de No Cumplimiento
                  </td>
                  <td
                    class="value-cell"
                    colspan="3"
                  >
                    {{ tarea.motivo || '—' }}
                  </td>
                </tr>

                <tr>
                  <td class="label-cell">
                    Observaciones
                  </td>
                  <td
                    class="value-cell"
                    colspan="3"
                  >
                    {{ tarea.observaciones || '—' }}
                  </td>
                </tr>

                <tr v-if="(tarea.fotos || []).length">
                  <td class="label-cell">
                    Fotos
                  </td>
                  <td
                    class="value-cell"
                    colspan="3"
                  >
                    <div class="photo-container">
                      <img
                        v-for="(foto, fIdx) in tarea.fotos"
                        :key="'foto-' + fIdx"
                        :src="foto.url || foto.base64 || foto.src"
                        class="photo-img"
                        style="width: 120px; height: 90px; object-fit: cover;"
                      >
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <!-- Horas asignadas -->
            <h4 class="ppd-subtitle">
              Horas Asignadas
            </h4>
            <table class="data-table">
              <thead>
                <tr>
                  <th class="label-cell">
                    Persona
                  </th>
                  <th
                    class="label-cell"
                    style="width: 20%;"
                  >
                    Horas
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(p, pIdx) in tarea.assigned_personnel || []"
                  :key="'pers-' + pIdx"
                >
                  <td class="value-cell">
                    {{ p.nombre }}
                  </td>
                  <td
                    class="value-cell"
                    style="text-align: center;"
                  >
                    {{ p.horas ?? '—' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
      <!-- ================== RESTO DE SURVEYS (no PPD) ================== -->
      <template v-else>
        <!-- SEGMENTOS (igual que antes) -->
        <div
          v-for="survey in surveyDetailStore.surveyDetail"
          :key="survey.id_survey"
        >
          <div
            v-for="(segmento, index) in getSegmentos(survey)"
            :key="segmento.posicion ?? index"
          >
            <h2 class="segment-title">
              {{ segmento.label ?? `Segmento ${index + 1}` }}
            </h2>

            <table
              v-if="segmento.attributes?.length"
              :class="['data-table', { 'data-table-verdoc': hasVerDoc(segmento) }]"
            >
              <tbody>
                <!-- Agrupación en pares -->
                <tr
                  v-for="(fila, filaIndex) in agruparPorTipoPares(
                    getInlineAttrsForPrint(segmento)
                  )"
                  :key="'fila-' + filaIndex"
                >
                  <!-- Caso: 1 atributo → agrega 2 columnas vacías -->
                  <template v-if="fila.length === 1">
                    <td
                      class="label-cell"
                      style="width: 25%;"
                    >
                      {{ getInlineAttrLabel(fila[0]) }}
                    </td>
                    <td
                      class="value-cell"
                      style="width: 25%;"
                    >
                      {{ displayAttrValue(fila[0]) }}
                    </td>
                    <td
                      class="label-cell"
                      style="width: 25%;"
                    >
&nbsp;
                    </td>
                    <td
                      class="value-cell"
                      style="width: 25%;"
                    >
&nbsp;
                    </td>
                  </template>

                  <!-- Caso: 2 atributos (como ya lo tenías) -->
                  <template v-else>
                    <template
                      v-for="(attr, i) in fila"
                      :key="'attr-' + i"
                    >
                      <td
                        class="label-cell"
                        style="width: 25%;"
                      >
                        {{ getInlineAttrLabel(attr) }}
                      </td>
                      <td
                        class="value-cell"
                        style="width: 25%;"
                      >
                        {{ displayAttrValue(attr) }}
                      </td>
                    </template>
                  </template>
                </tr>

                <tr
                  v-for="(attr, i) in segmento.attributes.filter(attr => attr.type === 'fileUpload')"
                  :key="'fu-' + i"
                >
                  <td
                    class="label-cell"
                    style="width: 25%;"
                  >
                    Documento
                  </td>

                  <td
                    class="value-cell"
                    style="width: 25%;"
                  >
                    <ul
                      class="pa-0 ma-0"
                      style="list-style: none;"
                    >
                      <li
                        v-for="(file, idx) in (attr.archivos || [])"
                        :key="idx"
                        class="mb-2"
                      >
                        <a
                          :href="file.url"
                          :download="file.nombre || file.name"
                          target="_blank"
                          rel="noopener"
                        >
                          {{ file.name_doc_orig || file.name }}
                        </a>

                        <!-- ✅ NUEVO: Fecha + horas -->
                        <div class="text-caption text-grey">
                          <div v-if="file.device_uploaded_at">
                            Fecha, Hora Registro: {{ formatCL(file.device_uploaded_at) }}
                          </div>

                          <div v-if="file.server_uploaded_at">
                            Fecha, Hora Servidor: {{ formatCL(file.server_uploaded_at) }}
                          </div>
                        </div>
                      </li>
                    </ul>
                  </td>

                  <td
                    class="value-cell"
                    style="width: 50%;"
                  >
                    {{ attr.obs }}
                  </td>
                </tr>

                <!-- Filas de los comboBox, uno por atritubo comboBox -->
                <!-- Encabezado SOLO si hay al menos un comboBox -->
                <!-- Header: solo si existe al menos un comboBox -->
                <!--tr v-if="(segmento.attributes || []).some(a => a.type === 'comboBox')">
                  <td
                    v-for="(h, i) in comboHeaderCells(segmento)"
                    :key="'combo-hdr-'+i"
                    class="label-cell-header"
                    :colspan="h.span"
                  >
                    {{ h.text }}
                  </td>
                </tr-->

                <!-- Filas por pares -->
                <!-- Filas por pares de comboBox -->
                <tr
                  v-for="(pair, pairIndex) in agruparPorTipoPares(
                    getStandaloneComboAttrs(segmento)
                  )"
                  :key="'combo-pair-' + pairIndex"
                >
                  <!-- Caso impar: solo un atributo → deja dos columnas en blanco -->
                  <template v-if="pair.length === 1">
                    <td
                      class="label-cell"
                      style="width: 25%;"
                    >
                      {{ pair[0].values?.quest }}
                    </td>
                    <td
                      class="value-cell"
                      style="width: 25%;"
                    >
                      {{ displayComboValue(pair[0]) }}
                    </td>
                    <td
                      class="label-cell"
                      style="width: 25%;"
                    >
&nbsp;
                    </td>
                    <td
                      class="value-cell"
                      style="width: 25%;"
                    >
&nbsp;
                    </td>
                  </template>

                  <!-- Caso par: dos atributos (cada uno ocupa 2 celdas) -->
                  <template v-else>
                    <template
                      v-for="(attr, i) in pair"
                      :key="'combo-' + pairIndex + '-' + i"
                    >
                      <td
                        class="label-cell"
                        style="width: 25%;"
                      >
                        {{ attr.values?.quest }}
                      </td>
                      <td
                        class="value-cell"
                        style="width: 25%;"
                      >
                        {{ displayComboValue(attr) }}
                      </td>
                    </template>
                  </template>
                </tr>

                <!-- photo -->
                <tr>
                  <td colspan="4">
                    <table style="width: 100%; border-collapse: collapse;">
                      <tr
                        v-for="(attr, index) in segmento.attributes.filter(attr => attr.type === 'photo')"
                        :key="'photo-' + index"
                      >
                        <td style="width: 100%; text-align: center; vertical-align: top; padding: 8px;">
                          <!-- Título -->
                          <div
                            class="label-cell"
                            style="font-weight: bold; text-align: center; width: 100%; display: block; margin-bottom: 6px;"
                          >
                            {{ attr.label }}
                          </div>

                          <!-- Imagen -->
                          <div
                            class="value-cell photo-cell"
                            style="width: 100%;"
                          >
                            <img
                              :src="attr.src"
                              class="photo-img"
                              style="width: 100%; max-height: 300px; object-fit: contain; display: block; margin: auto;"
                              :alt="'Foto de ' + attr.label"
                            >
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>


                <!-- photoCheck -->
                <!-- Encabezado SOLO si hay al menos un photoCheck -->
                <tr v-if="(segmento.attributes || []).some(a => a.type === 'photoCheck')">
                  <td class="label-cell-header">
                    {{
                      segmento.attributes.find(a => a.type === 'photoCheck')?.titulos?.titulo1
                        ?? 'Identificador'
                    }}
                  </td>
                  <td class="label-cell-header">
                    {{
                      segmento.attributes.find(a => a.type === 'photoCheck')?.titulos?.titulo2
                        ?? 'Imagen'
                    }}
                  </td>
                  <td
                    class="label-cell-header"
                    style="width:10%;"
                  >
                    {{
                      segmento.attributes.find(a => a.type === 'photoCheck')?.titulos?.titulo3
                        ?? 'Valor'
                    }}
                  </td>
                  <td class="label-cell-header">
                    {{
                      segmento.attributes.find(a => a.type === 'photoCheck')?.titulos?.titulo4
                        ?? 'Observación'
                    }}
                  </td>
                </tr>

                <!-- Filas -->
                <tr
                  v-for="(attr, index) in segmento.attributes.filter(attr => attr.type === 'photoCheck')"
                  :key="'photoCheck-' + index"
                >
                  <!-- 1) Label -->
                  <td
                    class="label-cell"
                    style="width:25%;"
                  >
                    {{ attr.label }}
                  </td>

                  <!-- 2) Imagen -->
                  <td
                    class="value-cell"
                    style="width:25%; padding:0;"
                  >
                    <div
                      v-if="attr.galeria?.length"
                      class="photo-container"
                    >
                      <img
                        v-for="(image, i) in attr.galeria"
                        :key="i"
                        :src="image.url || image.base64"
                        style="width: 100%; height: 280px; object-fit: contain; display: block;"
                        class="photo-img"
                      >
                    </div>
                  </td>

                  <!-- 3) Valor -->
                  <td
                    class="value-cell"
                    style="width:10%;"
                  >
                    {{
                      attr.options?.find(opt => opt.id === attr.default)?.label
                        ?? attr.default
                    }}
                  </td>

                  <!-- 4) Observación -->
                  <td
                    class="value-cell"
                    style="width:25%;"
                  >
                    {{ attr.obs ?? '—' }}
                  </td>
                </tr>

                <!-- photoCapture -->
                <!-- photoCapture -->
                <tr
                  v-for="(attr, index) in segmento.attributes.filter(attr => attr.type === 'photoCapture')"
                  :key="'photoCapture-' + index"
                >
                  <!-- Col 1: Label + Observation -->
                  <td
                    class="label-cell"
                    style="width: 30%; vertical-align: top;"
                  >
                    <strong>{{ attr.label }}</strong>
                    <div
                      v-if="attr.obs"
                      style="margin-top: 6px; font-weight: normal; font-style: italic; font-size: 0.9em; color: #475569;"
                    >
                      <strong>Obs:</strong> {{ attr.obs }}
                    </div>
                  </td>

                  <!-- Col 2: Photos -->
                  <td
                    class="value-cell"
                    style="width: 70%;"
                    colspan="3"
                  >
                    <div
                      v-if="(attr.galeria || []).length"
                      class="photo-container"
                    >
                      <img
                        v-for="(image, i) in attr.galeria"
                        :key="i"
                        :src="image.url || image.base64"
                        alt="Foto"
                        class="photo-img"
                        style="width: 120px; height: 120px; object-fit: contain; margin: 4px; border: 1px solid #ddd;"
                      >
                    </div>
                    <div
                      v-else
                      style="color: #94a3b8; font-style: italic; padding: 4px;"
                    >
                      Sin registros fotográficos
                    </div>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO CALICATA (TPI-CTG-PRT-000-Rev.0) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloCalicata', 'ProtocoloCalicata'].includes(a.type))" :key="'calicata-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <!-- Matriz de Datos Calicata -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 12px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #f1f5f9; padding: 6px 8px;">
                            📍 INFORMACIÓN DE CALICATA (CATASTRO SERVIDUMBRE)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">N° Protocolo:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.nroProtocolo || surveyDetailStore.surveyDetail[0]?.correlativo_contrato || surveyDetailStore.surveyDetail[0]?.id_survey || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Ítem / Código:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.itemCodigo || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Coducto / Oleoducto:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.codducto || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">PROFUN_MET (m):</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.profunMet ? `${attr.default.profunMet} m` : '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Línea:</td>
                          <td class="value-cell">{{ attr.default?.linea || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">PROFUN_CAL (m):</td>
                          <td class="value-cell">{{ attr.default?.profunCal ? `${attr.default.profunCal} m` : '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Tramo:</td>
                          <td class="value-cell">{{ attr.default?.tramo || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Cota Clave (m):</td>
                          <td class="value-cell">{{ attr.default?.cotaClave ? `${attr.default.cotaClave} m` : '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">PK Aéreo:</td>
                          <td class="value-cell">{{ attr.default?.pkAereo || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Cota Terreno (m):</td>
                          <td class="value-cell">{{ attr.default?.cotaTerreno ? `${attr.default.cotaTerreno} m` : '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Propietario:</td>
                          <td class="value-cell">{{ attr.default?.propietario || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Dimensiones (A x L x H):</td>
                          <td class="value-cell">
                            {{ attr.default?.ancho || '—' }}m x {{ attr.default?.largo || '—' }}m x {{ attr.default?.alto || '—' }}m
                          </td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Coordenada NORTE (UTM):</td>
                          <td class="value-cell">{{ attr.default?.norteUtm || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Coordenada ESTE (UTM):</td>
                          <td class="value-cell">{{ attr.default?.esteUtm || '—' }}</td>
                        </tr>
                        <tr v-if="attr.default?.gps?.lat">
                          <td class="label-cell" style="font-weight: bold;">GPS Registrado:</td>
                          <td class="value-cell" colspan="3">
                            Lat {{ attr.default.gps.lat }}, Lng {{ attr.default.gps.lng }} (±{{ attr.default.gps.accuracy }}m)
                          </td>
                        </tr>
                        <tr v-if="attr.default?.operadorGps">
                          <td class="label-cell" style="font-weight: bold;">Operador GPS:</td>
                          <td class="value-cell" colspan="3">{{ attr.default.operadorGps }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- CROQUIS Y FOTOGRAFÍAS -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 12px;">
                      <thead>
                        <tr>
                          <th style="width: 50%; font-weight: bold; background-color: #f1f5f9; padding: 6px 8px;" class="label-cell-header">🌱 CROQUIS DE PROFUNDIDADES</th>
                          <th style="width: 50%; font-weight: bold; background-color: #f1f5f9; padding: 6px 8px;" class="label-cell-header">📷 FOTOGRAFÍAS DE CALICATA</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <!-- Croquis -->
                          <td style="vertical-align: middle; text-align: center; padding: 15px; background: #fafafa; border: 1px solid #cbd5e1;">
                            <div style="border-bottom: 2px dashed #16a34a; color: #15803d; font-weight: bold; margin-bottom: 12px; padding-bottom: 4px;">
                              🌱 TERRENO NATURAL
                            </div>
                            <div style="margin: 15px 0; font-size: 16px; font-weight: bold; color: #2563eb;">
                              ↕ PROFUNDIDAD: {{ attr.default?.profunCal ? `${attr.default.profunCal}m` : '---' }}
                            </div>
                            <div style="margin-top: 15px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;">
                              <div style="width: 18px; height: 18px; background: #dc2626; border-radius: 50%;"></div>
                              <span style="font-weight: bold; color: #991b1b; text-transform: uppercase;">
                                LÍNEA: {{ attr.default?.linea || '---' }}
                              </span>
                            </div>
                          </td>

                          <!-- Fotografías -->
                          <td style="vertical-align: top; padding: 10px; border: 1px solid #cbd5e1;">
                            <div v-if="(attr.default?.fotografias || []).length" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
                              <div v-for="(img, imgIdx) in attr.default.fotografias" :key="'img-' + imgIdx" style="text-align: center;">
                                <img :src="img.url || img.base64 || img" style="width: 100%; max-height: 180px; object-fit: cover; border-radius: 4px; border: 1px solid #cbd5e1;" />
                                <div v-if="img.nombre" style="font-size: 9px; color: #64748b; margin-top: 2px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">
                                  {{ img.nombre }}
                                </div>
                              </div>
                            </div>
                            <div v-else style="color: #94a3b8; text-align: center; font-style: italic; padding: 20px;">
                              Sin fotografías adjuntas
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- OBSERVACIONES -->
                    <table class="data-table mb-3" v-if="attr.default?.observaciones" style="width: 100%; border-collapse: collapse; margin-bottom: 12px;">
                      <thead>
                        <tr>
                          <th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 6px 8px;">📝 OBSERVACIONES DE TERRENO</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="value-cell" style="padding: 10px; white-space: pre-wrap; border: 1px solid #cbd5e1;">
                            {{ attr.default.observaciones }}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO CALICATAS ENAP (TPI-OTC-PRT-ENA02-02) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloCalicataEnap', 'ProtocoloCalicataEnap', 'ENA02-02'].includes(a.type))" :key="'calicata-enap-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <!-- Cabecera Oficial -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #1e3a8a; color: #ffffff; padding: 6px 8px;">
                            📋 PROTOCOLO CALICATAS DE INSPECCIÓN — ENAP (TPI-OTC-PRT-ENA02-02)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Faena ENAP:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.faena || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Supervisor TERRACON:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.supervisor || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Fecha:</td>
                          <td class="value-cell">{{ attr.default?.fecha || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Km REF ENAP:</td>
                          <td class="value-cell">{{ attr.default?.kmRefEnap || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Diámetro Oleoducto:</td>
                          <td class="value-cell">{{ attr.default?.diametroOleoducto || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">N° Correlativo:</td>
                          <td class="value-cell">{{ attr.default?.correlativo || surveyDetailStore.surveyDetail[0]?.correlativo_contrato || surveyDetailStore.surveyDetail[0]?.id_survey || '—' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- 1. Check List Previo -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th style="width: 10%; text-align: center; font-weight: bold; padding: 5px;">Ítem</th>
                          <th style="text-align: left; font-weight: bold; padding: 5px;">1. Check List Previo</th>
                          <th style="width: 25%; text-align: center; font-weight: bold; padding: 5px;">Condición</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;">1.1</td>
                          <td style="padding: 4px 8px; border: 1px solid #cbd5e1;">Se encuentra terreno libre de material suelto y capa vegetal</td>
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;" :style="{ color: attr.default?.checklist?.terrenoLibre === 'Aplica' ? '#16a34a' : '#d97706' }">{{ attr.default?.checklist?.terrenoLibre || '—' }}</td>
                        </tr>
                        <tr>
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;">1.2</td>
                          <td style="padding: 4px 8px; border: 1px solid #cbd5e1;">Se realiza evaluación área de trabajo</td>
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;" :style="{ color: attr.default?.checklist?.evaluacionArea === 'Aplica' ? '#16a34a' : '#d97706' }">{{ attr.default?.checklist?.evaluacionArea || '—' }}</td>
                        </tr>
                        <tr>
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;">1.3</td>
                          <td style="padding: 4px 8px; border: 1px solid #cbd5e1;">Se realiza detección oleoducto por parte de I.T.O.</td>
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;" :style="{ color: attr.default?.checklist?.deteccionIto === 'Aplica' ? '#16a34a' : '#d97706' }">{{ attr.default?.checklist?.deteccionIto || '—' }}</td>
                        </tr>
                        <tr>
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;">1.4</td>
                          <td style="padding: 4px 8px; border: 1px solid #cbd5e1;">Se realiza marcación del terreno</td>
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;" :style="{ color: attr.default?.checklist?.marcacionTerreno === 'Aplica' ? '#16a34a' : '#d97706' }">{{ attr.default?.checklist?.marcacionTerreno || '—' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- 2. Calicatas de Inspección Oleoducto -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th style="width: 6%; text-align: center; font-weight: bold; padding: 5px;">N°</th>
                          <th style="width: 16%; text-align: left; font-weight: bold; padding: 5px;">PK (metraje)</th>
                          <th style="width: 12%; text-align: right; font-weight: bold; padding: 5px;">Prof. (m)</th>
                          <th style="width: 12%; text-align: right; font-weight: bold; padding: 5px;">Ancho (m)</th>
                          <th style="width: 12%; text-align: right; font-weight: bold; padding: 5px;">Largo (m)</th>
                          <th style="width: 15%; text-align: right; font-weight: bold; padding: 5px; background-color: #e2e8f0;">Volumen (m³)</th>
                          <th style="text-align: left; font-weight: bold; padding: 5px;">Observaciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-if="!attr.default?.calicatas || attr.default.calicatas.length === 0">
                          <td colspan="7" style="text-align: center; padding: 8px; color: #64748b;">Sin calicatas registradas</td>
                        </tr>
                        <tr v-for="(cal, cIdx) in (attr.default?.calicatas || [])" :key="cIdx">
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;">{{ cal.nCalicata || (cIdx + 1) }}</td>
                          <td style="padding: 4px 6px; border: 1px solid #cbd5e1;">{{ cal.pk || '—' }}</td>
                          <td style="text-align: right; padding: 4px 6px; border: 1px solid #cbd5e1;">{{ cal.profundidad != null ? Number(cal.profundidad).toFixed(2) : '—' }}</td>
                          <td style="text-align: right; padding: 4px 6px; border: 1px solid #cbd5e1;">{{ cal.ancho != null ? Number(cal.ancho).toFixed(2) : '—' }}</td>
                          <td style="text-align: right; padding: 4px 6px; border: 1px solid #cbd5e1;">{{ cal.largo != null ? Number(cal.largo).toFixed(2) : '—' }}</td>
                          <td style="text-align: right; padding: 4px 6px; font-weight: bold; background-color: #f8fafc; border: 1px solid #cbd5e1;">{{ cal.volumen != null ? Number(cal.volumen).toFixed(2) : '—' }} m³</td>
                          <td style="padding: 4px 6px; border: 1px solid #cbd5e1;">{{ cal.observaciones || '—' }}</td>
                        </tr>
                      </tbody>
                      <tfoot v-if="attr.default?.calicatas && attr.default.calicatas.length > 0">
                        <tr style="background-color: #f1f5f9; font-weight: bold;">
                          <td style="text-align: center; border: 1px solid #cbd5e1;">{{ attr.default.calicatas.length }}</td>
                          <td colspan="4" style="text-align: right; padding: 5px; border: 1px solid #cbd5e1;">TOTAL VOLUMEN EXCAVADO CALICATAS:</td>
                          <td style="text-align: right; padding: 5px; font-weight: bold; color: #1e3a8a; border: 1px solid #cbd5e1;">
                            {{ attr.default.calicatas.reduce((sum, c) => sum + (Number(c.volumen) || 0), 0).toFixed(2) }} m³
                          </td>
                          <td style="border: 1px solid #cbd5e1;"></td>
                        </tr>
                      </tfoot>
                    </table>

                    <!-- Observaciones -->
                    <table v-if="attr.default?.observaciones" class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 5px 8px;">
                            3. Observaciones
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style="padding: 8px; border: 1px solid #cbd5e1; white-space: pre-wrap;">{{ attr.default.observaciones }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO EXCAVACIÓN DE ZANJA ENAP (TPI-OTC-PRT-ENA02-05) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloExcavacionEnap', 'ProtocoloExcavacionEnap', 'ENA02-05'].includes(a.type))" :key="'excavacion-enap-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <!-- Cabecera Oficial -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #1e3a8a; color: #ffffff; padding: 6px 8px;">
                            📋 PROTOCOLO EXCAVACIÓN DE ZANJA — ENAP (TPI-OTC-PRT-ENA02-05)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Faena ENAP:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.faena || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Supervisor TERRACON:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.supervisor || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Km REF ENAP:</td>
                          <td class="value-cell">{{ attr.default?.kmRefEnap || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Largo Excavación:</td>
                          <td class="value-cell">{{ attr.default?.largoExcavacion ? `${attr.default.largoExcavacion} m` : '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Fecha Inicio Exc.:</td>
                          <td class="value-cell">{{ attr.default?.fechaInicio || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Fecha Término Exc.:</td>
                          <td class="value-cell">{{ attr.default?.fechaTermino || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Cordones Descubiertos:</td>
                          <td class="value-cell">{{ attr.default?.cordonesDescubiertos != null ? attr.default.cordonesDescubiertos : '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">DA MANDANTE:</td>
                          <td class="value-cell">DA 31090486</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- 1. Condiciones de Terreno -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-weight: bold; padding: 5px 8px;">
                            1. Condiciones de Terreno
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 35%; font-weight: bold;">Requiere entibación:</td>
                          <td class="value-cell" style="width: 15%; font-weight: bold;">{{ attr.default?.condiciones?.requiereEntibacion || 'No' }}</td>
                          <td class="label-cell" style="width: 35%; font-weight: bold;">Presencia de napas:</td>
                          <td class="value-cell" style="width: 15%; font-weight: bold;">{{ attr.default?.condiciones?.presenciaNapas || 'No' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Requiere martillo hidráulico:</td>
                          <td class="value-cell" style="font-weight: bold;">{{ attr.default?.condiciones?.requiereMartillo || 'No' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Terreno rocoso:</td>
                          <td class="value-cell" style="font-weight: bold;">{{ attr.default?.condiciones?.terrenoRocoso || 'No' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Existe capa vegetal:</td>
                          <td class="value-cell" style="font-weight: bold;">{{ attr.default?.condiciones?.existeCapaVegetal || 'No' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Requiere Ripper:</td>
                          <td class="value-cell" style="font-weight: bold;">{{ attr.default?.condiciones?.requiereRipper || 'No' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Reexcavación Sur:</td>
                          <td class="value-cell" style="font-weight: bold;">{{ attr.default?.condiciones?.reexcavacionSur || 'No' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Reexcavación Norte:</td>
                          <td class="value-cell" style="font-weight: bold;">{{ attr.default?.condiciones?.reexcavacionNorte || 'No' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- 2. Condiciones de Excavación (PKs) -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-weight: bold; padding: 5px 8px;">
                            2. Condiciones de Excavación (PKs)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">PK Excavación Sur:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.pks?.pkExcavacionSur || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">PK Excavación Norte:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.pks?.pkExcavacionNorte || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">PK Reparación Sur:</td>
                          <td class="value-cell">{{ attr.default?.pks?.pkReparacionSur || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">PK Reparación Norte:</td>
                          <td class="value-cell">{{ attr.default?.pks?.pkReparacionNorte || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Largo Reparado (LREP.):</td>
                          <td class="value-cell" colspan="3" style="font-weight: bold;">{{ attr.default?.pks?.largoReparado ? `${attr.default.pks.largoReparado} m` : '—' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- 5. Perfiles de Zanja (Cubicación Geométrica) -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th style="width: 5%; text-align: center; font-weight: bold; padding: 4px;">N°</th>
                          <th style="width: 15%; text-align: left; font-weight: bold; padding: 4px;">PK Enap</th>
                          <th style="width: 11%; text-align: right; font-weight: bold; padding: 4px;">a [m]</th>
                          <th style="width: 11%; text-align: right; font-weight: bold; padding: 4px;">b [m]</th>
                          <th style="width: 11%; text-align: right; font-weight: bold; padding: 4px;">c [m]</th>
                          <th style="width: 11%; text-align: right; font-weight: bold; padding: 4px;">d [m]</th>
                          <th style="width: 11%; text-align: right; font-weight: bold; padding: 4px;">L [m]</th>
                          <th style="width: 11%; text-align: right; font-weight: bold; padding: 4px; background-color: #e2e8f0;">L Acum. [m]</th>
                          <th style="width: 14%; text-align: right; font-weight: bold; padding: 4px; background-color: #e2e8f0;">V [m³]</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-if="!attr.default?.perfiles || attr.default.perfiles.length === 0">
                          <td colspan="9" style="text-align: center; padding: 8px; color: #64748b;">Sin perfiles registrados</td>
                        </tr>
                        <tr v-for="(p, pIdx) in (attr.default?.perfiles || [])" :key="pIdx">
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;">{{ pIdx + 1 }}</td>
                          <td style="padding: 3px 6px; border: 1px solid #cbd5e1;">{{ p.pkEnap || '—' }}</td>
                          <td style="text-align: right; padding: 3px 6px; border: 1px solid #cbd5e1;">{{ p.anchoSup != null ? Number(p.anchoSup).toFixed(2) : '—' }}</td>
                          <td style="text-align: right; padding: 3px 6px; border: 1px solid #cbd5e1;">{{ p.anchoInf != null ? Number(p.anchoInf).toFixed(2) : '—' }}</td>
                          <td style="text-align: right; padding: 3px 6px; border: 1px solid #cbd5e1;">{{ p.prof1 != null ? Number(p.prof1).toFixed(2) : '—' }}</td>
                          <td style="text-align: right; padding: 3px 6px; border: 1px solid #cbd5e1;">{{ p.prof2 != null ? Number(p.prof2).toFixed(2) : '—' }}</td>
                          <td style="text-align: right; padding: 3px 6px; border: 1px solid #cbd5e1;">{{ p.largo != null ? Number(p.largo).toFixed(2) : '—' }}</td>
                          <td style="text-align: right; padding: 3px 6px; font-weight: medium; background-color: #f8fafc; border: 1px solid #cbd5e1;">{{ p.acumulado != null ? Number(p.acumulado).toFixed(2) : '—' }}</td>
                          <td style="text-align: right; padding: 3px 6px; font-weight: bold; background-color: #f8fafc; border: 1px solid #cbd5e1;">{{ p.volumen != null ? Number(p.volumen).toFixed(2) : '—' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- 3. Resumen Volúmenes de Excavación -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #fef3c7;">
                          <th colspan="3" class="label-cell-header" style="text-align: left; font-weight: bold; color: #92400e; padding: 6px 8px;">
                            3. Volúmenes de Excavación Oficiales
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style="width: 33%; text-align: center; padding: 8px; border: 1px solid #cbd5e1;">
                            <div style="font-size: 11px; color: #64748b; font-weight: bold;">A.- TOTAL EXCAVADO</div>
                            <div style="font-size: 16px; font-weight: bold; color: #1e3a8a; margin-top: 3px;">
                              {{ Number(attr.default?.volumenes?.volumenTotalExcavado || 0).toFixed(2) }} m³
                            </div>
                          </td>
                          <td style="width: 33%; text-align: center; padding: 8px; border: 1px solid #cbd5e1;">
                            <div style="font-size: 11px; color: #64748b; font-weight: bold;">B.- PROYECTADO POR ENAP</div>
                            <div style="font-size: 16px; font-weight: bold; color: #334155; margin-top: 3px;">
                              {{ Number(attr.default?.volumenes?.volumenProyectado || 0).toFixed(2) }} m³
                            </div>
                          </td>
                          <td style="width: 33%; text-align: center; padding: 8px; border: 1px solid #cbd5e1;">
                            <div style="font-size: 11px; color: #64748b; font-weight: bold;">D.- SOBRE-EXCAVACIÓN (A - B)</div>
                            <div style="font-size: 16px; font-weight: bold; margin-top: 3px;" :style="{ color: Number(attr.default?.volumenes?.volumenSobreExcavacion || 0) > 0 ? '#b91c1c' : '#15803d' }">
                              {{ Number(attr.default?.volumenes?.volumenSobreExcavacion || 0).toFixed(2) }} m³
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- Observaciones -->
                    <table v-if="attr.default?.observaciones" class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 5px 8px;">
                            4. Observaciones
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style="padding: 8px; border: 1px solid #cbd5e1; white-space: pre-wrap;">{{ attr.default.observaciones }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO REVESTIMIENTO EN FRÍO ENAP (TPI-OTC-PRT-ENA02-03) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloRevestimientoEnap', 'ProtocoloRevestimientoEnap', 'ENA02-03'].includes(a.type))" :key="'revestimiento-enap-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #1e3a8a; color: #ffffff; padding: 6px 8px;">
                            📋 PROTOCOLO REVESTIMIENTO EN FRÍO — ENAP (TPI-OTC-PRT-ENA02-03)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Faena ENAP:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.faena || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Supervisor TERRACON:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.supervisor || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Km REF ENAP:</td>
                          <td class="value-cell">{{ attr.default?.kmRefEnap || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Largo Encintado:</td>
                          <td class="value-cell" style="font-weight: bold; color: #1e3a8a;">{{ attr.default?.encintado?.largoEncintado ? `${attr.default.encintado.largoEncintado} m` : '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Fecha Inicio:</td>
                          <td class="value-cell">{{ attr.default?.fechaInicioEnc || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Fecha Término:</td>
                          <td class="value-cell">{{ attr.default?.fechaTerminoEnc || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Metraje Inicio - Término:</td>
                          <td class="value-cell">{{ attr.default?.encintado?.metrajeInicio || 0 }} m ➔ {{ attr.default?.encintado?.metrajeTermino || 0 }} m</td>
                          <td class="label-cell" style="font-weight: bold;">Cinta Termocontraíble:</td>
                          <td class="value-cell">{{ attr.default?.antecedentes?.tipoMantaTermo || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Protección Mecánica:</td>
                          <td class="value-cell">{{ attr.default?.antecedentes?.tipoProteccionMecanica || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Certificado Detector:</td>
                          <td class="value-cell">{{ attr.default?.antecedentes?.certCalibracionDetector || '—' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-weight: bold; padding: 5px 8px;">
                            Inspección con Detector de Poros (Holiday Detector)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Fecha Inspección:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.detector?.fechaInspeccion || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Marca/Equipo:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.detector?.marcaEquipo || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">¿Irregularidades?:</td>
                          <td class="value-cell" style="font-weight: bold;">{{ attr.default?.detector?.detectanIrregularidades || 'No' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Fecha Protección Mec.:</td>
                          <td class="value-cell">{{ attr.default?.detector?.fechaInstalacionProteccion || '—' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table v-if="attr.default?.observaciones" class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 5px 8px;">
                            Observaciones
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style="padding: 8px; border: 1px solid #cbd5e1; white-space: pre-wrap;">{{ attr.default.observaciones }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO INSTALACIÓN DE FAENA ENAP (TPI-OTC-PRT-ENA02-01) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloInstalacionFaenaEnap', 'ProtocoloInstalacionFaenaEnap', 'ENA02-01'].includes(a.type))" :key="'faena-enap-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #1e3a8a; color: #ffffff; padding: 6px 8px;">
                            📋 PROTOCOLO INSTALACIÓN DE FAENA — ENAP (TPI-OTC-PRT-ENA02-01)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Faena ENAP:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.faena || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Supervisor TERRACON:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.supervisor || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Km REF ENAP:</td>
                          <td class="value-cell">{{ attr.default?.kmRefEnap || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Mejora Camino Acceso:</td>
                          <td class="value-cell" style="font-weight: bold;">{{ attr.default?.accesos?.requiereMejoramiento || 'No' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Fecha Inicio:</td>
                          <td class="value-cell">{{ attr.default?.fechaInicio || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Fecha Término:</td>
                          <td class="value-cell">{{ attr.default?.fechaTermino || '—' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- Elementos de Prevención -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th style="text-align: left; font-weight: bold; padding: 4px 8px;">2. Elemento de Prevención</th>
                          <th style="width: 25%; text-align: center; font-weight: bold; padding: 4px;">Condición</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(cond, k) in (attr.default?.prevencion || {})" :key="k">
                          <td style="padding: 4px 8px; border: 1px solid #cbd5e1; text-transform: capitalize;">{{ k }}</td>
                          <td style="text-align: center; font-weight: bold; border: 1px solid #cbd5e1;" :style="{ color: cond === 'Cumple' ? '#16a34a' : '#dc2626' }">{{ cond }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table v-if="attr.default?.observaciones" class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 5px 8px;">
                            4. Observaciones
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style="padding: 8px; border: 1px solid #cbd5e1; white-space: pre-wrap;">{{ attr.default.observaciones }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO MEDICIÓN DE RESISTIVIDAD ENAP (TPI-OTC-PRT-ENA02-04) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloResistividadEnap', 'ProtocoloResistividadEnap', 'ENA02-04'].includes(a.type))" :key="'resistividad-enap-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #1e3a8a; color: #ffffff; padding: 6px 8px;">
                            📋 PROTOCOLO MEDICIÓN DE RESISTIVIDAD — ENAP (TPI-OTC-PRT-ENA02-04)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Faena ENAP:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.faena || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Encargado Calidad / Supervisor:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.supervisor || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Km REF ENAP:</td>
                          <td class="value-cell">{{ attr.default?.kmRefEnap || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Diámetro Oleoducto:</td>
                          <td class="value-cell">{{ attr.default?.diametroOleoducto || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Fecha Inspección:</td>
                          <td class="value-cell">{{ attr.default?.fechaInspeccion || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Equipo y Certificado:</td>
                          <td class="value-cell">{{ attr.default?.condiciones?.equipo || 'Megabras MTD20KWe' }} (Cert: {{ attr.default?.condiciones?.certCalibracion || '—' }})</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- Tabla de Puntos de Resistividad -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th style="font-weight: bold; padding: 4px;">Punto</th>
                          <th style="font-weight: bold; padding: 4px;">PK</th>
                          <th style="font-weight: bold; padding: 4px;">Espaciamiento</th>
                          <th style="font-weight: bold; padding: 4px;">Resistencia [&Omega;]</th>
                          <th style="font-weight: bold; padding: 4px;">Resistividad [&Omega;/m]</th>
                          <th style="font-weight: bold; padding: 4px;">Grado Agresividad</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(p, pIdx) in (attr.default?.puntos || [])" :key="pIdx">
                          <td style="padding: 4px 8px; border: 1px solid #cbd5e1; font-weight: bold;">{{ p.nombre || `Punto ${pIdx+1}` }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ p.pk }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ p.espaciamiento }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ p.resistencia }} &Omega;</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ Number(p.resistividad || 0).toFixed(2) }} &Omega;/m</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;" :style="{ color: p.agresividad === 'Severo' ? '#dc2626' : p.agresividad === 'Discreto' ? '#d97706' : '#16a34a' }">{{ p.agresividad }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table v-if="attr.default?.observaciones" class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead><tr><th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 5px 8px;">Observaciones</th></tr></thead>
                      <tbody><tr><td style="padding: 8px; border: 1px solid #cbd5e1; white-space: pre-wrap;">{{ attr.default.observaciones }}</td></tr></tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO MEDICIÓN DE ESPESOR ENAP (TPI-OTC-PRT-ENA02-07) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloEspesorEnap', 'ProtocoloEspesorEnap', 'ENA02-07'].includes(a.type))" :key="'espesor-enap-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #1e3a8a; color: #ffffff; padding: 6px 8px;">
                            📋 PROTOCOLO MEDICIÓN DE ESPESOR OLEODUCTO — ENAP (TPI-OTC-PRT-ENA02-07)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Faena ENAP:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.faena || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Encargado Calidad / Supervisor:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.supervisor || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Km REF ENAP:</td>
                          <td class="value-cell">{{ attr.default?.kmRefEnap || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Diámetro Oleoducto:</td>
                          <td class="value-cell">{{ attr.default?.diametroOleoducto || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Equipo y Certificado:</td>
                          <td class="value-cell">{{ attr.default?.condiciones?.equipo || 'Elcometer MTG2' }} (Cert: {{ attr.default?.condiciones?.certCalibracion || '—' }})</td>
                          <td class="label-cell" style="font-weight: bold;">Espesor Mín. Permitido:</td>
                          <td class="value-cell" style="font-weight: bold; color: #dc2626;">{{ attr.default?.condiciones?.minEspesorPermitido || 5.5 }} mm</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- Tabla de Espesores Horarios -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Item</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">PK</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Distancia</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">12:00 hrs</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">03:00 hrs</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">06:00 hrs</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">09:00 hrs</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Promedio</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(m, mIdx) in (attr.default?.mediciones || [])" :key="mIdx">
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ mIdx + 1 }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.pk }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.distancia }} m</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.h12 }} mm</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.h3 }} mm</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.h6 }} mm</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.h9 }} mm</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ Number(m.promedio || 0).toFixed(2) }} mm</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;" :style="{ color: m.estado === 'Aceptado' ? '#16a34a' : '#dc2626' }">{{ m.estado }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table v-if="attr.default?.observaciones" class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead><tr><th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 5px 8px;">Observaciones</th></tr></thead>
                      <tbody><tr><td style="padding: 8px; border: 1px solid #cbd5e1; white-space: pre-wrap;">{{ attr.default.observaciones }}</td></tr></tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO MEDICIÓN DE RUGOSIDAD ENAP (TPI-OTC-PRT-ENA02-09) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloRugosidadEnap', 'ProtocoloRugosidadEnap', 'ENA02-09'].includes(a.type))" :key="'rugosidad-enap-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #1e3a8a; color: #ffffff; padding: 6px 8px;">
                            📋 PROTOCOLO MEDICIÓN DE RUGOSIDAD — ENAP (TPI-OTC-PRT-ENA02-09)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Faena ENAP:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.faena || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Encargado Calidad / Supervisor:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.supervisor || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Km REF ENAP:</td>
                          <td class="value-cell">{{ attr.default?.kmRefEnap || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Largo Inspección:</td>
                          <td class="value-cell" style="font-weight: bold; color: #1e3a8a;">{{ attr.default?.largoInspeccion ? `${attr.default.largoInspeccion} m` : '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Equipo y Certificado:</td>
                          <td class="value-cell">{{ attr.default?.condiciones?.equipo || 'Elcometer 224' }} (Cert: {{ attr.default?.condiciones?.certCalibracion || '—' }})</td>
                          <td class="label-cell" style="font-weight: bold;">Rango Aceptación:</td>
                          <td class="value-cell">{{ attr.default?.condiciones?.rangoAceptacion || '50 - 100 µm' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- Tabla Angular de Rugosidad -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Item</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">PK</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Distancia</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">0&deg;</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">90&deg;</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">180&deg;</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">270&deg;</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Promedio [&mu;m]</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(l, lIdx) in (attr.default?.lecturas || [])" :key="lIdx">
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ lIdx + 1 }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ l.pk }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ l.distancia }} m</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ l.ang0 }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ l.ang90 }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ l.ang180 }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ l.ang270 }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ Number(l.promedio || 0).toFixed(1) }} &mu;m</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;" :style="{ color: l.estado === 'Cumple' ? '#16a34a' : '#dc2626' }">{{ l.estado }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table v-if="attr.default?.observaciones" class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead><tr><th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 5px 8px;">Observaciones</th></tr></thead>
                      <tbody><tr><td style="padding: 8px; border: 1px solid #cbd5e1; white-space: pre-wrap;">{{ attr.default.observaciones }}</td></tr></tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO MEDICIÓN DE PH ENAP (TPI-OTC-PRT-ENA02-10) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloPhEnap', 'ProtocoloPhEnap', 'ENA02-10'].includes(a.type))" :key="'ph-enap-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #1e3a8a; color: #ffffff; padding: 6px 8px;">
                            📋 PROTOCOLO MEDICIÓN DE PH — ENAP (TPI-OTC-PRT-ENA02-10)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Faena ENAP:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.faena || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Encargado Calidad / Supervisor:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.supervisor || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Km REF ENAP:</td>
                          <td class="value-cell">{{ attr.default?.kmRefEnap || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Total Muestras:</td>
                          <td class="value-cell" style="font-weight: bold;">{{ attr.default?.totalMuestras || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Fecha Inspección:</td>
                          <td class="value-cell">{{ attr.default?.fechaInspeccion || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Correlativo:</td>
                          <td class="value-cell">{{ attr.default?.correlativo || '—' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- Tabla de Muestras de pH -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Item</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">PK</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Distancia</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Lat. Derecho</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Lat. Izquierdo</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Fondo Zanja</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Promedio pH</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Clasificación</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(m, mIdx) in (attr.default?.muestras || [])" :key="mIdx">
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ mIdx + 1 }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.pk }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.distancia }} m</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.latDerecho }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.latIzquierdo }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ m.superficie }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ Number(m.promedio || 0).toFixed(1) }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ m.clasificacion }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table v-if="attr.default?.observaciones" class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead><tr><th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 5px 8px;">Observaciones</th></tr></thead>
                      <tbody><tr><td style="padding: 8px; border: 1px solid #cbd5e1; white-space: pre-wrap;">{{ attr.default.observaciones }}</td></tr></tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== PROTOCOLO PROTECCIÓN CATÓDICA ENAP (TPI-OTC-PRT-ENA02-14) ====== -->
                <tr v-for="(attr, index) in segmento.attributes.filter(a => ['protocoloCatodicaEnap', 'ProtocoloCatodicaEnap', 'ENA02-14'].includes(a.type))" :key="'catodica-enap-print-' + index">
                  <td colspan="4" style="padding: 0; border: 0;">
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr>
                          <th colspan="4" class="label-cell-header" style="text-align: left; font-size: 13px; font-weight: bold; background-color: #1e3a8a; color: #ffffff; padding: 6px 8px;">
                            📋 PROTOCOLO MEDICIÓN DE POTENCIAL CATÓDICO — ENAP (TPI-OTC-PRT-ENA02-14)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Faena ENAP:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.faena || '—' }}</td>
                          <td class="label-cell" style="width: 25%; font-weight: bold;">Encargado Calidad / Supervisor:</td>
                          <td class="value-cell" style="width: 25%;">{{ attr.default?.supervisor || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Km REF ENAP:</td>
                          <td class="value-cell">{{ attr.default?.kmRefEnap || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">PK Referencia:</td>
                          <td class="value-cell">{{ attr.default?.pkReferencia || '—' }}</td>
                        </tr>
                        <tr>
                          <td class="label-cell" style="font-weight: bold;">Fecha Prueba:</td>
                          <td class="value-cell">{{ attr.default?.fechaPrueba || '—' }}</td>
                          <td class="label-cell" style="font-weight: bold;">Norma Aplicable:</td>
                          <td class="value-cell">{{ attr.default?.condiciones?.norma || 'NACE RP0169-2002' }} ({{ attr.default?.condiciones?.refNorma || 'Párr. 6.2.2.1.2' }})</td>
                        </tr>
                      </tbody>
                    </table>

                    <!-- Tabla de Voltajes / Potenciales -->
                    <table class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead>
                        <tr style="background-color: #f1f5f9;">
                          <th style="font-weight: bold; padding: 4px; text-align: center;">N&deg;</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">PK Medición</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Medición [mV]</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Condición</th>
                          <th style="font-weight: bold; padding: 4px; text-align: center;">Estado</th>
                          <th style="font-weight: bold; padding: 4px; text-align: left;">Observación</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(v, vIdx) in (attr.default?.voltajes || [])" :key="vIdx">
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ vIdx + 1 }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center;">{{ v.pk }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;">{{ v.medicionMv }} mV</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;" :style="{ color: v.condicion === 'Protegido' ? '#16a34a' : v.condicion === 'Sobre protegido' ? '#0284c7' : '#dc2626' }">{{ v.condicion }}</td>
                          <td style="padding: 4px; border: 1px solid #cbd5e1; text-align: center; font-weight: bold;" :style="{ color: v.estado === 'Aceptada' ? '#16a34a' : '#dc2626' }">{{ v.estado }}</td>
                          <td style="padding: 4px 8px; border: 1px solid #cbd5e1;">{{ v.observacion || 'Sin novedad' }}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table v-if="attr.default?.observaciones" class="data-table mb-3" style="width: 100%; border-collapse: collapse; margin-bottom: 10px;">
                      <thead><tr><th class="label-cell-header" style="text-align: left; font-weight: bold; background-color: #f1f5f9; padding: 5px 8px;">Observaciones</th></tr></thead>
                      <tbody><tr><td style="padding: 8px; border: 1px solid #cbd5e1; white-space: pre-wrap;">{{ attr.default.observaciones }}</td></tr></tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== CHECKLIST (3 columnas fijas) ====== -->
                <tr v-if="(segmento.attributes || []).some(a => a.type === 'checkList')">
                  <td
                    class="label-cell-header"
                    style="width:50%;"
                  >
                    {{
                      segmento.attributes.find(a => a.type === 'checkList')?.titulos?.titulo1
                        ?? 'Item'
                    }}
                  </td>
                  <td
                    class="label-cell-header"
                    style="width:10%;"
                  >
                    {{
                      segmento.attributes.find(a => a.type === 'checkList')?.titulos?.titulo2
                        ?? 'Cumple / No cumple'
                    }}
                  </td>
                  <td
                    class="label-cell-header"
                    style="width:40%;"
                  >
                    {{
                      segmento.attributes.find(a => a.type === 'checkList')?.titulos?.titulo3
                        ?? 'Observación'
                    }}
                  </td>
                </tr>

                <template
                  v-for="(attr, aIndex) in segmento.attributes.filter(a => a.type === 'checkList')"
                  :key="'checkList-'+aIndex"
                >
                  <tr
                    v-for="(item, index) in attr.checkBoby"
                    :key="'checkListItem-' + index"
                  >
                    <!-- 1) Ítem -->
                    <td
                      class="label-cell"
                      style="width:50%;"
                    >
                      {{ item.label }}
                    </td>

                    <!-- 2) Valor -->
                    <td
                      class="value-cell"
                      style="width:10%;"
                    >
                      <span v-if="item.checked || item.value || item.default">
                        {{
                          item.options?.find(opt => opt.id === (item.value ?? item.default))?.label
                            ?? item.value ?? item.default ?? ''
                        }}
                      </span>
                    </td>

                    <!-- 3) Observación -->
                    <td
                      class="value-cell"
                      style="width:40%;"
                    >
                      {{ item.obs ?? '—' }}
                    </td>
                  </tr>
                </template>


                <!-- geoLocation -->
                <tr
                  v-for="(attr, index) in segmento.attributes.filter(attr => attr.type === 'geoLocation')"
                  :key="'geoLocation-' + index"
                >
                  <td class="label-cell">
                    Latitud:
                  </td>
                  <td class="value-cell">
                    {{ attr.default?.lat ?? '' }}
                  </td>
                  <td class="label-cell">
                    Longitud:
                  </td>
                  <td class="value-cell">
                    {{ attr.default?.lng ?? '' }}
                  </td>
                </tr>

                <!-- etiquetas o separadores -->
                <tr
                  v-for="(attr, index) in segmento.attributes.filter(attr =>
                    ['newLine', 'labelLine', 'labelLineH1', 'labelLineH2', 'labelLineH3', 'labelLineH4', 'labelLineH5'].includes(attr.type)
                  )"
                  :key="'label-line-' + index"
                >
                  <td colspan="4">
                    <template v-if="attr.type === 'newLine'">
                      <hr>
                    </template>
                    <template v-else-if="attr.type === 'labelLine'">
                      <span>{{ attr.text }}</span>
                    </template>
                    <template v-else-if="attr.type === 'labelLineH1'">
                      <h1>{{ attr.text }}</h1>
                    </template>
                    <template v-else-if="attr.type === 'labelLineH2'">
                      <h2>{{ attr.text }}</h2>
                    </template>
                    <template v-else-if="attr.type === 'labelLineH3'">
                      <h3>{{ attr.text }}</h3>
                    </template>
                    <template v-else-if="attr.type === 'labelLineH4'">
                      <h4>{{ attr.text }}</h4>
                    </template>
                    <template v-else-if="attr.type === 'labelLineH5'">
                      <h5>{{ attr.text }}</h5>
                    </template>
                  </td>
                </tr>

                <!-- verDoc: documentos publicados por id_doc -->
                <tr
                  v-for="(attr, i) in (segmento.attributes || []).filter(a => a.type === 'verDoc')"
                  :key="'verDoc-' + index + '-' + i"
                  class="page-break-row"
                >
                  <td
                    class="value-cell"
                    colspan="4"
                    style="padding: 0; border: none;"
                  >
                    <div class="verdoc-page-break">
                      <VerDoc :attr="attr" />
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK TECLES ====== -->
                <tr
                  v-for="(attr, chIdx) in (segmento.attributes || []).filter(a => a.type === 'checkListTecles')"
                  :key="'checkListTecles-' + index + '-' + chIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <table class="data-table tecles-table">
                        <colgroup>
                          <col style="width:25%;">
                          <col style="width:5%;">
                          <col style="width:5%;">
                          <col style="width:5%;">
                          <col style="width:5%;">
                          <col style="width:5%;">
                          <col style="width:3.5%;">
                          <col style="width:3.5%;">
                          <col style="width:3.5%;">
                          <col style="width:39.5%;">
                        </colgroup>
                        <thead>
                          <tr>
                            <th class="tecles-head-left">
                              EMPRESA:
                            </th>
                            <th class="vibro-day-cell">
                              L
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              J
                            </th>
                            <th class="vibro-day-cell">
                              V
                            </th>
                            <th class="tecles-state-head">
                              SI
                            </th>
                            <th class="tecles-state-head">
                              NO
                            </th>
                            <th class="tecles-state-head">
                              No Aplica
                            </th>
                            <th class="tecles-obs-head">
                              OBSERVACIONES
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td
                              class="tecles-section"
                              colspan="10"
                            >
                              DE CADENA
                            </td>
                          </tr>
                          <tr
                            v-for="(item, itemIdx) in getTeclesRows(attr)"
                            :key="'tech-item-' + itemIdx"
                          >
                            <td class="tecles-item-cell">
                              {{ itemIdx + 1 }} {{ getSpecialItemLabel(item) || '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'l') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'ma') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'mi') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'j') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'v') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasResultMark(item, 'si') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasResultMark(item, 'no') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasResultMark(item, 'na') ? 'X' : '' }}
                            </td>
                            <td class="tecles-obs-cell">
                              {{ getSpecialObs(item) || '' }}
                            </td>
                          </tr>
                          <tr>
                            <td
                              colspan="10"
                              class="vibro-footer-cell"
                            >
                              <div class="vibro-result-grid">
                                <div
                                  class="vibro-result-label"
                                  :class="{ 'vibro-result-selected': getVibroResultado(attr) === 'aprobada' }"
                                >
                                  APROBADA
                                </div>
                                <div
                                  class="vibro-result-label"
                                  :class="{ 'vibro-result-selected': getVibroResultado(attr) === 'reprobada' }"
                                >
                                  REPROBADA
                                </div>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK MONOFASICO / TRIFASICO ====== -->
                <tr
                  v-for="(attr, monoIdx) in (segmento.attributes || []).filter(a => a.type === 'checkMonofasicoTrifasico')"
                  :key="'mono-' + index + '-' + monoIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="mono-wrap">
                      <h4 class="mono-title">
                        {{ attr.label || 'CHECK MONOFASICO TRIFASICO' }}
                      </h4>
                      <div
                        v-if="attr.numeroInterno || attr.codigoColorMes"
                        style="font-size: 9px; padding: 3px 6px; background: #f8fafc; border: 1px solid #cbd5e1; border-bottom: none;"
                      >
                        <span v-if="attr.numeroInterno"><strong>N° Interno:</strong> {{ attr.numeroInterno }}</span>
                        <span v-if="attr.numeroInterno && attr.codigoColorMes"> &nbsp;|&nbsp; </span>
                        <span v-if="attr.codigoColorMes"><strong>Código de Color (Mes):</strong> {{ attr.codigoColorMes }}</span>
                      </div>

                      <table class="data-table mono-table">
                        <thead>
                          <tr>
                            <th
                              class="mono-head-item"
                              rowspan="2"
                            >
                              Elemento a inspeccionar
                            </th>
                            <th
                              class="mono-head-days"
                              colspan="5"
                            >
                              DIA
                            </th>
                            <th
                              class="mono-head-date"
                              rowspan="2"
                            >
                              Fecha reparacion
                            </th>
                            <th
                              class="mono-head-obs"
                              rowspan="2"
                            >
                              Observaciones
                            </th>
                          </tr>
                          <tr>
                            <th class="mono-day-cell">
                              L
                            </th>
                            <th class="mono-day-cell">
                              M
                            </th>
                            <th class="mono-day-cell">
                              M
                            </th>
                            <th class="mono-day-cell">
                              J
                            </th>
                            <th class="mono-day-cell">
                              V
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="(item, rIdx) in getSpecialRows(attr)"
                            :key="'mono-row-' + monoIdx + '-' + rIdx"
                          >
                            <td class="mono-item-cell">
                              {{ getSpecialItemLabel(item) || '—' }}
                            </td>
                            <td class="mono-check-cell">
                              {{ hasDayMark(item, 'l') ? 'X' : '' }}
                            </td>
                            <td class="mono-check-cell">
                              {{ hasDayMark(item, 'ma') ? 'X' : '' }}
                            </td>
                            <td class="mono-check-cell">
                              {{ hasDayMark(item, 'mi') ? 'X' : '' }}
                            </td>
                            <td class="mono-check-cell">
                              {{ hasDayMark(item, 'j') ? 'X' : '' }}
                            </td>
                            <td class="mono-check-cell">
                              {{ hasDayMark(item, 'v') ? 'X' : '' }}
                            </td>
                            <td class="mono-date-cell">
                              {{ getRepairDate(item) }}
                            </td>
                            <td class="mono-obs-cell">
                              {{ getSpecialObs(item) || '' }}
                            </td>
                          </tr>
                          <tr v-if="!getSpecialRows(attr).length">
                            <td
                              colspan="8"
                              class="value-cell"
                              style="text-align:center;"
                            >
                              — Sin registros —
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== REGISTRO INGRESO (ACCESOS) ====== -->
                <tr
                  v-for="(attr, ingIdx) in (segmento.attributes || []).filter(a => a.type === 'ingresoZanja')"
                  :key="'ingreso-' + index + '-' + ingIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <table class="data-table ingreso-table">
                        <colgroup>
                          <col style="width:25%;">
                          <col
                            v-for="n in 16"
                            :key="'ing-col-'+n"
                            style="width:4.6875%;"
                          >
                        </colgroup>
                        <thead>
                          <tr>
                            <th
                              class="ingreso-name-head"
                              rowspan="2"
                            >
                              NOMBRE TRABAJADOR:
                            </th>
                            <th
                              v-for="n in 8"
                              :key="'ing-h-'+n"
                              class="ingreso-access-head"
                              colspan="2"
                            >
                              ACCESO {{ n }}
                            </th>
                          </tr>
                          <tr>
                            <template
                              v-for="n in 8"
                              :key="'ing-sh-'+n"
                            >
                              <th class="ingreso-sub-head">
                                Hora Entrada
                              </th>
                              <th class="ingreso-sub-head">
                                Hora Salida
                              </th>
                            </template>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="(row, rIdx) in getIngresoRows(attr)"
                            :key="'ing-r-'+ingIdx+'-'+rIdx"
                          >
                            <td class="ingreso-name-cell">
                              {{ row.nombre }}
                            </td>
                            <template
                              v-for="n in 8"
                              :key="'ing-c-'+rIdx+'-'+n"
                            >
                              <td class="ingreso-time-cell">
                                {{ getIngresoTime(row, n, 'entrada') }}
                              </td>
                              <td class="ingreso-time-cell">
                                {{ getIngresoTime(row, n, 'salida') }}
                              </td>
                            </template>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHEQUEO EXTENSION ELECTRICA ====== -->
                <tr
                  v-for="(attr, exIdx) in (segmento.attributes || []).filter(a => a.type === 'chequeoExtensionElectrica')"
                  :key="'ext-' + index + '-' + exIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <template
                        v-for="(group, gIdx) in getExtensionGroups(attr)"
                        :key="'ext-g-'+exIdx+'-'+gIdx"
                      >
                        <table class="data-table ext-table">
                          <thead>
                            <tr>
                              <th class="vibro-head-left">
                                EMPRESA:
                              </th>
                              <th class="vibro-day-cell">
                                L
                              </th>
                              <th class="vibro-day-cell">
                                M
                              </th>
                              <th class="vibro-day-cell">
                                M
                              </th>
                              <th class="vibro-day-cell">
                                J
                              </th>
                              <th class="vibro-day-cell">
                                V
                              </th>
                              <th class="vibro-head-obs">
                                OBSERVACIONES
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr>
                              <td
                                class="ext-section"
                                colspan="6"
                              >
                                EXTENSION ELECTRICA N ° {{ group.numero }}
                              </td>
                              <td class="vibro-obs-cell" />
                            </tr>
                            <tr
                              v-for="(row, rIdx) in group.rows"
                              :key="'ext-row-'+gIdx+'-'+rIdx"
                            >
                              <td class="vibro-item-cell">
                                {{ row.label }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'l') ? 'X' : '' }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'ma') ? 'X' : '' }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'mi') ? 'X' : '' }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'j') ? 'X' : '' }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'v') ? 'X' : '' }}
                              </td>
                              <td class="vibro-obs-cell">
                                {{ getSpecialObs(row.data) || '' }}
                              </td>
                            </tr>
                            <tr>
                              <td
                                colspan="7"
                                class="vibro-footer-cell"
                              >
                                <div class="vibro-result-grid">
                                  <div
                                    class="vibro-result-label"
                                    :class="{ 'vibro-result-selected': group.resultado === 'aprobada' }"
                                  >
                                    APROBADA
                                  </div>
                                  <div
                                    class="vibro-result-label"
                                    :class="{ 'vibro-result-selected': group.resultado === 'reprobada' }"
                                  >
                                    REPROBADA
                                  </div>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </template>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECKLIST HERRAMIENTAS MANUALES ====== -->
                <tr
                  v-for="(attr, hmIdx) in (segmento.attributes || []).filter(a => a.type === 'checkListHerramientasManuales')"
                  :key="'hm-' + index + '-' + hmIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <table class="data-table hm-table">
                        <thead>
                          <tr>
                            <th class="hm-left-head" />
                            <th
                              class="hm-days-head"
                              colspan="5"
                            >
                              Condiciones
                            </th>
                            <th
                              class="hm-obs-head"
                              rowspan="2"
                            >
                              Observaciones
                            </th>
                          </tr>
                          <tr>
                            <th class="hm-title-head">
                              Herramientas Manuales
                            </th>
                            <th class="vibro-day-cell">
                              L
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              J
                            </th>
                            <th class="vibro-day-cell">
                              V
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="(row, rIdx) in getManualToolsRows1(attr)"
                            :key="'hm-r1-' + hmIdx + '-' + rIdx"
                          >
                            <td :class="row.highlight ? 'hm-item-highlight' : 'hm-item'">
                              {{ row.label }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'l') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'ma') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'mi') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'j') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'v') ? 'X' : '' }}
                            </td>
                            <td class="hm-obs-cell">
                              {{ getSpecialObs(row.data) || '' }}
                            </td>
                          </tr>

                          <tr>
                            <td
                              class="hm-note-cell"
                              colspan="7"
                            >
                              NOTA: VERIFICAR AISLACIÓN DE ESTAS HERRAMIENTAS
                            </td>
                          </tr>

                          <tr>
                            <td class="hm-section2-head">
                              TRABAJOS MECÁNICOS
                            </td>
                            <td class="hm-days-inline-head">
                              L
                            </td>
                            <td class="hm-days-inline-head">
                              M
                            </td>
                            <td class="hm-days-inline-head">
                              M
                            </td>
                            <td class="hm-days-inline-head">
                              J
                            </td>
                            <td class="hm-days-inline-head">
                              V
                            </td>
                            <td class="hm-days-inline-head hm-inline-obs">
                              Observaciones
                            </td>
                          </tr>

                          <tr
                            v-for="(row, rIdx) in getManualToolsRows2(attr)"
                            :key="'hm-r2-' + hmIdx + '-' + rIdx"
                          >
                            <td class="hm-item">
                              {{ row.label }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'l') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'ma') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'mi') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'j') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'v') ? 'X' : '' }}
                            </td>
                            <td class="hm-obs-cell">
                              {{ getSpecialObs(row.data) || '' }}
                            </td>
                          </tr>

                          <tr>
                            <td
                              class="hm-note-cell hm-bottom-note"
                              colspan="7"
                            >
                              NOTA: ELIMINAR Y REQUISAR HERRAMIENTAS HECHIZAS ESTÁN PROHIBIDAS EN LA EMPRESA
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== INSPECCION CAMION ====== -->
                <tr
                  v-for="(attr, camIdx) in (segmento.attributes || []).filter(isTruckInspectionAttr)"
                  :key="'camion-' + index + '-' + camIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <table class="data-table camion-table">
                        <colgroup>
                          <col style="width:25%;">
                          <col
                            v-for="n in 12"
                            :key="'cam-col-'+n"
                            style="width:6.25%;"
                          >
                        </colgroup>
                        <thead>
                          <tr>
                            <th class="cam-left-head">
                              MES:
                            </th>
                            <th
                              class="cam-week-head cam-week-1"
                              colspan="3"
                            >
                              1ra semana<br>CUMPLE
                            </th>
                            <th
                              class="cam-week-head cam-week-2"
                              colspan="3"
                            >
                              2da semana<br>CUMPLE
                            </th>
                            <th
                              class="cam-week-head cam-week-1"
                              colspan="3"
                            >
                              3ra semana<br>CUMPLE
                            </th>
                            <th
                              class="cam-week-head cam-week-2"
                              colspan="3"
                            >
                              4ta semana<br>CUMPLE
                            </th>
                          </tr>
                          <tr>
                            <th class="cam-left-head">
                              EMPRESA:
                            </th>
                            <th class="cam-si">
                              SI
                            </th><th class="cam-no">
                              NO
                            </th><th class="cam-na">
                              N/A
                            </th>
                            <th class="cam-si">
                              SI
                            </th><th class="cam-no">
                              NO
                            </th><th class="cam-na">
                              N/A
                            </th>
                            <th class="cam-si">
                              SI
                            </th><th class="cam-no">
                              NO
                            </th><th class="cam-na">
                              N/A
                            </th>
                            <th class="cam-si">
                              SI
                            </th><th class="cam-no">
                              NO
                            </th><th class="cam-na">
                              N/A
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="(row, rIdx) in getTruckRowsForPrint(attr)"
                            :key="'cam-row-' + camIdx + '-' + rIdx"
                          >
                            <template v-if="row.isSection">
                              <td
                                class="cam-section"
                                colspan="13"
                              >
                                {{ row.label }}
                              </td>
                            </template>
                            <template v-else>
                              <td class="cam-item">
                                {{ row.label }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 1, 'si') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 1, 'no') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 1, 'na') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 2, 'si') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 2, 'no') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 2, 'na') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 3, 'si') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 3, 'no') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 3, 'na') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 4, 'si') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 4, 'no') }}
                              </td>
                              <td class="cam-mark-cell">
                                {{ getTruckWeekMark(row.data, 4, 'na') }}
                              </td>
                            </template>
                          </tr>

                          <tr>
                            <td class="cam-week-col">
                              Semana
                            </td>
                            <td
                              class="cam-section"
                              colspan="6"
                            >
                              CAUSAS O MOTIVOS DE LAS OBSERVACIONES DETECTADAS.
                            </td>
                            <td
                              class="cam-section"
                              colspan="6"
                            >
                              ACCIÓN A REALIZAR/ RESPONSABLE
                            </td>
                          </tr>
                          <tr>
                            <td class="cam-week-col">
                              1°
                            </td>
                            <td colspan="6" />
                            <td colspan="6" />
                          </tr>
                          <tr>
                            <td class="cam-week-col">
                              2°
                            </td>
                            <td colspan="6" />
                            <td colspan="6" />
                          </tr>
                          <tr>
                            <td class="cam-week-col">
                              3°
                            </td>
                            <td colspan="6" />
                            <td colspan="6" />
                          </tr>
                          <tr>
                            <td class="cam-week-col">
                              4°
                            </td>
                            <td colspan="6" />
                            <td colspan="6" />
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK DISPENSADOR AGUA POTABLE ====== -->
                <tr
                  v-for="(attr, dispIdx) in (segmento.attributes || []).filter(a => a.type === 'checkDispensadorAguaPotable')"
                  :key="'dispensador-' + index + '-' + dispIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <table class="data-table disp-table">
                        <thead>
                          <tr>
                            <th class="disp-act-col">
                              ACTIVIDAD
                            </th>
                            <th class="vibro-day-cell">
                              L
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              J
                            </th>
                            <th class="vibro-day-cell">
                              V
                            </th>
                            <th class="disp-resp-col">
                              RESPONSABLE
                            </th>
                            <th class="disp-fecha-col">
                              FECHA
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td class="disp-subhead-cell">
                              1.0&nbsp;&nbsp;&nbsp;CÓDIGO DE FALLAS
                            </td>
                            <td class="vibro-mark-cell" />
                            <td class="vibro-mark-cell" />
                            <td class="vibro-mark-cell" />
                            <td class="vibro-mark-cell" />
                            <td class="vibro-mark-cell" />
                            <td class="disp-blank-cell" />
                            <td class="disp-blank-cell" />
                          </tr>

                          <tr
                            v-for="(row, rIdx) in getDispRowsForPrint(attr)"
                            :key="'disp-row-' + dispIdx + '-' + rIdx"
                          >
                            <td class="disp-item-cell">
                              {{ row.code }}&nbsp;&nbsp;{{ row.label }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'l') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'ma') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'mi') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'j') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(row.data, 'v') ? 'X' : '' }}
                            </td>
                            <td class="disp-blank-cell">
                              {{ row.data?.responsable ?? '' }}
                            </td>
                            <td class="disp-blank-cell">
                              {{ formatDate(row.data?.fecha) || row.data?.fecha || '' }}
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      <table class="data-table disp-obs-table">
                        <tbody>
                          <tr>
                            <td class="disp-obs-title">
                              OBSERVACIONES: <span class="disp-obs-line">{{ getDispObs(attr) }}</span>
                            </td>
                          </tr>
                          <tr
                            v-for="n in 5"
                            :key="'disp-obs-line-' + dispIdx + '-' + n"
                          >
                            <td class="disp-obs-empty" />
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK EQUIPOS ILUMINACION ====== -->
                <tr
                  v-for="(attr, iluIdx) in (segmento.attributes || []).filter(a => a.type === 'checkEquiposIluminacion')"
                  :key="'iluminacion-' + index + '-' + iluIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <div
                        v-if="attr.codigoColorMes"
                        style="font-size: 9px; padding: 3px 6px; background: #f8fafc; border: 1px solid #cbd5e1; border-bottom: none;"
                      >
                        <strong>Código de Color Mantención (Mes):</strong> {{ attr.codigoColorMes }}
                      </div>
                      <table class="data-table ilum-table">
                        <thead>
                          <tr>
                            <th class="ilum-head-left">
                              Elemento
                            </th>
                            <th
                              class="ilum-head-state"
                              colspan="5"
                            >
                              Estado
                            </th>
                            <th
                              class="ilum-head-obs"
                              rowspan="2"
                            >
                              Observaciones
                            </th>
                          </tr>
                          <tr>
                            <th class="ilum-head-left" />
                            <th class="vibro-day-cell">
                              L
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              J
                            </th>
                            <th class="vibro-day-cell">
                              V
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="(row, rIdx) in getIlumRowsForPrint(attr)"
                            :key="'ilum-item-' + iluIdx + '-' + rIdx"
                          >
                            <template v-if="row.isSection">
                              <td
                                class="ilum-section-cell"
                                colspan="7"
                              >
                                {{ row.label }}
                              </td>
                            </template>
                            <template v-else>
                              <td class="ilum-item-cell">
                                {{ row.label }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'l') ? 'X' : '' }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'ma') ? 'X' : '' }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'mi') ? 'X' : '' }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'j') ? 'X' : '' }}
                              </td>
                              <td class="vibro-mark-cell">
                                {{ hasDayMark(row.data, 'v') ? 'X' : '' }}
                              </td>
                              <td class="ilum-obs-cell">
                                {{ getSpecialObs(row.data) || '' }}
                              </td>
                            </template>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK MARTILLO DEMOLEDOR ====== -->
                <tr
                  v-for="(attr, marIdx) in (segmento.attributes || []).filter(a => a.type === 'checkeoMartilloDemoledor')"
                  :key="'martillo-' + index + '-' + marIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <table class="data-table martillo-table">
                        <thead>
                          <tr>
                            <th
                              class="martillo-head-left"
                              colspan="2"
                            >
                              EMPRESA: {{ getVibroEmpresa(attr) }}
                            </th>
                            <th class="vibro-day-cell">
                              L
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              J
                            </th>
                            <th class="vibro-day-cell">
                              V
                            </th>
                            <th class="vibro-head-obs">
                              OBSERVACION
                            </th>
                          </tr>
                          <tr>
                            <th class="martillo-n-col">
                              N°
                            </th>
                            <th class="martillo-item-head">
                              VERIFICACIÓN ESTRUCTURAL
                            </th>
                            <th class="vibro-day-cell" />
                            <th class="vibro-day-cell" />
                            <th class="vibro-day-cell" />
                            <th class="vibro-day-cell" />
                            <th class="vibro-day-cell" />
                            <th class="vibro-head-obs" />
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="(item, rIdx) in getSpecialRows(attr)"
                            :key="'mart-item-' + marIdx + '-' + rIdx"
                          >
                            <td class="martillo-n-col">
                              {{ rIdx + 1 }}
                            </td>
                            <td class="martillo-item-cell">
                              {{ getSpecialItemLabel(item) || '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'l') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'ma') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'mi') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'j') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'v') ? 'X' : '' }}
                            </td>
                            <td class="vibro-obs-cell">
                              {{ getSpecialObs(item) || '' }}
                            </td>
                          </tr>

                          <tr v-if="!getSpecialRows(attr).length">
                            <td
                              class="value-cell"
                              colspan="8"
                              style="text-align:center;"
                            >
                              — Sin registros —
                            </td>
                          </tr>

                          <tr>
                            <td
                              colspan="8"
                              class="vibro-footer-cell"
                            >
                              <div class="vibro-result-grid">
                                <div
                                  class="vibro-result-label"
                                  :class="{ 'vibro-result-selected': getMartilloResultado(attr) === 'aprobada' }"
                                >
                                  APROBADA
                                </div>
                                <div
                                  class="vibro-result-label"
                                  :class="{ 'vibro-result-selected': getMartilloResultado(attr) === 'reprobada' }"
                                >
                                  REPROBADA
                                </div>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>

                      <div
                        v-if="getMartilloObs(attr)"
                        class="martillo-obs-note"
                      >
                        <strong>OBSERVACIONES:</strong> {{ getMartilloObs(attr) }}
                      </div>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK BETONERA ====== -->
                <tr
                  v-for="(attr, betIdx) in (segmento.attributes || []).filter(a => a.type === 'chequeoSeguridadBetonera')"
                  :key="'betonera-' + index + '-' + betIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <div
                        v-if="attr.identificadorEquipo || attr.operadorEquipo || attr.codigoColorMes"
                        style="font-size: 9px; padding: 3px 6px; background: #f8fafc; border: 1px solid #cbd5e1; border-bottom: none;"
                      >
                        <span v-if="attr.identificadorEquipo"><strong>N° Interno / Marca:</strong> {{ attr.identificadorEquipo }}</span>
                        <span v-if="attr.operadorEquipo"> &nbsp;|&nbsp; <strong>Operador:</strong> {{ attr.operadorEquipo }}</span>
                        <span v-if="attr.codigoColorMes"> &nbsp;|&nbsp; <strong>Código de Color (Mes):</strong> {{ attr.codigoColorMes }}</span>
                      </div>
                      <table class="data-table vibro-table">
                        <thead>
                          <tr>
                            <th class="vibro-head-left">
                              EMPRESA: {{ getVibroEmpresa(attr) }}
                            </th>
                            <th class="vibro-day-cell">
                              L
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              J
                            </th>
                            <th class="vibro-day-cell">
                              V
                            </th>
                            <th class="vibro-head-obs">
                              OBSERVACIÓN
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td
                              class="betonera-detail-cell"
                              colspan="6"
                            >
                              DETALLE: CHECK CUMPLE. CRUZ NO CUMPLE. NO APLICA N/A
                            </td>
                            <td class="vibro-obs-cell" />
                          </tr>

                          <tr
                            v-for="(item, rIdx) in getSpecialRows(attr)"
                            :key="'bet-item-' + betIdx + '-' + rIdx"
                          >
                            <td class="vibro-item-cell">
                              {{ getVibroItemText(item, rIdx) }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'l') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'ma') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'mi') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'j') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'v') ? 'X' : '' }}
                            </td>
                            <td class="vibro-obs-cell">
                              {{ getSpecialObs(item) || '' }}
                            </td>
                          </tr>

                          <tr v-if="!getSpecialRows(attr).length">
                            <td
                              class="value-cell"
                              colspan="7"
                              style="text-align:center;"
                            >
                              — Sin registros —
                            </td>
                          </tr>

                          <tr>
                            <td
                              colspan="7"
                              class="vibro-footer-cell"
                            >
                              <div class="vibro-result-grid">
                                <div
                                  class="vibro-result-label"
                                  :class="{ 'vibro-result-selected': getBetoneraResultado(attr) === 'aprobada' }"
                                >
                                  APROBADA
                                </div>
                                <div
                                  class="vibro-result-label"
                                  :class="{ 'vibro-result-selected': getBetoneraResultado(attr) === 'reprobada' }"
                                >
                                  REPROBADA
                                </div>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK VIBROPISON ====== -->
                <tr
                  v-for="(attr, vibroIdx) in (segmento.attributes || []).filter(a => a.type === 'vibropison')"
                  :key="'vibro-' + index + '-' + vibroIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="vibro-wrap">
                      <div
                        v-if="attr.identificadorEquipo || attr.operadorEquipo || attr.codigoColorMes"
                        style="font-size: 9px; padding: 3px 6px; background: #f8fafc; border: 1px solid #cbd5e1; border-bottom: none;"
                      >
                        <span v-if="attr.identificadorEquipo"><strong>N° Interno / Marca:</strong> {{ attr.identificadorEquipo }}</span>
                        <span v-if="attr.operadorEquipo"> &nbsp;|&nbsp; <strong>Operador:</strong> {{ attr.operadorEquipo }}</span>
                        <span v-if="attr.codigoColorMes"> &nbsp;|&nbsp; <strong>Código de Color (Mes):</strong> {{ attr.codigoColorMes }}</span>
                      </div>
                      <table class="data-table vibro-table">
                        <thead>
                          <tr>
                            <th class="vibro-head-left">
                              EMPRESA: {{ getVibroEmpresa(attr) }}
                            </th>
                            <th class="vibro-day-cell">
                              L
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              M
                            </th>
                            <th class="vibro-day-cell">
                              J
                            </th>
                            <th class="vibro-day-cell">
                              V
                            </th>
                            <th class="vibro-head-obs">
                              OBSERVACION
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td
                              class="vibro-section"
                              colspan="7"
                            >
                              DEL EQUIPO
                            </td>
                          </tr>

                          <tr
                            v-for="(item, rIdx) in getVibroEquipoRows(attr)"
                            :key="'vibro-eq-' + vibroIdx + '-' + rIdx"
                          >
                            <td class="vibro-item-cell">
                              {{ getVibroItemText(item, rIdx) }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'l') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'ma') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'mi') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'j') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'v') ? 'X' : '' }}
                            </td>
                            <td class="vibro-obs-cell">
                              {{ getSpecialObs(item) || '' }}
                            </td>
                          </tr>

                          <tr>
                            <td
                              class="vibro-section"
                              colspan="7"
                            >
                              OTROS
                            </td>
                          </tr>

                          <tr
                            v-for="(item, oIdx) in getVibroOtrosRows(attr)"
                            :key="'vibro-ot-' + vibroIdx + '-' + oIdx"
                          >
                            <td class="vibro-item-cell">
                              {{ getVibroItemText(item, getVibroEquipoRows(attr).length + oIdx) }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'l') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'ma') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'mi') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'j') ? 'X' : '' }}
                            </td>
                            <td class="vibro-mark-cell">
                              {{ hasDayMark(item, 'v') ? 'X' : '' }}
                            </td>
                            <td class="vibro-obs-cell">
                              {{ getSpecialObs(item) || '' }}
                            </td>
                          </tr>

                          <tr v-if="!getSpecialRows(attr).length">
                            <td
                              class="value-cell"
                              colspan="7"
                              style="text-align:center;"
                            >
                              — Sin registros —
                            </td>
                          </tr>

                          <tr>
                            <td
                              colspan="7"
                              class="vibro-footer-cell"
                            >
                              <div class="vibro-result-grid">
                                <div
                                  class="vibro-result-label"
                                  :class="{ 'vibro-result-selected': getVibroResultado(attr) === 'aprobada' }"
                                >
                                  APROBADA
                                </div>
                                <div
                                  class="vibro-result-label"
                                  :class="{ 'vibro-result-selected': getVibroResultado(attr) === 'reprobada' }"
                                >
                                  REPROBADA
                                </div>
                              </div>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK EXTINTORES ====== -->
                <tr
                  v-for="(attr, extIdx) in (segmento.attributes || []).filter(a => ['checkExtintores', 'checkextintores', 'CHECK EXTINTORES'].includes(a.type))"
                  :key="'extintores-' + index + '-' + extIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="extintor-print-wrap">
                      <template v-if="getExtintorRowsForPrint(attr).length">
                        <div
                          v-for="(ext, rowIdx) in getExtintorRowsForPrint(attr)"
                          :key="'ext-row-' + extIdx + '-' + rowIdx"
                          class="extintor-card"
                        >
                          <div class="extintor-card-title">
                            EXTINTOR {{ rowIdx + 1 }}
                          </div>
                          <table class="data-table extintor-vertical-table">
                            <thead>
                              <tr>
                                <th class="extintor-concept-col">
                                  CONCEPTO
                                </th>
                                <th class="extintor-state-col">
                                  ESTADO
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td class="extintor-concept-col">
                                  Capacidad nominal del extintor (KG)
                                </td>
                                <td class="extintor-state-col">
                                  {{ ext.capacidadNominal || '—' }}
                                </td>
                              </tr>
                              <tr>
                                <td class="extintor-concept-col">
                                  Potencial de extinción
                                </td>
                                <td class="extintor-state-col">
                                  {{ ext.potencialExtincion || '—' }}
                                </td>
                              </tr>
                              <tr
                                v-for="(label, cIdx) in getExtintorCheckLabels(attr, ext)"
                                :key="'ext-c-' + extIdx + '-' + rowIdx + '-' + cIdx"
                              >
                                <td class="extintor-concept-col">
                                  {{ label }}
                                </td>
                                <td class="extintor-state-col">
                                  {{ getExtintorCheckValue(ext, cIdx) || '—' }}
                                </td>
                              </tr>
                              <tr>
                                <td class="extintor-concept-col">
                                  Clase del extintor
                                </td>
                                <td class="extintor-state-col">
                                  {{ ext.claseExtintor || '—' }}
                                </td>
                              </tr>
                              <tr>
                                <td class="extintor-concept-col">
                                  Ubicación
                                </td>
                                <td class="extintor-state-col">
                                  {{ ext.ubicacion || '—' }}
                                </td>
                              </tr>
                              <tr>
                                <td class="extintor-concept-col">
                                  N° de sello
                                </td>
                                <td class="extintor-state-col">
                                  {{ ext.nroSello || '—' }}
                                </td>
                              </tr>
                              <tr>
                                <td class="extintor-concept-col">
                                  Fecha de vencimiento
                                </td>
                                <td class="extintor-state-col">
                                  {{ formatDate(ext.fechaVencimiento) || ext.fechaVencimiento || '—' }}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </template>
                      <div
                        v-else
                        class="value-cell"
                        style="text-align:center;"
                      >
                        — Sin registros de extintores —
                      </div>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK EPP ====== -->
                <tr
                  v-for="(attr, eppIdx) in (segmento.attributes || []).filter(a => ['checkEpp', 'checkEPP', 'inspeccionEpp', 'inspeccionEPP'].includes(a.type))"
                  :key="'epp-' + index + '-' + eppIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="epp-print-wrap">
                      <template v-if="getEppRowsForPrint(attr).length">
                        <div
                          v-for="(row, rowIdx) in getEppRowsForPrint(attr)"
                          :key="'epp-row-' + eppIdx + '-' + rowIdx"
                          class="epp-card"
                        >
                          <div class="epp-card-title">
                            REGISTRO {{ rowIdx + 1 }}
                            <span v-if="row.nombre"> - {{ row.nombre }}</span>
                            <span v-if="row.cargo"> ({{ row.cargo }})</span>
                          </div>

                          <table class="data-table epp-print-table">
                            <thead>
                              <tr>
                                <th class="epp-item-col">
                                  Elemento
                                </th>
                                <th class="epp-state-col">
                                  Estado
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr
                                v-for="(item, iIdx) in row.items"
                                :key="'epp-item-' + eppIdx + '-' + rowIdx + '-' + iIdx"
                              >
                                <td class="epp-item-col">
                                  {{ item.label }}
                                </td>
                                <td class="epp-state-col">
                                  {{ getEppStateLabel(item.estado) || '—' }}
                                </td>
                              </tr>
                              <tr>
                                <td class="epp-item-col">
                                  Observación general
                                </td>
                                <td class="epp-state-col epp-obs-cell">
                                  {{ row.observacionGeneral || '—' }}
                                </td>
                              </tr>
                              <tr>
                                <td class="epp-item-col">
                                  Foto
                                </td>
                                <td class="epp-state-col epp-photo-cell">
                                  <div
                                    v-if="row.galeria.length"
                                    class="mc-img-wrap"
                                  >
                                    <img
                                      v-for="(foto, fIdx) in row.galeria"
                                      :key="'epp-foto-' + eppIdx + '-' + rowIdx + '-' + fIdx"
                                      :src="resolveImgSrc(foto)"
                                      class="mc-img"
                                    >
                                  </div>
                                  <span v-else>—</span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </template>
                      <div
                        v-else
                        class="value-cell"
                        style="text-align:center;"
                      >
                        — Sin registros EPP —
                      </div>
                    </div>
                  </td>
                </tr>

                <!-- ====== CHECK BAÑOS E INSTALACIONES ====== -->
                <tr
                  v-for="(attr, banIdx) in (segmento.attributes || []).filter(a => ['checkBanosInstalaciones', 'checkBanos', 'CHECK BANOS INSTALACIONES'].includes(a.type))"
                  :key="'banos-' + index + '-' + banIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="banos-print-wrap">
                      <template v-if="getBanosBlocksForPrint(attr).length">
                        <div
                          v-for="(block, bIdx) in getBanosBlocksForPrint(attr)"
                          :key="'banos-block-' + banIdx + '-' + bIdx"
                          class="banos-block"
                        >
                          <div class="banos-block-title">
                            {{ block.title || `Bloque ${bIdx + 1}` }}
                          </div>
                          <table class="data-table banos-print-table">
                            <thead>
                              <tr>
                                <th class="banos-num-col">
                                  N°
                                </th>
                                <th class="banos-question-col">
                                  Pregunta
                                </th>
                                <th class="banos-state-col">
                                  Estado
                                </th>
                                <th class="banos-obs-col">
                                  Observación
                                </th>
                                <th class="banos-date-col">
                                  Fecha Corrección
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr
                                v-for="(item, iIdx) in block.items"
                                :key="'ban-item-' + banIdx + '-' + bIdx + '-' + iIdx"
                              >
                                <td class="banos-num-col">
                                  {{ item.numero || (iIdx + 1) }}
                                </td>
                                <td class="banos-question-col">
                                  {{ item.pregunta || '—' }}
                                </td>
                                <td class="banos-state-col">
                                  {{ getBanosStateLabel(item.estado) || '—' }}
                                </td>
                                <td class="banos-obs-col">
                                  {{ item.observacion || '—' }}
                                </td>
                                <td class="banos-date-col">
                                  {{ formatDate(item.fechaCorreccion) || item.fechaCorreccion || '—' }}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </template>
                      <div
                        v-else
                        class="value-cell"
                        style="text-align:center;"
                      >
                        — Sin registros de baños/instalaciones —
                      </div>
                    </div>
                  </td>
                </tr>

                <!-- ====== ATS TOGGLES ====== -->
                <tr
                  v-for="(attr, atsIdx) in (segmento.attributes || []).filter(a => ['atsToggles', 'atsBloquesToggle', 'ATS BLOQUES TOGGLE'].includes(a.type))"
                  :key="'ats-toggle-' + index + '-' + atsIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="ats-print-wrap">
                      <template v-if="getAtsBlocksForPrint(attr).length">
                        <div
                          v-for="(block, bIdx) in getAtsBlocksForPrint(attr)"
                          :key="'ats-block-' + atsIdx + '-' + bIdx"
                          class="ats-block"
                        >
                          <div class="ats-block-title">
                            {{ block.title || `Bloque ${bIdx + 1}` }}
                          </div>
                          <table class="data-table ats-print-table">
                            <thead>
                              <tr>
                                <th class="ats-num-col">
                                  N°
                                </th>
                                <th class="ats-item-col">
                                  Ítem
                                </th>
                                <th class="ats-tick-col">
                                  Tick
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr
                                v-for="(item, iIdx) in block.items"
                                :key="'ats-item-' + atsIdx + '-' + bIdx + '-' + iIdx"
                              >
                                <td class="ats-num-col">
                                  {{ item.numero || (iIdx + 1) }}
                                </td>
                                <td class="ats-item-col">
                                  {{ item.label || '—' }}
                                </td>
                                <td class="ats-tick-col">
                                  {{ getAtsTickLabel(item.tick) }}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </template>
                      <div
                        v-else
                        class="value-cell"
                        style="text-align:center;"
                      >
                        — Sin bloques ATS —
                      </div>
                    </div>
                  </td>
                </tr>

                <!-- ====== ATS TAREA ====== -->
                <tr
                  v-for="(attr, tareaIdx) in (segmento.attributes || []).filter(a => ['tarea', 'tareaAts', 'TAREA ATS'].includes(a.type))"
                  :key="'ats-tarea-' + index + '-' + tareaIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="ats-print-wrap">
                      <template v-if="getAtsTareaRowsForPrint(attr).length">
                        <table class="data-table ats-task-table">
                          <thead>
                            <tr>
                              <th class="ats-task-etapa-col">
                                Tarea o Etapas del Trabajo a Realizar
                              </th>
                              <th class="ats-task-peligro-col">
                                Peligro
                              </th>
                              <th class="ats-task-riesgo-col">
                                Riesgo (ver Tabla N°1)
                              </th>
                              <th class="ats-task-po-col">
                                P.O
                              </th>
                              <th class="ats-task-cp-col">
                                C.P
                              </th>
                              <th class="ats-task-pond-col">
                                Ponderación
                              </th>
                              <th class="ats-task-medidas-col">
                                Medidas de Control Propuestas
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="(row, rIdx) in getAtsTareaRowsForPrint(attr)"
                              :key="'ats-task-row-' + tareaIdx + '-' + rIdx"
                            >
                              <td class="ats-task-etapa-col">
                                {{ row.tareaEtapa || '—' }}
                              </td>
                              <td class="ats-task-peligro-col">
                                <template v-if="row.peligrosDetalle.length">
                                  <div
                                    v-for="(p, pIdx) in row.peligrosDetalle"
                                    :key="'ats-peligro-' + tareaIdx + '-' + rIdx + '-' + pIdx"
                                    class="ats-multi-block"
                                  >
                                    {{ p.peligro || '—' }}
                                  </div>
                                </template>
                                <template v-else>
                                  {{ row.peligro || '—' }}
                                </template>
                              </td>
                              <td class="ats-task-riesgo-col">
                                <template v-if="row.peligrosDetalle.length">
                                  <div
                                    v-for="(p, pIdx) in row.peligrosDetalle"
                                    :key="'ats-riesgo-wrap-' + tareaIdx + '-' + rIdx + '-' + pIdx"
                                    class="ats-multi-block"
                                  >
                                    <template v-if="p.riesgos.length">
                                      <div
                                        v-for="(r, rrIdx) in p.riesgos"
                                        :key="'ats-riesgo-' + tareaIdx + '-' + rIdx + '-' + pIdx + '-' + rrIdx"
                                      >
                                        {{ rrIdx + 1 }}. {{ r }}
                                      </div>
                                    </template>
                                    <template v-else>
                                      —
                                    </template>
                                  </div>
                                </template>
                                <template v-else>
                                  {{ row.riesgo || '—' }}
                                </template>
                              </td>
                              <td class="ats-task-po-col">
                                {{ row.po || '—' }}
                              </td>
                              <td class="ats-task-cp-col">
                                {{ row.cp || '—' }}
                              </td>
                              <td class="ats-task-pond-col">
                                {{ row.ponderacion || '—' }}
                              </td>
                              <td class="ats-task-medidas-col">
                                {{ row.medidasControl || '—' }}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </template>
                      <div
                        v-else
                        class="value-cell"
                        style="text-align:center;"
                      >
                        — Sin registros de tareas ATS —
                      </div>
                    </div>
                  </td>
                </tr>

                <!-- ====== CONDICIONES SEGURIDAD TRABAJO ====== -->
                <tr
                  v-for="(attr, csIdx) in (segmento.attributes || []).filter(a => isCondicionesSeguridadType(a.type))"
                  :key="'cond-seg-' + index + '-' + csIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="condseg-print-wrap">
                      <template
                        v-for="(grp, gIdx) in getCondicionesSeguridadGroupsForPrint(attr)"
                        :key="'cs-group-' + csIdx + '-' + gIdx"
                      >
                        <div class="condseg-group-title">
                          {{ grp.groupTitle || 'Condiciones de Seguridad' }}
                        </div>

                        <div
                          v-for="(block, bIdx) in grp.blocks"
                          :key="'cs-block-' + csIdx + '-' + gIdx + '-' + bIdx"
                          class="condseg-block"
                        >
                          <div
                            v-if="block.sectionTitle"
                            class="condseg-section-title"
                          >
                            {{ block.sectionTitle }}
                          </div>
                          <div class="condseg-block-title">
                            {{ block.title || `Bloque ${bIdx + 1}` }}
                            <span class="condseg-apply-chip">{{ block.aplicaLabel }}</span>
                          </div>
                          <div
                            v-if="block.infoText"
                            class="condseg-info-text"
                          >
                            {{ block.infoText }}
                          </div>

                          <table class="data-table condseg-print-table">
                            <thead>
                              <tr>
                                <th class="condseg-code-col">
                                  Item
                                </th>
                                <th class="condseg-item-col">
                                  Descripción
                                </th>
                                <th class="condseg-state-col">
                                  Estado
                                </th>
                                <th class="condseg-sev-col">
                                  Severidad
                                </th>
                                <th class="condseg-obs-col">
                                  Observación
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr
                                v-for="(item, iIdx) in block.items"
                                :key="'cs-item-' + csIdx + '-' + gIdx + '-' + bIdx + '-' + iIdx"
                              >
                                <td class="condseg-code-col">
                                  {{ item.codigo || (iIdx + 1) }}
                                </td>
                                <td class="condseg-item-col">
                                  {{ item.label || '—' }}
                                </td>
                                <td class="condseg-state-col">
                                  {{ item.estado || '—' }}
                                </td>
                                <td class="condseg-sev-col">
                                  {{ item.severidad || '—' }}
                                </td>
                                <td class="condseg-obs-col">
                                  {{ item.observacion || '—' }}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </template>
                    </div>
                  </td>
                </tr>

                <!-- ====== FALLBACK: atributos sin renderer específico ====== -->
                <tr
                  v-for="(attr, fbIdx) in (segmento.attributes || []).filter(isUnhandledPrintableAttr)"
                  :key="'fallback-' + index + '-' + fbIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="em-wrap">
                      <div class="em-title">
                        {{ attr.label || attr.type }}
                      </div>
                      <table
                        class="data-table em-table"
                        style="margin-top: 8px;"
                      >
                        <thead>
                          <tr>
                            <th
                              v-for="h in getGenericHeaders(attr)"
                              :key="'fb-h-' + fbIdx + '-' + h"
                              class="label-cell-header"
                            >
                              {{ h }}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="(row, rIdx) in getGenericRows(attr)"
                            :key="'fb-r-' + fbIdx + '-' + rIdx"
                          >
                            <td
                              v-for="h in getGenericHeaders(attr)"
                              :key="'fb-c-' + fbIdx + '-' + rIdx + '-' + h"
                              class="value-cell"
                            >
                              <template v-if="isPhotoArray(row?.[h])">
                                <div class="mc-img-wrap">
                                  <img
                                    v-for="(foto, fIdx) in row[h]"
                                    :key="'fb-f-' + fbIdx + '-' + rIdx + '-' + h + '-' + fIdx"
                                    :src="resolveImgSrc(foto)"
                                    class="mc-img"
                                  >
                                </div>
                              </template>
                              <template v-else>
                                {{ formatGenericCell(row?.[h]) }}
                              </template>
                            </td>
                          </tr>
                          <tr v-if="!getGenericRows(attr).length">
                            <td
                              class="value-cell"
                              :colspan="Math.max(1, getGenericHeaders(attr).length)"
                              style="text-align:center;"
                            >
                              — Sin registros —
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== MATRIZ OBS Y RECOMENDACIONES ====== -->
                <tr
                  v-for="(attr, morIdx) in (segmento.attributes || []).filter(a => a.type === 'matrizMAObsyRecomenaciones')"
                  :key="'mor-' + index + '-' + morIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <table
                      class="data-table tabla-uniforme"
                      style="margin-top: 12px;"
                    >
                      <thead>
                        <tr>
                          <th style="text-align:center; width:40%;">
                            Observación
                          </th>
                          <th style="text-align:center; width:40%;">
                            Recomendación
                          </th>
                          <th style="text-align:center; width:20%;">
                            Fotos
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="(row, rIdx) in getObsRecRows(attr)"
                          :key="'mor-row-' + morIdx + '-' + rIdx"
                        >
                          <td style="text-align:left;">
                            {{ getObsRecText(row, 'observacion') || '—' }}
                          </td>
                          <td style="text-align:left;">
                            {{ getObsRecText(row, 'recomendacion') || '—' }}
                          </td>
                          <td style="text-align:center;">
                            <div
                              v-if="getObsRecPhotos(row).length"
                              class="mc-img-wrap"
                            >
                              <img
                                v-for="(foto, fIdx) in getObsRecPhotos(row)"
                                :key="'mor-foto-' + morIdx + '-' + rIdx + '-' + fIdx"
                                :src="resolveImgSrc(foto)"
                                class="mc-img"
                              >
                            </div>
                            <span v-else>—</span>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>

                <!-- ====== MATRICES (todas las tipo tabla) ====== -->
                <template
                  v-for="(attr, i) in (segmento.attributes || [])"
                  :key="'seg-'+index+'-any-matrix-'+i"
                >
                  <table
                    v-if="isMatrixLike(attr)"
                    :class="['data-table', { 'tabla-uniforme': attr.type !== 'matrizCheck' }]"
                    :style="attr.type === 'matrizCheck' ? { tableLayout: 'fixed', width: '100%', marginTop: '12px' } : { marginTop: '12px' }"
                  >
                    <thead>
                      <tr
                        v-for="(hdrRow, rIdx) in (attr.headers ?? [])"
                        :key="'hdr-' + rIdx"
                      >
                        <th
                          v-for="(cell, cIdx) in hdrRow"
                          :key="'hdr-cell-' + rIdx + '-' + cIdx"
                          :rowspan="cell.rowspan ?? 1"
                          :colspan="cell.colspan ?? 1"
                          :style="{
                            textAlign: 'center',
                            verticalAlign: 'middle',
                            fontWeight: '600',
                            whiteSpace: (cell.label || '').toLowerCase().includes('si no') ? 'nowrap' : 'normal',
                            fontSize: (cell.label || '').toLowerCase().includes('si no') ? '10px' : '11px',
                            width: getColumnWidth(attr, cIdx, rIdx, cell)
                          }"
                        >
                          {{ cell.label ?? '' }}
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      <tr
                        v-for="(row, rIdx) in (attr.body ?? [])"
                        :key="'row-' + rIdx"
                      >
                        <td
                          v-for="(cell, cIdx) in row"
                          :key="'cell-' + rIdx + '-' + cIdx"
                          :style="{
                            textAlign: cellAlignPrint(cell),
                            wordBreak: 'break-word',
                            overflowWrap: 'break-word'
                          }"
                        >
                          <!-- matrizCheck: check -->
                          <template v-if="attr.type === 'matrizCheck' && cell?.type === 'check'">
                            {{ mapCheckLabel(cell.value, getMCheckOptions(attr)) }}
                          </template>

                          <!-- matrizCheck: image -->
                          <template v-else-if="attr.type === 'matrizCheck' && cell?.type === 'image'">
                            <div
                              v-if="(cell.galeria || []).length"
                              class="mc-img-wrap"
                            >
                              <img
                                v-for="(img, k) in cell.galeria"
                                :key="k"
                                :src="resolveImgSrc(img)"
                                class="mc-img"
                              >
                            </div>

                            <!-- 👇 ESTE ES EL CASO DE TU SCREENSHOT (value trae filename) -->
                            <img
                              v-else-if="resolveImgSrc(cell.value)"
                              :src="resolveImgSrc(cell.value)"
                              class="mc-img"
                            >

                            <span v-else>—</span>
                          </template>

                          <!-- default -->
                          <template v-else>
                            {{ cell?.value ?? '' }}
                          </template>
                        </td>
                      </tr>
                    </tbody>

                    <!-- FOOTER -->
                    <tfoot v-if="attr.footer && attr.footer.length">
                      <!-- Caso 2D (igual que tu 'matriz' original, soporta cal:'prom') -->
                      <template v-if="isFooter2D(attr.footer)">
                        <tr
                          v-for="(footRow, frIdx) in attr.footer"
                          :key="'ftr-' + frIdx"
                        >
                          <td
                            v-for="(cell, fcIdx) in footRow"
                            :key="'ftr-cell-' + frIdx + '-' + fcIdx"
                            :rowspan="cell.rowspan ?? 1"
                            :colspan="cell.colspan ?? 1"
                            style="text-align:center; vertical-align:middle; font-weight:600;"
                          >
                            <template v-if="cell.cal === 'prom'">
                              {{ getAverageByPromCell(attr, frIdx, fcIdx) }}
                            </template>
                            <template v-else>
                              {{ (cell.label ?? cell.value) ?? '' }}
                            </template>
                          </td>
                        </tr>
                      </template>

                      <!-- Caso 1D (p.ej. matrizTransp) -->
                      <template v-else>
                        <tr
                          v-for="(f, idxf) in attr.footer"
                          :key="'ftr1d-' + idxf"
                        >
                          <!-- ✅ Fix alineación MatrizCheck: Label izquierda, Valor bajo 'Puntaje', Resto vacío -->
                          <template v-if="attr.type === 'matrizCheck' && getPuntajeColIndexForFooter(attr) > -1">
                            <!-- Label (si hay espacio antes del puntaje) -->
                            <td
                              v-if="getPuntajeColIndexForFooter(attr) > 0"
                              :colspan="getPuntajeColIndexForFooter(attr)"
                              style="text-align:right; font-weight:600;"
                            >
                              {{ f.label ?? 'TOTAL' }}
                            </td>
                            <!-- Valor (en la columna puntaje) -->
                            <td style="text-align:center; font-weight:600;">
                              {{ f.value ?? '' }}
                            </td>
                            <!-- Espacio vacío (si hay columnas después) -->
                            <td
                              v-if="((attr.headers?.[0]?.length || 0) - 1 - getPuntajeColIndexForFooter(attr)) > 0"
                              :colspan="(attr.headers?.[0]?.length || 0) - 1 - getPuntajeColIndexForFooter(attr)"
                            />
                          </template>

                          <!-- Default logic -->
                          <template v-else>
                            <!-- Label -->
                            <td
                              :colspan="(attr.headers?.[0]?.length || 2) - 1"
                              style="text-align:right; font-weight:600;"
                            >
                              {{ f.label ?? 'TOTAL' }}
                            </td>
                            <!-- Valor -->
                            <td style="text-align:center; font-weight:600;">
                              {{ f.value ?? '' }}
                            </td>
                          </template>
                        </tr>
                      </template>
                    </tfoot>
                  </table>

                  <!-- 🔹 Gráfico (si aplica) -->
                  <div
                    v-if="attr.grafico"
                    :id="chartId(segmento.posicion, i)"
                    style="height:320px; margin:8px 0;"
                  />
                </template>

                <!-- ====== ESTRUCTURA MULTIPLE ====== -->
                <tr
                  v-for="(attr, emIdx) in (segmento.attributes || []).filter(a => a.type === 'resgistroAdd')"
                  :key="'em-' + index + '-' + emIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div class="em-wrap">
                      <div class="em-title">
                        {{ attr.label || 'Estructuras' }}
                      </div>

                      <table class="data-table em-table">
                        <thead>
                          <tr>
                            <th
                              class="label-cell-header"
                              style="width:35%;"
                            >
                              Item
                            </th>
                            <th
                              class="label-cell-header"
                              style="width:10%;"
                            >
                              Nmro
                            </th>
                            <th
                              class="label-cell-header"
                              style="width:15%;"
                            >
                              Condiciones
                            </th>
                            <th
                              class="label-cell-header"
                              style="width:40%;"
                            >
                              Observación
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          <template v-if="(attr.body || []).length">
                            <tr
                              v-for="(row, rIdx) in attr.body"
                              :key="'em-row-' + emIdx + '-' + rIdx"
                            >
                              <td class="value-cell">
                                {{ emItemNombre(attr, row) }}
                              </td>

                              <td
                                class="value-cell"
                                style="text-align:center;"
                              >
                                {{ row?.nmro ?? '—' }}
                              </td>

                              <td
                                class="value-cell"
                                style="text-align:center;"
                              >
                                {{ row?.condiciones ?? '—' }}
                              </td>

                              <td class="value-cell">
                                <div>{{ row?.observacion ?? '—' }}</div>

                                <!-- fotos -->
                                <div
                                  v-if="(row?.galeria || []).length"
                                  class="photo-container"
                                  style="margin-top:6px;"
                                >
                                  <img
                                    v-for="(foto, fIdx) in row.galeria"
                                    :key="'em-foto-' + rIdx + '-' + fIdx"
                                    :src="resolveImgSrc(foto)"
                                    class="photo-img"
                                    style="width: 120px; height: 90px; object-fit: cover;"
                                  >
                                </div>

                                <!-- obs de la foto -->
                                <div
                                  v-if="row?.fotoObs"
                                  style="margin-top:4px;"
                                >
                                  <strong>Obs foto:</strong> {{ row.fotoObs }}
                                </div>
                              </td>
                            </tr>
                          </template>

                          <tr v-else>
                            <td
                              class="value-cell"
                              colspan="4"
                              style="text-align:center;"
                            >
                              — Sin registros —
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>

                <!-- ====== REGISTRO EVENTOS (Antecedentes Complementarios) ====== -->
                <tr
                  v-for="(attr, evIdx) in (segmento.attributes || []).filter(a => a.type === 'registroEventos')"
                  :key="'ev-' + index + '-' + evIdx"
                >
                  <td
                    colspan="4"
                    style="padding:0;"
                  >
                    <div
                      class="em-wrap"
                      style="margin-top: 15px;"
                    >
                      <div
                        class="em-title"
                        style="background-color: #f1f5f9; color: #334155; border: 1px solid #cbd5e1;"
                      >
                        {{ attr.label || 'Eventos' }}
                      </div>

                      <table
                        class="data-table em-table"
                        style="width: 100%;"
                      >
                        <thead>
                          <tr>
                            <th
                              class="label-cell-header"
                              style="width:25%;"
                            >
                              Comentario Inicial / Hora
                            </th>
                            <th
                              class="label-cell-header"
                              style="width:30%;"
                            >
                              Observaciones
                            </th>
                            <th
                              class="label-cell-header"
                              style="width:25%;"
                            >
                              Fotos (+Obs)
                            </th>
                            <th
                              class="label-cell-header"
                              style="width:20%;"
                            >
                              Documentos (+Obs)
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <template v-if="(attr.body || []).length">
                            <tr
                              v-for="(ev, eIdx) in attr.body"
                              :key="'ev-row-' + evIdx + '-' + eIdx"
                            >
                              <!-- Col 1: Comentario Inicial + Hora -->
                              <td
                                class="value-cell"
                                style="vertical-align: top;"
                              >
                                <div style="font-weight: 600; margin-bottom: 4px;">
                                  {{ ev.comentarioInicial }}
                                </div>
                                <div
                                  style="font-size: 0.85em; background: #e2e8f0; display: inline-block; padding: 2px 6px; border-radius: 4px;"
                                >
                                  Hora: {{ ev.hora || '—' }}
                                </div>
                              </td>

                              <!-- Col 2: Observaciones principales -->
                              <td
                                class="value-cell"
                                style="vertical-align: top;"
                              >
                                <div style="white-space: pre-wrap;">
                                  {{ ev.observaciones || '—' }}
                                </div>
                              </td>

                              <!-- Col 3: Fotos y su observación -->
                              <td
                                class="value-cell"
                                style="vertical-align: top;"
                              >
                                <div
                                  v-if="ev.fotoObs"
                                  style="font-style: italic; margin-bottom: 6px; font-size: 0.9em; color: #475569;"
                                >
                                  Obs: {{ ev.fotoObs }}
                                </div>
                                <div
                                  v-if="(ev.galeria || []).length"
                                  class="photo-container"
                                >
                                  <img
                                    v-for="(foto, fis) in ev.galeria"
                                    :key="'ev-foto-' + eIdx + '-' + fis"
                                    :src="resolveImgSrc(foto)"
                                    class="photo-img"
                                    style="width: 80px; height: 80px; object-fit: cover; border: 1px solid #ddd; margin: 2px;"
                                  >
                                </div>
                                <div
                                  v-else
                                  style="color: #94a3b8; font-size: 0.85em;"
                                >
                                  Sin fotos
                                </div>
                              </td>

                              <!-- Col 4: Documentos y su observación -->
                              <td
                                class="value-cell"
                                style="vertical-align: top;"
                              >
                                <div
                                  v-if="ev.docsObs"
                                  style="font-style: italic; margin-bottom: 6px; font-size: 0.9em; color: #475569;"
                                >
                                  Obs: {{ ev.docsObs }}
                                </div>
                                <div v-if="(ev.documentos || []).length">
                                  <div
                                    v-for="(doc, dis) in ev.documentos"
                                    :key="'ev-doc-' + eIdx + '-' + dis"
                                    style="margin-bottom: 4px;"
                                  >
                                    <a
                                      :href="doc.url"
                                      target="_blank"
                                      style="font-size: 0.85em; text-decoration: underline; color: #2563eb; display: flex; align-items: center;"
                                    >
                                      📄 {{ doc.name || doc.nombre || 'Adjunto' }}
                                    </a>
                                  </div>
                                </div>
                                <div
                                  v-else
                                  style="color: #94a3b8; font-size: 0.85em;"
                                >
                                  Sin docs
                                </div>
                              </td>
                            </tr>
                          </template>
                          <tr v-else>
                            <td
                              class="value-cell"
                              colspan="4"
                              style="text-align:center;"
                            >
                              — Sin eventos registrados —
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
      <br>
      <h2 class="titulo-firma">
        Flujo Aprobación / Firma Electrónica Simple
      </h2>
      <br>
      <!-- Estructura de firma actual del flujo -->
      <table
        v-if="false && estructuraFirmas.length"
        class="sign-table"
      >
        <thead>
          <tr>
            <th>Paso</th>
            <th>Rol</th>
            <th>Firmante asignado</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(st, idx) in estructuraFirmas"
            :key="'estructura-firma-' + idx"
          >
            <td>{{ st.orden }}</td>
            <td>{{ st.rol }}</td>
            <td>{{ st.firmante }}</td>
            <td>{{ st.estado }}</td>
          </tr>
        </tbody>
      </table>
      <div
        v-else-if="false"
        class="sign-observacion"
      >
        No hay estructura de flujo disponible para este survey.
      </div>

      <br>

      <!-- Estructura de firmas por paso (con placeholders si no está firmado) -->
      <table
        v-if="usarTablaFirmas && firmasDetallePorPaso.length"
        class="sign-table"
      >
        <thead>
          <tr>
            <th>Paso</th>
            <th>Rol</th>
            <th>Firmante asignado</th>
            <th>RUT / Nombre firma</th>
            <th>Fecha firma</th>
            <th>Método</th>
            <th>Código</th>
            <th>Estado</th>
            <th>Detalle</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(f, idx) in firmasDetalleFilasTabla"
            :key="'step-firma-' + idx"
          >
            <td>{{ f.orden || '-' }}</td>
            <td>{{ f.es_firma_colectiva && f.integrante_actual?.cargo_empresa ? f.integrante_actual.cargo_empresa : (f.rol || '-') }}</td>
            <td>{{ f.es_firma_colectiva ? (f.integrante_actual?.nombre_user || f.firmante || '-') : (f.firmante || '-') }}</td>
            <td>
              <template v-if="f.es_firma_colectiva">
                {{ ((f.integrante_actual?.rut_user ? f.integrante_actual.rut_user + ' - ' : '') + (f.integrante_actual?.nombre_user || '-')) }}
              </template>
              <template v-else>
                {{ (f.rut || '-') + ' - ' + (f.nombre || '-') }}
              </template>
            </td>
            <td>{{ f.es_firma_colectiva ? (f.integrante_actual?.fecha_fes ? formatDateTimeFes(f.integrante_actual?.fecha_fes) : '-') : (f.fecha || '-') }}</td>
            <td>{{ f.es_firma_colectiva ? (f.integrante_actual?.estado_fes ? `PIN FES (${f.integrante_actual?.canal_envio || 'TOKEN'})` : '-') : (f.metodo_autenticacion || '-') }}</td>
            <td>{{ f.es_firma_colectiva ? (f.integrante_actual?.hash_fes_corto || '-') : (f.codigo || '-') }}</td>
            <td>
              <template v-if="f.es_firma_colectiva">
                <span v-if="f.integrante_actual?.estado_fes">APRUEBA OK</span>
                <span v-else>PENDIENTE</span>
              </template>
              <template v-else>
                <span v-if="f.aprueba_rechaza === 'APRUEBA'">APRUEBA OK</span>
                <span v-else-if="f.aprueba_rechaza === 'RECHAZA'">RECHAZA X</span>
                <span v-else>{{ f.aprueba_rechaza || '-' }}</span>
              </template>
            </td>
            <td>
              <div
                v-if="!f.observaciones"
              >
                -
              </div>
              <div
                v-if="f.observaciones"
                class="sign-observacion"
              >
                <strong>Observación:</strong> {{ f.observaciones }}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <table
        v-else-if="firmasDetallePorPaso.length"
        class="sign-table"
      >
        <tbody>
          <tr
            v-for="(f, idx) in firmasDetallePorPaso"
            :key="'step-firma-card-' + idx"
          >
            <td class="sign-row">
              <div class="sign-grid">
                <div class="sign-item">
                  <strong>Paso:</strong> {{ f.orden || '-' }}
                </div>
                <div class="sign-item">
                  <strong>Rol:</strong> {{ f.rol || '-' }}
                </div>
                <div class="sign-item">
                  <strong>Firmante asignado:</strong> {{ f.firmante || '-' }}
                </div>
                <div class="sign-item sign-item-name">
                  <strong>RUT / Nombre:</strong> {{ (f.rut || '-') + ' - ' + (f.nombre || '-') }}
                </div>
                <div class="sign-item">
                  <strong>Fecha firma:</strong> {{ f.fecha || '-' }}
                </div>
                <div class="sign-item">
                  <strong>Método:</strong> {{ f.metodo_autenticacion || '-' }}
                </div>
                <div class="sign-item">
                  <strong>Código:</strong> {{ f.codigo || '-' }}
                </div>
                <div class="sign-item">
                  <strong>Estado:</strong>
                  <span v-if="f.aprueba_rechaza === 'APRUEBA'"> APRUEBA OK</span>
                  <span v-else-if="f.aprueba_rechaza === 'RECHAZA'"> RECHAZA X</span>
                  <span v-else> {{ f.aprueba_rechaza || '-' }}</span>
                </div>
              </div>
              <div
                v-if="f.observaciones"
                class="sign-observacion"
              >
                <strong>Observación:</strong> {{ f.observaciones }}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup>
import { ref, watch, onMounted, nextTick, computed, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { useSurveyDetailStore } from "@/stores/surveyDetail";
import QRCode from 'qrcode'
import Highcharts from 'highcharts';
import apiAxios from '@/services/api.js'
import VerDoc from '@/components/VerDoc.vue'

const imagenEmpresa = ref('');
const imagenEmpresaTerracon = ref('');

const surveyDetailStore = useSurveyDetailStore()

const idSurvey = ref('')
const route = useRoute()
const surveys = ref(null);
const user = ref({})
const usarTablaFirmas = ref(true)
const flowStepsActuales = ref([])
const equiposProyectosMiembrosFES = ref([])

// Inicial
idSurvey.value = route.query.idInspeccion
//idSurvey.value = 2309;

const qrMap = ref({})

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''
const BASE_URL = `${API_BASE_URL}/archivo/terracon/`


// Watch para cambios
watch(() => route.query.idInspeccion, (newId) => {
  idSurvey.value = newId
})

onMounted(async () => {
  await getSurvey();
  console.log("SURVEY DETAIL JSON:", JSON.stringify(surveyDetailStore.surveyDetail, null, 2));
  await nextTick();

  const segmentos = (surveyDetailStore.surveyDetail || [])
    .flatMap(s => getSegmentos(s));

  if (import.meta.env.DEV) {
    const ingresoAttrs = segmentos
      .flatMap(seg => seg?.attributes || [])
      .filter(a => a?.type === 'ingresoZanja');
    console.log('[Print][ingresoZanja] attrs:', ingresoAttrs.length);
    ingresoAttrs.forEach((a, i) => {
      const rows = getIngresoRows(a);
      console.log(`[Print][ingresoZanja][${i}] rows:`, rows.length, 'keys:', Object.keys(a || {}));
      if (rows[0]?.raw && typeof rows[0].raw === 'object') {
        console.log(`[Print][ingresoZanja][${i}] firstRowKeys:`, Object.keys(rows[0].raw));
      }
    });
  }

  await renderAllCharts(segmentos); // ← pinta todos los gráficos
  // opcional: window.print();
});

function formatCL(isoOrDate) {
  if (!isoOrDate) return ''
  const d = new Date(isoOrDate)
  if (Number.isNaN(d.getTime())) return String(isoOrDate)
  return d.toLocaleString('es-CL', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

function emItemNombre(attr, row) {
  const id = row?.itemId ?? null
  const catalogo = Array.isArray(attr?.itemsCatalogo) ? attr.itemsCatalogo : []
  const found = catalogo.find(x => String(x?.id) === String(id))
  return found?.nombre ?? found?.name ?? (id ?? '—')
}

function resolveImgSrc(x) {
  if (!x) return '';

  // string: puede ser base64, url absoluta o filename
  if (typeof x === 'string') {
    const s = x.trim();
    if (!s) return '';
    if (s.startsWith('data:image/')) return s;
    if (/^https?:\/\//i.test(s)) return s;
    return BASE_URL + s; // filename -> URL absoluta
  }

  // object: {url} o {base64}
  if (typeof x === 'object') {
    if (x.base64) return x.base64;
    if (x.url) {
      const s = String(x.url).trim();
      if (!s) return '';
      if (/^https?:\/\//i.test(s) || s.startsWith('data:image/')) return s;
      // si viene relativo tipo "/archivo/terracon/xxx.jpg"
      return API_BASE_URL + s;
    }
  }

  return '';
}

function getObsRecRows(attr) {
  return Array.isArray(attr?.body) ? attr.body : [];
}

function getObsRecText(row, key) {
  if (Array.isArray(row)) {
    const idx = key === 'observacion' ? 0 : 1;
    return row?.[idx]?.value ?? row?.[idx] ?? '';
  }
  if (row && typeof row === 'object') {
    if (key === 'observacion') return row.observaciones ?? row.observacion ?? row.observacionText ?? row.obs ?? '';
    return row.recomendacion ?? row.recomendaciones ?? row.recomendacionText ?? row.recom ?? '';
  }
  return '';
}

function getObsRecPhotos(row) {
  if (Array.isArray(row)) {
    const raw = row?.[2]?.galeria ?? row?.[2]?.value ?? row?.[2];
    return Array.isArray(raw) ? raw.filter(Boolean) : (raw ? [raw] : []);
  }
  if (row && typeof row === 'object') {
    const raw = row.fotos ?? row.galeria ?? row.images ?? row.imagenes ?? [];
    return Array.isArray(raw) ? raw.filter(Boolean) : (raw ? [raw] : []);
  }
  return [];
}

function getSpecialRows(attr) {
  const parseMaybeJSON = (v) => {
    if (v == null) return null;
    if (typeof v === 'string') {
      const s = v.trim();
      if (!s) return null;
      try { return JSON.parse(s); } catch { return null; }
    }
    return v;
  };

  const pickRowsFrom = (src) => {
    if (!src) return [];
    if (Array.isArray(src)) return src;
    if (typeof src !== 'object') return [];

    const keys = [
      'body', 'checkBoby', 'rows', 'items', 'data', 'values',
      'registros', 'trabajadores', 'personal', 'detalle', 'list',
    ];
    for (const k of keys) {
      const v = parseMaybeJSON(src[k]);
      if (Array.isArray(v)) return v;
      if (v && typeof v === 'object') {
        for (const kk of keys) {
          const vv = parseMaybeJSON(v[kk]);
          if (Array.isArray(vv)) return vv;
        }
      }
    }
    return [];
  };

  const roots = [
    attr?.body,
    attr?.checkBoby,
    attr?.rows,
    attr?.items,
    attr?.data,
    attr?.values,
    attr?.default,
    attr?.value,
  ];

  for (const raw of roots) {
    const parsed = parseMaybeJSON(raw);
    const rows = pickRowsFrom(parsed);
    if (rows.length) return rows;
    if (Array.isArray(parsed)) return parsed;
  }

  return [];
}

function getTeclesRows(attr) {
  return getSpecialRows(attr);
}

function hasResultMark(item, expected) {
  if (!item || typeof item !== 'object') return false;
  const e = String(expected || '').toLowerCase();

  if (isTruthyDayValue(item[e])) return true;
  if (e === 'na' && (isTruthyDayValue(item['n/a']) || isTruthyDayValue(item.na))) return true;

  const raw = item.resultado ?? item.estado ?? item.value ?? item.default ?? item.valor ?? '';
  const val = String(raw).trim().toLowerCase();
  if (!val) return false;
  if (e === 'na') return val === 'na' || val === 'n/a' || val.includes('aplica');
  return val === e || (e === 'si' && val === 'sí');
}

function getIngresoRows(attr) {
  const rows = getSpecialRows(attr);
  // Formato evento (una fila por acceso): lo pivotamos a una fila por trabajador.
  if (rows.length && rows.some(r => r && typeof r === 'object' && (r.acceso != null || r.horaEntrada != null || r.horaSalida != null))) {
    const grouped = new Map();

    const ordered = [...rows].sort((a, b) => {
      const da = new Date(a?.fecha || 0).getTime() || 0;
      const db = new Date(b?.fecha || 0).getTime() || 0;
      if (da !== db) return da - db;
      return String(a?.uid || '').localeCompare(String(b?.uid || ''));
    });

    ordered.forEach((ev) => {
      if (!ev || typeof ev !== 'object') return;
      const acceso = Number(ev.acceso);
      if (!Number.isFinite(acceso) || acceso < 1 || acceso > 8) return;

      const key = String(ev.trabajadorId ?? ev.trabajadorNombre ?? ev.nombre ?? ev.trabajador ?? ev.name ?? `row-${acceso}`);
      if (!grouped.has(key)) {
        grouped.set(key, {
          raw: { accesos: Array.from({ length: 8 }, () => ({})) },
          nombre: ev.trabajadorNombre ?? ev.nombre ?? ev.trabajador ?? ev.name ?? '',
          trabajadorId: ev.trabajadorId ?? null,
        });
      }

      const g = grouped.get(key);
      const slot = g.raw.accesos[acceso - 1] || {};
      if (ev.horaEntrada != null && ev.horaEntrada !== '') slot.horaEntrada = String(ev.horaEntrada);
      if (ev.horaSalida != null && ev.horaSalida !== '') slot.horaSalida = String(ev.horaSalida);
      g.raw.accesos[acceso - 1] = slot;
    });

    return Array.from(grouped.values());
  }

  if (!rows.length) {
    const parseMaybeJSON = (v) => {
      if (v == null) return null;
      if (typeof v === 'string') {
        const s = v.trim();
        if (!s) return null;
        try { return JSON.parse(s); } catch { return null; }
      }
      return v;
    };

    const single =
      parseMaybeJSON(attr?.default)
      ?? parseMaybeJSON(attr?.value)
      ?? parseMaybeJSON(attr?.body)
      ?? parseMaybeJSON(attr?.data)
      ?? ((attr && typeof attr === 'object') ? attr : null);

    const hasIngresoData = Object.keys(single || {}).some(k => /acceso|entrada|salida|hora|trabajador|nombre/i.test(String(k)));
    if (hasIngresoData) {
      return [{
        raw: single,
        nombre: single?.nombre ?? single?.trabajador ?? single?.name ?? single?.label ?? '',
      }];
    }
  }

  return rows.map(r => ({
    raw: r,
    nombre: r?.nombre ?? r?.trabajador ?? r?.name ?? r?.label ?? '',
  }));
}

function getIngresoTime(row, acceso, tipo) {
  const r = row?.raw || {};
  const t = tipo === 'entrada' ? 'entrada' : 'salida';
  const altT = t === 'entrada' ? 'salida' : 'entrada';

  const fromNested = r?.accesos?.[acceso - 1]?.[t]
    ?? r?.accesos?.[acceso - 1]?.[t === 'entrada' ? 'horaEntrada' : 'horaSalida']
    ?? r?.accesos?.[acceso - 1]?.[t === 'entrada' ? 'entry' : 'exit']
    ?? r?.accesos?.[acceso - 1]?.[t === 'entrada' ? 'in' : 'out']
    ?? r?.accesos?.[acceso]?.[t]
    ?? r?.accesos?.[acceso]?.[t === 'entrada' ? 'horaEntrada' : 'horaSalida']
    ?? r?.accesos?.[`acceso${acceso}`]?.[t]
    ?? r?.accesos?.[`acceso${acceso}`]?.[t === 'entrada' ? 'horaEntrada' : 'horaSalida']
    ?? r?.[`acceso${acceso}`]?.[t]
    ?? r?.[`acceso${acceso}`]?.[t === 'entrada' ? 'horaEntrada' : 'horaSalida']
    ?? r?.[`acceso_${acceso}`]?.[t]
    ?? r?.[`acceso_${acceso}`]?.[t === 'entrada' ? 'horaEntrada' : 'horaSalida'];
  if (fromNested != null && fromNested !== '') return String(fromNested);

  const keyA = `acceso${acceso}_${t}`;
  const keyB = `acceso_${acceso}_${t}`;
  const keyC = `a${acceso}_${t}`;
  const keyD = `hora_${t}_${acceso}`;
  const keyE = `${t}_acceso${acceso}`;
  const keyF = `acceso${acceso}${t}`;
  const keyG = `${t}${acceso}`;
  const keyH = t === 'entrada' ? `horaEntrada${acceso}` : `horaSalida${acceso}`;
  const keyI = t === 'entrada' ? `hora_entrada${acceso}` : `hora_salida${acceso}`;
  const keyJ = t === 'entrada' ? `entrada_acceso_${acceso}` : `salida_acceso_${acceso}`;
  const keyK = t === 'entrada' ? `horaEntradaAcceso${acceso}` : `horaSalidaAcceso${acceso}`;
  const keyL = t === 'entrada' ? `acceso${acceso}HoraEntrada` : `acceso${acceso}HoraSalida`;
  const keyM = t === 'entrada' ? `entrada${acceso}` : `salida${acceso}`;
  const keyN = t === 'entrada' ? `acceso_${acceso}_hora_entrada` : `acceso_${acceso}_hora_salida`;

  const direct = r?.[keyA] ?? r?.[keyB] ?? r?.[keyC] ?? r?.[keyD] ?? r?.[keyE] ?? r?.[keyF] ?? r?.[keyG] ?? r?.[keyH] ?? r?.[keyI] ?? r?.[keyJ] ?? r?.[keyK] ?? r?.[keyL] ?? r?.[keyM] ?? r?.[keyN];
  if (direct != null && direct !== '') return String(direct);

  // Fallback robusto para claves con espacios/acentos/guiones: "Acceso 3 Hora Entrada", etc.
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const hasAccess = `acceso${acceso}`;
  const token = t === 'entrada' ? 'entrada' : 'salida';
  const altToken = t === 'entrada' ? 'horaentrada' : 'horasalida';
  const englishToken = t === 'entrada' ? 'entry' : 'exit';
  const ioToken = t === 'entrada' ? 'in' : 'out';

  for (const [k, v] of Object.entries(r || {})) {
    if (v == null || v === '' || typeof v === 'object') continue;
    const nk = norm(k);
    if (!nk.includes(hasAccess)) continue;
    if (nk.includes(token) || nk.includes(altToken) || nk.includes(englishToken) || nk.endsWith(ioToken)) {
      return String(v);
    }
    // evita cruzar entrada/salida si solo existe el otro tipo
    if (!nk.includes(altT) && nk.includes('hora')) return String(v);
  }

  return '';
}

const EXTINTOR_DEFAULT_CHECK_LABELS = [
  'El extintor está completamente cargado y operable',
  'Las calcomanías y las placas de instrucción están legibles y en el frente del extintor (Tipo/Fecha)',
  'El extintor tiene el sello de seguridad',
  'El extintor tienen el pasador o pin de seguridad',
  'La pintura del cilindro está en buen estado',
  'El cilindro está en buen estado, sin oxidación, roturas, abolladuras, golpes o deformaciones',
  'La manguera del extintor está en buen estado, sin roturas, poros, agrietamientos u obstrucciones con papel, insectos, entre otros.',
  'Las uniones de manguera o boquilla se encuentran firme y en buen estado',
  'La válvula no presenta oxidación, daños en la manija, deformaciones que impidan su funcionamiento',
  'Manómetro en buen estado',
  'La lectura de presión está dentro del rango operable',
  'El extintor se encuentra bien ubicado, señalizado, libre de obstáculos',
  'En el caso de encontrarse ubicado en la intemperie, se encuentra protegido del ambiente con gabinete cerrado o funda',
];

function normalizeExtintorCheck(v) {
  const raw = String(v ?? '').trim().toUpperCase();
  if (raw === 'CN') return 'NC';
  if (raw === 'C' || raw === 'NC') return raw;
  return '';
}

function getExtintorRowsForPrint(attr) {
  const rows = Array.isArray(attr?.body) ? attr.body : [];
  return rows
    .filter(r => r && typeof r === 'object')
    .map((row) => ({
      capacidadNominal: String(row?.capacidadNominal ?? ''),
      potencialExtincion: String(row?.potencialExtincion ?? ''),
      checks: (row?.checks && typeof row.checks === 'object') ? row.checks : {},
      claseExtintor: String(row?.claseExtintor ?? ''),
      ubicacion: String(row?.ubicacion ?? ''),
      nroSello: String(row?.nroSello ?? ''),
      fechaVencimiento: String(row?.fechaVencimiento ?? ''),
    }));
}

function getExtintorCheckLabels(attr, extRow) {
  const conceptos = Array.isArray(attr?.conceptos) ? attr.conceptos : [];
  const fromConceptos = conceptos
    .slice(2)
    .map(c => String(c ?? '').trim())
    .filter(Boolean);

  const keys = Object.keys(extRow?.checks || {})
    .map(k => {
      const m = /^c_(\d+)$/.exec(String(k));
      return m ? Number(m[1]) : -1;
    })
    .filter(n => Number.isInteger(n) && n >= 0);

  const checkCountByData = keys.length ? Math.max(...keys) + 1 : EXTINTOR_DEFAULT_CHECK_LABELS.length;
  const base = fromConceptos.length >= checkCountByData
    ? fromConceptos
    : EXTINTOR_DEFAULT_CHECK_LABELS;

  return base.slice(0, checkCountByData);
}

function getExtintorCheckValue(extRow, idx) {
  return normalizeExtintorCheck(extRow?.checks?.[`c_${idx}`]);
}

function getEppRowsForPrint(attr) {
  const rows = Array.isArray(attr?.body) ? attr.body : [];
  return rows
    .filter(r => r && typeof r === 'object')
    .map((row) => ({
      nombre: String(row?.nombre ?? ''),
      cargo: String(row?.cargo ?? ''),
      observacionGeneral: String(row?.observacionGeneral ?? ''),
      items: Array.isArray(row?.items)
        ? row.items.map((it) => ({
            label: String(it?.label ?? ''),
            estado: String(it?.estado ?? ''),
          }))
        : [],
      galeria: Array.isArray(row?.galeria) ? row.galeria : [],
    }));
}

function getEppStateLabel(v) {
  const raw = String(v ?? '').trim().toLowerCase();
  if (!raw) return '';
  if (raw === 'b' || raw === 'bueno') return 'B';
  if (raw === 'm' || raw === 'malo') return 'M';
  if (raw === 'na' || raw === 'n/a') return 'N/A';
  return String(v ?? '').trim().toUpperCase();
}

function getBanosBlocksForPrint(attr) {
  const blocks = Array.isArray(attr?.blocks) ? attr.blocks : [];
  return blocks
    .filter(b => b && typeof b === 'object')
    .map((block) => ({
      title: String(block?.title ?? ''),
      items: Array.isArray(block?.items)
        ? block.items.map((item, idx) => ({
            numero: item?.numero ?? (idx + 1),
            pregunta: String(item?.pregunta ?? ''),
            estado: String(item?.estado ?? ''),
            observacion: String(item?.observacion ?? ''),
            fechaCorreccion: String(item?.fechaCorreccion ?? ''),
          }))
        : [],
    }));
}

function getBanosStateLabel(v) {
  const raw = String(v ?? '').trim().toUpperCase();
  if (!raw) return '';
  if (raw === 'N/A' || raw === 'NA') return 'NA';
  if (raw === 'SI' || raw === 'SÍ') return 'SI';
  if (raw === 'NO') return 'NO';
  return raw;
}

function getAtsBlocksForPrint(attr) {
  const blocks = Array.isArray(attr?.blocks) ? attr.blocks : [];
  return blocks
    .filter(b => b && typeof b === 'object')
    .map((block) => ({
      title: String(block?.title ?? ''),
      items: Array.isArray(block?.items)
        ? block.items.map((item, idx) => ({
            numero: item?.numero ?? (idx + 1),
            label: String(item?.label ?? item?.pregunta ?? ''),
            tick: Boolean(item?.tick),
          }))
        : [],
    }));
}

function getAtsTickLabel(v) {
  return v ? 'SI' : 'NO';
}

function getAtsTareaRowsForPrint(attr) {
  const rows = Array.isArray(attr?.body) ? attr.body : [];
  return rows
    .filter(r => r && typeof r === 'object')
    .map((row) => {
      const peligrosRaw = Array.isArray(row?.peligros) ? row.peligros : [];
      const peligrosDetalle = peligrosRaw
        .filter(p => p && typeof p === 'object')
        .map((p) => ({
          peligro: String(p?.peligro ?? ''),
          riesgos: Array.isArray(p?.riesgos)
            ? p.riesgos
                .map(r => (typeof r === 'string' ? r : String(r?.riesgo ?? '')))
                .map(v => v.trim())
                .filter(Boolean)
            : [],
        }))
        .filter(p => p.peligro || p.riesgos.length);

      if (!peligrosDetalle.length) {
        const peligroLegacy = String(row?.peligro ?? '').trim();
        const riesgoLegacy = String(row?.riesgo ?? '').trim();
        if (peligroLegacy || riesgoLegacy) {
          peligrosDetalle.push({
            peligro: peligroLegacy,
            riesgos: riesgoLegacy ? [riesgoLegacy] : [],
          });
        }
      }

      return {
        tareaEtapa: String(row?.tareaEtapa ?? ''),
        peligro: String(row?.peligro ?? ''),
        riesgo: String(row?.riesgo ?? ''),
        peligrosDetalle,
        po: String(row?.po ?? ''),
        cp: String(row?.cp ?? ''),
        ponderacion: String(row?.ponderacion ?? ''),
        medidasControl: String(row?.medidasControl ?? ''),
      };
    });
}

function normalizeCondSegType(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function isCondicionesSeguridadType(type) {
  const t = normalizeCondSegType(type);
  return [
    'condicionesseguridadtrabajo',
    'condiciones seguridad trabajo',
    'condiciones de seguridad en trabajos',
    'cond seg trabajo',
    'condicionesseguridadentrabajos',
    'condiciones seguridad en trabajos',
  ].includes(t);
}

function splitCondSegTitle(rawTitle) {
  const title = String(rawTitle ?? '').trim();
  const m = title.match(/^(.*?)\s-\s(.+)$/);
  if (!m) return { sectionTitle: '', title };
  return {
    sectionTitle: String(m[1] ?? '').trim(),
    title: String(m[2] ?? '').trim(),
  };
}

function getCondicionesSeguridadGroupsForPrint(attr) {
  const blocks = Array.isArray(attr?.blocks) ? attr.blocks : [];
  const groupTitle = String(attr?.groupTitle ?? attr?.label ?? 'CONDICIONES DE SEGURIDAD').trim();

  const normalizedBlocks = blocks.map((block) => {
    const split = splitCondSegTitle(block?.title);
    const aplicaRaw = String(block?.aplica ?? '').trim().toLowerCase();
    const aplicaLabel = aplicaRaw === 'no_aplica'
      ? 'No aplica'
      : (aplicaRaw === 'aplica' ? 'Aplica' : 'Sin estado');

    const items = (Array.isArray(block?.items) ? block.items : []).map((item) => ({
      codigo: String(item?.codigo ?? '').trim(),
      label: String(item?.label ?? '').trim(),
      estado: String(item?.estado ?? '').trim().toUpperCase(),
      severidad: String(item?.severidad ?? '').trim().toUpperCase(),
      observacion: String(item?.observacion ?? '').trim(),
    }));

    return {
      sectionTitle: split.sectionTitle,
      title: split.title,
      infoText: String(block?.infoText ?? block?.descripcion ?? '').trim(),
      aplicaLabel,
      items,
    };
  });

  return [{ groupTitle, blocks: normalizedBlocks }];
}

const EXT_FIXED_ROWS = [
  'Estado enchufe macho',
  'Estado enchufe hembra',
  'Estado y continuidad del cable (cordón y conductores)',
  'Protección a tierra',
];

function getExtensionNumber(row, idx) {
  return row?.numeroExtension
    ?? row?.extensionNumero
    ?? row?.nroExtension
    ?? row?.extension
    ?? row?.numero
    ?? row?.nro
    ?? idx + 1;
}

function getExtensionGroups(attr) {
  const raw = getSpecialRows(attr);
  if (!raw.length) {
    return [{ numero: 1, rows: EXT_FIXED_ROWS.map(label => ({ label, data: null })), resultado: '' }];
  }

  // Si vienen grupos explícitos con items/body/checkBoby
  const nestedGroups = raw
    .filter(r => Array.isArray(r?.items) || Array.isArray(r?.body) || Array.isArray(r?.checkBoby))
    .map((g, i) => {
      const items = g.items ?? g.body ?? g.checkBoby ?? [];
      const rows = items.length
        ? items.map(it => ({ label: getSpecialItemLabel(it) || '', data: it }))
        : EXT_FIXED_ROWS.map(label => ({ label, data: null }));
      return {
        numero: getExtensionNumber(g, i),
        rows,
        resultado: normalizeVibroResultado(g.resultado ?? g.estado ?? g.value ?? g.default),
      };
    });
  if (nestedGroups.length) return nestedGroups;

  // Si vienen items planos con número de extensión
  const buckets = {};
  raw.forEach((r, i) => {
    const n = String(getExtensionNumber(r, i));
    if (!buckets[n]) buckets[n] = [];
    buckets[n].push(r);
  });

  return Object.entries(buckets).map(([numero, items]) => {
    const rows = EXT_FIXED_ROWS.map(label => {
      const hit = items.find(it => normalizeIlumLabel(getSpecialItemLabel(it)) === normalizeIlumLabel(label)) || null;
      return { label, data: hit };
    });
    const anyResult = items.find(it => normalizeVibroResultado(it?.resultado ?? it?.estado ?? it?.value ?? it?.default));
    return {
      numero,
      rows,
      resultado: normalizeVibroResultado(anyResult?.resultado ?? anyResult?.estado ?? anyResult?.value ?? anyResult?.default),
    };
  });
}

function getSpecialItemLabel(item) {
  if (!item || typeof item !== 'object') return '';
  return item.label ?? item.item ?? item.elemento ?? item.descripcion ?? '';
}

function getSpecialObs(item) {
  if (!item || typeof item !== 'object') return '';
  const direct = item.obs ?? item.observacion ?? item.observaciones ?? '';
  if (String(direct).trim()) return String(direct).trim();
  if (item.obsByDay && typeof item.obsByDay === 'object' && !Array.isArray(item.obsByDay)) {
    const dayLabels = { l: 'Lun', lun: 'Lun', ma: 'Mar', mar: 'Mar', mi: 'Mié', mie: 'Mié', j: 'Jue', jue: 'Jue', v: 'Vie', vie: 'Vie' };
    const parts = Object.entries(item.obsByDay)
      .filter(([, val]) => val !== null && val !== undefined && String(val).trim() !== '')
      .map(([k, val]) => `${dayLabels[String(k).toLowerCase()] || k.toUpperCase()}: ${String(val).trim()}`);
    if (parts.length) return parts.join(' | ');
  }
  return '';
}

function isTruthyDayValue(v) {
  if (v === true || v === 1) return true;
  const s = String(v ?? '').trim().toLowerCase();
  return ['x', 'si', 's', '1', 'true', 'ok'].includes(s);
}

function hasDayMark(item, key) {
  if (!item || typeof item !== 'object') return false;
  const days = item.days ?? item.dias ?? item.dia ?? null;

  if (days && typeof days === 'object' && !Array.isArray(days)) {
    const map = {
      l: ['l', 'lun', 'lunes'],
      ma: ['ma', 'mar', 'martes', 'm'],
      mi: ['mi', 'mie', 'miercoles'],
      j: ['j', 'ju', 'jue', 'jueves'],
      v: ['v', 'vi', 'vie', 'viernes'],
    };
    const aliases = map[key] || [key];
    return aliases.some(a => isTruthyDayValue(days[a]));
  }

  if (Array.isArray(days)) {
    return days.map(d => String(d).toLowerCase()).includes(key);
  }

  return isTruthyDayValue(item?.[key]);
}

function getRepairDate(item) {
  if (!item || typeof item !== 'object') return '';
  const raw = item.fecha_reparacion
    ?? item.fechaReparacion
    ?? item.fecha
    ?? item.repairDate
    ?? '';
  return formatDate(raw) || String(raw || '');
}

function getVibroSection(item) {
  if (!item || typeof item !== 'object') return '';
  return String(item.seccion ?? item.section ?? item.grupo ?? item.group ?? item.categoria ?? item.category ?? '')
    .trim()
    .toLowerCase();
}

function getVibroEmpresa(attr) {
  if (!attr || typeof attr !== 'object') return '';
  return attr.empresa ?? attr.company ?? attr.nombreEmpresa ?? '';
}

function getVibroEquipoRows(attr) {
  const rows = getSpecialRows(attr);
  const withSection = rows.filter(r => {
    const s = getVibroSection(r);
    return s.includes('equipo');
  });
  if (withSection.length) return withSection;
  return rows.slice(0, 9);
}

function getVibroOtrosRows(attr) {
  const rows = getSpecialRows(attr);
  const withSection = rows.filter(r => {
    const s = getVibroSection(r);
    return s.includes('otro');
  });
  if (withSection.length) return withSection;
  return rows.slice(9);
}

function getVibroItemText(item, idx) {
  const text = getSpecialItemLabel(item) || '';
  const n = Number(idx) + 1;
  return text ? `${n}  ${text}` : `${n}`;
}

function getBetoneraEquipoRows(attr) {
  const rows = getSpecialRows(attr);
  const withSection = rows.filter(r => {
    const s = getVibroSection(r);
    return s.includes('equipo');
  });
  if (withSection.length) return withSection;
  return rows.slice(0, 9);
}

function getBetoneraOtrosRows(attr) {
  const rows = getSpecialRows(attr);
  const withSection = rows.filter(r => {
    const s = getVibroSection(r);
    return s.includes('otro');
  });
  if (withSection.length) return withSection;
  return rows.slice(9);
}

function normalizeVibroResultado(value) {
  if (value == null) return '';
  if (value === true) return 'aprobada';
  if (value === false) return 'reprobada';

  const s = String(value).trim().toLowerCase();
  if (!s) return '';

  if (s.includes('reprob')) return 'reprobada';
  if (s.includes('aprob')) return 'aprobada';
  if (['ok', 'cumple', 'si', '1', 'true'].includes(s)) return 'aprobada';
  if (['no', '0', 'false'].includes(s)) return 'reprobada';

  return '';
}

function getBetoneraResultado(attr) {
  return getVibroResultado(attr);
}

function getMartilloResultado(attr) {
  return getVibroResultado(attr);
}

function getMartilloObs(attr) {
  if (!attr || typeof attr !== 'object') return '';
  return attr.observaciones ?? attr.obs ?? attr.observacion ?? '';
}

function isIlumSectionRow(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.section === true || item.isSection === true || item.header === true) return true;
  const t = String(item.type ?? '').toLowerCase();
  if (t === 'section' || t === 'header' || t === 'title') return true;

  const label = String(getSpecialItemLabel(item) || '').trim();
  if (!label) return false;
  const hasDays = hasDayMark(item, 'l') || hasDayMark(item, 'ma') || hasDayMark(item, 'mi') || hasDayMark(item, 'j') || hasDayMark(item, 'v');
  const hasObs = String(getSpecialObs(item) || '').trim().length > 0;
  const upper = label === label.toUpperCase();
  return upper && !hasDays && !hasObs;
}

const ILUM_FIXED_ROWS = [
  { label: 'MOTOR', isSection: true },
  { label: 'FILTRACIONES' },
  { label: 'ALTERNADOR' },
  { label: 'MOTOR DE PARTIDA' },
  { label: 'RADIADOR / ANTICONGELANTE' },
  { label: 'ESTADO DE CORREA' },
  { label: 'RUIDOS ANORMALES' },
  { label: 'FILTRO DE AIRE' },
  { label: 'PÉRDIDAS DE PETRÓLEO' },
  { label: 'TUBO ESCAPE' },
  { label: 'LUMINARIA Y SISTEMA ELÉCTRICO', isSection: true },
  { label: 'INSTRUMENTOS' },
  { label: 'CABLEADO Y CONEXIONES' },
  { label: 'BATERIA' },
  { label: 'UNIDAD GENERADORA' },
  { label: 'FOCOS' },
  { label: 'CAJA DISTRIBUIDORA DE LA TORRE' },
  { label: 'CABLES ALIMENTACION FOCOS' },
  { label: 'LUCES PILOTO' },
  { label: 'CHASSIS', isSection: true },
  { label: 'PUERTAS' },
  { label: 'TECHO' },
  { label: 'PINTURA' },
  { label: 'NEUMATICOS' },
  { label: 'BARRA DE TIRO' },
  { label: 'ESTABILIZADORES' },
  { label: 'LEVANTE DE TORRE' },
  { label: 'SOPORTES FOCOS' },
  { label: 'SEGUROS' },
];

const DISP_FIXED_ROWS = [
  { code: '1.1', label: 'Letrero con leyenda Agua Potable' },
  { code: '1.2', label: 'Llave exterior para evitar contaminación' },
  { code: '1.3', label: 'Vasos desechables para un solo uso' },
  { code: '1.4', label: 'Basurero para botar vasos usados' },
  { code: '1.5', label: 'Mantenimiento diario de dispensadores' },
  { code: '1.6', label: 'Ubicación adecuada del dispensador' },
  { code: '1.7', label: 'Persona responsable del dispensador' },
  { code: '1.8', label: 'Plano de ubicación y distribución' },
  { code: '1.9', label: 'Otros' },
];

const MANUAL_TOOLS_ROWS_1 = [
  { label: 'CHUZOS', highlight: true },
  { label: 'CARRETILLAS', highlight: true },
  { label: 'MARTILLO', highlight: true },
  { label: 'MAZO', highlight: true },
  { label: 'CINCELES', highlight: true },
  { label: 'HOJAS DE LOS SERRUCHOS', highlight: true },
  { label: 'LIMAS', highlight: true },
  { label: 'ALICATES', highlight: true },
  { label: 'PALAS', highlight: true },
  { label: 'CUCHILLOS CARTONEROS', highlight: true },
  { label: 'LIENZA', highlight: true },
  { label: 'PICOTAS', highlight: true },
  { label: 'DESTORNILLADORES' },
  { label: 'LLAVES PUNTA CORONA' },
  { label: 'LLAVE ALLEN' },
  { label: 'LLAVE STILSON' },
  { label: 'DADOS' },
  { label: 'LLAVE PICO DE LORO' },
  { label: 'PELA CABLES' },
  { label: 'LLAVES PUNTA ESTRELLA' },
  { label: 'HOJAS DE CIERRAS' },
  { label: 'CUCHILLOS CARTONEROS' },
];

const MANUAL_TOOLS_ROWS_2 = [
  { label: 'DESTORNILLADORES (PRESENTAN DESGASTE)' },
  { label: 'LLAVES PUNTA CORONA' },
  { label: 'LLAVE ALLEN' },
  { label: 'LLAVE STILSON' },
  { label: 'DADOS' },
  { label: 'LLAVE PICO DE LORO' },
  { label: 'LLAVES DE CADENA' },
  { label: 'ALICATES' },
  { label: 'LLAVE AJUSTABLE' },
];

const TRUCK_FIXED_ROWS = [
  { label: 'DOCUMENTACIÓN', isSection: true },
  { label: 'Licencia Conducir' },
  { label: 'Revisión Técnica' },
  { label: 'Seguro Obligatorio' },
  { label: 'Control de Gases' },
  { label: 'Permiso de Circulación' },
  { label: 'HOJA DE VIDA', isSection: true },
  { label: 'Fecha Última Mantención Preventiva' },
  { label: 'Kilometraje' },
  { label: 'FUNCIONAMIENTO', isSection: true },
  { label: 'NIVEL ACEITE DE MOTOR' },
  { label: 'NIVEL ACEITE HIDRÁULICO' },
  { label: 'PASADORES DE LOS CILINDROS EN BUEN' },
  { label: 'RELOJES DE TEMPERATURA, ACEITE Y PETRÓLEO EN BUEN ESTADO' },
  { label: 'NIVEL ACEITE TRANSMISIÓN' },
  { label: 'NIVEL DE REFRIGERANTE' },
  { label: 'LUCES (altas, bajas, estacionamiento, etc.)' },
  { label: 'CABINAS BUEN ESTADO' },
  { label: 'FRENOS (estacionamiento, servicio, etc.)' },
  { label: 'VIDRIOS (parabrisas, puertas, etc.)' },
  { label: 'FUGAS DE ACEITE (hidráulico, motor, etc.)' },
  { label: 'FUGAS DE AGUA (radiador, mangueras, etc.)' },
  { label: 'NEUMÁTICOS (delanteros, traseros, repuesto)' },
  { label: 'DIRECCIÓN' },
  { label: 'TRANSMISIÓN' },
  { label: 'ACCESORIOS', isSection: true },
  { label: 'GATA Y LLAVE DE RUEDA' },
  { label: 'BOCINA' },
  { label: 'ALARMA DE RETROCESO' },
  { label: 'LIMPIA PARABRISAS' },
  { label: 'ESPEJOS RETROVISORES' },
  { label: 'SISTEMA DE VENTILACIÓN' },
  { label: 'TRIÁNGULOS' },
  { label: 'EXTINTOR' },
  { label: 'BOTIQUÍN' },
  { label: 'CINTURÓN DE SEGURIDAD' },
  { label: 'CONOS' },
];

function normalizeIlumLabel(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function findIlumDataRow(attr, fixedLabel) {
  const rows = getSpecialRows(attr);
  const target = normalizeIlumLabel(fixedLabel);
  return rows.find(r => normalizeIlumLabel(getSpecialItemLabel(r)) === target) || null;
}

function getIlumRowsForPrint(attr) {
  return ILUM_FIXED_ROWS.map(row => ({
    ...row,
    data: row.isSection ? null : findIlumDataRow(attr, row.label),
  }));
}

function findDispDataRow(attr, fixedLabel, fixedCode) {
  const rows = getSpecialRows(attr);
  const target = normalizeIlumLabel(fixedLabel);
  return rows.find(r => {
    const byLabel = normalizeIlumLabel(getSpecialItemLabel(r)) === target;
    const byCode = String(r?.code ?? r?.codigo ?? '').trim() === fixedCode;
    return byLabel || byCode;
  }) || null;
}

function getDispRowsForPrint(attr) {
  return DISP_FIXED_ROWS.map(row => ({
    ...row,
    data: findDispDataRow(attr, row.label, row.code),
  }));
}

function getDispObs(attr) {
  if (!attr || typeof attr !== 'object') return '';
  return attr.observaciones ?? attr.obs ?? attr.observacion ?? '';
}

function findManualToolsRow(attr, fixedLabel) {
  const rows = getSpecialRows(attr);
  const target = normalizeIlumLabel(fixedLabel);
  return rows.find(r => normalizeIlumLabel(getSpecialItemLabel(r)) === target) || null;
}

function getManualToolsRows1(attr) {
  return MANUAL_TOOLS_ROWS_1.map(r => ({
    ...r,
    data: findManualToolsRow(attr, r.label),
  }));
}

function getManualToolsRows2(attr) {
  return MANUAL_TOOLS_ROWS_2.map(r => ({
    ...r,
    data: findManualToolsRow(attr, r.label),
  }));
}

function isTruckInspectionAttr(attr) {
  if (!attr || typeof attr !== 'object') return false;
  const t = String(attr.type ?? '').toLowerCase();
  if (['inspeccioncamion', 'checkinspeccioncamion', 'checklistcamion', 'camion'].includes(t)) return true;
  const l = normalizeIlumLabel(attr.label ?? '');
  return l.includes('camion') || l.includes('camión');
}

function normalizeTruckLabel(s) {
  return normalizeIlumLabel(s).replace(/[^a-z0-9 ]/g, '');
}

function findTruckRow(attr, fixedLabel) {
  const rows = getSpecialRows(attr);
  const target = normalizeTruckLabel(fixedLabel);
  return rows.find(r => {
    const lbl = normalizeTruckLabel(getSpecialItemLabel(r));
    return lbl === target || lbl.includes(target) || target.includes(lbl);
  }) || null;
}

function getTruckDataRows(attr) {
  return getSpecialRows(attr).filter(r => {
    const lbl = normalizeTruckLabel(getSpecialItemLabel(r));
    if (!lbl) return false;
    return !['documentacion', 'hoja de vida', 'funcionamiento', 'accesorios'].includes(lbl);
  });
}

function getTruckRowsForPrint(attr) {
  const dataRows = getTruckDataRows(attr);
  const used = new Set();

  return TRUCK_FIXED_ROWS.map(r => {
    if (r.isSection) return { ...r, data: null };

    const byLabel = findTruckRow(attr, r.label);
    if (byLabel) {
      used.add(byLabel);
      return { ...r, data: byLabel };
    }

    const byIndex = dataRows.find(x => !used.has(x)) || null;
    if (byIndex) used.add(byIndex);
    return { ...r, data: byIndex };
  });
}

function flattenEntries(obj, prefix = '') {
  if (!obj || typeof obj !== 'object') return [];
  const out = [];
  Object.entries(obj).forEach(([k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      out.push(...flattenEntries(v, key));
    } else if (Array.isArray(v)) {
      v.forEach((iv, i) => {
        if (iv && typeof iv === 'object') out.push(...flattenEntries(iv, `${key}.${i}`));
        else out.push([`${key}.${i}`, iv]);
      });
    } else {
      out.push([key, v]);
    }
  });
  return out;
}

function getTruckWeekMark(item, week, option) {
  if (!item || typeof item !== 'object') return '';

  const wk = item[`semana${week}`] ?? item[`week${week}`] ?? item[`w${week}`] ?? item?.weeks?.[week - 1] ?? null;
  if (wk && typeof wk === 'object') {
    if (isTruthyDayValue(wk[option])) return 'X';
    return '';
  }

  const key = `${week}_${option}`;
  if (isTruthyDayValue(item[key])) return 'X';

  const compact = option === 'na' ? ['na', 'n/a'] : [option];
  if (compact.some(op => isTruthyDayValue(item?.[`semana${week}_${op}`] ?? item?.[`week${week}_${op}`] ?? item?.[`w${week}_${op}`]))) {
    return 'X';
  }

  const entries = flattenEntries(item);
  const weekTokens = [`semana${week}`, `week${week}`, `w${week}`, `${week}ra`, `${week}ta`, `${week}`];
  const optionTokens = option === 'na' ? ['na', 'n/a'] : [option];

  for (const [k, v] of entries) {
    const keyNorm = normalizeIlumLabel(k);
    const hasWeek = weekTokens.some(t => keyNorm.includes(t));
    if (!hasWeek) continue;

    const hasOptionInKey = optionTokens.some(t => keyNorm.includes(t));
    if (hasOptionInKey && isTruthyDayValue(v)) return 'X';

    const val = normalizeIlumLabel(v);
    if (optionTokens.some(t => val === t || val.endsWith(` ${t}`))) return 'X';
  }

  const val = String(item.valor ?? item.value ?? '').toLowerCase();
  const op = String(option).toLowerCase();
  if (val && val === op) return 'X';

  return '';
}

function getVibroResultado(attr) {
  if (!attr || typeof attr !== 'object') return '';

  if (attr.aprobada === true) return 'aprobada';
  if (attr.reprobada === true) return 'reprobada';

  const candidates = [
    attr.resultado,
    attr.estado,
    attr.result,
    attr.default,
    attr.value,
    attr.status,
    attr.calificacion,
    attr.aprobacion,
    attr.selected,
    attr.footer?.resultado,
    attr.footer?.estado,
  ];

  for (const c of candidates) {
    const normalized = normalizeVibroResultado(c);
    if (normalized) return normalized;
  }

  const rows = getSpecialRows(attr);
  const rowMatch = rows.find(r => {
    const lbl = getSpecialItemLabel(r).toLowerCase();
    return lbl.includes('resultado') || lbl.includes('aprob');
  });
  if (rowMatch) {
    const normalized = normalizeVibroResultado(
      rowMatch.resultado ?? rowMatch.estado ?? rowMatch.value ?? rowMatch.default
    );
    if (normalized) return normalized;
  }

  return '';
}

const PRINT_KNOWN_TYPES = new Set([
  'fileUpload',
  'comboBox',
  'photo',
  'photoCheck',
  'photoCapture',
  'checkList',
  'geoLocation',
  'textField',
  'textArea',
  'decimal',
  'newLine',
  'labelLine',
  'labelLineH1',
  'labelLineH2',
  'labelLineH3',
  'labelLineH4',
  'labelLineH5',
  'verDoc',
  'matrizMAObsyRecomenaciones',
  'resgistroAdd',
  'registroEventos',
  'dateHourPicker',
  'datePicker',
  'checkListTecles',
  'ingresoZanja',
  'chequeoExtensionElectrica',
  'checkMonofasicoTrifasico',
  'vibropison',
  'chequeoSeguridadBetonera',
  'checkeoMartilloDemoledor',
  'checkEquiposIluminacion',
  'checkDispensadorAguaPotable',
  'checkListHerramientasManuales',
  'checkExtintores',
  'checkEpp',
  'checkEPP',
  'inspeccionEpp',
  'inspeccionEPP',
  'checkBanosInstalaciones',
  'checkBanos',
  'CHECK BANOS INSTALACIONES',
  'atsToggles',
  'atsBloquesToggle',
  'ATS BLOQUES TOGGLE',
  'tarea',
  'tareaAts',
  'TAREA ATS',
  'condicionesSeguridadTrabajo',
  'condSegTrabajo',
  'CONDICIONES SEGURIDAD TRABAJO',
  'inspeccionCamion',
  'checkInspeccionCamion',
  'checkListCamion',
  'camion',
]);

function isUnhandledPrintableAttr(attr) {
  if (!attr?.type) return false;
  if (isTruckInspectionAttr(attr)) return false;
  return !PRINT_KNOWN_TYPES.has(attr.type) && !isMatrixLike(attr);
}

function getGenericRows(attr) {
  const raw = Array.isArray(attr?.body)
    ? attr.body
    : (Array.isArray(attr?.checkBoby) ? attr.checkBoby : []);

  return raw.map(r => {
    if (r && typeof r === 'object' && !Array.isArray(r)) return r;
    return { valor: r };
  });
}

function getGenericHeaders(attr) {
  const rows = getGenericRows(attr);
  if (!rows.length) return ['valor'];
  const keys = Array.from(new Set(rows.flatMap(r => Object.keys(r || {}))));
  return keys.length ? keys : ['valor'];
}

function isPhotoArray(v) {
  return Array.isArray(v) && v.some(x => !!resolveImgSrc(x));
}

function formatGenericCell(v) {
  if (v == null || v === '') return '—';
  if (Array.isArray(v)) {
    if (!v.length) return '—';
    if (isPhotoArray(v)) return '';
    return JSON.stringify(v);
  }
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}

const isPPD = computed(() => {
  const s0 = surveyDetailStore.surveyDetail?.[0];
  if (!s0) return false;

  // Ajusta las condiciones que quieras
  return (
    s0.codi_template_srv === 'PPD' ||
    s0.name_template_srv === 'Parte Producción Diaria' ||
    s0.codi_tipo_srv === 'PP'
  );
});

// body_exec puede venir string o objeto
const rawBodyExec = computed(() => {
  const s0 = surveyDetailStore.surveyDetail?.[0];
  if (!s0) return null;

  const body = s0.body_exec;
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch (e) {
      console.error('Error parseando body_exec PPD', e);
      return null;
    }
  }
  return body || null;
});

// lista de tareas PPD
const tasksPPD = computed(() => {
  const body = rawBodyExec.value;
  if (body && Array.isArray(body.task)) return body.task;
  if (Array.isArray(body)) return body; // fallback por si algún día viene así
  return [];
});

// agrupar por cuadrilla y calcular totales
const cuadrillasPPD = computed(() => {
  const map = {};

  tasksPPD.value.forEach(t => {
    const key = t.cuadrilla || 'Sin cuadrilla';
    if (!map[key]) {
      map[key] = {
        cuadrilla: key,
        tareas: [],
        partidas: 0,
        totalHoras: 0
      };
    }
    map[key].tareas.push(t);
    map[key].partidas++;

    const personas = Array.isArray(t.assigned_personnel) ? t.assigned_personnel : [];
    personas.forEach(p => {
      const h = Number(p.horas);
      if (Number.isFinite(h)) {
        map[key].totalHoras += h;
      }
    });
  });

  return Object.values(map);
});

// Tipos que quieres compactar como una fila (cabecera única + valores)
const T_TEXTLIKE = ['textField', 'textArea', 'datePicker', 'dateHourPicker'];
const INLINE_PAIR_TYPES = new Set([
  'textField',
  'textArea',
  'datePicker',
  'dateHourPicker',
  'decimal',
  'number',
  'comboBox',
  'select',
]);
const INLINE_EXCLUDED_TYPES = new Set([
  'fileUpload',
  'photo',
  'photoCheck',
  'photoCapture',
  'checkList',
  'checkExtintores',
  'checkEpp',
  'checkEPP',
  'inspeccionEpp',
  'inspeccionEPP',
  'checkBanosInstalaciones',
  'checkBanos',
  'CHECK BANOS INSTALACIONES',
  'atsToggles',
  'atsBloquesToggle',
  'ATS BLOQUES TOGGLE',
  'tarea',
  'tareaAts',
  'TAREA ATS',
  'condicionesSeguridadTrabajo',
  'condSegTrabajo',
  'CONDICIONES SEGURIDAD TRABAJO',
  'geoLocation',
  'newLine',
  'labelLine',
  'labelLineH1',
  'labelLineH2',
  'labelLineH3',
  'labelLineH4',
  'labelLineH5',
  'verDoc',
  'protocoloCalicata',
  'ProtocoloCalicata',
  'protocoloCalicataEnap',
  'ProtocoloCalicataEnap',
  'ENA02-02',
  'protocoloExcavacionEnap',
  'ProtocoloExcavacionEnap',
  'ENA02-05',
  'protocoloRevestimientoEnap',
  'ProtocoloRevestimientoEnap',
  'ENA02-03',
  'protocoloInstalacionFaenaEnap',
  'ProtocoloInstalacionFaenaEnap',
  'ENA02-01',
  'protocoloResistividadEnap',
  'ProtocoloResistividadEnap',
  'ENA02-04',
  'protocoloEspesorEnap',
  'ProtocoloEspesorEnap',
  'ENA02-07',
  'protocoloRugosidadEnap',
  'ProtocoloRugosidadEnap',
  'ENA02-09',
  'protocoloPhEnap',
  'ProtocoloPhEnap',
  'ENA02-10',
  'protocoloCatodicaEnap',
  'ProtocoloCatodicaEnap',
  'ENA02-14',
]);

// Únicos preservando orden (para strings)
function uniqStrings(arr) {
  const seen = new Set();
  const out = [];
  for (const s of arr) {
    const key = String(s ?? '');
    if (!seen.has(key)) { seen.add(key); out.push(key); }
  }
  return out;
}

// ====== TEXTLIKE ======
function headersTextLike(segmento) {
  const attrs = (segmento.attributes || []).filter(a => T_TEXTLIKE.includes(a.type));
  return uniqStrings(attrs.map(a => a.label ?? ''));
}
function valuesTextLike(segmento, headers) {
  return headers.map(h => {
    const a = (segmento.attributes || []).find(x => T_TEXTLIKE.includes(x.type) && (x.label ?? '') === h);
    return a?.default ?? '';
  });
}

// ====== COMBOBOX ======
function headersCombo(segmento) {
  const combos = (segmento.attributes || []).filter(a => a.type === 'comboBox');
  return uniqStrings(combos.map(a => a.values?.quest ?? ''));
}
function displayComboValue(attr) {
  const sel = attr?.values?.selected ?? attr?.default ?? '';
  const opts = (attr?.values?.options ?? []).map(o => ({
    value: o.value ?? o.id,
    label: o.label ?? o.value ?? o.id
  }));
  const found = opts.find(o => o.value === sel)?.label;
  return found ?? sel ?? '';
}
function valuesCombo(segmento, headers) {
  return headers.map(h => {
    const a = (segmento.attributes || []).find(x => x.type === 'comboBox' && (x.values?.quest ?? '') === h);
    return displayComboValue(a);
  });
}
function comboHeaderCells(segmento) {
  const count = (segmento?.attributes || []).filter(a => a.type === 'comboBox').length;
  // Con 1 combo: 2 headers, cada uno ocupará colspan=2 (total 4 columnas)
  // Con 2+ combos: 4 headers normales (1 columna cada uno)
  return count <= 1
    ? [{ text: 'Identificador', span: 2 }, { text: 'Valor', span: 2 }]
    : [
      { text: 'Identificador', span: 1 },
      { text: 'Valor', span: 1 },
      { text: 'Identificador', span: 1 },
      { text: 'Valor', span: 1 },
    ];
}

// ====== FILE UPLOAD (columna única o dos columnas si quieres OBS) ======
function headerFileUpload() { return ['Documento']; } // o ['Documento','Observación']
function valuesFileUpload(segmento) {
  const files = (segmento.attributes || []).filter(a => a.type === 'fileUpload').flatMap(a => a.archivos || []);
  // Une por saltos de línea; puedes renderizar como <ul> si prefieres
  return [files.map(f => (f.nombre || f.name || '')).filter(Boolean).join('\n')];
  // Si quisieras Observación también:
  // const obs = (segmento.attributes || []).filter(a => a.type === 'fileUpload').map(a => a.obs || '').filter(Boolean).join('\n');
  // return [docList, obs];
}

// ====== GEO ======
function headerGeo() { return ['Latitud', 'Longitud']; }
function valuesGeo(segmento) {
  const geo = (segmento.attributes || []).find(a => a.type === 'geoLocation');
  return [geo?.default?.lat ?? '', geo?.default?.lng ?? ''];
}

function getInlineAttrLabel(attr) {
  const direct = [
    attr?.label,
    attr?.title,
    attr?.titulo,
    attr?.values?.quest,
    attr?.quest,
    attr?.text,
    attr?.name,
    attr?.item,
    attr?.id,
  ].find(v => String(v ?? '').trim() !== '');
  if (direct != null) return String(direct).trim();

  const scan = (obj) => {
    if (!obj || typeof obj !== 'object') return '';
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v !== 'string' && typeof v !== 'number') continue;
      const key = String(k).toLowerCase();
      const val = String(v).trim();
      if (!val) continue;
      if (/(label|title|titulo|quest|name|item|id)/.test(key)) return val;
    }
    return '';
  };

  return scan(attr?.values) || scan(attr) || '';
}

function getInlineAttrsForPrint(segmento) {
  const attrs = segmento?.attributes || [];
  const filtered = attrs.filter(attr => {
    if (!attr || typeof attr !== 'object') return false;
    if (isMatrixLike(attr) || isTruckInspectionAttr(attr)) return false;
    if (INLINE_EXCLUDED_TYPES.has(attr.type)) return false;
    if (INLINE_PAIR_TYPES.has(attr.type)) return true;
    const label = String(getInlineAttrLabel(attr)).trim();
    const scalar = attr?.default ?? attr?.value ?? attr?.answer ?? attr?.selected ?? attr?.result ?? attr?.values?.selected;
    const hasScalar = ['string', 'number', 'boolean'].includes(typeof scalar);
    return label !== '' || hasScalar;
  });

  const segLabel = String(segmento?.label ?? '').toLowerCase();
  if (segLabel.includes('identificaci') && segLabel.includes('item')) {
    const norm = (s) => String(s ?? '')
      .toUpperCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();

    const idxOperador = filtered.findIndex(a => norm(getInlineAttrLabel(a)).includes('OPERADOR GPS'));
    if (idxOperador >= 0) {
      const hasItemAfter = filtered
        .slice(idxOperador + 1)
        .some(a => norm(getInlineAttrLabel(a)) === 'ITEM');

      if (!hasItemAfter) {
        filtered.push({ type: 'textField', label: 'ITEM', default: '' });
      }
    }
  }

  return filtered;
}

function getStandaloneComboAttrs() {
  // comboBox/select se imprimen en el flujo inline para respetar orden original
  return [];
}

async function generarQRCodes(lista) {
  const items = Array.isArray(lista) ? lista : []; // fuerza array
  for (const item of items) {
    const qrFilename = item?.firma?.qrUrl;
    if (qrFilename) {
      const fullUrl = BASE_URL + qrFilename;
      try {
        const dataUrl = await QRCode.toDataURL(fullUrl);
        qrMap.value[qrFilename] = dataUrl;
        console.log('✅ QR generado para:', fullUrl);
      } catch (err) {
        console.error('❌ Error generando QR para:', fullUrl, err);
      }
    } else {
      console.log('⚠️ Firma sin qrUrl:', item);
    }
  }
}

// promedio de una columna del body (colIndex basado en tu layout)
function getColumnAverage(body, colIndex) {
  if (!Array.isArray(body)) return '';
  const nums = body
    .map(row => parseFloat(row?.[colIndex]?.value))
    .filter(v => !Number.isNaN(v));
  if (!nums.length) return '';
  const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
  return avg.toFixed(2); // ajusta decimales si quieres
}

// mapea el orden de celdas 'prom' a las columnas del body: a,b,c,cota => 2,3,4,5
const PROM_TO_BODY_COLS = [2, 3, 4, 5];

// calcula el índice ordinal (0,1,2,3,...) de una celda 'prom' recorriendo el footer
function getPromOrdinal(footer, targetRowIdx, targetCellIdx) {
  let count = 0;
  for (let r = 0; r <= targetRowIdx; r++) {
    const row = footer?.[r] || [];
    for (let c = 0; c < row.length; c++) {
      const cell = row[c];
      if (r === targetRowIdx && c === targetCellIdx) return count;
      if (cell?.cal === 'prom') count++;
    }
  }
  return count;
}

// dado (frIdx, fcIdx) devuelve el promedio que corresponde por orden
function getAverageByPromCell(attr, frIdx, fcIdx) {
  const footer = attr?.footer || [];
  const order = getPromOrdinal(footer, frIdx, fcIdx);  // 0->a, 1->b, 2->c, 3->cota
  const colIdx = PROM_TO_BODY_COLS[order];
  if (colIdx === undefined) return '';
  return getColumnAverage(attr?.body, colIdx);
}

async function getSurvey() {
  try {
    const response = await apiAxios.get("/servicio/leanglobal/procesosSurveyDetail?id_survey=" + idSurvey.value);
    console.log("=================SURVEY Detail ========", response.data);
    surveys.value = response.data;
    surveyDetailStore.surveyDetail = response.data;
    console.log("surveyDetail", surveyDetailStore.surveyDetail);
    const responseObtenerEmpresa = await apiAxios.get("/servicio/leanglobal/obtenerEmpresas?name_empresa=" + surveyDetailStore.surveyDetail[0]?.name_empresa_cliente);
    console.log(surveyDetailStore.surveyDetail[0]?.name_empresa_cliente);
    console.log("responseObtenerEmpresa", responseObtenerEmpresa.data);
    imagenEmpresa.value = responseObtenerEmpresa.data[0]?.logo_empresa || '6c1405e0-b2f4-4c28-b498-e114b48214e4.jpg';
    const responseObtenerTerracon = await apiAxios.get("/servicio/leanglobal/obtenerEmpresas?id_empresa=2");
    console.log("responseObtenerTerracon", responseObtenerTerracon.data);
    imagenEmpresaTerracon.value = responseObtenerTerracon.data[0]?.logo_empresa;
    const responseUser = await apiAxios.get("/servicio/leanglobal/obtenerUsuarios?id_user=" + surveyDetailStore.surveyDetail[0]?.id_user);
    user.value = responseUser.data[0];
    console.log(user.value);
    await cargarEquiposProyectosMiembrosFES()
    await cargarEstructuraFirmasActual()
    await generarQRCodes(surveyDetailStore.surveyDetail[0]?.approval_exec)
    console.log(surveyDetailStore.surveyDetail[0])
  } catch (error) {
    console.error("Error al obtener survey:", error);
    throw error;
  }
}

const getSegmentos = (survey) => {
  try {
    const body = typeof survey.body_exec === 'string'
      ? JSON.parse(survey.body_exec)
      : survey.body_exec;

    let segmentos = Array.isArray(body?.segmentos) ? body.segmentos : [];

    /*if (!segmentos.some(s => s.label === 'Segmento para Publicar Documentos')) {
      segmentos.push({
            "label": "Segmento para Publicar Documentos",
            "touch": true,
            "cantidad": "2",
            "posicion": "1",
            "attributes": [
                {
            "type": "verDoc",
            "label": "RIOHS.xlsx",
            "id_doc": 1549,
            "src": ""
        },
        {
            "type": "verDoc",
            "label": "Riesgos Vibraciones.xlsx",
            "id_doc": 1548,
            "src": ""
        },
        {
            "type": "verDoc",
            "label": "Riesgos TMERT.xlsx",
            "id_doc": 1547,
            "src": ""
        }
            ],
            "collapsible": false
        }
      )
    }*/

    console.log(segmentos);

    processMatrizCheck(segmentos)

    return segmentos;
  } catch (error) {
    console.log(error);
    return [];
  }
};

function agruparPorTipoPares(lista) {
  const resultado = [];
  let i = 0;

  while (i < lista.length) {
    const actual = lista[i];
    const siguiente = lista[i + 1];
    resultado.push(siguiente ? [actual, siguiente] : [actual]);
    i += 2;
  }

  return resultado;
}

async function cargarEstructuraFirmasActual() {
  try {
    const idFlowSurvey = Number(surveyDetailStore.surveyDetail?.[0]?.id_flow || 0)
    let idFlow = idFlowSurvey

    if (!idFlow) {
      const { data } = await apiAxios.get(
        '/servicio/leanglobal/flujosAprobacion?fecha_desde=&fecha_hasta=&ts.id_empresa_cliente=&ts.id_proyecto='
      )
      const rows = Array.isArray(data?.datos) ? data.datos : []
      const row = rows.find(r => Number(r?.id_survey) === Number(idSurvey.value))
      idFlow = Number(row?.id_flow || 0)
    }

    if (!idFlow) {
      flowStepsActuales.value = []
      return
    }

    const { data: steps } = await apiAxios.get(
      `/servicio/leanglobal/flujosAprobacionSteps?id_flow=${idFlow}`
    )
    flowStepsActuales.value = Array.isArray(steps)
      ? [...steps].sort(
        (a, b) =>
          Number(a?.flow_tmpl_step_orden ?? Number.MAX_SAFE_INTEGER) -
          Number(b?.flow_tmpl_step_orden ?? Number.MAX_SAFE_INTEGER)
      )
      : []
  } catch (e) {
    console.error('Error cargando estructura de firmas:', e)
    flowStepsActuales.value = []
  }
}

function esFirmaColectiva(step, firma) {
  if (step?.flag_equipo === true) return true

  const fuentes = [
    step?.name_rol,
    step?.flow_tmpl_step_name,
    step?.rol,
    firma?.metodo_autenticacion
  ]
    .map(v => String(v || '').toLowerCase())
    .join(' ')

  return /eq-?\s*fescol|fescol|firma\s*colectiva|colectiv|cuadrilla|equipo\s+de\s+trabajo/.test(fuentes)
}

function formatDateTimeFes(dateString) {
  if (!dateString) return '-';
  const d = new Date(dateString);
  if (isNaN(d)) return formatDate(dateString) || '-';
  return d.toLocaleString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getIntegrantesGrupo(step) {
  const teamId = Number(step?.id_user ?? step?.id_equipo_proyecto ?? step?._id_equipo_proyecto ?? 0)
  const idFlow = Number(step?.id_flow || surveyDetailStore.surveyDetail?.[0]?.id_flow || 0)
  const idProyecto = Number(step?.id_proyecto || surveyDetailStore.surveyDetail?.[0]?.id_proyecto || 0)
  const all = Array.isArray(equiposProyectosMiembrosFES.value) ? equiposProyectosMiembrosFES.value : []

  const porFlow = idFlow ? all.filter(m => Number(m?.id_flow) === idFlow) : []
  const porTeam = teamId ? all.filter(m => Number(m?.id_equipo_proyecto) === teamId) : []
  const porTeamProyecto = (porTeam.length && idProyecto)
    ? porTeam.filter(m => Number(m?.id_proyecto) === idProyecto)
    : []

  const source = porFlow.length ? porFlow : (porTeamProyecto.length ? porTeamProyecto : porTeam)
  if (!source.length) return []

  const map = new Map()
  source.forEach((m) => {
    const key = Number(m?.id_fes_colectiva || 0) > 0
      ? `fes:${Number(m.id_fes_colectiva)}`
      : (Number(m?.id_user || 0) > 0
        ? `id:${Number(m?.id_user)}`
        : `name:${String(m?.nombre_user || '').trim().toLowerCase()}`)

    const next = {
      id_user: Number(m?.id_user || 0),
      nombre_user: String(m?.nombre_user || '').trim(),
      rut_user: String(m?.rut_user || '').trim(),
      cargo_empresa: String(m?.cargo_empresa || '').trim(),
      es_externo: Boolean(m?.es_externo),
      canal_envio: String(m?.canal_envio || 'EMAIL').trim(),
      hash_fes_corto: String(m?.hash_fes_corto || '').trim(),
      estado_fes: Boolean(m?.estado_fes),
      fecha_fes: m?.fecha_fes || null
    }

    const prev = map.get(key)
    if (!prev) {
      map.set(key, next)
      return
    }

    if (!prev.estado_fes && next.estado_fes) {
      map.set(key, next)
    }
  })

  return [...map.values()]
    .filter(m => m.nombre_user)
    .sort((a, b) => a.nombre_user.localeCompare(b.nombre_user, 'es', { sensitivity: 'base' }))
}

function hasVerDoc(segmento) {
  const attrs = Array.isArray(segmento?.attributes) ? segmento.attributes : []
  return attrs.some(attr => attr?.type === 'verDoc')
}

async function cargarEquiposProyectosMiembrosFES() {
  try {
    const { data } = await apiAxios.get('/servicio/leanglobal/obtenerEquiposProyectosMiembrosFES')
    equiposProyectosMiembrosFES.value = Array.isArray(data) ? data : []
  } catch (e) {
    try {
      const { data } = await apiAxios.get('/servicio/leanglobal/obtenerEquiposProyectosMiembros')
      equiposProyectosMiembrosFES.value = Array.isArray(data) ? data : []
    } catch (e2) {
      console.error('Error cargando miembros FES:', e, e2)
      equiposProyectosMiembrosFES.value = []
    }
  }
}

function getSelectItems(options) {
  return options.map(opt => {
    if (typeof opt === 'object') {
      return {
        label: opt.label || opt.name || opt.value || '—',
        value: opt.value || opt.id || opt.label || '—'
      }
    } else {
      return {
        label: String(opt),
        value: opt
      }
    }
  })
}

function getCheckListLabel(attr) {
  const opts = attr.options ?? attr.values?.options ?? [];
  const match = opts.find(o => o.id === attr.default);
  return match?.label ?? attr.default ?? '—';
}

function displayAttrValue(attr) {
  if (!attr) return ''

  if (attr.type === 'comboBox' || attr.type === 'select') {
    return displayComboValue(attr)
  }

  // ✅ decimal
  if (attr.type === 'decimal') {
    return formatDecimal(attr.default, attr.cantiDec)
  }

  if (attr.type === 'number') {
    return attr.default ?? attr.value ?? ''
  }

  // ✅ Fechas
  if (attr.type === 'dateHourPicker' || attr.type === 'datePicker') {
    // Si viene con T (ISO), lo formateamos bonito
    if (attr.default && attr.default.includes('T')) {
      return attr.default.replace('T', ' ');
    }
    return attr.default ?? ''
  }

  // otros tipos (como antes)
  return attr.default ?? attr.value ?? attr.answer ?? attr.selected ?? ''
}

function formatDecimal(val, cantiDec = 2) {
  if (val == null || val === '') return ''

  // si ya viene como "12,00" lo respetamos, pero lo normalizamos a cantiDec
  let s = String(val).trim()

  // saca separadores de miles si llegan (1.234,56 -> 1234,56)
  s = s.replace(/\./g, '')

  // coma -> punto para parsear
  const n = parseFloat(s.replace(',', '.'))
  if (!Number.isFinite(n)) return String(val)

  const fixed = n.toFixed(Number(cantiDec) || 2)

  // vuelve a coma (y sin miles)
  return fixed.replace('.', ',')
}

function formatDate(dateString) {
  if (!dateString) return '';

  const date = new Date(dateString);
  if (isNaN(date)) return ''; // por si viene inválida

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return `${day}/${month}/${year}`;
}


const chartId = (pos, idx) => `chart-${pos}-${idx}`;

const toNum = v => {
  if (v == null) return null;
  const s = String(v).trim().replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
};

function renderMatrizChart(attr, el) {
  const rows = Array.isArray(attr.body) ? attr.body : [];
  const hdr = attr.headers?.[0] ?? [];

  // Busca índices por nombre; fallback a posiciones 1 y 2 para series, 0 o 1 para categorías
  const idxPk = hdr.findIndex(c => /pk.*medici/i.test(c?.label ?? ''));
  const idxMed = hdr.findIndex(c => /medici.*mv/i.test(c?.label ?? '')); // serie 1
  const idxY2 = 2; // “columna 3” por requerimiento (puede ser 'Estado' si es numérico)

  const idxCat = idxPk !== -1 ? idxPk : 0;      // categorías
  const idxY1 = idxMed !== -1 ? idxMed : 1;    // serie 1

  const categories = rows.map((r, i) => r?.[idxCat]?.value ?? i + 1);
  const y1 = rows.map(r => toNum(r?.[idxY1]?.value));
  const y2 = rows.map(r => toNum(r?.[idxY2]?.value));

  Highcharts.chart(el, {
    chart: { type: 'line' },
    title: { text: attr.label || '' },
    xAxis: { categories, title: { text: hdr[idxCat]?.label || null } },
    yAxis: { title: { text: '' } },
    tooltip: { shared: true },
    legend: { enabled: true },
    credits: { enabled: false },
    series: [
      { name: hdr[idxY1]?.label || 'Serie 1', data: y1 },
      { name: hdr[idxY2]?.label || 'Serie 2', data: y2 },
    ],
  });
}

async function renderAllCharts(segmentos) {
  await nextTick();
  (segmentos || []).forEach(seg => {
    (seg.attributes || []).forEach((attr, idx) => {
      if (attr?.grafico) {
        const el = document.getElementById(chartId(seg.posicion, idx));
        if (el) renderMatrizChart(attr, el);
      }
    });
  });
}



// Busca opciones declaradas en headers (p.ej. en "SI NO N/A")
function getHeaderOptions(attr) {
  const rows = Array.isArray(attr?.headers) ? attr.headers : [];
  for (const r of rows) {
    for (const c of (r || [])) {
      if (Array.isArray(c?.options) && c.options.length) return c.options;
    }
  }
  // fallback por si no vinieran en headers
  return [
    { id: 'si', label: 'Sí' },
    { id: 'no', label: 'No' },
    { id: 'n/a', label: 'N/A' },
  ];
}

// Mapea el valor almacenado a la etiqueta del header (admite "SI", "No", "n/a", etc.)
function mapCheckLabel(val, options) {
  const raw = (val ?? '').toString().trim();
  if (!raw) return '—';
  const norm = raw.toLowerCase();
  const hit = (options || []).find(o => (o.id ?? '').toString().toLowerCase() === norm);
  if (hit?.label) return hit.label;

  // Si ya viene como "SI/NO/N/A" lo normalizamos a la etiqueta
  if (['si', 'no', 'n/a'].includes(norm)) {
    const byNorm = (options || []).find(o => o.id === norm);
    return byNorm?.label ?? raw.toUpperCase();
  }
  // último recurso: mostrar tal cual
  return raw;
}


// Alineación por celda: default center; soporta "text-align", "textAlign" y el typo "text-aling"
function cellAlignPrint(cell) {
  const v = cell?.['text-align'] ?? cell?.textAlign ?? cell?.['text-aling'];
  if (v === 'left') return 'left';
  if (v === 'right') return 'right';
  return 'center';
}

// Lee opciones del header (columna "SI NO N/A") si vienen allí
function getMCheckOptions(attr) {
  // asume la primera fila de headers y busca la celda con opciones o, por defecto, la 3ª columna
  const firstRow = attr?.headers?.[0] || [];
  const explicit = firstRow.find(c => Array.isArray(c?.options));
  const opts = explicit?.options || firstRow?.[2]?.options || [];
  // normaliza a {id,label}
  return opts.map(o => ({
    id: (o.id ?? o.value ?? '').toString().toLowerCase(),
    label: o.label ?? o.id ?? o.value ?? ''
  }));
}

// Mapea el valor guardado (si/no/n/a, "SI"/"NO"/"N/A") a su label del header
function printCheckLabel(value, options) {
  const val = (value ?? '').toString().trim().toLowerCase();
  if (!val) return '';
  const found = (options || []).find(o => o.id === val);
  // si no encontramos, muestra el valor original uppercased
  return found?.label ?? value;
}

// Desplazamiento (en columnas) respecto a la posición de "Puntaje"
const METRICS_OFFSET = -1; // ← cámbialo a 2, 3, etc. si quieres mover más

function mcheckColCountPrint(attr) {
  const row = attr?.headers?.[0] || [];
  return row.reduce((acc, c) => acc + (c?.colspan ?? 1), 0);
}

function puntajeIndexPrint(attr) {
  const row = attr?.headers?.[0] || [];
  let idx = 0;
  for (const c of row) {
    const span = c?.colspan ?? 1;
    const label = String(c?.label ?? '').toLowerCase();
    if (label.includes('puntaje')) return idx;
    idx += span;
  }
  return Math.max(0, Math.min(2, idx - 1)); // fallback
}

function clampSpan(attr, span) {
  const total = mcheckColCountPrint(attr);
  return Math.max(0, Math.min(span, total));
}

// === Métricas ===
function metricValuePrint(attr, footerItem) {
  const { obtenido, maximo, desempeno } = attr.cachedMetrics || mcheckMetricsPrint(attr);
  const k = String(footerItem?.label ?? '').toLowerCase();
  if (k.includes('obtenido')) return obtenido;
  if (k.includes('máximo') || k.includes('maximo')) return maximo;
  if (k.includes('desempeño') || k.includes('desempeno')) return desempeno;
  return footerItem?.value ?? '';
}

function mcheckMetricsPrint(attr) {
  const hdr = attr?.headers?.[0] || [];
  let idxCheck = -1, idxPuntaje = -1;

  hdr.forEach((c, i) => {
    const t = String(c?.label ?? '').toLowerCase();
    if (t.includes('si') && t.includes('n/a')) idxCheck = i;   // "SI NO N/A"
    if (t.includes('puntaje')) idxPuntaje = i;                 // "Puntaje"
  });

  let obtenido = 0;
  let maximo = 0;

  (attr?.body || []).forEach(row => {
    const ch = String(row?.[idxCheck]?.value ?? '').trim().toUpperCase(); // SI / NO / N/A
    const p = toNumber(row?.[idxPuntaje]?.value);
    if (!Number.isNaN(p)) obtenido += p;
    if (ch !== 'N/A' && ch !== 'NA') maximo += 10; // cuenta SI/NO
  });

  const desempeno = maximo > 0 ? `${((obtenido / maximo) * 100).toFixed(0)}%` : '0%';
  return { obtenido, maximo, desempeno };
}

function toNumber(v) {
  if (v == null) return NaN;
  const s = String(v).trim().replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : NaN;
}


// === Matrices a imprimir igual que "matriz" ===
const MATRIX_LIKE_TYPES = new Set([
  'matriz',
  'matrizExcavaciones',
  'matrizBorewrap',
  'matrizTransp',
  'matrizGranallado',
  'matrizProtal',
  'matrizPolypipe',
  'matrizSoldadura',
  'matrizCheck',
  'matrizCombustible'
]);

function isMatrixLike(attr) {
  return !!attr && MATRIX_LIKE_TYPES.has(attr.type);
}

// ¿el footer viene como 2D (array de filas) o 1D (array de objetos)?
function isFooter2D(footer) {
  return Array.isArray(footer) && Array.isArray(footer[0]);
}

// Busca índice de columna por label (match con regex)
function findColIndexByLabel(attr, re) {
  const row = attr?.headers?.[0] || [];
  return row.findIndex(c => re.test(String(c?.label ?? '')));
}

// Total para matrizTransp: suma la columna "Largo"
function totalLargoTransp(attr) {
  // intenta detectar la columna por nombre; fallback columna 3 (0-based)
  let idx = findColIndexByLabel(attr, /largo/i);
  if (idx < 0) idx = 3;

  const rows = Array.isArray(attr?.body) ? attr.body : [];
  const sum = rows.reduce((acc, r) => {
    const n = toNum(r?.[idx]?.value);
    return acc + (Number.isFinite(n) ? n : 0);
  }, 0);
  // si el componente ya guardó el total en el footer, respétalo
  const saved = attr?.footer?.[0]?.totalLargo;
  return Number.isFinite(saved) ? saved : Number(sum.toFixed(2));
}

// === SOLO PARA matrizCheck ===
function _normLabel(x) {
  return (x ?? '').toString().replace(/\s+/g, ' ').trim().toLowerCase()
}

// encuentra índice de "Puntaje" en headers[0]
function _findPuntajeIdxHeader_mcheck(attr) {
  const row0 = Array.isArray(attr?.headers?.[0]) ? attr.headers[0] : []
  return row0.findIndex(c => _normLabel(c?.label) === 'puntaje')
}

// si no hay header “Puntaje”, busca la 1ª col type:"number" en body
function _findNumberColIdxBody_mcheck(attr) {
  const rows = Array.isArray(attr?.body) ? attr.body : []
  const first = rows[0] || []
  return first.findIndex(c => (c?.type || '').toLowerCase() === 'number')
}

function _removeBodyColAt_mcheck(attr, colIdx) {
  if (!Array.isArray(attr?.body) || colIdx < 0) return
  attr.body = attr.body.map(r => Array.isArray(r) ? r.filter((_, i) => i !== colIdx) : r)
}

// Asegura columnas, pre-calcula métricas y elimina puntaje
function processMatrizCheck(segmentos) {
  (segmentos || []).forEach(seg => {
    (seg.attributes || []).forEach(attr => {
      if (attr?.type === 'matrizCheck') {
        const headers = attr.headers?.[0] || []

        // 1. Alineación (insertar celdas vacías si la imagen está corrida)
        const idxImg = headers.findIndex(c => (c.label || '').toLowerCase().includes('imagen'))
        if (idxImg !== -1) {
          const body = attr.body || []
          body.forEach(row => {
            if (!Array.isArray(row)) return
            const currImgIdx = row.findIndex(c => c?.type === 'image')
            // Si existe imagen y está antes de donde dice el header...
            if (currImgIdx !== -1 && currImgIdx < idxImg) {
              const diff = idxImg - currImgIdx
              for (let k = 0; k < diff; k++) {
                row.splice(currImgIdx, 0, { value: '', type: 'text' })
              }
            }
          })
        }

        // 2. Calcular métricas ANTES de eliminar columna puntaje
        attr.cachedMetrics = mcheckMetricsPrint(attr)

        // 3. Eliminar columna Puntaje (Header y Body)
        // Busca índice de puntaje
        const idxPunt = headers.findIndex(c => {
          const l = (c.label || '').toLowerCase()
          return l.includes('puntaje') || l === 'punt.' || l === 'punt'
        })

        if (idxPunt !== -1) {
          // Quitar del header
          headers.splice(idxPunt, 1)
          // Quitar del body
          if (Array.isArray(attr.body)) {
            attr.body.forEach(r => {
              if (Array.isArray(r)) r.splice(idxPunt, 1)
            })
          }
        }
      }
    })
  })
}

function getColumnWidth(attr, cIdx, rIdx, cell) {
  if (attr.type !== 'matrizCheck') return 'auto'
  // Solo aplicamos ancho en la primera fila de headers
  if (rIdx !== 0) return 'auto'

  const label = (cell?.label || '').toLowerCase().trim()

  // 1. Columna de correlativo / número (N°, Item, #)
  if (label === 'n°' || label === 'n°.' || label === 'n' || label === '#' || label === 'item' || label === 'nro') {
    return '5%'
  }

  // 2. Columna principal de descripción / elementos a inspeccionar
  if (
    label.includes('elemento') ||
    label.includes('descripci') ||
    label.includes('aspecto') ||
    label.includes('requisito') ||
    label.includes('pregunta') ||
    label.includes('criterio') ||
    label.includes('actividad')
  ) {
    return '52%'
  }

  // 3. Columna de evaluación / check (SI NO N/A, Cumple, etc.)
  if (
    label.includes('si no') ||
    label.includes('si / no') ||
    label.includes('cumpl') ||
    label.includes('evaluaci') ||
    label.includes('aplica')
  ) {
    return '12%'
  }

  // 4. Columna de Observación
  if (label.includes('observaci')) {
    return '18%'
  }

  // 5. Columna de Imagen / Evidencia
  if (label.includes('imagen') || label.includes('foto') || label.includes('evidencia')) {
    return '13%'
  }

  // Si cell trae width explícito y no es columna 0
  if (cell?.width && cell.width !== 'auto') {
    return cell.width
  }

  // Fallbacks posicionales si los labels no hicieron match
  if (cIdx === 0) return '6%'
  if (cIdx === 1) return '50%'
  if (cIdx === 2) return '12%'
  if (cIdx === 3) return '18%'
  if (cIdx === 4) return '14%'

  return 'auto'
}

function getPuntajeColIndexForFooter(attr) {
  if (!attr?.headers?.[0]) return -1
  return (attr.headers[0] || []).findIndex(c => {
    const l = (c?.label || '').toLowerCase().trim()
    return l.includes('puntaje') || l === 'punt.' || l === 'punt'
  })
}

// Aplica SOLO a atributos type === 'matrizCheck'
function sanitizeOnlyMatrizCheck(segmentos) {
  (segmentos || []).forEach(seg => {
    (seg.attributes || []).forEach(attr => {
      if (attr?.type === 'matrizCheck') {
        stripPuntajeFromMatrizCheck(attr)
      }
    })
  })
}

const firmasHistorial = computed(() => {
  let raw = surveyDetailStore.surveyDetail?.[0]?.approval_exec;

  // 1) Si viene string, intenta parsear
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch (e) {
      console.log('approval_exec inválido (string no-JSON):', raw);
      raw = [];
    }
  }

  // 2) Si no es array, fuerza array vacío
  const arr = Array.isArray(raw) ? raw : [];

  return arr
    .map(it => it?.firma ?? it)
    .filter(f => f && (f.nombre || f.rut));
});

function findFirmaByStep(step, historial) {
  return (historial || [])
    .slice()
    .reverse()
    .find(h =>
      String(h?.rol || '').trim().toUpperCase() === String(step?.name_rol || '').trim().toUpperCase() ||
      (Number.isFinite(Number(h?.id_user)) && Number(h?.id_user) === Number(step?.id_user))
    ) || null
}

const estructuraFirmas = computed(() => {
  const historial = firmasHistorial.value
  return (flowStepsActuales.value || []).map(st => ({
    orden: st?.flow_tmpl_step_orden ?? '—',
    rol: st?.name_rol ?? '—',
    firmante: st?.nombre_user || 'Sin asignar',
    estado: (() => {
      const hit = findFirmaByStep(st, historial)
      if (hit?.aprueba_rechaza) return String(hit.aprueba_rechaza).toUpperCase()
      return String(st?.estado || 'PENDIENTE').toUpperCase()
    })()
  }))
})

const firmasDetallePorPaso = computed(() => {
  const historial = firmasHistorial.value
  return (flowStepsActuales.value || []).map(st => {
    const hit = findFirmaByStep(st, historial)
    const estado = hit?.aprueba_rechaza
      ? String(hit.aprueba_rechaza).toUpperCase()
      : String(st?.estado || 'PENDIENTE').toUpperCase()
    const esColectiva = esFirmaColectiva(st, hit)
    const integrantesDetalle = esColectiva ? getIntegrantesGrupo(st) : []

    return {
      orden: st?.flow_tmpl_step_orden ?? '-',
      rol: st?.name_rol ?? '-',
      firmante: st?.nombre_user || 'Sin asignar',
      rut: hit?.rut || '-',
      nombre: hit?.nombre || '-',
      fecha: hit?.fecha || '-',
      metodo_autenticacion: hit?.metodo_autenticacion || '-',
      codigo: hit?.codigo || hit?.codigo_validacion || '-',
      aprueba_rechaza: estado,
      observaciones: hit?.observaciones || '',
      es_firma_colectiva: esColectiva,
      integrantes_detalle: integrantesDetalle,
      integrantes_grupo: integrantesDetalle.map(m => m.nombre_user)
    }
  })
})

const firmasDetalleFilasTabla = computed(() => {
  const base = Array.isArray(firmasDetallePorPaso.value) ? firmasDetallePorPaso.value : []
  return base.flatMap((f) => {
    if (!f?.es_firma_colectiva) return [{ ...f, integrante_actual: null }]
    const integrantes = Array.isArray(f?.integrantes_detalle) ? f.integrantes_detalle : []
    if (!integrantes.length) return [{ ...f, integrante_actual: null }]
    return integrantes.map((miembro) => ({
      ...f,
      integrante_actual: miembro
    }))
  })
})


// Cache: { [id_doc]: { loading, error, meta, downloadUrl } }
const docCache = reactive({})

async function resolveDocMeta(idDoc) {
  const id = Number(idDoc || 0)
  if (!id) return null

  if (docCache[id]?.meta) return docCache[id].meta
  docCache[id] = { loading: true, error: '', meta: null, downloadUrl: '' }

  try {
    // usa tu API existente
    const resp = await apiAxios.get(`/servicio/leanglobal/obtenerTFMGFile?id_doc=${id}`)
    const row = Array.isArray(resp.data) ? resp.data[0] : resp.data

    if (!row) throw new Error('Documento no encontrado')
    if (!row.name_doc_interno) throw new Error('Documento sin name_doc_interno')

    // ✅ URL ABSOLUTA usando TUS variables
    const downloadUrl = `${BASE_URL}${row.name_doc_interno}`

    docCache[id] = { loading: false, error: '', meta: row, downloadUrl }
    return row
  } catch (e) {
    docCache[id] = {
      loading: false,
      error: e?.message || 'Error obteniendo documento',
      meta: null,
      downloadUrl: ''
    }
    return null
  }
}

// dispara la carga apenas se pinta
function ensureDocLoaded(attr) {
  const id = Number(attr?.id_doc || 0)
  if (!id) return
  if (docCache[id]?.meta || docCache[id]?.loading) return
  resolveDocMeta(id)
}

// ✅ helper para usar en el template
function resolveDocUrl(attr) {
  const id = Number(attr?.id_doc || 0)
  if (!id) return '#'
  return docCache[id]?.downloadUrl || '#'
}

function resolveDocName(attr) {
  const id = Number(attr?.id_doc || 0)
  const meta = id ? docCache[id]?.meta : null
  return meta?.name_doc_orig || attr?.label || `Documento #${id}`
}

</script>
<style scoped>
.print-page {
  font-family: Arial, sans-serif;
  color: #000;
  padding: 20px;
  /* tamaño base un poco más pequeño */
  font-size: 12px;
}

.fixed-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #333;
  padding-bottom: 8px;
  /* menos espacio abajo */
  margin-bottom: 16px;
}

.fixed-header .logo img {
  max-height: 60px;
  /* reducido */
  max-width: 120px;
}

.fixed-header .report-title h1 {
  margin: 0;
  font-size: 20px;
  /* título un poco más pequeño */
}

.content {
  margin-top: 16px;
}

/* Flex para las dos tablas */
.info-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

/* Cada tabla ocupa 50% */
.info-block {
  flex: 1;
}

/* Títulos de bloque */
.info-title {
  font-size: 14px;
  /* más pequeño */
  font-weight: bold;
  margin-bottom: 6px;
}

/* Tablas */
.info-table,
.data-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 16px;
  /* aplica fuente e interlínea heredados */
}

.info-table td,
.data-table td {
  border: 1px solid #ccc;
  padding: 4px 6px;
  /* menos altura de fila */
  vertical-align: top;
  font-size: 12px;
  /* asegúrate que la celda use el tamaño base */
  line-height: 1.2;
  /* filas más compactas */
}

/* Celdas de etiqueta / valor */
.label-cell {
  font-weight: bold;
  background-color: #f2f2f2;
  width: 25%;
}

.label-cell-header {
  font-weight: bold;
  background-color: #b9c6fd;
  width: 25%;
}

/* Segment titles */
.segment-title {
  margin-top: 24px;
  font-size: 16px;
  /* ligeramente más pequeño */
  border-bottom: 1px solid #333;
  padding-bottom: 4px;
}

/* Imágenes */
.photo-img {
  /* más pequeño */
  margin: 4px;
}

.photo-container {
  display: flex;
  gap: 8px;
  /* separación opcional entre imágenes */
}

.photo-img {
  display: block;
  /* para que no haya espacios blancos extra */
  /* width y height ya se le aplican inline según la cantidad de imágenes */
}





.titulo-firma {
  text-align: center;
  color: black;
  font-size: 18px;
  margin: 20px 0;
  font-weight: normal;
}

.signature-block {
  display: flex;
  border: 1px solid #000;
  padding: 12px;
  margin-bottom: 16px;
  align-items: flex-start;
}

/* QR ocupa 20% */
.qr-container {
  flex: 0 0 20%;
  max-width: 20%;
}

.qr-code {
  width: 100%;
  height: auto;
}

/* Contenido ocupa 80% */
.signature-content {
  flex: 0 0 80%;
  max-width: 80%;
  display: flex;
  margin-left: 16px;
}

/* Cada columna dentro del 80% ocupa 50% de ese espacio (=> 40% total) */
.left-col,
.right-col {
  flex: 0 0 50%;
}

.left-col p,
.right-col p {
  margin: 4px 0;
}


.tabla-uniforme {
  table-layout: fixed;
  width: 100%;
  border-collapse: collapse;
  /* opcional, mejora bordes */
}

.tabla-uniforme th,
.tabla-uniforme td {
  width: calc(100% / 6);
  /* 6 columnas en tu caso */
  text-align: center;
  padding: 6px;
  border: 1px solid #ccc;
  /* opcional */
}

.mc-img-wrap {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.mc-img {
  max-width: 100%;
  width: 120px;
  height: 100px;
  object-fit: contain;
  border: 1px solid #ccc;
  padding: 2px;
  background: #fff;
}

.ppd-cuadrilla {
  border: 1px solid #ddd;
  margin-bottom: 16px;
  padding: 8px 10px;
  background: #f8f8f8;
}

.ppd-cuadrilla-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.ppd-cuadrilla-title {
  font-weight: 600;
}

.ppd-chip {
  border-radius: 999px;
  padding: 2px 10px;
  border: 1px solid #ccc;
  font-size: 11px;
  background: #eee;
}

.ppd-partida-block {
  background: #fff;
  border: 1px solid #ddd;
  padding: 8px 10px;
  margin-bottom: 10px;
}

.ppd-partida-title {
  font-size: 13px;
  font-weight: 600;
  margin: 0 0 6px 0;
}

.ppd-subtitle {
  font-size: 12px;
  font-weight: 600;
  margin: 8px 0 4px 0;
}

.titulo-firma {
  text-align: center;
  color: black;
  font-size: 16px;
  margin: 16px 0;
  font-weight: normal;
}

/* Tabla de firmantes */
.sign-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
  margin-top: 4px;
}

.sign-table th,
.sign-table td {
  text-align: left;
  padding: 4px 6px;
  border: 1px solid #d1d5db;
  vertical-align: top;
}

.sign-table th {
  background: #e5e7eb;
  font-weight: 700;
}

.sign-row {
  padding: 6px 8px !important;
}

.sign-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px 10px;
}

.sign-item {
  font-size: 10px;
  line-height: 1.25;
  word-break: break-word;
}

.sign-item-name {
  font-size: 9.5px;
}

.sign-line {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.sign-rut {
  font-weight: 600;
}

.sign-fecha,
.sign-metodo {
  white-space: nowrap;
}

.sign-subline {
  margin-top: 2px;
  font-size: 10px;
  color: #333;
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.sign-integrantes {
  margin-top: 2px;
  font-size: 10px;
  color: #333;
}

.sign-observacion {
  margin-top: 2px;
  font-size: 10px;
}

.tabla-uniforme th,
.tabla-uniforme td {
  width: calc(100% / 6);
}

.em-wrap {
  padding: 8px;
}

.em-title {
  font-weight: 700;
  margin: 4px 0 8px 0;
}

.em-table {
  margin-bottom: 0;
}

/* Estilos para CheckList Tecles y tipos especializados */
.mono-wrap {
  margin-bottom: 16px;
}

.mono-title {
  margin: 8px 0 6px 0;
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
}

.mono-table {
  margin-top: 0;
  table-layout: fixed;
}

.mono-table th,
.mono-table td {
  border: 1px solid #9ca3af;
  font-size: 11px;
  line-height: 1.1;
  padding: 4px 6px;
}

.mono-head-item,
.mono-head-date,
.mono-head-obs {
  background-color: #e5e7eb;
  font-weight: 700;
  text-align: center;
}

.mono-head-item,
.mono-item-cell {
  width: 25%;
}

.mono-head-days,
.mono-day-cell {
  background-color: #84cc16;
  text-align: center;
  font-weight: 700;
}

.mono-head-days {
  width: 25%;
}

.mono-day-cell,
.mono-check-cell {
  width: 5%;
}

.mono-item-cell {
  font-weight: 600;
  text-transform: uppercase;
}

.mono-check-cell,
.mono-date-cell {
  text-align: center;
  font-weight: 600;
}

.mono-obs-cell {
  text-align: left;
}

.vibro-wrap {
  margin-bottom: 16px;
}

.vibro-table {
  border: 2px solid #000;
  margin-top: 0;
  table-layout: fixed;
}

.vibro-table th,
.vibro-table td {
  border: 1px solid #000;
  font-size: 11px;
  line-height: 1.1;
  padding: 4px 6px;
}

.vibro-head-left {
  width: 25%;
  background: #e5e7eb;
  text-align: left;
  font-weight: 700;
}

.vibro-head-obs {
  width: 50%;
  background: #e5e7eb;
  text-align: center;
  font-weight: 700;
}

.vibro-day-cell {
  width: 5%;
  background: #84cc16;
  text-align: center;
  font-weight: 700;
}

.vibro-section {
  background: #e5e7eb;
  font-weight: 700;
  text-align: left;
}

.vibro-item-cell {
  width: 25%;
  white-space: pre-wrap;
}

.vibro-mark-cell {
  width: 5%;
  text-align: center;
  font-weight: 700;
}

.vibro-obs-cell {
  width: 50%;
  text-align: left;
}

.vibro-footer-cell {
  padding: 10px 8px !important;
}

.vibro-result-grid {
  width: 460px;
  max-width: 100%;
  display: flex;
  gap: 14px;
}

.vibro-result-label {
  flex: 1;
  border: 2px solid #6b7280;
  font-weight: 700;
  text-align: center;
  padding: 6px 10px;
  background: #fff;
}

.vibro-result-selected {
  background: #d1d5db;
}

.martillo-table {
  border: 2px solid #000;
  margin-top: 0;
  table-layout: fixed;
}

.martillo-table th,
.martillo-table td {
  border: 1px solid #000;
  font-size: 11px;
  line-height: 1.1;
  padding: 4px 6px;
}

.martillo-head-left {
  width: 25%;
  background: #e5e7eb;
  text-align: left;
  font-weight: 700;
}

.martillo-n-col {
  width: 4%;
  text-align: center;
  font-weight: 700;
}

.martillo-item-head {
  width: 21%;
  background: #e5e7eb;
  text-align: left;
  font-weight: 700;
}

.martillo-item-cell {
  width: 21%;
  white-space: pre-wrap;
}

.martillo-obs-note {
  margin-top: 8px;
  font-size: 11px;
}

.ilum-table {
  border: 2px solid #000;
  margin-top: 0;
  table-layout: fixed;
}

.ilum-table th,
.ilum-table td {
  border: 1px solid #000;
  font-size: 11px;
  line-height: 1.1;
  padding: 4px 6px;
}

.ilum-head-left,
.ilum-item-cell {
  width: 25%;
}

.ilum-head-state {
  width: 25%;
  background: #e5e7eb;
  text-align: center;
  font-weight: 700;
}

.ilum-head-left,
.ilum-head-obs {
  background: #e5e7eb;
  text-align: center;
  font-weight: 700;
}

.ilum-head-obs,
.ilum-obs-cell {
  width: 50%;
}

.ilum-item-cell,
.ilum-obs-cell {
  text-align: left;
}

.ilum-section-cell {
  font-weight: 700;
  text-transform: uppercase;
  text-align: left;
}

.disp-table {
  border: 2px solid #000;
  margin-top: 0;
  table-layout: fixed;
}

.disp-table th,
.disp-table td {
  border: 1px solid #000;
  font-size: 11px;
  line-height: 1.1;
  padding: 4px 6px;
}

.disp-act-col,
.disp-item-cell {
  width: 25%;
}

.disp-act-col,
.disp-resp-col,
.disp-fecha-col {
  background: #fff;
  font-weight: 700;
  text-align: left;
}

.disp-resp-col {
  width: 25%;
  text-align: center;
}

.disp-fecha-col {
  width: 25%;
  text-align: center;
}

.disp-item-cell,
.disp-subhead-cell,
.disp-blank-cell {
  text-align: left;
}

.disp-subhead-cell {
  font-weight: 700;
}

.disp-obs-table {
  border: 1px solid #000;
  margin-top: 8px;
  table-layout: fixed;
}

.disp-obs-table td {
  border: 1px solid #000;
  font-size: 11px;
  padding: 4px 6px;
}

.disp-obs-title {
  font-weight: 700;
}

.disp-obs-line {
  font-weight: 400;
  display: inline-block;
  min-width: 200px;
}

.disp-obs-empty {
  height: 16px;
}

.hm-table {
  border: 2px solid #000;
  margin-top: 0;
  table-layout: fixed;
}

.hm-table th,
.hm-table td {
  border: 1px solid #000;
  font-size: 11px;
  line-height: 1.1;
  padding: 3px 4px;
}

.hm-left-head,
.hm-title-head,
.hm-item,
.hm-item-highlight {
  width: 25%;
}

.hm-days-head {
  width: 25%;
  background: #8bcf3f;
  font-weight: 700;
  text-align: center;
}

.hm-obs-head,
.hm-obs-cell {
  width: 50%;
}

.hm-title-head {
  font-size: 28px;
  font-weight: 700;
  text-align: center;
}

.hm-item {
  text-align: left;
}

.hm-item-highlight {
  background: #00ff00;
  text-align: left;
}

.hm-note-cell {
  color: #d10000;
  font-weight: 700;
  text-align: left;
}

.hm-bottom-note {
  text-align: center;
}

.hm-section2-head {
  font-weight: 700;
  text-align: left;
}

.hm-days-inline-head {
  background: #a7d86f;
  font-weight: 700;
  text-align: center;
}

.hm-inline-obs {
  text-align: left;
}

.camion-table {
  border: 2px solid #000;
  margin-top: 0;
  table-layout: fixed;
}

.camion-table th,
.camion-table td {
  border: 1px solid #000;
  font-size: 10px;
  line-height: 1.1;
  padding: 3px 4px;
}

.cam-left-head,
.cam-item {
  width: 25% !important;
  font-weight: 700;
  text-align: left;
}

.cam-week-head {
  text-align: center;
  font-weight: 700;
}

.cam-week-1 {
  background: #8bcf3f;
}

.cam-week-2 {
  background: #22b6e8;
}

.cam-si,
.cam-no,
.cam-na,
.cam-mark-cell {
  width: 6.25% !important;
  text-align: center;
}

.cam-si {
  background: #8bcf3f;
  font-weight: 700;
}

.cam-no {
  background: #22b6e8;
  font-weight: 700;
}

.cam-na {
  background: #22b6e8;
  font-weight: 700;
}

.cam-section {
  font-weight: 700;
  text-align: left;
}

.cam-week-col {
  text-align: center;
  font-weight: 700;
}

.extintor-print-wrap {
  padding: 0;
}

.extintor-card {
  margin-top: 8px;
  border: 1px solid #000;
}

.extintor-card-title {
  font-weight: 700;
  text-align: left;
  padding: 6px 8px;
  border-bottom: 1px solid #000;
  background: #f3f4f6;
}

.extintor-vertical-table {
  border: 1px solid #000;
  margin-top: 0;
  table-layout: fixed;
}

.extintor-vertical-table th,
.extintor-vertical-table td {
  border: 1px solid #000;
  font-size: 11px;
  line-height: 1.2;
  padding: 4px 6px;
}

.extintor-concept-col {
  width: 78%;
  text-align: left;
}

.extintor-state-col {
  width: 22%;
  text-align: center;
  font-weight: 700;
}

.epp-print-wrap,
.banos-print-wrap,
.ats-print-wrap,
.condseg-print-wrap {
  padding: 0;
}

.epp-card,
.banos-block,
.ats-block,
.condseg-block {
  margin-top: 8px;
  border: 1px solid #000;
}

.epp-card-title,
.banos-block-title,
.ats-block-title,
.condseg-block-title {
  font-weight: 700;
  text-align: left;
  padding: 6px 8px;
  border-bottom: 1px solid #000;
  background: #f3f4f6;
}

.epp-print-table,
.banos-print-table,
.ats-print-table,
.ats-task-table,
.condseg-print-table {
  border: 1px solid #000;
  margin-top: 0;
  table-layout: fixed;
}

.epp-print-table th,
.epp-print-table td,
.banos-print-table th,
.banos-print-table td,
.ats-print-table th,
.ats-print-table td,
.ats-task-table th,
.ats-task-table td,
.condseg-print-table th,
.condseg-print-table td {
  border: 1px solid #000;
  font-size: 11px;
  line-height: 1.2;
  padding: 4px 6px;
  vertical-align: top;
}

.epp-item-col {
  width: 72%;
  text-align: left;
}

.epp-state-col {
  width: 28%;
  text-align: center;
  font-weight: 700;
}

.epp-obs-cell {
  text-align: left;
  font-weight: 500;
}

.epp-photo-cell {
  text-align: left;
  font-weight: 400;
}

.banos-num-col {
  width: 6%;
  text-align: center;
}

.banos-question-col {
  width: 46%;
  text-align: left;
}

.banos-state-col {
  width: 10%;
  text-align: center;
  font-weight: 700;
}

.banos-obs-col {
  width: 23%;
  text-align: left;
}

.banos-date-col {
  width: 15%;
  text-align: center;
}

.ats-num-col {
  width: 8%;
  text-align: center;
}

.ats-item-col {
  width: 74%;
  text-align: left;
}

.ats-tick-col {
  width: 18%;
  text-align: center;
  font-weight: 700;
}

.ats-task-etapa-col {
  width: 18%;
  text-align: left;
}

.ats-task-peligro-col {
  width: 12%;
  text-align: left;
}

.ats-task-riesgo-col {
  width: 14%;
  text-align: left;
}

.ats-multi-block {
  padding: 2px 0;
  border-bottom: 1px dashed #d1d5db;
}

.ats-multi-block:last-child {
  border-bottom: 0;
}

.ats-task-po-col,
.ats-task-cp-col {
  width: 6%;
  text-align: center;
}

.ats-task-pond-col {
  width: 9%;
  text-align: center;
}

.ats-task-medidas-col {
  width: 35%;
  text-align: left;
}

.condseg-group-title {
  margin-top: 8px;
  border: 1px solid #000;
  padding: 6px 8px;
  font-weight: 700;
  background: #f9fafb;
}

.condseg-section-title {
  border: 1px solid #000;
  border-radius: 6px;
  margin: 6px 8px 0;
  padding: 4px 6px;
  font-size: 11px;
  font-weight: 700;
  background: #eef2ff;
}

.condseg-block-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.condseg-apply-chip {
  font-size: 10px;
  padding: 2px 6px;
  border: 1px solid #000;
  border-radius: 12px;
  background: #fff;
  white-space: nowrap;
}

.condseg-info-text {
  margin: 6px 8px 0;
  padding: 4px 6px;
  border: 1px solid #93c5fd;
  border-radius: 6px;
  background: #eff6ff;
  color: #1e3a8a;
  font-size: 10.5px;
  line-height: 1.25;
}

.condseg-code-col {
  width: 8%;
  text-align: center;
}

.condseg-item-col {
  width: 48%;
  text-align: left;
}

.condseg-state-col {
  width: 10%;
  text-align: center;
  font-weight: 700;
}

.condseg-sev-col {
  width: 10%;
  text-align: center;
  font-weight: 700;
}

.condseg-obs-col {
  width: 24%;
  text-align: left;
}

.tecles-table,
.ingreso-table,
.ext-table {
  border: 2px solid #000;
  margin-top: 0;
  table-layout: fixed;
}

.tecles-table th,
.tecles-table td,
.ingreso-table th,
.ingreso-table td,
.ext-table th,
.ext-table td {
  border: 1px solid #000;
  font-size: 11px;
  line-height: 1.1;
  padding: 3px 4px;
}

.tecles-head-left,
.tecles-item-cell {
  width: 25% !important;
}

.tecles-head-left {
  background: #e5e7eb;
  font-weight: 700;
  text-align: left;
}

.tecles-state-head {
  width: 3.5% !important;
  background: #22b6e8;
  font-weight: 700;
  text-align: center;
}

.tecles-obs-head,
.tecles-obs-cell {
  width: 39.5% !important;
  text-align: left;
}

.tecles-obs-head {
  background: #e5e7eb;
  font-weight: 700;
  text-align: center;
}

.tecles-section {
  font-weight: 700;
  text-align: left;
}

.ingreso-name-head,
.ingreso-name-cell {
  width: 25%;
  font-weight: 700;
  text-align: center;
}

.ingreso-access-head {
  background: #fff;
  font-weight: 700;
  text-align: center;
}

.ingreso-sub-head {
  font-weight: 700;
  text-align: center;
}

.ingreso-time-cell {
  text-align: center;
}

.ext-section {
  font-weight: 700;
  text-align: left;
}

.ext-result-cell {
  font-weight: 700;
  text-align: center;
}

.betonera-detail-cell {
  font-weight: 700;
  text-align: left;
  text-transform: uppercase;
}

.betonera-result-row {
  width: 460px;
  max-width: 100%;
  border: 1px solid #000;
  display: grid;
  grid-template-columns: 1fr 0.6fr 1fr 1.2fr;
}

.betonera-result-label {
  border-right: 1px solid #000;
  font-weight: 700;
  text-align: center;
  padding: 4px 8px;
  background: #fff;
}

.betonera-result-gap {
  border-right: 1px solid #000;
  min-height: 24px;
}

.betonera-result-row > :last-child {
  border-right: 0;
}

.check-tecles-header {
  background-color: #90EE90;
  padding: 8px;
  border-radius: 4px;
  margin: 8px 0;
  font-weight: 600;
}

.day-badge {
  background-color: #00AA00;
  color: white;
  padding: 4px 8px;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 600;
  display: inline-block;
  margin-right: 4px;
  margin-bottom: 4px;
}

.special-attr-box {
  background-color: #f0f8ff;
  padding: 12px;
  border-left: 4px solid #00AA00;
  border-radius: 4px;
  margin-bottom: 16px;
}

.special-attr-title {
  color: #00AA00;
  font-weight: 600;
  margin: 0 0 12px 0;
}

.special-item {
  margin-bottom: 8px;
  padding: 8px;
  background-color: white;
  border-radius: 3px;
  border: 1px solid #ddd;
}

.data-table-verdoc {
  border: 0 !important;
  background: transparent !important;
  margin: 0 !important;
}

.data-table-verdoc > thead,
.data-table-verdoc > tbody,
.data-table-verdoc > tfoot,
.data-table-verdoc > thead > tr,
.data-table-verdoc > tbody > tr,
.data-table-verdoc > tfoot > tr,
.data-table-verdoc > thead > tr > th,
.data-table-verdoc > tbody > tr > td,
.data-table-verdoc > tfoot > tr > td {
  border: 0 !important;
  background: transparent !important;
}

.verdoc-page-break {
  margin: 0;
  padding: 0;
}

.verdoc-page-break :deep(.ver-doc-container) {
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

.verdoc-page-break :deep(.d-flex.align-center.justify-space-between.mb-2) {
  display: none !important;
}

.verdoc-page-break :deep(.v-btn) {
  display: none !important;
}

.verdoc-page-break :deep(.preview-box) {
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

.verdoc-page-break :deep(.html-embedded) {
  margin: 0 !important;
  padding: 0 !important;
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  max-width: 100% !important;
  overflow-x: hidden !important;
}

.verdoc-page-break :deep(.html-embedded table) {
  width: 100% !important;
  max-width: 100% !important;
  table-layout: fixed !important;
}

.verdoc-page-break :deep(.html-embedded td),
.verdoc-page-break :deep(.html-embedded th),
.verdoc-page-break :deep(.html-embedded p),
.verdoc-page-break :deep(.html-embedded li),
.verdoc-page-break :deep(.html-embedded div),
.verdoc-page-break :deep(.html-embedded span) {
  overflow-wrap: anywhere !important;
  word-break: break-word !important;
  white-space: normal !important;
}

.verdoc-page-break :deep(.html-embedded img),
.verdoc-page-break :deep(.html-embedded svg),
.verdoc-page-break :deep(.html-embedded iframe) {
  max-width: 100% !important;
  height: auto !important;
}

.verdoc-page-break :deep(.html-embedded > *),
.verdoc-page-break :deep(.html-embedded *:first-child) {
  margin-top: 0 !important;
}

.page-break-row,
.page-break-row > td {
  background: transparent !important;
  border: 0 !important;
  padding: 0 !important;
}

@media print {
  .verdoc-page-break {
    break-before: page;
    page-break-before: always;
  }

  .verdoc-page-break :deep(.d-flex.align-center.justify-space-between.mb-2) {
    display: none !important;
  }

  .verdoc-page-break :deep(.preview-box) {
    background: transparent !important;
    padding: 0 !important;
    margin-top: 0 !important;
    border: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }

  .verdoc-page-break :deep(.rounded),
  .verdoc-page-break :deep(.border),
  .verdoc-page-break :deep(.v-card),
  .verdoc-page-break :deep(.v-sheet) {
    border: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    background: transparent !important;
  }

  .page-break-row {
    page-break-after: auto;
    break-after: auto;
    page-break-inside: auto;
    break-inside: auto;
    display: table-row;
  }

  .page-break-row > td {
    page-break-inside: auto;
    break-inside: auto;
  }
}
</style>

