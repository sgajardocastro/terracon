<template>
  <v-container style="padding-bottom: 80px;">

    <!-- 🔶 Aviso de cola offline de inspecciones -->
    <v-row dense class="mb-2" v-if="cola && cola.length">
      <v-col cols="12">
        <v-alert type="warning" variant="tonal" density="comfortable">
          <strong>Pendiente de sincronizar ({{ cola.length }})</strong>
        </v-alert>
      </v-col>
    </v-row>
    <v-row dense>
      <v-col cols="12" v-for="survey in surveyDetailStore.surveyDetail" :key="survey.id_survey">
        <!-- Panel principal del documento -->
        <v-expansion-panels multiple>
          <v-expansion-panel class="sombra-resaltada">
            <v-expansion-panel-title color="primary">
              <div class="d-flex align-center justify-space-between w-100">
                <div>
                  <div class="text-subtitle-1 font-weight-bold">
                    {{ survey.desc_template_srv }}
                  </div>
                </div>
                <v-icon :color="getEstadoColor(survey.estado_srv)" icon="mdi-circle" />
              </div>
            </v-expansion-panel-title>

            <v-expansion-panel-text>
              <!-- Info general del survey -->
              <v-row dense>
                <v-col cols="12">
                  <template v-if="useCompactConexionHeader(survey)">
                    <div class="conexion-header-simple">
                      <div class="conexion-header-simple__top">
                        <div class="conexion-header-simple__meta-pill" :title="`IC ${getConexionHeaderData(survey).ic}`">
                          IC {{ getConexionHeaderData(survey).ic }}
                        </div>
                        <div class="conexion-header-simple__meta-pill" :title="`NR ${getConexionHeaderData(survey).numeroReclamo}`">
                          NR {{ getConexionHeaderData(survey).numeroReclamo }}
                        </div>
                        <div class="conexion-header-simple__meta-pill" :title="`OT ${getConexionHeaderData(survey).orden}`">
                          OT {{ getConexionHeaderData(survey).orden }}
                        </div>
                      </div>

                      <div class="conexion-header-simple__address">
                        {{ getConexionHeaderData(survey).direccion }}
                      </div>

                      <div class="conexion-header-simple__people">
                        <div class="conexion-header-simple__person-line">
                          <span class="conexion-header-simple__label-inline">Proyecto</span>
                          <span class="conexion-header-simple__value-inline">{{ getConexionHeaderData(survey).proyecto }}</span>
                        </div>
                        <div class="conexion-header-simple__person-line">
                          <span class="conexion-header-simple__label-inline">Comuna</span>
                          <span class="conexion-header-simple__value-inline">{{ getConexionHeaderData(survey).comuna }}</span>
                        </div>
                        <div class="conexion-header-simple__person-line">
                          <span class="conexion-header-simple__label-inline">Técnico</span>
                          <span class="conexion-header-simple__value-inline">{{ getConexionHeaderData(survey).tecnico }}</span>
                        </div>
                        <div class="conexion-header-simple__person-line">
                          <span class="conexion-header-simple__label-inline">Sup. Metrogas</span>
                          <span class="conexion-header-simple__value-inline">{{ getConexionHeaderData(survey).supMetrogas }}</span>
                        </div>
                        <div class="conexion-header-simple__person-line">
                          <span class="conexion-header-simple__label-inline">Sup. Terracon</span>
                          <span class="conexion-header-simple__value-inline">{{ getConexionHeaderData(survey).supTerracon }}</span>
                        </div>
                        <div class="conexion-header-simple__person-line">
                          <span class="conexion-header-simple__label-inline">Estado</span>
                          <span class="conexion-header-simple__value-inline">{{ getConexionHeaderData(survey).estado }}</span>
                        </div>
                        <div class="conexion-header-simple__person-line">
                          <span class="conexion-header-simple__label-inline">Obs. Terracon</span>
                          <span class="conexion-header-simple__value-inline conexion-header-simple__value-inline--multiline">{{ getConexionHeaderData(survey).observacionTerracon }}</span>
                        </div>
                        <div class="conexion-header-simple__person-line">
                          <span class="conexion-header-simple__label-inline">Contenido Reclamo</span>
                          <span class="conexion-header-simple__value-inline conexion-header-simple__value-inline--multiline">{{ getConexionHeaderData(survey).contenidoReclamo }}</span>
                        </div>
                      </div>
                    </div>
                  </template>
                  <template v-else>
                    <strong>Área:</strong> {{ survey.name_area }}<br />
                    <strong>Familia:</strong> {{ survey.name_tipo_srv }} ({{ survey.codi_tipo_srv }})<br />
                    <strong>{{ survey.desc_template_srv }}:</strong> {{ survey.name_template_srv }}<br />
                    <strong>Código:</strong> {{ survey.codi_template_srv }}<br />
                    <strong>N° Protocolo:</strong> {{ survey.correlativo_contrato || survey.id_survey }}<br />
                    <strong>{{ survey.name_empresa_cliente }}</strong> / {{ survey.nombre_proyecto }}<br />
                    <strong>Fecha de Ejecución:</strong> {{ survey.fecha_real_ini ?? survey.fecha_plan_ini ?? '---' }}
                  </template>
                </v-col>
              </v-row>

              <!-- Paneles por segmento -->

            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <br>

        <!-- ================= NO PPD: se mantiene tu comportamiento actual ================= -->
        <v-expansion-panels multiple v-if="!isPPDTemplate(survey)">
          <v-expansion-panel v-for="(segmento, index) in getSegmentosVisibles(survey)" :key="segmento.posicion ?? index"
            class="mb-5">
            <v-expansion-panel-title class="font-weight-bold segment-header" style="font-size: 16px;">
              <template v-if="segmento.touch">
                <v-icon style="color: #107B13;" icon="mdi-check-circle" class="mr-2" />
              </template>
              <template v-if="segmento.touch == false">
                <v-icon style="color: #E4430D;" icon="mdi-check-circle" class="mr-2" />
              </template>
              {{ segmento.label || `Segmento ${index + 1}` }}
            </v-expansion-panel-title>

            <v-expansion-panel-text
              :class="['segment-body', { 'segment-body-readonly': isReclamosConSurveySegment(segmento) }]"
            >
              <v-row :class="useCompactConexionHeader(survey) ? 'py-1' : 'py-5'">
                <v-col v-for="(attr, i) in getVisibleAttributesBySegment(segmento)" :key="i" cols="12">
                  <!-- 🔹 TODO lo que ya tenías de tipos: textField, number, datePicker, etc -->
                  <!-- (deja aquí *idéntico* tu block largo de v-else-if por type) -->
                  <!-- ... TODO TU CÓDIGO ACTUAL DE ATRIBUTOS AQUÍ ... -->
                  <div v-if="attr.type === 'textField'">
                    <v-text-field variant="outlined" v-model="attr.default" :label="attr.label" dense hide-details
                      density="compact" class="bg-white" :disabled="!puedeEditar(attr)"
                      :class="attr.nullable === false && !attr.default ? 'text-custom-red' : ''" @update:model-value="(val) => {
                        attr.default = val;
                        segmentosCompletos(); // tu función
                      }" />
                  </div>

                  <div v-else-if="attr.type === 'number'">
                    <v-text-field variant="outlined" v-model="attr.default" :label="attr.label" dense hide-details
                      density="compact" type="number" class="bg-white" :disabled="!puedeEditar(attr)"
                      :class="attr.nullable === false && !attr.default ? 'text-custom-red' : ''" @update:model-value="(val) => {
                        attr.default = val;
                        segmentosCompletos(); // tu función
                      }" />
                  </div>

                  <div v-else-if="attr.type === 'decimal'">
                    <v-text-field variant="outlined" v-model="attr.default" :label="attr.label" density="compact"
                      hide-details class="bg-white" inputmode="decimal" :step="decimalStep(attr)"
                      :disabled="!puedeEditar(attr)"
                      :class="attr.nullable === false && !attr.default ? 'text-custom-red' : ''"
                      @keypress="onlyDecimalKeypress" @blur="() => normalizeDecimalAttr(attr)"
                      @update:model-value="() => segmentosCompletos()" />
                  </div>

                  <div v-else-if="attr.type === 'datePicker'">
                    <v-text-field variant="outlined" v-model="attr.default" :label="attr.label" type="date" dense
                      hide-details density="compact" class="bg-white" :disabled="!puedeEditar(attr)"
                      :class="attr.nullable === false && !attr.default ? 'text-red' : ''" @update:model-value="(val) => {
                        attr.default = val;
                        segmentosCompletos(); // tu función
                      }" />
                  </div>

                  <div v-else-if="attr.type === 'dateHourPicker'">
                    <v-text-field variant="outlined" v-model="attr.default" :label="attr.label" type="datetime-local"
                      dense density="compact" hide-details class="bg-white" :disabled="!puedeEditar(attr)"
                      :class="attr.nullable === false && attr.default == 'sysdatehhmm' ? 'text-red' : ''"
                      @update:model-value="(val) => {
                        attr.default = val;
                        segmentosCompletos(); // tu función
                      }" />
                  </div>

                  <div v-else-if="attr.type === 'checkList'">
                    <v-row dense>
                      <v-col v-for="(item) in attr.checkBoby" :key="item.id" cols="12">
                        <div class="checklist-item-row">
                          <div class="checklist-item-label font-weight-medium mb-1">
                            {{ item.label }}
                          </div>
                          <v-btn-toggle
                            v-model="item.default"
                            mandatory
                            density="compact"
                            class="mb-2 checklist-toggle"
                            @update:model-value="(val) => {
                              attr.default = val;
                              segmentosCompletos(); // tu función
                            }"
                          >
                            <v-btn
                              v-for="option in item.options"
                              :key="option.id || option.value"
                              :disabled="!puedeEditar(attr)"
                              :value="option.id || option.value"
                              size="small"
                              class="checklist-toggle-btn"
                            >
                              {{ option.label || option.value }}
                            </v-btn>
                          </v-btn-toggle>
                        </div>
                        <v-textarea v-if="item.obs !== undefined" variant="outlined" v-model="item.obs"
                          :disabled="!puedeEditar(attr)" label="Observaciones" rows="2" auto-grow hide-details
                          class="bg-white" />
                      </v-col>
                    </v-row>
                  </div>

                  <CheckListTecles
                    v-else-if="['checkListTecles', 'checkListTecle', 'CHECK LIST TECLES'].includes(attr.type)"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <div v-else-if="attr.type === 'comboBox'">
                    <v-row dense>
                      <v-col v-if="attr.values" :key="attr.values.id" cols="12">
                        <div style="display: flex; gap: 1rem;">
                          <div style="flex: 1;" class="font-weight-medium mb-1">
                            {{ attr.values.quest || 'Seleccione una opción' }}
                          </div>
                          <div style="flex: 2;">
                            <v-select density="compact" variant="outlined" v-model="attr.values.selected"
                              :disabled="!puedeEditar(attr) || (isConexionEstadoSelect(attr, survey) && !canEditEstadoConexionPwa)"
                              :items="getSelectItems(attr.values.options, attr, survey)"
                              item-title="label" item-value="value" dense hide-details label="Selecciona una opción"
                              class="bg-white" @update:model-value="(val) => {
                                attr.default = val;
                                segmentosCompletos(); // tu función
                              }">
                              <template #selection="{ item }">
                                <span :class="['estado-select-label', getEstadoOptionClass(getEstadoItemValue(item))]">
                                  {{ getEstadoItemLabel(item) }}
                                </span>
                              </template>
                              <template #item="{ props, item }">
                                <v-list-item
                                  v-bind="props"
                                  :class="getEstadoOptionClass(getEstadoItemValue(item))"
                                />
                              </template>
                            </v-select>
                          </div>
                        </div>
                      </v-col>
                    </v-row>
                  </div>

                  <div v-else-if="attr.type === 'photoCapture'">
                    <v-row>
                      <v-col :class="useCompactConexionHeader(survey) ? 'pb-2' : 'pb-12'">
                        <div>
                          <FotoCapture :label="attr.label" :max-fotos="attr.maxFotos" :obligatorio-fotos="0"
                            :compression="attr.compression" :compact="useCompactConexionHeader(survey)"
                            v-model:galeria="attr.galeria" v-model:observacion="attr.obs" :disabled="!puedeEditar(attr)"
                            @update:galeria="(val) => onPhotoCaptureGaleriaUpdate(attr, val)"
                            @update:observacion="segmentosCompletos()" />
                        </div>
                      </v-col>
                    </v-row>
                  </div>

                  <div v-else-if="attr.type === 'geoLocation'">
                    <v-row>
                      <v-col class="pb-12">
                        <div>
                          <GeoLocation :label="attr.label" :modelValue="attr.default"
                            @update:modelValue="(value) => attr.default = value" />
                        </div>
                      </v-col>
                    </v-row>
                  </div>

                  <div v-else-if="attr.type === 'textArea'" style="padding-top: 5px;">
                    <v-textarea variant="outlined" v-model="attr.default" :label="attr.label" dense hide-details
                      :disabled="!puedeEditar(attr)" class="bg-white"
                      :class="attr.nullable === false && !attr.default ? 'text-custom-red' : ''" @update:model-value="(val) => {
                        attr.default = val;
                        segmentosCompletos(); // tu función
                      }" />
                  </div>

                  <div v-else-if="attr.type === 'photo'" class="pb-5">
                    <div class="font-weight-medium mb-1">{{ attr.label || 'Picture' }}</div>
                    <v-img width="100%" aspect-ratio="16/9" cover :src="attr.src"></v-img>
                  </div>

                  <div v-else-if="attr.type === 'fileUpload'">
                    <v-row>
                      <v-col class="pb-12">
                        <div>
                          <FileUpload :max-fotos="attr.maxArchivos" v-model:archivos="attr.archivos"
                            :disabled="!puedeEditar(attr)" v-model:observacion="attr.obs"
                            @update:archivos="() => segmentosCompletos()" />
                        </div>
                      </v-col>
                    </v-row>
                  </div>

                  <div v-else-if="attr.type === 'newLine'" style="padding-top: 5px;">
                    <hr />
                  </div>

                  <div v-else-if="attr.type === 'labelLine'" style="padding-top: 5px;">
                    <span>{{ attr.text }}</span>
                  </div>

                  <div v-else-if="attr.type === 'labelLineH1'" style="padding-top: 5px;">
                    <h1>{{ attr.text }}</h1>
                  </div>

                  <div v-else-if="attr.type === 'labelLineH2'" style="padding-top: 5px;">
                    <h2>{{ attr.text }}</h2>
                  </div>

                  <div v-else-if="attr.type === 'labelLineH3'" style="padding-top: 5px;">
                    <h3>{{ attr.text }}</h3>
                  </div>

                  <div v-else-if="attr.type === 'labelLineH4'" style="padding-top: 5px;">
                    <h4>{{ attr.text }}</h4>
                  </div>

                  <div v-else-if="attr.type === 'labelLineH5'" style="padding-top: 5px;">
                    <h5>{{ attr.text }}</h5>
                  </div>

                  <div v-else-if="attr.type === 'photoCheck'" style="padding-top: 5px;">
                    <FotoCeck v-if="attr.type === 'photoCheck'" :label="attr.label" :model-value="attr.default"
                      @update:model-value="(val) => {
                        attr.default = val;
                        // Regla para Template 110 (Charla/ATS): Si no es 'si', limpia galería
                        if (isTemplate110 && (attr.label === 'Charla' || attr.label === 'ATS') && val !== 'si') {
                          attr.galeria = [];
                        }
                      }" :galeria="attr.galeria" :observacion="attr.obs" :options="attr.options"
                      :compression="attr.compression || 10" @update:galeria="val => attr.galeria = val"
                      @update:observacion="val => attr.obs = val" :bloquear-foto="isBlockedFotoCheck(attr)" />
                  </div>

                  <div v-else-if="attr.type === 'qr'" style="padding-top: 5px;">
                    <LeerQr></LeerQr>
                  </div>

                  <MatrizCombustible v-else-if="attr.type === 'matrizCombustible'" :attr="attr" />

                  <MatrizEditable v-else-if="attr.type === 'matriz'" :attr="attr" />

                  <MatrizExcavaciones v-else-if="attr.type === 'matrizExcavaciones'" :attr="attr" />

                  <MatrizBorewrap v-else-if="attr.type === 'matrizBorewrap'" :attr="attr" />

                  <MatrizTransp v-else-if="attr.type === 'matrizTransp'" :attr="attr" />

                  <MatrizGranallado v-else-if="attr.type === 'matrizGranallado'" :attr="attr" />

                  <MatrizProtal v-else-if="attr.type === 'matrizProtal'" :attr="attr" />

                  <MatrizPolypipe v-else-if="attr.type === 'matrizPolypipe'" :attr="attr" />

                  <MatrizSoldadura v-else-if="attr.type === 'matrizSoldadura'" :attr="attr" />

                  <MatrizCheck
                    v-else-if="attr.type === 'matrizCheck'"
                    :attr="attr"
                    @change="segmentosCompletos"
                  />

                  <ArtefactosCheck
                    v-else-if="attr.type === 'ArtefactosCheck' || attr.type === 'artefactosCheck'"
                    :attr="attr"
                    :disabled="isArtefactosReadonly()"
                  />

                  <FirmaColectivaSelector
                    v-else-if="attr.type === 'asignarEquipo'"
                    :attr="attr"
                    :survey="survey"
                  />

                  <EstructuraMultiple v-else-if="attr.type === 'resgistroAdd'" :attr="attr" />

                  <RegistroEventos v-else-if="attr.type === 'registroEventos'" :attr="attr" />

                  <MatrizMAObsyRecomenaciones
                    v-else-if="['matrizMAObsyRecomenaciones', 'matrizMAObsyRecomendaciones'].includes(attr.type)"
                    :attr="attr"
                  />

                  <IngresoZanja
                    v-else-if="attr.type === 'ingresoZanja'"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ChequeoExtensionElectrica
                    v-else-if="attr.type === 'chequeoExtensionElectrica'"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <CheckMonofasicoTrifasico
                    v-else-if="attr.type === 'checkMonofasicoTrifasico'"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <Vibropison
                    v-else-if="attr.type === 'vibropison'"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ChequeoSeguridadBetonera
                    v-else-if="attr.type === 'chequeoSeguridadBetonera'"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <CheckeoMartilloDemoledor
                    v-else-if="attr.type === 'checkeoMartilloDemoledor'"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <CheckEquiposIluminacion
                    v-else-if="attr.type === 'checkEquiposIluminacion'"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <CheckDispensadorAguaPotable
                    v-else-if="attr.type === 'checkDispensadorAguaPotable'"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <CheckListHerramientasManuales
                    v-else-if="['checkListHerramientasManuales', 'checklistHerramientasManuales', 'CHECK LIST HERRAMIENTAS MANUALES'].includes(attr.type)"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <AtsBloquesToggle
                    v-else-if="['atsToggles', 'atsBloquesToggle', 'ATS BLOQUES TOGGLE'].includes(attr.type)"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <TareaAts
                    v-else-if="['tarea', 'tareaAts', 'TAREA ATS'].includes(attr.type)"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <CondicionesSeguridadTrabajo
                    v-else-if="isCondicionesSeguridadType(attr.type)"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <CheckExtintores
                    v-else-if="attr.type === 'checkExtintores'"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <CheckEpp
                    v-else-if="['checkEpp', 'checkEPP', 'inspeccionEpp', 'inspeccionEPP'].includes(attr.type)"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <CheckBanosInstalaciones
                    v-else-if="['checkBanosInstalaciones', 'checkBanos', 'CHECK BANOS INSTALACIONES'].includes(attr.type)"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ListaInspeccionCamion
                    v-else-if="['listaInspeccionCamion', 'LISTA INSPECCION CAMION'].includes(attr.type)"
                    :attr="attr"
                    :disabled="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloCalicata
                    v-else-if="['protocoloCalicata', 'ProtocoloCalicata'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloCalicataEnap
                    v-else-if="['protocoloCalicataEnap', 'ProtocoloCalicataEnap', 'ENA02-02'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloExcavacionEnap
                    v-else-if="['protocoloExcavacionEnap', 'ProtocoloExcavacionEnap', 'ENA02-05'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloRevestimientoEnap
                    v-else-if="['protocoloRevestimientoEnap', 'ProtocoloRevestimientoEnap', 'ENA02-03'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloInstalacionFaenaEnap
                    v-else-if="['protocoloInstalacionFaenaEnap', 'ProtocoloInstalacionFaenaEnap', 'ENA02-01'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloResistividadEnap
                    v-else-if="['protocoloResistividadEnap', 'ProtocoloResistividadEnap', 'ENA02-04'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloEspesorEnap
                    v-else-if="['protocoloEspesorEnap', 'ProtocoloEspesorEnap', 'ENA02-07'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloRugosidadEnap
                    v-else-if="['protocoloRugosidadEnap', 'ProtocoloRugosidadEnap', 'ENA02-09'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloPhEnap
                    v-else-if="['protocoloPhEnap', 'ProtocoloPhEnap', 'ENA02-10'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <ProtocoloCatodicaEnap
                    v-else-if="['protocoloCatodicaEnap', 'ProtocoloCatodicaEnap', 'ENA02-14'].includes(attr.type)"
                    v-model="attr.default"
                    :readonly="!puedeEditar(attr)"
                    @change="segmentosCompletos"
                  />

                  <VerDoc v-else-if="attr.type === 'verDoc'" :attr="attr" />




                  <div v-else>
                    <em>Tipo {{ attr.type }} no implementado</em>
                    <em>{{ attr }}</em>
                  </div>
                </v-col>
              </v-row>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <div
          v-if="!isPPDTemplate(survey) && esSurveyColectivo(survey) && !tieneAttrAsignarEquipo(survey)"
          class="mb-5"
        >
          <FirmaColectivaSelector :survey="survey" />
        </div>

        <!-- ================= PPD: solo visual, acordeones cerrados ================= -->
        <v-expansion-panels multiple v-else>
          <v-expansion-panel v-for="(grupo, gIdx) in getCuadrillasPPD(survey)" :key="'ppd-cuadrilla-' + gIdx"
            class="mb-4">
            <v-expansion-panel-title>
              <div class="d-flex flex-column w-100">
                <div class="d-flex align-center justify-space-between">
                  <span class="font-weight-medium">
                    Cuadrilla: {{ grupo.cuadrilla }}
                  </span>
                  <div class="d-flex align-center" style="gap: 8px;">
                    <v-chip size="x-small" label>
                      {{ grupo.partidas }} partidas
                    </v-chip>
                    <v-chip size="x-small" label>
                      {{ grupo.totalHoras }} hrs
                    </v-chip>
                  </div>
                </div>
              </div>
            </v-expansion-panel-title>

            <v-expansion-panel-text>
              <!-- Acordeones por partida -->
              <v-expansion-panels multiple>
                <v-expansion-panel v-for="(tarea, tIdx) in grupo.tareas" :key="'ppd-tarea-' + tIdx" class="mb-2">
                  <v-expansion-panel-title>
                    <div class="d-flex flex-column w-100">
                      <span class="font-weight-medium">
                        {{ tarea.partida }}
                      </span>
                      <span class="text-caption">
                        Plan: {{ tarea.plan ?? '—' }} {{ tarea.unidad || '' }}
                        · Real: {{ tarea.real ?? '—' }} {{ tarea.unidad || '' }}
                      </span>
                    </div>
                  </v-expansion-panel-title>

                  <v-expansion-panel-text>
                    <v-row dense class="text-body-2">
                      <v-col cols="6">
                        <strong>Planificado</strong><br />
                        {{ tarea.plan ?? '—' }} {{ tarea.unidad || '' }}
                      </v-col>
                      <v-col cols="6">
                        <strong>Avance Real</strong><br />
                        {{ tarea.real ?? '—' }} {{ tarea.unidad || '' }}
                      </v-col>

                      <v-col cols="12" class="mt-2">
                        <strong>Motivo de No Cumplimiento</strong><br />
                        {{ tarea.motivo || '—' }}
                      </v-col>

                      <v-col cols="12" class="mt-2">
                        <strong>Observaciones</strong><br />
                        {{ tarea.observaciones || '—' }}
                      </v-col>

                      <!-- Fotos -->
                      <v-col v-if="(tarea.fotos || []).length" cols="12" class="mt-2">
                        <strong>Fotos</strong><br />
                        <div class="d-flex flex-row flex-wrap" style="gap: 8px;">
                          <v-img v-for="(foto, fIdx) in tarea.fotos" :key="'foto-' + fIdx"
                            :src="foto.url || foto.base64 || foto.src" width="110" height="80" cover
                            class="rounded-lg inspeccion-photo-thumb"
                            @click="openPhotoPreview(foto.url || foto.base64 || foto.src)" />
                        </div>
                      </v-col>

                      <!-- Horas asignadas -->
                      <v-col v-if="(tarea.assigned_personnel || []).length" cols="12" class="mt-2">
                        <strong>Horas Asignadas</strong>
                        <v-list density="compact">
                          <v-list-item v-for="(p, pIdx) in tarea.assigned_personnel" :key="'pers-' + pIdx">
                            <v-list-item-title>
                              {{ p.nombre || '—' }}
                            </v-list-item-title>
                            <v-list-item-subtitle>
                              {{ p.horas ?? '—' }} hrs
                            </v-list-item-subtitle>
                          </v-list-item>
                        </v-list>
                      </v-col>
                    </v-row>
                  </v-expansion-panel-text>
                </v-expansion-panel>
              </v-expansion-panels>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>

        <!-- DIALOG: usa tu JSON attr.dialog -->
        <v-dialog v-model="dialogAgregar.open" max-width="520">
          <v-card>
            <v-card-title class="text-h6">
              {{ dialogAgregar.title }}
            </v-card-title>

            <v-card-text>
              <v-row dense>
                <v-col cols="12" v-for="(input, iIdx) in dialogAgregar.inputs" :key="'dlg-inp-' + iIdx">
                  <v-text-field :label="input.label" v-model="input.value" density="compact" variant="underlined"
                    hide-details @keyup.enter="confirmAgregarFila" />
                </v-col>
              </v-row>
            </v-card-text>

            <v-card-actions class="justify-end">
              <v-btn variant="text" @click="cancelAgregarFila">Cancelar</v-btn>
              <v-btn color="primary" @click="confirmAgregarFila">Aceptar</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <v-btn v-if="!isGuardarFlotanteConexion" color="primary" style="box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.3);" size="large" class="w-100 inspeccion-action-btn"
          @click="guardarSurvey">
          <v-icon left>mdi-content-save</v-icon>
          Guardar
        </v-btn>


      </v-col>
      <v-col>
        <!-- ✅ BOTÓN FIRMA (solo template 101) -->
        <v-btn v-if="isTemplate101" color="primary" style="box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.3);" size="large"
          class="w-100 inspeccion-action-btn" @click="confirmarTerminarSurvey">
          <v-icon left>mdi-draw</v-icon>
          Proceder a Firma
        </v-btn>

        <!-- ✅ BOTÓN NORMAL (todo lo demás) -->
        <v-btn v-else-if="!isConexionActual" color="primary" style="box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.3);" size="large" class="w-100 inspeccion-action-btn"
          @click="confirmarTerminarSurvey">
          <v-icon left>mdi-content-save</v-icon>
          Pasar a Flujo de Aprobación
        </v-btn>
      </v-col>
    </v-row>

    <v-btn
      v-if="isGuardarFlotanteConexion"
      color="primary"
      size="large"
      class="inspeccion-action-btn inspeccion-action-btn--floating"
      @click="guardarSurvey"
    >
      <v-icon left>mdi-content-save</v-icon>
      Guardar
    </v-btn>
  </v-container>
  <v-dialog v-model="dialogConfirmarTerminar" width="400">
    <v-card>
      <v-card-title class="text-h6">Confirmar</v-card-title>
      <v-card-text>
        ¿Estás seguro de que quieres terminar este survey? Esta acción no se puede deshacer.
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn text @click="dialogConfirmarTerminar = false">Cancelar</v-btn>
        <v-btn color="primary" @click="handleTerminarSurvey">Confirmar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  <!-- Dialogo de carga con spinner -->
  <!--v-dialog v-model="dialogLoading" persistent width="300">
      <v-card>
        <v-card-text>
          <v-row align="center" justify="center">
            <v-progress-circular indeterminate size="60" />
            <span class="ml-3">Procesando...</span>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog-->
  <v-dialog v-model="dialogLoading" persistent width="300">
    <v-card color="primary" dark>
      <v-card-text class="text-center">
        <v-progress-circular indeterminate color="white" class="mb-4" />
        <div>Procesando...</div>
      </v-card-text>
    </v-card>
  </v-dialog>

  <!-- Dialogo de resultado -->
  <v-dialog v-model="dialogResultado" width="400">
    <v-card>
      <v-card-title class="text-h6">Protocolo / Inspección</v-card-title>
      <v-card-text>
        Protocolo / Inspección ingresa a Flujo de Aprobación.
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn color="primary" @click="handleResultadoAceptar">Aceptar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog v-model="photoPreviewOpen" max-width="820">
    <v-card class="preview-card">
      <v-card-actions class="justify-end py-2">
        <v-btn icon="mdi-close" variant="text" @click="photoPreviewOpen = false" />
      </v-card-actions>
      <v-card-text class="pt-0">
        <v-img :src="photoPreviewSrc" max-height="70vh" contain class="rounded" />
      </v-card-text>
    </v-card>
  </v-dialog>

  <!-- Dialog de firma in-situ FES -->
  <FirmaDialog
    v-model="dialogFirma"
    :pdf-url="pdfUrlFirma"
    :detalle-flujo="detalleCrearFirma"
    @firmado="onFirmadoInSitu"
  />
</template>
<script setup>
/* eslint-disable */
import { useRoute, useRouter } from "vue-router";
import { reactive, ref, onMounted, watch, computed } from 'vue';
import apiAxios from '@/services/api'
import FotoCapture from '@/components/FotoCapture.vue'
import FotoCeck from '@/components/FotoCheck.vue'
import GeoLocation from "@/components/GeoLocation.vue";
import FileUpload from "@/components/FileUpload.vue";
import LeerQr from "@/components/LeerQr.vue";
import MatrizEditable from '@/components/MatrizEditable.vue'
import MatrizCombustible from '@/components/MatrizCombustible.vue'
import MatrizExcavaciones from "@/components/MatrizExcavaciones.vue";
import MatrizBorewrap from "@/components/MatrizBorewrap.vue";
import MatrizTransp from "@/components/MatrizTransp.vue";
import { DateTime } from 'luxon';
import { usePersistenciaStore } from '@/store/persistencia'
import { useSurveyDetailStore } from "@/store/surveyDetail";
import { useUserDetailStore } from "@/store/userDetail";
import MatrizGranallado from "@/components/MatrizGranallado.vue";
import MatrizProtal from "@/components/MatrizProtal.vue";
import MatrizCheck from '@/components/MatrizCheck.vue';
import ArtefactosCheck from '@/components/ArtefactosCheck.vue';
import MatrizPolypipe from '@/components/MatrizPolypipe.vue';
import MatrizSoldadura from '@/components/MatrizSoldadura.vue';
import AsignarEquipo from '@/components/AsignarEquipo.vue';
import FirmaColectivaSelector from '@/components/FirmaColectivaSelector.vue';
import { useFlujoAprobacion } from '@/composables/useFlujoAprobacion'
import { useOfflineInspecciones } from '@/composables/useOfflineInspecciones'
import VerDoc from '@/components/VerDoc.vue'
import EstructuraMultiple from '@/components/EstructuraMultiple.vue'
import RegistroEventos from '@/components/RegistroEventos.vue'
import MatrizMAObsyRecomenaciones from '@/components/MatrizMAObsyRecomenaciones.vue'
import CheckListTecles from '@/components/CheckListTecles.vue'
import IngresoZanja from '@/components/IngresoZanja.vue'
import ChequeoExtensionElectrica from '@/components/ChequeoExtensionElectrica.vue'
import CheckMonofasicoTrifasico from '@/components/CheckMonofasicoTrifasico.vue'
import Vibropison from '@/components/Vibropison.vue'
import ChequeoSeguridadBetonera from '@/components/ChequeoSeguridadBetonera.vue'
import CheckeoMartilloDemoledor from '@/components/CheckeoMartilloDemoledor.vue'
import CheckEquiposIluminacion from '@/components/CheckEquiposIluminacion.vue'
import CheckDispensadorAguaPotable from '@/components/CheckDispensadorAguaPotable.vue'
import CheckListHerramientasManuales from '@/components/CheckListHerramientasManuales.vue'
import ListaInspeccionCamion from '@/components/ListaInspeccionCamion.vue'
import ProtocoloCalicata from '@/components/ProtocoloCalicata.vue'
import ProtocoloCalicataEnap from '@/components/enap/ProtocoloCalicataEnap.vue'
import ProtocoloExcavacionEnap from '@/components/enap/ProtocoloExcavacionEnap.vue'
import ProtocoloRevestimientoEnap from '@/components/enap/ProtocoloRevestimientoEnap.vue'
import ProtocoloInstalacionFaenaEnap from '@/components/enap/ProtocoloInstalacionFaenaEnap.vue'
import ProtocoloResistividadEnap from '@/components/enap/ProtocoloResistividadEnap.vue'
import ProtocoloEspesorEnap from '@/components/enap/ProtocoloEspesorEnap.vue'
import ProtocoloRugosidadEnap from '@/components/enap/ProtocoloRugosidadEnap.vue'
import ProtocoloPhEnap from '@/components/enap/ProtocoloPhEnap.vue'
import ProtocoloCatodicaEnap from '@/components/enap/ProtocoloCatodicaEnap.vue'
import AtsBloquesToggle from '@/components/AtsBloquesToggle.vue'
import TareaAts from '@/components/TareaAts.vue'
import CheckExtintores from '@/components/CheckExtintores.vue'
import CheckEpp from '@/components/CheckEpp.vue'
import CheckBanosInstalaciones from '@/components/CheckBanosInstalaciones.vue'
import CondicionesSeguridadTrabajo from '@/components/CondicionesSeguridadTrabajo.vue'
import { usePermisosAtributo } from '@/composables/usePermisosAtributo'
import FirmaDialog from '@/components/FirmaDialog.vue'

/* eslint-disable */

const { terminarSurveyYExportar } = useFlujoAprobacion()
const { puedeEditar: puedeEditarPorRol, cargarRoles } = usePermisosAtributo()

const userDetailStore = useUserDetailStore()

const persistencia = usePersistenciaStore()
const surveyDetailStore = useSurveyDetailStore()

const dialogFirma = ref(false)
const pdfUrlFirma = ref('')
const detalleCrearFirma = ref(null)

// 🔹 cola offline SOLO inspecciones
const {
  enviarOACola,
  sincronizarAhora,
  cola,
  sincronizando
} = useOfflineInspecciones()

const router = useRouter();
const route = useRoute();

const COLLECTIVE_TEMPLATE_IDS = new Set([82, 89, 94, 146, 147, 148, 149, 150, 194, 195]);
function esSurveyColectivo(srv) {
  if (!srv) return false;
  return Number(srv.id_flow_tmpl) === 2 || COLLECTIVE_TEMPLATE_IDS.has(Number(srv.id_template));
}
function tieneAttrAsignarEquipo(srv) {
  try {
    const segs = getSegmentosVisibles(srv) || [];
    return segs.some((seg) => (seg?.attributes || []).some((a) => a?.type === 'asignarEquipo'));
  } catch (_) {
    return false;
  }
}
const idSurvey = ref(null);
const show = ref(false);
const errores = ref({});
const surveyLoading = ref(false);
const loadedSurveyId = ref(null);
let inFlightSurveyRequest = null;

idSurvey.value = route.query.idInspeccion;

const surveys = ref(null);

const dialogConfirmarTerminar = ref(false);
const dialogLoading = ref(false);
const dialogResultado = ref(false);
const linkedParentDetail = ref(null)
const nombresUsuariosById = ref({})
const censoHeaderSnapshot = ref(null)
const childEvidenciaByParent = ref({})
const photoPreviewOpen = ref(false)
const photoPreviewSrc = ref('')

const rows = ref([
  { nro: 1, pk: '10', prof: 2, anchoSello: 1.2, anchoSup: 1.5, cotaSello: 'A' },
  { nro: 2, pk: '12', prof: 2.5, anchoSello: 1.3, anchoSup: 1.6, cotaSello: 'B' },
])

// Guarda el attr actual que abrió el diálogo para saber dónde agregar la fila
const currentAttrRef = ref(null)

// Estado del diálogo “Agregar fila”
const dialogAgregar = reactive({
  open: false,
  title: 'Agregar fila',
  inputs: []  // [{label:'', value:''}, ...]
})

// Default global si no viene cantiDec en el attr
const DEFAULT_DECIMALS = ref(2) // puedes cambiarlo a 3 o 4

function getDecimals(attr) {
  const n = Number(attr?.cantiDec ?? DEFAULT_DECIMALS.value)
  // limita para evitar cosas raras
  if (!Number.isFinite(n)) return DEFAULT_DECIMALS.value
  return Math.min(6, Math.max(0, n))
}

// step dinámico para input number/decimal (0.01 / 0.001 / 0.0001)
function decimalStep(attr) {
  const d = getDecimals(attr)
  return d <= 0 ? '1' : `0.${'0'.repeat(d - 1)}1`
}

// permite números, coma, punto, signo menos, navegación
function onlyDecimalKeypress(e) {
  const ch = e.key
  const ok =
    /[0-9.,-]/.test(ch) ||
    ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(ch)
  if (!ok) e.preventDefault()
}

function openPhotoPreview(src) {
  if (!src) return
  photoPreviewSrc.value = src
  photoPreviewOpen.value = true
}

// Convierte string con coma/punto a Number seguro
function parseDecimalSmart(val) {
  if (val === null || val === undefined) return null
  let s = String(val).trim()
  if (s === '') return null

  // Quita espacios
  s = s.replace(/\s+/g, '')

  // Deja solo dígitos, coma, punto y signo -
  s = s.replace(/[^\d,.\-]/g, '')

  // Si no hay separadores, parse normal
  const hasComma = s.includes(',')
  const hasDot = s.includes('.')
  if (!hasComma && !hasDot) {
    const n = parseFloat(s)
    return Number.isFinite(n) ? n : null
  }

  // Tomamos el ÚLTIMO separador (coma o punto) como separador decimal
  const lastComma = s.lastIndexOf(',')
  const lastDot = s.lastIndexOf('.')
  const decPos = Math.max(lastComma, lastDot)

  const intPart = s.slice(0, decPos).replace(/[.,]/g, '')  // quita miles
  const decPart = s.slice(decPos + 1).replace(/[.,]/g, '') // por si viene basura

  const normalized = decPart.length ? `${intPart}.${decPart}` : intPart
  const n = parseFloat(normalized)
  return Number.isFinite(n) ? n : null
}

// Redondeo a N decimales
function roundTo(n, decimals) {
  const d = Number(decimals) || 0
  const factor = Math.pow(10, d)
  return Math.round(n * factor) / factor
}

// Normaliza el attr.default al perder foco (blur)
function normalizeDecimalAttr(attr) {
  const d = getDecimals(attr)
  const n = parseDecimalSmart(attr.default)

  if (n === null) {
    attr.default = ''
    return
  }

  const r = roundTo(n, d)

  // Si quieres que SIEMPRE muestre decimales (ej 12,30)
  // y no quede "12" sin decimales:
  attr.default = r.toFixed(d).replace('.', ',')  // <- queda string, pero visualmente perfecto
}

// Construye el estado del diálogo desde attr.dialog[0]
function makeDialogStateFromAttr(attr) {
  const dlg = (attr?.dialog && attr.dialog[0]) ? attr.dialog[0] : { title: 'Agregar fila', inputs: [] }
  return {
    title: dlg.title || 'Agregar fila',
    inputs: (dlg.inputs || []).map(inp => ({ label: inp.label ?? '', value: inp.value ?? '' }))
  }
}

function openAgregarFila(attr) {
  currentAttrRef.value = attr
  const fresh = makeDialogStateFromAttr(attr)
  dialogAgregar.title = fresh.title
  dialogAgregar.inputs = fresh.inputs
  dialogAgregar.open = true
}

function cancelAgregarFila() {
  dialogAgregar.open = false
  currentAttrRef.value = null
}

function confirmAgregarFila() {
  const attr = currentAttrRef.value
  if (!attr) { dialogAgregar.open = false; return }

  if (!Array.isArray(attr.body)) attr.body = []

  // Cada input -> una celda { value }
  const nuevaFila = dialogAgregar.inputs.map(inp => ({ value: inp.value }))
  attr.body.push(nuevaFila)

  dialogAgregar.open = false
  currentAttrRef.value = null

  // Recalcular al tiro
  recalcular(attr)
}
/*function confirmAgregarFila() {
  const attr = currentAttrRef.value;
  if (!attr) return;

  const cols = getMatrixColumnCount(attr);
  // Partimos los inputs en filas del tamaño de columnas de la matriz
  const filas = chunk(dialogAgregar.inputs, cols);

  // Transformamos a formato de body ([[{value},{value},...], ...])
  const newRows = filas.map(rowInputs =>
    rowInputs.map(inp => ({ value: (inp?.value ?? '') }))
  );

  if (attr.actualizar) {
    // REEMPLAZA COMPLETO
    attr.body = JSON.parse(JSON.stringify(newRows));
  } else {
    // AGREGA AL FINAL
    const curr = Array.isArray(attr.body) ? attr.body : [];
    attr.body = [...curr, ...JSON.parse(JSON.stringify(newRows))];
    recalcular(attr);
  }

  dialogAgregar.open = false;
}*/

// Clon seguro y simple
function deepClone(obj) {
  return obj ? JSON.parse(JSON.stringify(obj)) : obj;
}

// Prepara un borrador editable con misma forma MxN
function ensureDraftForAttr(attr) {
  const body = Array.isArray(attr.body) ? attr.body : [];
  attr.__draftBody = body.map(row =>
    (Array.isArray(row) ? row : []).map(cell => ({
      ...(cell || {}),           // ← conserva type, editable, etc.
      value: cell?.value ?? ''
    }))
  );
  if (attr.__draftBody.length === 0) {
    attr.__draftBody = [[{ value: '', type: 'text', editable: true }]];
  }
}

function promedioDesdeBodyCol(attr, colIndex) {
  const rows = Array.isArray(attr?.body) ? attr.body : []
  const nums = rows
    .map(r => Number(r?.[colIndex]?.value ?? NaN))
    .filter(v => !Number.isNaN(v))
  if (!nums.length) return ''
  const avg = nums.reduce((s, n) => s + n, 0) / nums.length
  return Number.isFinite(avg) ? Number(avg.toFixed(2)) : ''
}

function recalcular(attr) {
  const footer = Array.isArray(attr?.footer) ? attr.footer : []
  for (const row of footer) {
    const promCells = row.filter(c => c?.cal === 'prom')
    if (promCells.length >= 1) {
      // Layout: 0:N°, 1:PK, 2:a, 3:b, 4:c, 5:cota
      if (promCells[0]) promCells[0].value = promedioDesdeBodyCol(attr, 2) // a
      if (promCells[1]) promCells[1].value = promedioDesdeBodyCol(attr, 3) // b
      if (promCells[2]) promCells[2].value = promedioDesdeBodyCol(attr, 4) // c
      if (promCells[3]) promCells[3].value = promedioDesdeBodyCol(attr, 5) // cota
      break
    }
  }
}




const eliminarFila = (index) => {
  rows.value.splice(index, 1)
  actualizarNumeros()
}

const agregarFila = () => {
  rows.value.push({
    nro: rows.value.length + 1,
    pk: '',
    prof: '',
    anchoSello: '',
    anchoSup: '',
    cotaSello: ''
  })
}

const actualizarNumeros = () => {
  rows.value.forEach((fila, index) => {
    fila.nro = index + 1
  })
}

function acceptInlineUpdate(attr) {
  attr.body = deepClone(attr.__draftBody);
  attr.__editing = false;
  delete attr.__draftBody;
  recomputeAndPersistMCheck(attr); // <-- persiste al guardar
}

onMounted(async () => {
  if (!idSurvey.value) {
    console.error('idInspeccion no informado en la ruta');
    return;
  }
  try {
    const raw = sessionStorage.getItem(`cnx_header_${String(idSurvey.value)}`)
    censoHeaderSnapshot.value = raw ? JSON.parse(raw) : null
  } catch {
    censoHeaderSnapshot.value = null
  }
  await getSurvey();
  await Promise.allSettled([
    cargarNombresUsuarios(),
    cargarDetalleRelacionadoConexion()
  ])
  await sincronizarConexionTemplate110DesdeHijoAlAbrir()
  cargarRoles() // Carga roles para permisos
  // Inicializa métricas para todas las matrices check que existan
  surveyDetailStore.surveyDetail.forEach(srv => {
    const segs = getSegmentos(srv);
    segs.forEach(seg => (seg.attributes || [])
      .filter(a => a.type === 'matrizCheck')
      .forEach(a => recomputeAndPersistMCheck(a)));
  });
  segmentosCompletos();
});

// Si el diálogo de resultado se cierra de cualquier forma, navega igual
watch(dialogResultado, (newVal) => {
  if (!newVal) {
    router.push({ path: '/censo' });
  }
});

async function getSurvey() {
  const sid = String(idSurvey.value ?? '').trim();
  if (!sid) return;

  if (loadedSurveyId.value === sid && Array.isArray(surveys.value) && surveys.value.length) {
    return;
  }

  if (inFlightSurveyRequest && inFlightSurveyRequest.sid === sid) {
    await inFlightSurveyRequest.promise;
    return;
  }

  if (surveyLoading.value) return;
  surveyLoading.value = true;

  try {
    const reqPromise = apiAxios.get("/servicio/leanglobal/procesosSurveyDetail?id_survey=" + sid);
    inFlightSurveyRequest = { sid, promise: reqPromise };
    const response = await reqPromise;
    surveys.value = response.data;
    surveyDetailStore.surveyDetail = response.data;
    hidratarEstadosConexionDesdeAsignacion();
    loadedSurveyId.value = sid;
  } catch (error) {
    console.error("Error al obtener survey:", error);
    throw error;
  } finally {
    surveyLoading.value = false;
    if (inFlightSurveyRequest?.sid === sid) inFlightSurveyRequest = null;
  }
}

function getEstadoColor(estado) {
  const colorConexion = getEstadoConexionColor(estado);
  if (colorConexion) return colorConexion;

  switch (estado) {
    case 'Creado':
      return 'yellow darken-2'; // Amarillo
    case 'Terminado':
      return 'green darken-2'; // Verde
    case 'Retrasado':
      return 'red darken-2'; // Verde
    default:
      return 'grey';
  }
}

const LABEL_ANTECEDENTES_COMPLEMENTARIOS = 'Antecedentes Complementarios'

function normalizeBodyLabel(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

function isRegistroEventosAttr(attr) {
  return normalizeBodyLabel(attr?.type) === 'registroeventos'
}

function ensureAntecedentesComplementariosConexion(survey, body) {
  if (!survey || !isConexionSurvey(survey) || !body || typeof body !== 'object') return
  if (!Array.isArray(body.segmentos)) body.segmentos = []

  const targetLabels = new Set([
    normalizeBodyLabel(LABEL_ANTECEDENTES_COMPLEMENTARIOS),
    'eventos'
  ])

  let segmento = body.segmentos.find(seg => targetLabels.has(normalizeBodyLabel(seg?.label)))

  if (!segmento) {
    segmento = body.segmentos.find(seg => {
      const attrs = Array.isArray(seg?.attributes) ? seg.attributes : []
      return attrs.some(isRegistroEventosAttr)
    })
  }

  if (!segmento) {
    const posiciones = body.segmentos
      .map(seg => Number(seg?.posicion))
      .filter(Number.isFinite)

    segmento = {
      posicion: posiciones.length ? Math.max(...posiciones) + 1 : body.segmentos.length + 1,
      touch: true,
      label: LABEL_ANTECEDENTES_COMPLEMENTARIOS,
      collapsible: false,
      attributes: []
    }
    body.segmentos.push(segmento)
  }

  segmento.label = LABEL_ANTECEDENTES_COMPLEMENTARIOS
  segmento.touch = segmento.touch ?? true
  segmento.collapsible = segmento.collapsible ?? false

  if (!Array.isArray(segmento.attributes)) {
    segmento.attributes = segmento.attributes && typeof segmento.attributes === 'object'
      ? [segmento.attributes]
      : []
  }

  let attr = segmento.attributes.find(isRegistroEventosAttr)
  if (!attr) {
    attr = {
      type: 'registroEventos',
      label: 'Eventos',
      nullable: true,
      maxFotos: 15,
      maxDocs: 5,
      compression: 0.25,
      geo: true,
      body: []
    }
    segmento.attributes.push(attr)
  }

  attr.type = 'registroEventos'
  attr.label = attr.label || 'Eventos'
  attr.nullable = attr.nullable ?? true
  attr.maxFotos = Math.max(Number(attr.maxFotos || 0), 15)
  attr.maxDocs = Number(attr.maxDocs || 0) > 0 ? attr.maxDocs : 5
  attr.compression = attr.compression ?? 0.25
  attr.geo = attr.geo ?? true
  if (!Array.isArray(attr.body)) attr.body = []
}

function normalizeRuntimeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase()
}

function replaceKnownTyposDeep(node) {
  if (typeof node === 'string') {
    return node
      .replace(/\báerea\b/gi, 'aérea')
      .replace(/\baerea\b/gi, 'aérea')
      .replace(/\bel trabajadores\b/gi, 'el trabajador')
  }

  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i += 1) {
      node[i] = replaceKnownTyposDeep(node[i])
    }
    return node
  }

  if (node && typeof node === 'object') {
    Object.keys(node).forEach((key) => {
      node[key] = replaceKnownTyposDeep(node[key])
    })
  }

  return node
}

function textFromNode(node) {
  if (node == null) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textFromNode).join(' ')
  if (typeof node === 'object') return Object.values(node).map(textFromNode).join(' ')
  return ''
}

function removeMatchingRowsDeep(node, shouldRemove) {
  if (Array.isArray(node)) {
    for (let i = node.length - 1; i >= 0; i -= 1) {
      const item = node[i]
      if (shouldRemove(item)) {
        node.splice(i, 1)
      } else {
        removeMatchingRowsDeep(item, shouldRemove)
      }
    }
    return
  }

  if (node && typeof node === 'object') {
    Object.values(node).forEach((value) => removeMatchingRowsDeep(value, shouldRemove))
  }
}

function markReverseScoreRowsDeep(node) {
  if (Array.isArray(node)) {
    const rowNumber = node
      .map((cell) => String(cell?.value ?? cell?.numero ?? '').trim())
      .find((value) => value === '3.8' || value === '3.11')

    if (rowNumber) {
      const checkCell = node.find((cell) => (cell?.type || '').toLowerCase() === 'check')
      if (checkCell && typeof checkCell === 'object') checkCell.puntajeInvertido = true
    }

    node.forEach(markReverseScoreRowsDeep)
    return
  }

  if (node && typeof node === 'object') {
    Object.values(node).forEach(markReverseScoreRowsDeep)
  }
}

function applyRuntimeTemplateFixes(survey, body) {
  if (!body || typeof body !== 'object') return

  replaceKnownTyposDeep(body)

  const templateText = normalizeRuntimeText([
    survey?.desc_template_srv,
    survey?.name_template_srv,
    survey?.name_tipo_srv,
    textFromNode(body?.segmentos?.map((s) => s?.label))
  ].join(' '))

  if (templateText.includes('OBSERVACION CONDUCTA') && templateText.includes('MOVIL')) {
    markReverseScoreRowsDeep(body)
  }

  if (templateText.includes('ESMERIL ANGULAR')) {
    removeMatchingRowsDeep(body, (item) => {
      const text = normalizeRuntimeText(textFromNode(item))
      return text.includes('TIPO DE MADERA') && text.includes('ESPESOR')
    })
  }

  if (templateText.includes('REPORTE BRECHA')) {
    removeMatchingRowsDeep(body, (item) => {
      const text = normalizeRuntimeText(textFromNode(item))
      return text.includes('ADMINISTRADOR DE OBRA')
    })
  }
}

const getSegmentos = (survey) => {
  try {
    const body = typeof survey.body_exec === 'string'
      ? JSON.parse(survey.body_exec)
      : survey.body_exec;

    if (typeof survey.body_exec === 'string') {
      survey.body_exec = body;
    }

    ensureAntecedentesComplementariosConexion(survey, body);
    applyRuntimeTemplateFixes(survey, body);

    let segmentos = Array.isArray(body?.segmentos) ? body.segmentos : [];

    /*if (!segmentos.some(s => s.label === 'CHECK LIST TECLES')) {
      segmentos.push({
        posicion: 30,
        label: 'CHECK LIST TECLES',
        touch: false,
        collapsible: false,
        attributes: [
          {
            type: 'checkListTecles',
            label: 'DE CADENA',
            nullable: false,
            options: [
              { id: 'si', label: 'SI' },
              { id: 'no', label: 'NO' },
              { id: 'n/a', label: 'N/A' }
            ],
            checkBoby: [
              {
                id: 1,
                label: 'Existe deterioro visible en su estructura?',
                days: { l: false, ma: false, mi: false, j: false, v: false },
                default: '',
                obs: '',
                nullable: false
              },
              {
                id: 2,
                label: 'Los seguros de los ganchos se encuentran en buen estado y operativo?',
                days: { l: false, ma: false, mi: false, j: false, v: false },
                default: '',
                obs: '',
                nullable: false
              },
              {
                id: 3,
                label: 'La cadena esta en buen estado (sin fisuras, eslabones torcidos o corrosion)?',
                days: { l: false, ma: false, mi: false, j: false, v: false },
                default: '',
                obs: '',
                nullable: false
              },
              {
                id: 4,
                label: 'El mecanismo de accionamiento del equipo se encuentra operativo?',
                days: { l: false, ma: false, mi: false, j: false, v: false },
                default: '',
                obs: '',
                nullable: false
              },
              {
                id: 5,
                label: 'Se encuentra impresa la capacidad de carga del equipo?',
                days: { l: false, ma: false, mi: false, j: false, v: false },
                default: '',
                obs: '',
                nullable: false
              },
              {
                id: 6,
                label: 'Las partes moviles se encuentran libres de corrosion, tierra u otros elementos que dificulten su operacion?',
                days: { l: false, ma: false, mi: false, j: false, v: false },
                default: '',
                obs: '',
                nullable: false
              },
              {
                id: 7,
                label: 'El mecanismo de accionamiento se encuentra lubricado para un mejor rendimiento?',
                days: { l: false, ma: false, mi: false, j: false, v: false },
                default: '',
                obs: '',
                nullable: false
              },
              {
                id: 8,
                label: 'Se realiza prueba de levante en vacio antes de usar el equipo?',
                days: { l: false, ma: false, mi: false, j: false, v: false },
                default: '',
                obs: '',
                nullable: false
              }
            ]
          }
        ]
      })
    }

    */

    /*if (!segmentos.some(s => s.label === 'matrizCombustible')) {
      segmentos.push(
        {
          "label": "matrizCombustible",
          "touch": true,
          "posicion": "9",
          "attributes": [
            {
              "body": [
                [
                  { "value": "" },
                  { "value": "" },
                  { "value": "" },
                  { "value": "" },
                  { "value": "" }
                ]
              ],
              "type": "matrizCombustible",
              "label": "matrizCombustible",
              "headers": [
                [
                  { "label": "NOMBRE" },
                  { "label": "TIPO DE COMBUSTIBLE" },
                  { "label": "CANTIDAD (lt)" },
                  { "label": "HORAS FUNCIONAMIENTO" },
                  { "label": "OBSERVACIONES" }
                ]
              ]
            }
          ],
          "collapsible": false
        }
      )
    }*/

    /*if (!segmentos.some(s => s.label === 'Conversión de Artefactos')) {
      segmentos.push({
      posicion: 21,
      label: "Conversión de Artefactos",
      touch: true,
      collapsible: false,
      attributes: [
        {
          type: "ArtefactosCheck",
          label: "Bloque Artefactos Check",
          actualizar: false
        }
      ]
    })
    }*/
/*
    if (!segmentos.some(s => s.label === 'LISTADO DE VERIFICACIÓN')) {
      segmentos.push(
        {
          "label": "LISTADO DE VERIFICACIÓN",
          "touch": true,
          "cantidad": "2",
          "posicion": "1",
          "collapsible": false,
          "attributes": [
            {
              "body": [],
              "type": "resgistroAdd",
              "label": "Condiciones",
              "nullable": true,
              "compression": 0.25,
              "itemsCatalogo": [
                { "id": 1, "nombre": "Estación de Emergencia" },
                { "id": 2, "nombre": "Extintores" },
                { "id": 3, "nombre": "Gases Comprimidos" },
                { "id": 4, "nombre": "Excavación" },
                { "id": 5, "nombre": "Almacén Combustibles" },
                { "id": 6, "nombre": "Señalización" },
                { "id": 7, "nombre": "Baños y Duchas" },
                { "id": 8, "nombre": "Arnés de Seguridad" },
                { "id": 9, "nombre": "Comedores y Vestidores" },
                { "id": 10, "nombre": "Dispensador de agua" },
                { "id": 11, "nombre": "Oficina" },
                { "id": 12, "nombre": "Trabajo en altura" },
                { "id": 13, "nombre": "Elementos de Izaje" }
              ],
              "condicionesOptions": ["B", "M", "N/A"]
            },
            {
              "type": "textArea",
              "label": "Condición Subestandar:",
              "default": ""
            },
            {
              "type": "textArea",
              "label": "Medidas Correctivas:",
              "default": ""
            }
          ]
        }
      )
    }*/
/*
    if (!segmentos.some(s => s.label === 'INSPECCIÓN EXTINTOR')) {
      segmentos.push(
         {
          "label": "INSPECCIÓN EXTINTOR",
          "touch": true,
          "cantidad": "1",
          "posicion": "1",
          "collapsible": false,
          "attributes": [
            {
              "type": "checkExtintores",
              "label": "Inspección Extintores",
              "nullable": false,
              "extintoresCount": 13,
              "estadoOptions": ["C", "NC"],
              "conceptos": [
                "Capacidad nominal del extintor (KG)",
                "Potencial de extinción",
                "El extintor está completamente cargado y operable",
                "Las calcomanías y las placas de instrucción están legibles y en el frente del extintor (Tipo/Fecha)",
                "El extintor tiene el sello de seguridad",
                "El extintor tiene el pasador o pin de seguridad",
                "La pintura del cilindro está en buen estado",
                "El cilindro está en buen estado, sin oxidación, roturas, abolladuras, golpes o deformaciones",
                "La manguera del extintor está en buen estado, sin roturas, poros, agrietamientos u obstrucciones",
                "Las uniones de manguera o boquilla se encuentran firme y en buen estado",
                "La válvula no presenta oxidación, daños en la manija, deformaciones que impidan su funcionamiento",
                "Manómetro en buen estado",
                "La lectura de presión está dentro del rango operable",
                "El extintor se encuentra bien ubicado, señalizado, libre de obstáculos",
                "En caso de ubicarse en intemperie, se encuentra protegido con gabinete/celda/funda"
              ],
              "metaCampos": [
                "Clase del extintor",
                "Ubicación",
                "N° de sello",
                "Fecha de vencimiento"                
              ],
              "body": [],
              "compression": 0.25
              
            },
            {
              "type": "textArea",
              "label": "Observaciones",
              "default": ""
            }
          ]
        }
      )
    }*/
    /*
  if (!segmentos.some(s => s.label === 'INSPECCIÓN DE ELEMENTOS DE PROTECCIÓN PERSONAL')) {
    segmentos.push(
    {
      "label": "INSPECCIÓN DE ELEMENTOS DE PROTECCIÓN PERSONAL",
      "touch": true,
      "collapsible": false,
      "attributes": [
        {
          "type": "checkEpp",
          "label": "Inspección EPP",
          "body": [],
          "condicionesOptions": ["Bueno", "Malo", "N/A"],
          "compression": 0.25
        }
      ]
    }
)
    }
*/
    /*if (!segmentos.some(s => s.label === 'INSPECCIÓN BAÑOS Y DUCHAS')) {
      segmentos.push(
        {
          "label": "INSPECCIÓN BAÑOS Y DUCHAS",
          "touch": true,
          "cantidad": "1",
          "posicion": "1",
          "attributes": [
            {
              "type": "textField",
              "name": "nombreContrato",
              "label": "NOMBRE DEL CONTRATO",
              "inputType": "text",
              "value": "",
              "nullable": true
            },
            {
              "type": "number",
              "name": "numeroMujeres",
              "label": "Número Mujeres",
              "inputType": "number",
              "value": "",
              "nullable": true
            },
            {
              "type": "number",
              "name": "numeroHombres",
              "label": "Número hombres",
              "inputType": "number",
              "value": "",
              "nullable": true
            },
            {
              "type": "textField",
              "name": "nombreResponsable",
              "label": "NOMBRE RESPONSABLE",
              "inputType": "text",
              "value": "",
              "nullable": true
            },
            {
              "type": "checkBanosInstalaciones",
              "label": "Check Baños",
              "nullable": true,
              "blocks": [
                {
                  "title": "ELEMENTOS A INSPECCIONAR: BAÑOS EN INSTALACIONES FIJAS",
                  "items": [
                    { "numero": 1, "pregunta": "¿Existe cantidad de baños suficientes conforme a dotación de trabajadores?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 2, "pregunta": "¿Acceso a baños es expedito y libre de obstrucciones?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 3, "pregunta": "¿Se mantiene los baños limpios y desinfectados?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 4, "pregunta": "¿Se cuenta con papeleros en cada baño y bolsa de basura?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 5, "pregunta": "¿Existen baños independientes para hombres y mujeres?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 6, "pregunta": "¿La empresa que desarrolla limpieza de baños químicos cuenta con Res. Sanitaria?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 7, "pregunta": "¿Existe cantidad suficiente de lavamanos?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 8, "pregunta": "¿Existe jabón en baños?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 9, "pregunta": "¿Existe toalla de papel o secador para manos?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 10, "pregunta": "¿Existe luminaria y ventilación?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 11, "pregunta": "Otros:", "estado": "", "observacion": "", "fechaCorreccion": "" }
                  ]
                },
                {
                  "title": "ELEMENTOS A INSPECCIONAR: BAÑOS MÓBILES (QUÍMICOS)",
                  "items": [
                    { "numero": 1, "pregunta": "Están señalizados para hombres y mujeres, en cantidades suficiente según la dotación de personas trabajadoras", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 2, "pregunta": "Puerta en buen estado, con pestillo interior", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 3, "pregunta": "Piso en buen estado, con superficie antiadherente o similar", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 4, "pregunta": "Superficie de letrina y tapa en buen estado y limpia", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 5, "pregunta": "Dispensador y disposición de papel higiénico, toalla de papel y jabón", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 6, "pregunta": "Disposición de agua limpia para el lavado de manos, ubicada al interior o exterior, señalizada", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 7, "pregunta": "Paredes y pisos se encuentran limpios y secos", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 8, "pregunta": "Limpieza se encuentra al día según contrato, mantiene su respectiva ficha de mantención", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 9, "pregunta": "Ubicación del baño a una distancia no superior de 75 metros de los puntos de trabajo, en cumplimiento a la normativa legal vigente", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 10, "pregunta": "Posición del baño en zona de seguridad, sin exposición al tránsito vehicular o maniobras de maquinarias", "estado": "", "observacion": "", "fechaCorreccion": "" }
                  ]
                },
                {
                  "title": "ELEMENTOS A INSPECCIONAR: DUCHAS",
                  "items": [
                    { "numero": 1, "pregunta": "¿Existe número suficiente de duchas conforme a dotación de trabajadores?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 2, "pregunta": "¿Cuentan las duchas con agua fría y caliente?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 3, "pregunta": "¿Se ubica el calefont fuera del recinto de duchas?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 4, "pregunta": "¿Piso de duchas es antideslizante?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 5, "pregunta": "¿Se conducen las aguas servidas al alcantarillado o planta de tratamiento?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 6, "pregunta": "¿Se proporcionan artículos suficientes para la limpieza de baños y duchas?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 7, "pregunta": "¿Existe un encargado para la limpieza de baños y duchas?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 8, "pregunta": "¿Existe luminaria y ventilación?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 9, "pregunta": "¿El receptáculo de duchas se encuentra limpio?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 10, "pregunta": "¿Existe divisiones entre duchas y sus respectivas cortinas?", "estado": "", "observacion": "", "fechaCorreccion": "" },
                    { "numero": 11, "pregunta": "Existe dispensador con jabón", "estado": "", "observacion": "", "fechaCorreccion": "" }
                  ]
                }
              ]
            }
          ],
          "collapsible": false
        }

      )
    }*/

    /*if (!segmentos.some(s => s.label === 'ANÁLISIS DE TRABAJO SEGURO (ATS)')) {
      segmentos.push(
        {
          "label": "ANÁLISIS DE TRABAJO SEGURO (ATS)",
          "touch": true,
          "cantidad": "1",
          "posicion": "1",
          "attributes": [
            {
              "type": "atsToggles",
              "label": "ATS - Checks",
              "nullable": true,
              "blocks": [
                {
                  "title": "Equipos o Herramientas a Usar en el Trabajo",
                  "items": [
                    { "numero": 1, "label": "Soplete", "tick": false },
                    { "numero": 2, "label": "Máquina de soldar", "tick": false },
                    { "numero": 3, "label": "Máquina termo fusión", "tick": false },
                    { "numero": 4, "label": "Taladros", "tick": false },
                    { "numero": 5, "label": "Esmeril", "tick": false },
                    { "numero": 6, "label": "Sierras", "tick": false },
                    { "numero": 7, "label": "Alicates, destornilladores", "tick": false },
                    { "numero": 8, "label": "Serruchos, hojas de corte", "tick": false },
                    { "numero": 9, "label": "Combos, barretas, lampas", "tick": false },
                    { "numero": 10, "label": "Maquinarias pesadas", "tick": false },
                    { "numero": 11, "label": "Otros", "tick": false }
                  ]
                },
                {
                  "title": "Trabajos Considerados Peligrosos",
                  "items": [
                    { "numero": 1, "label": "Trabajos en caliente", "tick": false },
                    { "numero": 2, "label": "Trabajos en altura", "tick": false },
                    { "numero": 3, "label": "Trabajos en zanjas y excavaciones", "tick": false },
                    { "numero": 4, "label": "Trabajos en espacios confinados", "tick": false },
                    { "numero": 5, "label": "Trabajos en equipos energizados", "tick": false },
                    { "numero": 6, "label": "Trabajo túnel liner", "tick": false },
                    { "numero": 7, "label": "Otros", "tick": false }
                  ]
                },
                {
                  "title": "Control de Uso EPP a Utilizar",
                  "items": [
                    { "numero": 1, "label": "Casco", "tick": false },
                    { "numero": 2, "label": "Zapato seguridad", "tick": false },
                    { "numero": 3, "label": "Guantes", "tick": false },
                    { "numero": 4, "label": "Antiparras", "tick": false },
                    { "numero": 5, "label": "Arnés de seguridad", "tick": false },
                    { "numero": 6, "label": "Ropa algodón", "tick": false },
                    { "numero": 7, "label": "Protección respiratoria", "tick": false },
                    { "numero": 8, "label": "Tapón auditivos", "tick": false },
                    { "numero": 9, "label": "Barbiquejo", "tick": false },
                    { "numero": 10, "label": "Botas de agua", "tick": false },
                    { "numero": 11, "label": "Traje soldador", "tick": false },
                    { "numero": 12, "label": "Protección UV", "tick": false },
                    { "numero": 13, "label": "Otros especificar", "tick": false }
                  ]
                }
              ]
            },
            {
              "type": "tarea",
              "label": "Tarea o Etapas del Trabajo",
              "nullable": true,
              "body": [
                {
                  "tareaEtapa": "",
                  "peligro": "",
                  "riesgo": "",
                  "po": "",
                  "cp": "",
                  "ponderacion": "",
                  "medidasControl": ""
                }
              ]
            }
          ],
          "collapsible": false
        }
      )
    }*/
    /*if (!segmentos.some(s => s.label === 'CONDICIONES DE SEGURIDAD EN TRABAJOS')) {
      segmentos.push(
        {
          "label": "CONDICIONES DE SEGURIDAD EN TRABAJOS",
          "attributes": [
            {
              "type": "condicionesSeguridadTrabajo",
              "groupTitle": "BLOQUES COMUNES PARA TODAS LAS IIDD",
              "preset": "comunes"
            },
            {
              "type": "condicionesSeguridadTrabajo",
              "groupTitle": "BLOQUE DE TRABAJOS ESPECIALES",
              "preset": "especiales",
              "showIntroHeader": false
            },
            {
              "type": "condicionesSeguridadTrabajo",
              "groupTitle": "BLOQUE DE ACTIVIDADES EN LUGARES DE TRABAJO CON CARACTERÍSTICAS ESPECIALES",
              "preset": "lugares_especiales",
              "showIntroHeader": false,
              "nullable": true
            }
          ]
        }
      )
    }*/
    /*if (!segmentos.some(s => s.label === 'GENERAL')) {
      segmentos.push({
        touch: true,
        label: "GENERAL",
        collapsible: false,
        attributes: [
          {
            type: "resgistroAdd",
            label: "Condiciones",
            nullable: true,

            // ✅ Combo con TODOS los elementos del Excel
            itemsCatalogo: [
              { id: 1, nombre: "Estación de Emergencia" },
              { id: 2, nombre: "Extintores" },
              { id: 3, nombre: "Gases Comprimidos" },
              { id: 4, nombre: "Excavación" },
              { id: 5, nombre: "Almacén Combustibles" },
              { id: 6, nombre: "Señalización" },
              { id: 7, nombre: "Baños y Duchas" },
              { id: 8, nombre: "Arnés de Seguridad" },
              { id: 9, nombre: "Comedores y Vestidores" },
              { id: 10, nombre: "Dispensador de agua" },
              { id: 11, nombre: "Oficina" },
              { id: 12, nombre: "Trabajo en altura" },
              { id: 13, nombre: "Elementos de Izaje" }
            ],

            // ✅ Según la imagen
            condicionesOptions: ["B", "M", "N/A"],

            compression: 0.25,
            body: [] // el componente asegura body[0]
          },
          { type:'textArea', label:'Condición Subestandar:', default:'' },
          { type:'textArea', label:'Medidas Correctivas:', default:'' }
        ]
      })
    }*/

    /*if (!segmentos.some(s => s.label === 'EVENTOS')) {
      segmentos.push({
        touch: true,
        label: "EVENTOS",
        collapsible: false,
        attributes: [
          {
            type: "registroEventos",
            label: "Eventos",
            nullable: true,
            maxFotos: 15,
            maxDocs: 5,
            compression: 0.25,
            geo: true,
            body: []
          }
        ]
      })
    }*/



    /*if (!segmentos.some(s => s.label === 'EQUIPOS')) {
      segmentos.push({
        touch: true,
        label: "EQUIPOS",
        collapsible: false,
        attributes: [
          {
            type: "resgistroAdd",
            label: "Condiciones",
            nullable: true,

            // ✅ Combo con TODOS los elementos del Excel (imagen 2)
            itemsCatalogo: [
              { id: 1, nombre: "Generador" },
              { id: 2, nombre: "Pluma Minor 300" },
              { id: 3, nombre: "Minicargador" },
              { id: 4, nombre: "Excavadora" },
              { id: 5, nombre: "Retroexcavadora" },
              { id: 6, nombre: "Motoniveladora" },
              { id: 7, nombre: "Grúa Horquilla" },
              { id: 8, nombre: "Equipos Iluminación" },
              { id: 9, nombre: "Rodillo compactador" }
            ],

            // ✅ Según la imagen
            condicionesOptions: ["B", "M", "N/A"],

            compression: 0.25,
            body: [] // el componente asegura body[0]
          },
          { type:'textArea', label:'Condición Subestandar:', default:'' },
          { type:'textArea', label:'Medidas Correctivas:', default:'' }
        ]
      })
    }*/
    /*if (!segmentos.some(s => s.label === 'HERRAMIENTAS ELÉCTRICAS')) {
      segmentos.push({
        touch: true,
        label: "HERRAMIENTAS ELÉCTRICAS",
        collapsible: false,
        attributes: [
          {
            type: "resgistroAdd",
            label: "Condiciones",
            nullable: true,

            // ✅ Combo con TODOS los elementos del Excel (imagen herramientas)
            itemsCatalogo: [
              { id: 1, nombre: "Esmeril 4 1/2\"" },
              { id: 2, nombre: "Serrucho eléctrico" },
              { id: 3, nombre: "Esmeril 7\"" },
              { id: 4, nombre: "Rotomartillo" },
              { id: 5, nombre: "Soldadora" },
              { id: 6, nombre: "B. Sumergible" },
              { id: 7, nombre: "Extensiones" },
              { id: 8, nombre: "Tablero eléctrico" },
              { id: 9, nombre: "Demoledor" },
              { id: 10, nombre: "Máquina Inyectora" },
              { id: 11, nombre: "Curvadora" },
              { id: 12, nombre: "Motosierra" },
              { id: 13, nombre: "Vibropison" },
              { id: 14, nombre: "Desbrozadora" },
              { id: 15, nombre: "Barreno Ahoyador" },
              { id: 16, nombre: "Código de color del mes" }
            ],

            // ✅ Según la imagen
            condicionesOptions: ["B", "M", "N/A"],

            compression: 0.25,
            body: [] // el componente asegura body[0]
          },
          { type: 'textArea', label: 'Condición Subestandar:', default: '', roles: [{ rol1: "CNX-TRC-PLAN" }, { rol2: "CNX-TRC-ENAR" }] },
          { type: 'textArea', label: 'Medidas Correctivas:', default: '' }
        ]
      })
    }*/

    /*if (!segmentos.some(s => s.label === 'Segmento para Publicar Documentos')) {
      segmentos.push({
        "label": "Segmento para Publicar Documentos",
        "touch": true,
        "cantidad": "2",
        "posicion": "1",
        "attributes": [
          {
            "type": "verDoc",
            "label": "htmlPrueba.html",
            "id_doc": 1602,
            "src": ""
          },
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
    };*/

    // Si el atributo es de tipo protocoloCalicata y attr.default.nroProtocolo está vacío, inicializarlo con survey.correlativo_contrato
    for (const seg of segmentos) {
      if (!Array.isArray(seg?.attributes)) continue
      for (const attr of seg.attributes) {
        if (['protocoloCalicata', 'ProtocoloCalicata'].includes(attr?.type)) {
          if (typeof attr.default === 'string') {
            try {
              attr.default = JSON.parse(attr.default)
            } catch (e) {
              attr.default = {}
            }
          } else if (!attr.default || typeof attr.default !== 'object') {
            attr.default = {}
          }
          if (!attr.default.nroProtocolo || String(attr.default.nroProtocolo).trim() === '') {
            attr.default.nroProtocolo = String(survey?.correlativo_contrato || '')
          }
        }
      }
    }

    console.log(segmentos);

    return segmentos;
  } catch (error) {
    console.log(error);
    return [];
  }
};

const CONEXION_ESTADOS_LG = [
  'Conexión',
  'Trabajo Especial',
  'Ejecución',
  'Reactivación',
  'Prodoral',
  'En Continuación',
  'No se ejecuta',
  'Levantamiento Reclamo',
  'Ejecutado',
  'Plan CIIGE',
  'PD Terminado',
  'CCT',
  'Rechazos Serviu',
  'PD En continuación',
  'Contingencia',
  'Retiro de Empalme Existente',
  'Gasificación',
  'Evaluación Técnica',
  'Solo Empalme Existente',
  'Media Presión'
];

const ESTADOS_CONEXION_COLOR_MAP = Object.freeze({
  conexion: 'blue-darken-2',
  trabajoespecial: 'indigo-darken-1',
  ejecucion: 'orange-darken-2',
  reactivacion: 'green-darken-2',
  prodoral: 'deep-orange-darken-2',
  encontinuacion: 'cyan-darken-2'
});

const ESTADOS_CONEXION_CLASS_MAP = Object.freeze({
  conexion: 'estado-option--conexion',
  trabajoespecial: 'estado-option--trabajo-especial',
  ejecucion: 'estado-option--ejecucion',
  reactivacion: 'estado-option--reactivacion',
  prodoral: 'estado-option--prodoral',
  encontinuacion: 'estado-option--en-continuacion'
});

function normalizeEstadoLookup(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z]/g, '')
    .trim()
    .toLowerCase();
}

function getEstadoConexionColor(estado) {
  return ESTADOS_CONEXION_COLOR_MAP[normalizeEstadoLookup(estado)] || '';
}

function getEstadoOptionClass(estado) {
  return ESTADOS_CONEXION_CLASS_MAP[normalizeEstadoLookup(estado)] || '';
}

function getEstadoItemValue(item) {
  return item?.raw?.value ?? item?.value ?? item?.title ?? item?.raw?.label ?? '';
}

function getEstadoItemLabel(item) {
  return item?.raw?.label ?? item?.title ?? item?.value ?? '';
}

function normalizeTextValue(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function isConexionEstadoSelect(attr, survey) {
  if (!isConexionSurvey(survey)) return false;
  if (attr?.type !== 'comboBox') return false;

  const label = normalizeTextValue(attr?.label);
  const question = normalizeTextValue(attr?.values?.quest);
  const isEstadoField = label.includes('estado') || question.includes('estado');
  if (!isEstadoField) return false;

  const rawOptions = Array.isArray(attr?.values?.options) ? attr.values.options : [];
  const joined = normalizeTextValue(rawOptions.map((o) => o?.label ?? o?.value ?? o).join(' '));
  return joined.includes('conexion') || joined.includes('trabajo especial') || joined.includes('ciige');
}

function getSelectItems(options, attr = null, survey = null) {
  const base = Array.isArray(options)
    ? options.map(opt => ({
      id: opt.id ?? opt.value,
      label: opt.label ?? opt.value,
      value: opt.value ?? opt.id
    }))
    : [];

  if (!isConexionEstadoSelect(attr, survey)) return base;

  const homologados = CONEXION_ESTADOS_LG.map((estado) => ({
    id: estado,
    label: estado,
    value: estado
  }));

  const selected = String(attr?.values?.selected ?? attr?.default ?? '').trim();
  if (selected && !homologados.some((x) => x.value === selected)) {
    homologados.unshift({ id: selected, label: selected, value: selected });
  }

  return homologados;
}

function isEstadoComboField(attr) {
  if (attr?.type !== 'comboBox') return false;
  const label = normalizeTextValue(attr?.label);
  const question = normalizeTextValue(attr?.values?.quest);
  return label.includes('estado') || question.includes('estado');
}

function getConexionEstadoSeleccionado(survey) {
  const segmentos = getSegmentos(survey) || [];
  for (const seg of segmentos) {
    const attrs = Array.isArray(seg?.attributes) ? seg.attributes : [];
    for (const attr of attrs) {
      if (!isConexionEstadoSelect(attr, survey)) continue;
      const val = String(attr?.values?.selected ?? attr?.default ?? '').trim();
      if (isInvalidEstadoSrvValue(val)) continue;
      return val;
    }
  }
  return '';
}

function isInvalidEstadoSrvValue(value) {
  const val = String(value ?? '').trim();
  if (!val) return true;
  const norm = normalizeTextValue(val).replace(/[^a-z0-9]+/g, '');
  return ['null', 'undefined', 'na', 'nan'].includes(norm) || val === '-' || val === '—';
}

function resolveEstadoSrvFallback(value, fallback = 'Ejecución') {
  return isInvalidEstadoSrvValue(value) ? fallback : String(value).trim();
}

function pickEstadoAsignacionFromSource(source) {
  if (!source || typeof source !== 'object') return ''
  const body = parseBodyExecSafe(source?.body_exec)
  const sources = [body, source]

  for (const src of sources) {
    const attr = findAttrByLabels(src, new Set(['estado']))
    const fromAttr = String(getAttrRawValue(attr) ?? '').trim()
    if (!isInvalidEstadoSrvValue(fromAttr)) return fromAttr

    const fromKeys = findValueByKnownKeys(
      src,
      new Set(['estado', 'estado conexion', 'estado conexión', 'estado_conexion'].map(normalizeText))
    )
    if (!isInvalidEstadoSrvValue(fromKeys)) return String(fromKeys).trim()
  }

  return ''
}

function resolveEstadoAsignacionParaCombo(survey) {
  if (!survey || !isConexionSurvey(survey)) return ''

  const candidatos = [
    String(censoHeaderSnapshot.value?.estado || '').trim(),
    pickEstadoAsignacionFromSource(linkedParentDetail.value),
    pickEstadoAsignacionFromSource(survey),
    String(linkedParentDetail.value?.estado_srv || '').trim(),
    String(survey?.estado_srv || '').trim()
  ]

  const found = candidatos.find(v => !isInvalidEstadoSrvValue(v)) || ''
  if (found === 'Asignado') return ''
  return found
}

function hidratarEstadoComboConexion(survey) {
  if (!survey || !isConexionSurvey(survey)) return false

  if (typeof survey.body_exec === 'string') {
    survey.body_exec = parseBodyExecSafe(survey.body_exec)
  }

  const estadoAsignacion = resolveEstadoAsignacionParaCombo(survey)
  if (isInvalidEstadoSrvValue(estadoAsignacion)) return false

  let changed = false
  const segmentos = getSegmentos(survey) || []
  for (const seg of segmentos) {
    const attrs = Array.isArray(seg?.attributes) ? seg.attributes : []
    for (const attr of attrs) {
      if (!isConexionEstadoSelect(attr, survey)) continue
      if (!attr.values || typeof attr.values !== 'object') attr.values = {}

      const selected = String(attr.values.selected ?? '').trim()
      const defaultValue = String(attr.default ?? '').trim()
      if (!isInvalidEstadoSrvValue(selected)) continue

      const estadoFinal = !isInvalidEstadoSrvValue(defaultValue) ? defaultValue : estadoAsignacion
      attr.values.selected = estadoFinal
      attr.default = estadoFinal
      changed = true
    }
  }

  return changed
}

function hidratarEstadosConexionDesdeAsignacion() {
  const lista = Array.isArray(surveyDetailStore.surveyDetail) ? surveyDetailStore.surveyDetail : []
  let changed = false
  for (const survey of lista) {
    if (hidratarEstadoComboConexion(survey)) changed = true
  }
  if (changed) conexionHeaderDataCache.clear()
}

const ALLOWED_ESTADO_EDIT_ROLES_PWA = new Set([
  'CNX-TRC-ADMIN',
  'CNX-TRC-GTE',
  'CNX-TRC-PLAN',
  'CNX-TRC-XADMIN',
  'XADMIN'
])

const canEditEstadoConexionPwa = computed(() => {
  const u = userDetailStore.userDetail || {}
  const identityValues = [
    u?.codi_user,
    u?.username,
    u?.name_user,
    u?.email
  ].map(v => String(v || '').trim().toUpperCase())
  if (identityValues.some(v => v === 'XADMIN' || v === 'CNX-TRC-XADMIN')) return true

  return getAllSessionRoleNames().some(name =>
    ALLOWED_ESTADO_EDIT_ROLES_PWA.has(String(name || '').trim().toUpperCase())
  )
})

function resolveEstadoSrvForSave(survey) {
  if (!survey) return 'Ejecución';
  if (!isConexionSurvey(survey)) return resolveEstadoSrvFallback(survey?.estado_srv);

  hidratarEstadoComboConexion(survey);

  const selectedEstado = getConexionEstadoSeleccionado(survey);
  if (canEditEstadoConexionPwa.value && selectedEstado && selectedEstado !== 'Asignado') {
    return selectedEstado;
  }

  const isParent = Number(survey?.id_survey_padre || 0) === 0;
  if (isParent) {
    const parentId = Number(survey?.id_survey || 0);
    const childEv = parentId > 0 ? childEvidenciaByParent.value?.[parentId] : null;
    const bodyActual = parseBodyExecSafe(survey?.body_exec);
    const evEnPadre = extractConexionEvidenciaFromBody(bodyActual);
    const tecnicoYaInicio = hasAnyChildEvidencia(childEv) || hasAnyChildEvidencia(evEnPadre);
    const estadoActual = String(survey?.estado_srv || censoHeaderSnapshot.value?.estado || '').trim();
    if (!canEditEstadoConexionPwa.value) {
      if (estadoActual && estadoActual !== 'Asignado' && estadoActual !== 'Creado') {
        return estadoActual;
      }
      return tecnicoYaInicio ? 'Ejecución' : (estadoActual || 'Asignado');
    }
    if (!tecnicoYaInicio && (!estadoActual || estadoActual === 'Asignado' || estadoActual === 'Creado')) {
      return estadoActual || 'Asignado';
    }
  }

  return 'Ejecución';
}

function getCurrentUserAuditInfo() {
  const u = userDetailStore.userDetail || {}
  const uid = Number(u?.id_user || 0)
  const nombre = String(
    u?.nombre_user ||
    (uid > 0 ? nombresUsuariosById.value?.[uid] : '') ||
    [u?.name_frst, u?.name_sec, u?.apellido_pat, u?.apellido_mat].filter(Boolean).join(' ') ||
    u?.email ||
    u?.codi_user ||
    'Usuario'
  ).trim()
  const roles = getAllSessionRoleNames().join(', ')
  return { id_user: uid || null, usuario: nombre, rol: roles }
}

function registrarHistorialEstadoEnBodyExec(bodyObj, { estadoAnterior = '', estadoNuevo = '', origen = 'PWA', detalle = '' } = {}) {
  if (!bodyObj || typeof bodyObj !== 'object') return
  if (!Array.isArray(bodyObj.historial_estados)) bodyObj.historial_estados = []

  const ant = String(estadoAnterior || 'Asignado').trim()
  const nvo = String(estadoNuevo || ant || 'Asignado').trim()
  const { id_user, usuario, rol } = getCurrentUserAuditInfo()
  const fechaHora = DateTime.now().setZone('America/Santiago').toFormat('yyyy-LL-dd HH:mm:ss')

  bodyObj.historial_estados.push({
    estado_anterior: ant,
    estado_nuevo: nvo,
    id_user,
    usuario,
    rol,
    origen,
    detalle: detalle || (ant !== nvo ? `Cambio de estado (${ant} -> ${nvo})` : `Guardado en estado ${nvo}`),
    fecha_hora: fechaHora
  })
}

function normalizarEtiqueta(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

function getOrdenAsignacionActual(survey) {
  const data = getConexionHeaderData(survey)
  return String(data?.orden || '').trim()
}

function integrarOrdenEnBodyExecParaReclamo(bodyExec, ordenAsignacion) {
  if (!bodyExec || typeof bodyExec !== 'object') return
  const orden = String(ordenAsignacion || '').trim()
  if (!orden || orden === '-') return

  let foundOrdenField = null
  let segmentoReclamos = null

  const walk = (node) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) {
      node.forEach(walk)
      return
    }

    const labelNode = normalizarEtiqueta(node?.label)
    if (!segmentoReclamos && (labelNode === 'reclamos (con survey)' || labelNode === 'reclamos con survey')) {
      segmentoReclamos = node
    }

    if (
      node?.type === 'textField' &&
      normalizarEtiqueta(node?.label) === 'orden'
    ) {
      foundOrdenField = node
    }

    Object.values(node).forEach(walk)
  }

  walk(bodyExec)

  const asignarValorOrden = (attr) => {
    if (!attr || typeof attr !== 'object') return
    attr.value = orden
    if (Object.prototype.hasOwnProperty.call(attr, 'default')) attr.default = orden
    if (Object.prototype.hasOwnProperty.call(attr, 'answer')) attr.answer = orden
    if (attr.values && typeof attr.values === 'object' && Object.prototype.hasOwnProperty.call(attr.values, 'selected')) {
      attr.values.selected = orden
    }
  }

  if (foundOrdenField) {
    asignarValorOrden(foundOrdenField)
    return
  }

  // Si no existe el campo, lo agrega en el segmento de reclamos.
  const attrs = Array.isArray(segmentoReclamos?.attributes) ? segmentoReclamos.attributes : null
  if (!attrs) return
  attrs.unshift({
    type: 'textField',
    label: 'Orden',
    value: orden,
    default: orden,
    answer: orden
  })
}

// 2) MODIFICADO: validar antes de guardar
const guardarSurvey = async () => {
  // si faltan fotos obligatorias, no continúa
  if (!validarFotosRequeridas()) return;

  const id = surveyDetailStore.surveyDetail[0].id_survey
  const result = await putSurvey(id)

  if (!result || result.ok === false) {
    alert('Error al guardar el survey. Intenta nuevamente.')
    return
  }

  if (result.offlineQueued) {
    alert('Protocolo guardado OFFLINE. Se sincronizará automáticamente cuando vuelvas a tener conexión.')
  } else {
    alert('Protocolo guardado correctamente.')
  }

  console.log(surveyDetailStore.surveyDetail)
}

function normalizeBodyExec(bodyExec) {
  // Si viene como string JSON, úsalo tal cual (sin doble stringify)
  if (typeof bodyExec === 'string') {
    const t = bodyExec.trim()
    return t === '' ? 'null' : t
  }

  // Si viene como objeto/array, stringify normal
  return JSON.stringify(bodyExec ?? null)
}

const getSegmentosVisibles = (survey) => {
  return (getSegmentos(survey) || []).filter((seg) => {
    const label = String(seg?.label || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toUpperCase()
    return label !== 'DATOS CARGA'
  })
}

function extractSurveyDetail(payload) {
  if (!payload) return null
  if (Array.isArray(payload)) return payload[0] || null
  if (Array.isArray(payload?.data)) return payload.data[0] || null
  if (Array.isArray(payload?.datos)) return payload.datos[0] || null
  if (Array.isArray(payload?.surveyDetail)) return payload.surveyDetail[0] || null
  if (payload?.data && typeof payload.data === 'object') return payload.data
  return (typeof payload === 'object') ? payload : null
}

async function cargarDetalleRelacionadoConexion() {
  linkedParentDetail.value = null
  const survey = surveyDetailStore.surveyDetail?.[0]
  if (!survey || !isConexionSurvey(survey)) return

  const parentId = await obtenerParentIdSurvey(survey, survey.id_survey)
  if (!parentId) return

  try {
    const { data } = await apiAxios.get('/servicio/leanglobal/procesosSurveyDetail', {
      params: { id_survey: parentId }
    })
    linkedParentDetail.value = extractSurveyDetail(data)
    conexionHeaderDataCache.clear()
    hidratarEstadosConexionDesdeAsignacion()
  } catch (error) {
    console.warn('[Inspeccion] No se pudo cargar detalle padre de conexión:', error?.response?.data || error?.message)
  }
}

async function cargarNombresUsuarios() {
  try {
    const { data } = await apiAxios.get('/servicio/leanglobal/obtenerUsuarios')
    const rows = Array.isArray(data) ? data : []
    const next = {}
    for (const u of rows) {
      const id = Number(u?.id_user)
      const nombre = String(u?.nombre_user ?? '').trim()
      if (!Number.isNaN(id) && nombre) next[id] = nombre
    }
    nombresUsuariosById.value = next
    conexionHeaderDataCache.clear()
  } catch (error) {
    console.warn('[Inspeccion] No se pudo cargar catálogo de usuarios:', error?.response?.data || error?.message)
  }
}

const TEMPLATE_ID_RESPONSABLE_GESTION = 143
const LABEL_RESPONSABLE_GESTION = 'Nombre Responsable de Gestión'

function normalizeText(value) {
  return (value ?? '')
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

function formatoHoraLlegada(date = new Date()) {
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

function isRegistroFotograficoLlegadaDomicilio(attr) {
  const lbl = normalizeText(attr?.label)
  return lbl === normalizeText('Registro Fotográfico Llegada al Domicilio') ||
    lbl === normalizeText('Registro Fotografico Llegada al Domicilio')
}

function onPhotoCaptureGaleriaUpdate(attr, val) {
  if (Array.isArray(val)) attr.galeria = val

  // Campo oculto para técnico: se registra automáticamente al adjuntar foto
  if (
    isRegistroFotograficoLlegadaDomicilio(attr) &&
    Array.isArray(attr?.galeria) &&
    attr.galeria.length > 0 &&
    !String(attr?.hora_llegada || '').trim()
  ) {
    attr.hora_llegada = formatoHoraLlegada()
  }

  segmentosCompletos()
}

function parseLocalRolesNames() {
  const raw = localStorage.getItem('rolesNames')
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.map(r => (typeof r === 'string' ? r : r?.name_rol)).filter(Boolean)
    }
  } catch {}
  return String(raw)
    .split(',')
    .map(x => x.trim())
    .filter(Boolean)
}

function getUserDetailRoleNames() {
  return Array.isArray(userDetailStore.userDetail?.usuarioRoles)
    ? userDetailStore.userDetail.usuarioRoles
      .map(r => (typeof r === 'string' ? r : (r?.name_rol || r?.nombre_rol || r?.codigo_rol || r?.role_name || r?.nombre || '')))
      .filter(Boolean)
    : []
}

function getAllSessionRoleNames() {
  return [...getUserDetailRoleNames(), ...parseLocalRolesNames()]
}

const isGerenteSesion = computed(() => {
  return getAllSessionRoleNames().some(name => {
    const normalized = normalizeText(name).toUpperCase()
    return normalized.includes('GERENTE') || normalized === 'GTE' || normalized.includes('-GTE')
  })
})

const hasCnxRole = computed(() => {
  return getAllSessionRoleNames().some(name => String(name || '').trim().toUpperCase().startsWith('CNX'))
})

const hasSupervisorRole = computed(() => {
  return getAllSessionRoleNames().some(name => normalizeText(name).includes('supervisor'))
})

function isValidEmail(email) {
  const value = (email ?? '').toString().trim()
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function getResponsableGestionEmailFromSurvey(survey) {
  const rawBody = survey?.body_exec
  const body = typeof rawBody === 'string'
    ? (() => {
      try { return JSON.parse(rawBody) } catch { return null }
    })()
    : rawBody

  if (!body) return ''

  const targetLabel = normalizeText(LABEL_RESPONSABLE_GESTION)
  let found = ''

  const walk = (node) => {
    if (!node || found) return

    if (Array.isArray(node)) {
      node.forEach(walk)
      return
    }

    if (typeof node !== 'object') return

    const label = normalizeText(node?.label)
    if (label === targetLabel) {
      const candidate = (node?.default ?? node?.value ?? node?.selected ?? '').toString().trim()
      if (candidate) {
        found = candidate
        return
      }
    }

    Object.values(node).forEach(walk)
  }

  walk(body)
  return found
}

function isConexionSurvey(survey) {
  const texto = normalizeText([
    survey?.desc_template_srv,
    survey?.name_template_srv,
    survey?.name_tipo_srv,
    survey?.codi_template_srv
  ].join(' '))
  return texto.includes('conexion') || texto.includes('conexiones')
}

function parseBodyExecSafe(bodyExecRaw) {
  if (typeof bodyExecRaw === 'string') {
    const txt = bodyExecRaw.trim()
    if (!txt || txt.toLowerCase() === 'null') return {}
    try {
      return JSON.parse(txt)
    } catch {
      return {}
    }
  }
  return (bodyExecRaw && typeof bodyExecRaw === 'object') ? bodyExecRaw : {}
}

function findAttrByLabels(node, labelNormSet) {
  let found = null
  const walk = (current) => {
    if (!current || found) return
    if (Array.isArray(current)) {
      current.forEach(walk)
      return
    }
    if (typeof current !== 'object') return

    const label = normalizeText(current?.label ?? current?.text ?? current?.name)
    if (label && labelNormSet.has(label)) {
      found = current
      return
    }

    Object.values(current).forEach(walk)
  }
  walk(node)
  return found
}

function findBestAttrByLabels(node, labelNormSet, { requireGaleria = false } = {}) {
  const candidates = []
  const walk = (current) => {
    if (!current) return
    if (Array.isArray(current)) {
      current.forEach(walk)
      return
    }
    if (typeof current !== 'object') return

    const label = normalizeText(current?.label ?? current?.text ?? current?.name)
    if (label && labelNormSet.has(label)) {
      candidates.push(current)
    }
    Object.values(current).forEach(walk)
  }
  walk(node)

  if (!candidates.length) return null
  if (!requireGaleria) return candidates[0]

  const withGaleria = candidates.find(c => Array.isArray(c?.galeria) || Object.prototype.hasOwnProperty.call(c || {}, 'galeria'))
  return withGaleria || candidates[0]
}

function findValueByKnownKeys(node, keyNormSet) {
  let found = ''

  const take = (value) => {
    if (found) return
    if (value === null || value === undefined) return
    const text = String(value).trim()
    if (text) found = text
  }

  const walk = (current) => {
    if (!current || found) return
    if (Array.isArray(current)) {
      current.forEach(walk)
      return
    }
    if (typeof current !== 'object') return

    for (const [key, value] of Object.entries(current)) {
      if (found) break
      if (keyNormSet.has(normalizeText(key))) {
        if (value && typeof value === 'object') take(getAttrRawValue(value))
        else take(value)
      }
      if (value && typeof value === 'object') walk(value)
    }
  }

  walk(node)
  return found
}

function getAttrRawValue(attr) {
  if (!attr || typeof attr !== 'object') return ''
  if (attr.default !== undefined && attr.default !== null && String(attr.default).trim() !== '') return attr.default
  if (attr.value !== undefined && attr.value !== null && String(attr.value).trim() !== '') return attr.value
  if (attr.values?.selected !== undefined && attr.values?.selected !== null && String(attr.values.selected).trim() !== '') return attr.values.selected
  if (attr.data !== undefined && attr.data !== null && String(attr.data).trim() !== '') return attr.data
  return ''
}

function parseGaleriaSafe(attr) {
  return Array.isArray(attr?.galeria) ? deepClone(attr.galeria) : []
}

function extractConexionEvidenciaFromBody(body) {
  const ATS_LABELS = ['ATS', 'Foto del tecnico en el ATS', 'Foto del técnico en el ATS', 'Registro Fotográfico ATS', 'Registro Fotografico ATS']
  const CHARLA_LABELS = ['Charla', 'Registro Fotográfico Charla', 'Registro Fotografico Charla']
  const ALTURA_LABELS = [
    'A. Altura',
    'T. Altura',
    'Foto A. Altura',
    'Registro Fotográfico T. Altura',
    'Registro Fotografico T. Altura',
    'Registro fotográfico check list trabajos en altura',
    'Registro fotografico check list trabajos en altura'
  ]
  const LLEGADA_LABELS = ['Registro Fotográfico Llegada al Domicilio', 'Registro Fotografico Llegada al Domicilio']
  const COMENTARIO_CHARLA_LABELS = ['Comentario Charla', 'Comentario de Charla', 'Observación Charla', 'Observacion Charla']
  const COMENTARIO_ATS_LABELS = ['Comentario ATS', 'Comentario de ATS', 'Observación ATS', 'Observacion ATS']
  const COMENTARIO_ALTURA_LABELS = ['Comentario T. Altura', 'Comentario A. Altura', 'Observación T. Altura', 'Observacion T. Altura']
  const HORA_LLEGADA_LABELS = ['Hora Llegada', 'Hora de Llegada', 'hora_llegada']

  const atsAttr = findBestAttrByLabels(body, new Set(ATS_LABELS.map(normalizeText)), { requireGaleria: true })
  const charlaAttr = findBestAttrByLabels(body, new Set(CHARLA_LABELS.map(normalizeText)), { requireGaleria: true })
  const alturaAttr = findBestAttrByLabels(body, new Set(ALTURA_LABELS.map(normalizeText)), { requireGaleria: true })
  const llegadaAttr = findAttrByLabels(body, new Set(LLEGADA_LABELS.map(normalizeText)))

  const comentarioCharlaAttr = findAttrByLabels(body, new Set(COMENTARIO_CHARLA_LABELS.map(normalizeText)))
  const comentarioAtsAttr = findAttrByLabels(body, new Set(COMENTARIO_ATS_LABELS.map(normalizeText)))
  const comentarioAlturaAttr = findAttrByLabels(body, new Set(COMENTARIO_ALTURA_LABELS.map(normalizeText)))
  const horaLlegadaAttr = findAttrByLabels(body, new Set(HORA_LLEGADA_LABELS.map(normalizeText)))

  return {
    atsFotos: parseGaleriaSafe(atsAttr),
    charlaFotos: parseGaleriaSafe(charlaAttr),
    alturaFotos: parseGaleriaSafe(alturaAttr),
    atsComentario: String(atsAttr?.obs ?? atsAttr?.observacion ?? getAttrRawValue(comentarioAtsAttr) ?? '').trim(),
    charlaComentario: String(charlaAttr?.obs ?? charlaAttr?.observacion ?? getAttrRawValue(comentarioCharlaAttr) ?? '').trim(),
    alturaComentario: String(alturaAttr?.obs ?? alturaAttr?.observacion ?? getAttrRawValue(comentarioAlturaAttr) ?? '').trim(),
    horaLlegada: String(llegadaAttr?.hora_llegada || getAttrRawValue(horaLlegadaAttr) || '').trim()
  }
}

function hasAnyChildEvidencia(data) {
  if (!data) return false
  return (
    (Array.isArray(data.atsFotos) && data.atsFotos.length > 0) ||
    (Array.isArray(data.charlaFotos) && data.charlaFotos.length > 0) ||
    (Array.isArray(data.alturaFotos) && data.alturaFotos.length > 0) ||
    String(data.atsComentario || '').trim() !== '' ||
    String(data.charlaComentario || '').trim() !== '' ||
    String(data.alturaComentario || '').trim() !== '' ||
    String(data.horaLlegada || '').trim() !== ''
  )
}

function getChildEvidenciaPreview(survey) {
  const id = Number(survey?.id_survey || 0)
  return id > 0 ? childEvidenciaByParent.value[id] || null : null
}

function sincronizarSoloATSPrueba({ parentBody, childBody }) {
  const ATS_SOURCE_LABELS = ['Registro Fotográfico ATS', 'Registro Fotografico ATS', 'Foto del tecnico en el ATS', 'Foto del técnico en el ATS', 'ATS']
  const ATS_TARGET_LABELS = ['ATS', 'Registro Fotográfico ATS', 'Registro Fotografico ATS', 'Foto del tecnico en el ATS', 'Foto del técnico en el ATS']

  const childAtsAttr = findBestAttrByLabels(childBody, new Set(ATS_SOURCE_LABELS.map(normalizeText)), { requireGaleria: true })
  const parentAtsAttr = findBestAttrByLabels(parentBody, new Set(ATS_TARGET_LABELS.map(normalizeText)))
  if (!childAtsAttr || !parentAtsAttr) return false

  let changed = false
  const childGaleria = Array.isArray(childAtsAttr?.galeria) ? deepClone(childAtsAttr.galeria) : []
  const childObs = String(childAtsAttr?.obs ?? childAtsAttr?.observacion ?? '').trim()

  if (JSON.stringify(parentAtsAttr.galeria || []) !== JSON.stringify(childGaleria)) {
    parentAtsAttr.galeria = childGaleria
    changed = true
  }
  if (String(parentAtsAttr.obs || '') !== childObs) {
    parentAtsAttr.obs = childObs
    changed = true
  }
  if (String(parentAtsAttr.observacion || '') !== childObs) {
    parentAtsAttr.observacion = childObs
    changed = true
  }
  if (childGaleria.length > 0) {
    if (setAttrSi(parentAtsAttr)) changed = true
  }
  return changed
}

const conexionHeaderDataCache = new Map()

function resolverNombreUsuario(value) {
  const raw = String(value ?? '').trim()
  if (!raw) return ''
  const numeric = Number(raw)
  if (!Number.isNaN(numeric) && nombresUsuariosById.value[numeric]) {
    return nombresUsuariosById.value[numeric]
  }
  return raw
}

function getConexionHeaderData(survey) {
  const cacheKey = `${Number(survey?.id_survey || 0)}|${JSON.stringify(censoHeaderSnapshot.value || null)}|${JSON.stringify(survey?.body_exec ?? null)}|${JSON.stringify(linkedParentDetail.value?.body_exec ?? null)}|${survey?.fecha_plan_ini || ''}|${survey?.fecha_plan_fin || ''}`
  if (conexionHeaderDataCache.has(cacheKey)) return conexionHeaderDataCache.get(cacheKey)

  const bodyActual = parseBodyExecSafe(survey?.body_exec)
  const parentDetail = linkedParentDetail.value
  const bodyPadre = parseBodyExecSafe(parentDetail?.body_exec)
  const primarySources = [bodyActual, bodyPadre, survey, parentDetail]
  const parentPreferredSources = [bodyPadre, bodyActual, parentDetail, survey]

  const pickByLabels = (labels = [], keys = [], preferParent = false) => {
    const sources = preferParent ? parentPreferredSources : primarySources
    for (const src of sources) {
      if (!src || typeof src !== 'object') continue
      const attr = findAttrByLabels(src, new Set(labels.map(normalizeText)))
      const fromLabel = String(getAttrRawValue(attr) ?? '').trim()
      if (fromLabel) return fromLabel
      const fromKeys = findValueByKnownKeys(src, new Set(keys.map(normalizeText)))
      if (String(fromKeys || '').trim()) return fromKeys
    }
    return ''
  }

  const snap = censoHeaderSnapshot.value || {}
  const fecha = (
    String(snap?.fecha || '').trim() ||
    pickByLabels(
      ['fecha asignacion', 'fecha asignación', 'fecha', 'fecha conexion', 'fecha conexión'],
      ['fecha_asignacion', 'fecha', 'fecha_plan_ini', 'fecha_plan_fin'],
      true
    ) ||
    survey?.fecha_plan_ini ||
    survey?.fecha_plan_fin ||
    '-'
  )
  const supTerracon = (
    String(snap?.sup_terracon || '').trim() ||
    pickByLabels(
      ['sup terracon', 'supervisor terracon', 'nombre supervisor terracon', 'supervisor', 'nombre supervisor'],
      ['sup_terracon', 'supervisor_terracon', 'id_user_supervisor', 'nombre_supervisor'],
      true
    ) ||
    resolverNombreUsuario(parentDetail?.id_user_supervisor) ||
    String(parentDetail?.nombre_supervisor || '').trim() ||
    resolverNombreUsuario(parentDetail?.id_user) ||
    String(parentDetail?.nombre_user || '').trim() ||
    resolverNombreUsuario(survey?.id_user) ||
    survey?.nombre_user ||
    '-'
  )
  const tipoTrabajo = (
    String(snap?.tipo || '').trim() ||
    pickByLabels(
      ['tipo empalme gasificar', 'tipo empalme/gasificar', 'tipo trabajo', 'tipo'],
      ['tipoempalmegasificar', 'tipo_empalme_gasificar', 'tipo_trabajo', 'tipo', 'tipo_conexion'],
      true
    ) ||
    String(parentDetail?.tipo_conexion || '').trim() ||
    String(survey?.tipo_conexion || '').trim() ||
    survey?.name_tipo_srv ||
    '-'
  )
  const snapTec = String(snap?.tecnico || '').trim()
  const tecnico = (
    (snapTec && snapTec !== '-' ? snapTec : '') ||
    pickByLabels(
      ['nombre tecnico', 'nombre técnico', 'tecnico', 'técnico', 'tecnico asignado', 'nombre_tecnico_asignado'],
      ['nombre_tecnico', 'nombre_tecnico_asignado', 'tecnico', 'tecnico_asignado', 'id_user_tecnico']
    ) ||
    String(survey?.nombre_tecnico_asignado || survey?.nombre_tecnico || '').trim() ||
    resolverNombreUsuario(survey?.id_user_tecnico) ||
    resolverNombreUsuario(survey?.id_user) ||
    survey?.nombre_user ||
    '-'
  )
  const orden = (() => {
    const candidates = [
      pickByLabels(['nmro orden mg', 'nro orden mg', 'numero orden mg', 'n orden mg', 'numero orden', 'nro orden', 'n° orden', 'orden trabajo', 'n orden'], ['nmro_orden_mg', 'nro_orden_mg', 'numero_orden_mg', 'nro_orden', 'numero_orden', 'orden_trabajo'], true),
      pickByLabels(['nmro orden mg', 'nro orden mg', 'numero orden mg', 'n orden mg', 'numero orden', 'nro orden', 'n° orden', 'orden trabajo', 'n orden'], ['nmro_orden_mg', 'nro_orden_mg', 'numero_orden_mg', 'nro_orden', 'numero_orden', 'orden_trabajo'], false),
      String(parentDetail?.nmro_orden_mg || parentDetail?.nro_orden || parentDetail?.orden || '').trim(),
      String(survey?.nmro_orden_mg || survey?.nro_orden || survey?.orden || '').trim(),
      String(snap?.orden || '').trim(),
      pickByLabels(['ot', 'orden'], ['ot', 'orden'], true)
    ]
      .map(v => String(v || '').trim())
      .filter(v => v && v !== '-')

    const realOrden =
      candidates.find(v => /\d{5,}/.test(v)) ||
      candidates.find(v => !/^(?:ot\s*)?\d{1,3}$/i.test(v)) ||
      candidates[0]

    return realOrden || '-'
  })()
  const direccion = (
    String(snap?.direccion || '').trim() ||
    pickByLabels(['direccion', 'dirección', 'address', 'dir'], ['direccion', 'direccion_comuna'], true) ||
    String(parentDetail?.direccion_comuna || '').trim() ||
    String(parentDetail?.direccion || '').trim() ||
    survey?.direccion ||
    '-'
  )
  const comuna = (
    pickByLabels(['comuna'], ['comuna'], true) ||
    String(parentDetail?.comuna || '').trim() ||
    String(survey?.comuna || '').trim() ||
    ''
  )
  const direccionComuna = (() => {
    const dir = String(direccion || '').trim()
    const com = String(comuna || '').trim()
    if (!dir || dir === '-') return com || '-'
    if (!com) return dir
    if (dir.toLowerCase().includes(com.toLowerCase())) return dir
    return `${dir} / ${com}`
  })()
  const comunaDisplay = (() => {
    const com = String(comuna || '').trim()
    if (com) return com
    const parts = String(direccionComuna || '').split('/')
    return String(parts?.[parts.length - 1] || '').trim()
  })()
  const proyectoNombre = (
    String(survey?.nombre_proyecto || '').trim() ||
    String(parentDetail?.nombre_proyecto || '').trim() ||
    pickByLabels(
      ['nombre proyecto', 'proyecto', 'nombre_proyecto'],
      ['nombre_proyecto', 'proyecto', 'id_proyecto'],
      true
    ) ||
    '-'
  )
  const ic = (
    String(snap?.ic || '').trim() ||
    pickByLabels(['ic sap mg', 'ic_sap_mg', 'ic sap', 'ic-sap', 'ic_sap', 'ic'], ['ic_sap_mg', 'ic_sap', 'icsapmg', 'ic'], true) ||
    String(parentDetail?.ic_sap_mg || '').trim() ||
    String(parentDetail?.ic_sap || '').trim() ||
    survey?.ic_sap_mg ||
    survey?.ic_sap ||
    '-'
  )
  const supMetrogas = (
    String(snap?.sup_metrogas || '').trim() ||
    pickByLabels(
      ['gio', 'sup metrogas', 'supervisor metrogas', 'nombre supervisor metrogas', 'nombre certificador', 'certificador'],
      ['gio', 'sup_metrogas', 'supervisor_metrogas', 'certificador'],
      true
    ) ||
    String(parentDetail?.gio || '').trim() ||
    survey?.gio ||
    '-'
  )
  const numeroReclamo = (() => {
    const candidates = [
      pickByLabels(
        ['nmro reclamo', 'nro reclamo', 'numero reclamo', 'número reclamo', 'n° reclamo'],
        [],
        true
      ),
      pickByLabels(
        ['nmro reclamo', 'nro reclamo', 'numero reclamo', 'número reclamo', 'n° reclamo'],
        [],
        false
      ),
      String(parentDetail?.nro_reclamo || parentDetail?.numero_reclamo || '').trim(),
      String(survey?.nro_reclamo || survey?.numero_reclamo || '').trim()
    ]
      .map(v => String(v || '').trim())
      .filter(Boolean)

    const withRec = candidates.find(v => /rec/i.test(v))
    return withRec || '-'
  })()
  const estadoRaw = (
    pickByLabels(['estado'], ['estado'], true) ||
    String(parentDetail?.estado_srv || survey?.estado_srv || '').trim() ||
    '-'
  )
  const estadoNorm = normalizeText(estadoRaw)
  const estado = estadoNorm.includes('solucionad')
    ? 'Solucionado'
    : estadoNorm.includes('pendient')
      ? 'Pendiente'
      : estadoRaw
  const observacionTerracon = (
    pickByLabels(
      [
        'observacion/descripcion del problema.',
        'observacion/descripcion del problema',
        'observación/descripción del problema.',
        'observacion descripcion del problema',
        'observacion terracon',
        'observación terracon'
      ],
      ['observacion', 'obs_terracon'],
      true
    ) ||
    '-'
  )
  const contenidoReclamo = (
    pickByLabels(
      ['contenido del reclamo', 'contenido reclamo'],
      ['contenido_reclamo', 'contenido'],
      true
    ) ||
    '-'
  )

  const result = {
    fecha,
    supTerracon: resolverNombreUsuario(supTerracon) || '-',
    tipoTrabajo,
    tecnico: resolverNombreUsuario(tecnico) || '-',
    orden,
    direccion: direccionComuna,
    comuna: comunaDisplay || '-',
    proyecto: proyectoNombre || '-',
    ic,
    supMetrogas: resolverNombreUsuario(supMetrogas) || '-',
    numeroReclamo,
    estado,
    observacionTerracon,
    contenidoReclamo
  }
  conexionHeaderDataCache.set(cacheKey, result)
  return result
}

function useCompactConexionHeader(survey) {
  return isConexionSurvey(survey)
}

async function obtenerParentIdSurvey(survey, id_survey) {
  const parentDirect = Number(survey?.id_survey_padre || 0)
  if (parentDirect > 0) return parentDirect

  try {
    const { data } = await apiAxios.get('/servicio/leanglobal/procesosSurveyDetail', {
      params: { id_survey }
    })
    const detail = Array.isArray(data) ? data[0] : (data && typeof data === 'object' ? data : null)
    const parentId = Number(detail?.id_survey_padre || 0)
    return parentId > 0 ? parentId : 0
  } catch (error) {
    console.warn('[BHP] No se pudo obtener vínculo padre/hijo:', error?.response?.data || error?.message)
    return 0
  }
}

async function fetchSurveyDetailById(idSurvey) {
  const id = Number(idSurvey || 0)
  if (!id) return null
  try {
    const { data } = await apiAxios.get('/servicio/leanglobal/procesosSurveyDetail', {
      params: { id_survey: id }
    })
    return extractSurveyDetail(data)
  } catch (error) {
    console.warn('[BHP] No se pudo obtener detalle de survey por id:', id, error?.response?.data || error?.message)
    return null
  }
}

async function obtenerHijoConexionDetalleDesdePadre(parentId, parentSurvey = null) {
  try {
    const candidateIds = new Set()

    const fromSession = Number(sessionStorage.getItem(`cnx_child_${Number(parentId || 0)}`) || 0)
    if (fromSession > 0) candidateIds.add(fromSession)

    const fromParentSurvey = Number(parentSurvey?.id_survey_hijo || parentSurvey?.id_child_survey || 0)
    if (fromParentSurvey > 0) candidateIds.add(fromParentSurvey)

    if (!candidateIds.size) {
      const { data } = await apiAxios.get('/servicio/leanglobal/procesosSurveyV3')
      const rows = Array.isArray(data?.datos) ? data.datos : []
      const hijos = rows
        .filter((r) => Number(r?.id_survey_padre || 0) === Number(parentId || 0) && isConexionSurvey(r))
        .sort((a, b) => Number(b?.id_survey || 0) - Number(a?.id_survey || 0))
      for (const h of hijos) {
        const childId = Number(h?.id_survey || 0)
        if (childId > 0) candidateIds.add(childId)
      }
    }

    for (const childId of candidateIds) {
      const childDetail = await fetchSurveyDetailById(childId)
      if (childDetail) return childDetail
    }

    return null
  } catch (error) {
    console.warn('[BHP] No se pudo obtener survey hijo de conexión:', error?.response?.data || error?.message)
    return null
  }
}

function setAttrSi(attr) {
  if (!attr || typeof attr !== 'object') return false
  let changed = false
  if (attr.default !== 'si') {
    attr.default = 'si'
    changed = true
  }
  if (attr.value !== undefined && attr.value !== 'si') {
    attr.value = 'si'
    changed = true
  }
  if (attr.respuesta !== undefined && attr.respuesta !== 'si') {
    attr.respuesta = 'si'
    changed = true
  }
  if (attr.values && typeof attr.values === 'object' && attr.values.selected !== undefined && attr.values.selected !== 'si') {
    attr.values.selected = 'si'
    changed = true
  }
  return changed
}

function setAttrTextValue(attr, text) {
  if (!attr || typeof attr !== 'object') return false
  const next = String(text ?? '').trim()
  let changed = false
  if (attr.default !== undefined && String(attr.default ?? '') !== next) {
    attr.default = next
    changed = true
  }
  if (attr.value !== undefined && String(attr.value ?? '') !== next) {
    attr.value = next
    changed = true
  }
  if (attr.respuesta !== undefined && String(attr.respuesta ?? '') !== next) {
    attr.respuesta = next
    changed = true
  }
  if (attr.obs !== undefined && String(attr.obs ?? '') !== next) {
    attr.obs = next
    changed = true
  }
  if (attr.observacion !== undefined && String(attr.observacion ?? '') !== next) {
    attr.observacion = next
    changed = true
  }
  return changed
}

function normalizeHoraLlegadaForDatetime(value, surveyRef) {
  const raw = String(value || '').trim()
  if (!raw) return ''

  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) return raw
  if (/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}$/.test(raw)) return raw.replace(' ', 'T')

  if (/^\d{2}:\d{2}$/.test(raw)) {
    const baseDate = String(surveyRef?.fecha_plan_ini || DateTime.now().setZone('America/Santiago').toFormat('yyyy-LL-dd'))
      .slice(0, 10)
    return `${baseDate}T${raw}`
  }

  return raw
}

function syncEvidenciaAttr(parentAttr, childAttr) {
  if (!parentAttr || !childAttr) return false
  let changed = false

  const childGaleria = Array.isArray(childAttr?.galeria) ? deepClone(childAttr.galeria) : []
  if (('galeria' in parentAttr || Array.isArray(childAttr?.galeria)) && childGaleria.length > 0) {
    if (JSON.stringify(parentAttr.galeria || []) !== JSON.stringify(childGaleria)) {
      parentAttr.galeria = childGaleria
      changed = true
    }
  }

  const obsChild = (childAttr?.obs ?? childAttr?.observacion ?? '').toString().trim()
  if (obsChild) {
    if ('obs' in parentAttr && String(parentAttr.obs ?? '') !== obsChild) {
      parentAttr.obs = obsChild
      changed = true
    }
    if ('observacion' in parentAttr && String(parentAttr.observacion ?? '') !== obsChild) {
      parentAttr.observacion = obsChild
      changed = true
    }
  }

  const isChildPhotoCapture = String(childAttr?.type || '').toLowerCase() === 'photocapture'
  if (!isChildPhotoCapture) {
    if (childAttr?.default !== undefined && String(childAttr.default).trim() !== '' && parentAttr?.default !== undefined && parentAttr.default !== childAttr.default) {
      parentAttr.default = childAttr.default
      changed = true
    }
    if (childAttr?.value !== undefined && String(childAttr.value).trim() !== '' && parentAttr?.value !== undefined && parentAttr.value !== childAttr.value) {
      parentAttr.value = childAttr.value
      changed = true
    }
    if (childAttr?.respuesta !== undefined && String(childAttr.respuesta).trim() !== '' && parentAttr?.respuesta !== undefined && parentAttr.respuesta !== childAttr.respuesta) {
      parentAttr.respuesta = childAttr.respuesta
      changed = true
    }
  }
  if (
    childAttr?.hora_llegada !== undefined &&
    String(childAttr?.hora_llegada || '').trim() &&
    parentAttr?.hora_llegada !== childAttr.hora_llegada
  ) {
    parentAttr.hora_llegada = childAttr.hora_llegada
    changed = true
  }

  return changed
}

function sincronizarEvidenciasBodyConexion({ parentBody, childBody }) {
  const ATS_SOURCE_LABELS = ['ATS', 'Foto del tecnico en el ATS', 'Foto del técnico en el ATS', 'Registro Fotográfico ATS', 'Registro Fotografico ATS']
  const CHARLA_SOURCE_LABELS = ['Charla', 'Registro Fotográfico Charla', 'Registro Fotografico Charla']
  const ALTURA_SOURCE_LABELS = [
    'A. Altura',
    'T. Altura',
    'Foto A. Altura',
    'Registro Fotográfico T. Altura',
    'Registro Fotografico T. Altura',
    'Registro fotográfico check list trabajos en altura',
    'Registro fotografico check list trabajos en altura'
  ]
  const LLEGADA_SOURCE_LABELS = ['Registro Fotográfico Llegada al Domicilio', 'Registro Fotografico Llegada al Domicilio']

  const ATS_TARGET_LABELS = ['ATS', 'Foto del tecnico en el ATS', 'Foto del técnico en el ATS', 'Registro Fotográfico ATS', 'Registro Fotografico ATS']
  const CHARLA_TARGET_LABELS = ['Charla', 'Registro Fotográfico Charla', 'Registro Fotografico Charla']
  const ALTURA_TARGET_LABELS = ['T. Altura', 'A. Altura', 'Registro Fotográfico T. Altura', 'Registro Fotografico T. Altura', 'Foto A. Altura']
  const LLEGADA_TARGET_LABELS = ['Registro Fotográfico Llegada al Domicilio', 'Registro Fotografico Llegada al Domicilio']

  const CHECK_ATS_LABELS = ['ATS']
  const CHECK_CHARLA_LABELS = ['Charla']
  const CHECK_ALTURA_LABELS = ['T. Altura', 'A. Altura']
  const HORA_LLEGADA_LABELS = ['Hora Llegada', 'Hora de Llegada', 'hora_llegada']
  const COMENTARIO_CHARLA_LABELS = ['Comentario Charla', 'Comentario de Charla', 'Observación Charla', 'Observacion Charla']
  const COMENTARIO_ATS_LABELS = ['Comentario ATS', 'Comentario de ATS', 'Observación ATS', 'Observacion ATS']

  const childAtsAttr = findBestAttrByLabels(childBody, new Set(ATS_SOURCE_LABELS.map(normalizeText)), { requireGaleria: true })
  const childCharlaAttr = findBestAttrByLabels(childBody, new Set(CHARLA_SOURCE_LABELS.map(normalizeText)), { requireGaleria: true })
  const childAlturaAttr = findBestAttrByLabels(childBody, new Set(ALTURA_SOURCE_LABELS.map(normalizeText)), { requireGaleria: true })
  const childLlegadaAttr = findAttrByLabels(childBody, new Set(LLEGADA_SOURCE_LABELS.map(normalizeText)))
  const childComentarioCharlaAttr = findAttrByLabels(childBody, new Set(COMENTARIO_CHARLA_LABELS.map(normalizeText)))
  const childComentarioAtsAttr = findAttrByLabels(childBody, new Set(COMENTARIO_ATS_LABELS.map(normalizeText)))

  if (!childAtsAttr && !childCharlaAttr && !childAlturaAttr && !childLlegadaAttr) {
    return false
  }

  const parentAtsAttr = findBestAttrByLabels(parentBody, new Set(ATS_TARGET_LABELS.map(normalizeText)), { requireGaleria: true })
  const parentCharlaAttr = findBestAttrByLabels(parentBody, new Set(CHARLA_TARGET_LABELS.map(normalizeText)), { requireGaleria: true })
  const parentAlturaAttr = findBestAttrByLabels(parentBody, new Set(ALTURA_TARGET_LABELS.map(normalizeText)), { requireGaleria: true })
  const parentLlegadaAttr = findAttrByLabels(parentBody, new Set(LLEGADA_TARGET_LABELS.map(normalizeText)))
  const parentCheckAts = findAttrByLabels(parentBody, new Set(CHECK_ATS_LABELS.map(normalizeText)))
  const parentCheckCharla = findAttrByLabels(parentBody, new Set(CHECK_CHARLA_LABELS.map(normalizeText)))
  const parentCheckAltura = findAttrByLabels(parentBody, new Set(CHECK_ALTURA_LABELS.map(normalizeText)))
  const parentHoraLlegada = findAttrByLabels(parentBody, new Set(HORA_LLEGADA_LABELS.map(normalizeText)))
  const parentComentarioCharlaAttr = findAttrByLabels(parentBody, new Set(COMENTARIO_CHARLA_LABELS.map(normalizeText)))
  const parentComentarioAtsAttr = findAttrByLabels(parentBody, new Set(COMENTARIO_ATS_LABELS.map(normalizeText)))

  let updated = false

  if (syncEvidenciaAttr(parentAtsAttr, childAtsAttr)) updated = true
  if (syncEvidenciaAttr(parentCharlaAttr, childCharlaAttr)) updated = true
  if (syncEvidenciaAttr(parentAlturaAttr, childAlturaAttr)) updated = true
  if (syncEvidenciaAttr(parentLlegadaAttr, childLlegadaAttr)) updated = true

  const setSiIfHasPhotos = (childAttr, parentCheckAttr) => {
    if (!childAttr || !parentCheckAttr) return false
    if (Array.isArray(childAttr?.galeria) && childAttr.galeria.length > 0) {
      return setAttrSi(parentCheckAttr)
    }
    return false
  }

  if (setSiIfHasPhotos(childAtsAttr, parentCheckAts)) updated = true
  if (setSiIfHasPhotos(childCharlaAttr, parentCheckCharla)) updated = true
  if (setSiIfHasPhotos(childAlturaAttr, parentCheckAltura)) updated = true

  const comentarioCharla = String(
    childCharlaAttr?.obs ??
    childCharlaAttr?.observacion ??
    getAttrRawValue(childComentarioCharlaAttr) ??
    ''
  ).trim()
  const comentarioAts = String(
    childAtsAttr?.obs ??
    childAtsAttr?.observacion ??
    getAttrRawValue(childComentarioAtsAttr) ??
    ''
  ).trim()

  if (comentarioCharla) {
    if (parentCharlaAttr && setAttrTextValue(parentCharlaAttr, comentarioCharla)) updated = true
    if (parentComentarioCharlaAttr && setAttrTextValue(parentComentarioCharlaAttr, comentarioCharla)) updated = true
  }
  if (comentarioAts) {
    if (parentAtsAttr && setAttrTextValue(parentAtsAttr, comentarioAts)) updated = true
    if (parentComentarioAtsAttr && setAttrTextValue(parentComentarioAtsAttr, comentarioAts)) updated = true
  }

  const horaLlegada = String(childLlegadaAttr?.hora_llegada || '').trim()
  if (horaLlegada && parentHoraLlegada) {
    const horaNormalizada = normalizeHoraLlegadaForDatetime(horaLlegada, surveyDetailStore.surveyDetail?.[0])
    if (parentHoraLlegada.hora_llegada !== undefined && parentHoraLlegada.hora_llegada !== horaLlegada) {
      parentHoraLlegada.hora_llegada = horaLlegada
      updated = true
    }
    if (parentHoraLlegada.default !== undefined && parentHoraLlegada.default !== horaNormalizada) {
      parentHoraLlegada.default = horaNormalizada
      updated = true
    }
    if (parentHoraLlegada.value !== undefined && parentHoraLlegada.value !== horaNormalizada) {
      parentHoraLlegada.value = horaNormalizada
      updated = true
    }
    if (parentHoraLlegada.respuesta !== undefined && parentHoraLlegada.respuesta !== horaNormalizada) {
      parentHoraLlegada.respuesta = horaNormalizada
      updated = true
    }
  }

  return updated
}

async function sincronizarConexionTemplate110DesdeHijoAlAbrir() {
  const surveyActual = surveyDetailStore.surveyDetail?.[0]
  if (!surveyActual) return
  if (!isConexionSurvey(surveyActual)) return
  if (Number(surveyActual?.id_survey_padre || 0) > 0) return // solo cuando abrimos el padre
  if (!navigator.onLine) return

  const parentId = Number(surveyActual?.id_survey || 0)
  if (parentId <= 0) return

  const childDetail = await obtenerHijoConexionDetalleDesdePadre(parentId, surveyActual)
  if (!childDetail) return

  const childBody = parseBodyExecSafe(childDetail?.body_exec)
  const evidenciaHijo = extractConexionEvidenciaFromBody(childBody)
  if (!hasAnyChildEvidencia(evidenciaHijo)) {
    return
  }
  childEvidenciaByParent.value = {
    ...childEvidenciaByParent.value,
    [parentId]: evidenciaHijo
  }

  const parentBody = parseBodyExecSafe(surveyActual?.body_exec)
  const updatedSoloAts = sincronizarSoloATSPrueba({ parentBody, childBody })
  const updated = sincronizarEvidenciasBodyConexion({ parentBody, childBody })
  if (!updated && !updatedSoloAts) return

  const estadoPrevio = String(surveyActual?.estado_srv || 'Asignado').trim()
  surveyActual.body_exec = parentBody
  const estadoParentSync = resolveEstadoSrvForSave(surveyActual)
  if (estadoPrevio !== estadoParentSync) {
    registrarHistorialEstadoEnBodyExec(parentBody, {
      estadoAnterior: estadoPrevio,
      estadoNuevo: estadoParentSync,
      origen: 'Sincronización Evidencia Técnico (PWA)',
      detalle: 'Actualización automática al sincronizar evidencia del técnico'
    })
  }
  surveyActual.estado_srv = estadoParentSync

  const payload = {
    estado_srv: estadoParentSync,
    body_exec: JSON.stringify(stripBase64FromBodyExec(parentBody)),
    fecha_real_ini: surveyActual?.fecha_real_ini || DateTime.now().setZone('America/Santiago').toFormat('yyyy-LL-dd HH:mm:ss'),
    fecha_ejec_fin: surveyActual?.fecha_ejec_fin ?? null,
    latitud: surveyActual?.latitud ?? null,
    longitud: surveyActual?.longitud ?? null
  }
  await apiAxios.put(`/survey/${parentId}`, payload)
}

async function sincronizarFotosConexionEnPadreAlGuardar({ survey, id_survey, offlineQueued = false }) {
  if (!isConexionSurvey(survey)) return
  if (offlineQueued || !navigator.onLine) return

  const parentId = await obtenerParentIdSurvey(survey, id_survey)
  if (parentId <= 0) return // no es hijo

  const childBody = parseBodyExecSafe(survey?.body_exec)

  try {
    const { data } = await apiAxios.get('/servicio/leanglobal/procesosSurveyDetail', {
      params: { id_survey: parentId }
    })
    const parentDetail = Array.isArray(data) ? data[0] : (data && typeof data === 'object' ? data : null)
    if (!parentDetail) return

    const parentBody = parseBodyExecSafe(parentDetail?.body_exec)
    const updated = sincronizarEvidenciasBodyConexion({ parentBody, childBody })

    if (!updated) return
    const estadoPrevioPadre = String(parentDetail?.estado_srv || 'Asignado').trim()
    const parentSurveySync = { ...parentDetail, body_exec: parentBody }
    const estadoParentSync = resolveEstadoSrvForSave(parentSurveySync)
    registrarHistorialEstadoEnBodyExec(parentBody, {
      estadoAnterior: estadoPrevioPadre,
      estadoNuevo: estadoParentSync,
      origen: 'App Técnico (PWA)',
      detalle: estadoPrevioPadre !== estadoParentSync
        ? `Inicio de ejecución técnica en terreno (${estadoPrevioPadre} -> ${estadoParentSync})`
        : 'Actualización de evidencia técnica en terreno'
    })

    const parentPayload = {
      estado_srv: estadoParentSync,
      body_exec: JSON.stringify(stripBase64FromBodyExec(parentBody)),
      fecha_real_ini: parentDetail?.fecha_real_ini || DateTime.now().setZone('America/Santiago').toFormat('yyyy-LL-dd HH:mm:ss'),
      fecha_ejec_fin: parentDetail?.fecha_ejec_fin ?? null,
      latitud: parentDetail?.latitud ?? null,
      longitud: parentDetail?.longitud ?? null
    }

    await apiAxios.put(`/survey/${parentId}`, parentPayload)
    console.log('[BHP] Evidencias ATS/Charla/A. Altura y hora_llegada sincronizadas en survey padre:', parentId)
  } catch (error) {
    console.warn('[BHP] No se pudo sincronizar fotos al survey padre:', error?.response?.data || error?.message)
  }
}

async function enviarCorreoResponsableGestionAlGuardar({ survey, id_survey, offlineQueued = false }) {
  if (Number(survey?.id_template) !== TEMPLATE_ID_RESPONSABLE_GESTION) return

  const email = getResponsableGestionEmailFromSurvey(survey)
  if (!email) return

  if (!isValidEmail(email)) {
    console.warn('[BHP] Nombre Responsable de Gestión no es un correo válido:', email)
    return
  }

  // Si el guardado quedó en cola offline, no intentamos notificar todavía.
  if (offlineQueued || !navigator.onLine) {
    console.log('[BHP] Correo Responsable de Gestión omitido por modo offline/cola:', email)
    return
  }

  try {
    await apiAxios.post('/servicio/leanglobal/notificar-responsable-gestion', {
      id_survey,
      id_template: survey?.id_template,
      email_responsable_gestion: email,
      nombre_responsable_gestion: email
    })
    console.log('[BHP] Correo Responsable de Gestión enviado a:', email)
  } catch (error) {
    // No bloquea guardado/flujo; endpoint se implementará en lean-services.
    console.warn('[BHP] No se pudo enviar correo Responsable de Gestión:', error?.response?.data || error?.message)
  }
}

function stripBase64FromBodyExec(body) {
  const cloned = JSON.parse(JSON.stringify(body))

  const walk = (node) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) return node.forEach(walk)

    // Si hay galerías: borra base64
    if (Array.isArray(node.galeria)) {
      node.galeria = node.galeria.map(f => ({
        base64: '',                  // ✅ fuera
        url: f?.url || '',
        nombre: f?.nombre || ''
      }))
    }

    // Por si viene base64 suelto
    if (typeof node.base64 === 'string' && node.base64.startsWith('data:image')) {
      node.base64 = ''              // ✅ fuera
    }

    Object.values(node).forEach(walk)
  }

  walk(cloned)
  return cloned
}

async function putSurvey(id_survey) {
  const coordenadas = obtenerCoordenadas(surveyDetailStore.surveyDetail[0])
  const survey = surveyDetailStore.surveyDetail[0]
  const estadoPrevio = String(survey?.estado_srv || censoHeaderSnapshot.value?.estado || 'Asignado').trim()
  const estadoSrv = resolveEstadoSrvForSave(survey)
  survey.estado_srv = estadoSrv
  const bodyExecToSave = deepClone(surveyDetailStore.surveyDetail[0].body_exec || {})
  const estadoNorm = normalizeText(estadoSrv)
  if (isConexionSurvey(survey)) {
    const esHijo = Number(survey?.id_survey_padre || 0) > 0
    registrarHistorialEstadoEnBodyExec(bodyExecToSave, {
      estadoAnterior: estadoPrevio,
      estadoNuevo: estadoSrv,
      origen: esHijo ? 'App Técnico (PWA)' : 'App Supervisor (PWA)',
      detalle: estadoPrevio !== estadoSrv
        ? `Cambio de estado en PWA (${estadoPrevio} -> ${estadoSrv})`
        : (esHijo ? 'Guardado de avance técnico en PWA' : 'Guardado de datos de supervisión en PWA')
    })
    surveyDetailStore.surveyDetail[0].body_exec = bodyExecToSave
  }
  if (isConexionSurvey(survey) && estadoNorm.includes('levantamiento') && estadoNorm.includes('reclamo')) {
    integrarOrdenEnBodyExecParaReclamo(bodyExecToSave, getOrdenAsignacionActual(survey))
  }
  const bodyLimpio = stripBase64FromBodyExec(bodyExecToSave)

  console.log(id_survey)
  console.log(JSON.stringify(surveyDetailStore.surveyDetail[0].body_exec))

  const mantenerFechaIniNula =
    isConexionSurvey(survey) &&
    Number(survey?.id_survey_padre || 0) === 0 &&
    estadoSrv === 'Asignado' &&
    !survey?.fecha_real_ini

  const payload = {
    estado_srv: estadoSrv,
    body_exec: JSON.stringify(bodyLimpio),
    fecha_real_ini: mantenerFechaIniNula
      ? null
      : (
          survey?.fecha_real_ini ||
          DateTime.now()
            .setZone('America/Santiago')
            .toFormat('yyyy-LL-dd HH:mm:ss')
        ),
    fecha_ejec_fin: null,
    latitud: coordenadas?.lat ?? null,
    longitud: coordenadas?.lng ?? null
  }

  // 👉 Solo queremos nivel 3 OFFLINE para INSPECCIONES, no PPD
  const esPPD = isPPDTemplate(survey)

  try {
    if (esPPD) {
      // 🔸 PPD: siempre ONLINE (sin cola)
      const response = await apiAxios.put(
        `/survey/${id_survey}`,
        payload
      )
      console.log('Survey PPD actualizado correctamente:', response.data)
      await sincronizarFotosConexionEnPadreAlGuardar({
        survey,
        id_survey,
        offlineQueued: false
      })
      await enviarCorreoResponsableGestionAlGuardar({
        survey,
        id_survey,
        offlineQueued: false
      })
      return {
        ok: true,
        offlineQueued: false,
        data: response.data
      }
    } else {
      // 🟢 INSPECCIÓN: usa cola offline (nivel 3)
      const resp = await enviarOACola(
        {
          method: 'put',
          url: `/survey/${id_survey}`,
          data: payload
        },
        {
          tipo: 'GUARDAR_EJECUCION',
          id_survey
        }
      )

      const offlineQueued = !!resp?.data?.offlineQueued
      console.log(
        'Protocolo inspección actualizado (offlineQueued =',
        offlineQueued,
        '):',
        resp.data
      )
      await enviarCorreoResponsableGestionAlGuardar({
        survey,
        id_survey,
        offlineQueued
      })
      await sincronizarFotosConexionEnPadreAlGuardar({
        survey,
        id_survey,
        offlineQueued
      })

      return {
        ok: true,
        offlineQueued,
        data: resp.data
      }
    }
  } catch (error) {
    console.error('Error al actualizar protocolo:', error)
    return {
      ok: false,
      error
    }
  }
}

const local = ref({ lat: null, lng: null });

function confirmarTerminarSurvey() {
  dialogConfirmarTerminar.value = true;
}

function handleResultadoAceptar() {
  dialogResultado.value = false;
}

// 3) MODIFICADO: validar antes de terminar
async function handleTerminarSurvey() {
  // si faltan fotos, NO seguimos
  if (!validarFotosRequeridas()) {
    return
  }

  if (!validarMatrizCheckRequerida()) {
    return
  }

  // ⚠️ IMPORTANTE: pasar a flujo / exportar SOLO ONLINE
  if (!navigator.onLine) {
    dialogConfirmarTerminar.value = false
    alert('Para pasar la Inspección a Flujo de Aprobación necesitas conexión a internet. Puedes guardar los cambios offline con el botón "Guardar".')
    return
  }

  dialogConfirmarTerminar.value = false
  dialogLoading.value = true

  try {
    const current = surveyDetailStore.surveyDetail[0]

    // 1) Guardar body_exec en estado "Ejecución" (usa cola, pero en este caso hay internet)
    const result = await putSurvey(current.id_survey)
    if (!result || result.ok === false) {
      dialogLoading.value = false
      alert('Error al guardar antes de pasar a flujo.')
      return
    }

    // 2) Terminar y pasar a VERIFICACION + exportar (composable)
    await terminarSurveyYExportar(current.id_survey)

    // 3) Abrir modal de firma in-situ FES
    const abrioFirma = await cargarYMostrarFirmaInSitu(current.id_survey)
    dialogLoading.value = false

    if (!abrioFirma) {
      // Fallback a ruta de firmas con auto-open
      router.push({
        path: '/firmas',
        query: { id_survey: current.id_survey }
      })
    }
  } catch (error) {
    dialogLoading.value = false
    console.error('Error al terminar survey:', error)
    alert('Error al pasar a flujo de aprobación.')
  }
}

async function cargarYMostrarFirmaInSitu(idSurvey) {
  try {
    const [respFlujos, respDetalles] = await Promise.all([
      apiAxios.get('/servicio/leanglobal/flujosAprobacion?fecha_desde=&fecha_hasta=&ts.id_empresa_cliente=&ts.id_proyecto='),
      apiAxios.get('/servicio/leanglobal/flujosAprobacionSteps')
    ])

    const flujosData = respFlujos.data?.datos || []
    const detallesData = Array.isArray(respDetalles.data) ? respDetalles.data : []

    const sid = Number(idSurvey)
    const flujo = flujosData.find(f => Number(f.id_survey) === sid) || null
    const steps = detallesData.filter(d => (flujo && d.id_flow === flujo.id_flow) || Number(d.id_survey) === sid)

    if (flujo && steps.length) {
      const detalle = {
        ...flujo,
        detalles_flujo: [...steps].sort((a, b) => Number(a?.flow_tmpl_step_orden ?? 0) - Number(b?.flow_tmpl_step_orden ?? 0)),
        detalles: steps
      }

      const step = steps[0]
      const docName = step.name_doc_interno_in || step.name_doc_interno_out || null
      const API_BASE_URL = apiAxios.defaults.baseURL || process.env.VUE_APP_API_BASE_URL || ''
      const pdfUrl = docName ? `${API_BASE_URL}/archivo/terracon/${docName}` : ''

      pdfUrlFirma.value = pdfUrl
      detalleCrearFirma.value = detalle
      dialogFirma.value = true
      return true
    }
  } catch (err) {
    console.error('Error cargando flujo para firma in-situ:', err)
  }
  return false
}

function onFirmadoInSitu() {
  dialogFirma.value = false
  router.push({ path: '/censo' })
}

async function putSurveyFechaEjecFin(id_survey) {
  await putSurvey(surveyDetailStore.surveyDetail[0].id_survey);
  const formData = new FormData();
  await obtenerUbicacion();

  const localCL = DateTime
    .fromISO(DateTime.now().toISO())           // o desde tu valor
    .setZone('America/Santiago')
    .toSQL({ includeOffset: false })

  formData.append('estado_srv', 'VERIFICACION');
  formData.append('body_exec', normalizeBodyExec(surveyDetailStore.surveyDetail[0].body_exec));
  formData.append('fecha_real_ini', surveyDetailStore.surveyDetail[0].fecha_plan_ini || DateTime.now().setZone('America/Santiago').toISO());
  //formData.append('fecha_ejec_fin', DateTime.now().setZone('America/Santiago').toISO());
  formData.append('fecha_ejec_fin', localCL)
  formData.append('latitud', local.value.lat || '');
  formData.append('longitud', local.value.lng || '');

  console.log('FD:', Array.from(formData.entries()));

  try {
    const response = await apiAxios.put(`/survey/UpdFechaEjecFin/${id_survey}`, formData);

    await exportarInspeccion(id_survey);
    console.log('Survey actualizado correctamente:', response.data);
  } catch (error) {
    console.error('Error al actualizar survey:', error);
  }

}

/*async function putSurveyFechaEjecFin(id_survey) {
  const formData = new FormData();

  //const coordenadas = obtenerCoordenadas(surveyDetailStore.surveyDetail[0]);

  await obtenerUbicacion()

  console.log("id_survey", id_survey);
  //console.log(JSON.stringify(surveyDetailStore.surveyDetail[0].body_exec));
  console.log("surveyDetailStore", surveyDetailStore.surveyDetail[0]);

  formData.append('estado_srv', 'VERIFICACION');
  formData.append('body_exec', JSON.stringify(surveyDetailStore.surveyDetail[0].body_exec));
  formData.append('fecha_real_ini', surveyDetailStore.surveyDetail[0].fecha_plan_ini ?? DateTime.now().setZone('America/Santiago').toFormat("yyyy-MM-dd'T'HH:mm:ss"));
  formData.append('fecha_ejec_fin', DateTime.now().setZone('America/Santiago').toFormat("yyyy-MM-dd'T'HH:mm:ss"));
  // Si coordenadas existen, usa lat/lng, si no, manda null o vacío
  formData.append('latitud', local.value.lat ?? '');
  formData.append('longitud', local.value.lng ?? '');
  for (let pair of formData.entries()) {
    console.log(pair[0]+ ': ' + pair[1]);
  }

  try {
    const response = await apiAxios.put(/survey/${id_survey}, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    await exportarInspeccion(id_survey);
    console.log('Survey actualizado correctamente:', response.data);
  } catch (error) {
    console.error('Error al actualizar survey:', error);
  }

}*/


async function obtenerUbicacion() {
  return new Promise((resolve, reject) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          local.value.lat = pos.coords.latitude;
          local.value.lng = pos.coords.longitude;
          console.log('✅ Coordenadas obtenidas:', local.value);
          resolve();
        },
        (err) => {
          console.error('❌ Error al obtener ubicación:', err.message);
          // puedes poner valores por defecto o null
          local.value.lat = '';
          local.value.lng = '';
          resolve();  // resolvemos igual para que el flujo siga
        }
      )
    } else {
      console.warn('⚠️ Geolocalización no soportada en este navegador.');
      local.value.lat = '';
      local.value.lng = '';
      resolve();
    }
  });
}

const exportarInspeccion = async (idInspeccion) => {
  const formData = new FormData()
  //formData.append('archivo', file)
  formData.append('idInspeccion', idInspeccion);
  formData.append('tipo_doc', 'DOCUMENTO')
  formData.append('mimetype', 'application/pdf');
  formData.append('name_doc_orig', '')
  formData.append('name_doc_interno', '')
  formData.append('path_doc', '/u05/LeanDocs/terracon/')
  formData.append('id_user', userDetailStore.userDetail.id_user)
  formData.append('estado', '1')
  try {
    const response = await apiAxios.post(
      `/exportar/generar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
    );

    console.log('✅ Exportación exitosa:', response.data);
    // Podrías mostrar al usuario:
    //alert(`PDF generado: ${response.data.archivo}`);
  } catch (error) {
    console.error('❌ Error al exportar:', error.response?.data || error.message);
    alert('Error al exportar');
  }
};

function obtenerCoordenadas(survey) {
  const segmentos = getSegmentos(survey);
  for (const segmento of segmentos) {
    const attrGeo = (segmento.attributes || []).find(attr => attr.type === 'geoLocation');
    if (attrGeo && attrGeo.default && attrGeo.default.lat && attrGeo.default.lng) {
      return {
        lat: attrGeo.default.lat,
        lng: attrGeo.default.lng
      };
    }
  }
  return null; // No se encontró geoLocation
}

function validarCampos() {
  errores.value = {}; // limpiar errores
  let esValido = true;

  surveyDetailStore.surveyDetail.forEach((survey, idxSurvey) => {
    const segmentos = getSegmentos(survey);

    segmentos.forEach((segmento, idxSegmento) => {
      const attrs = Array.isArray(segmento.attributes) ? segmento.attributes : [];
      const hasMatrizCheckSegment = attrs.some((a) => a?.type === 'matrizCheck');

      segmento.attributes?.forEach((attr, idxAttr) => {
        if (hasMatrizCheckSegment && attr.type !== 'matrizCheck') return;
        if (attr.type !== 'matrizCheck' && attr.nullable !== false) return;

        let valor = true;

        switch (attr.type) {
          case 'textField':
          case 'textArea':
          case 'datePicker':
          case 'dateHourPicker':
            valor = attr.default !== null && attr.default !== undefined && attr.default !== '';
            break;

          case 'comboBox':
            valor =
              attr.values?.selected !== null &&
              attr.values?.selected !== undefined &&
              attr.values?.selected !== '';
            break;

          case 'geoLocation':
            valor =
              attr.default?.lat !== null &&
              attr.default?.lng !== null &&
              attr.default?.lat !== undefined &&
              attr.default?.lng !== undefined;
            break;

          case 'photoCapture':
            valor =
              Array.isArray(attr.galeria) &&
              attr.galeria.length >= (attr.obligatorioFotos || 1);
            break;

          case 'fileUpload':
            valor =
              Array.isArray(attr.archivos) &&
              attr.archivos.length > 0;
            break;

          case 'ingresoZanja':
            valor = Array.isArray(attr.body) && attr.body.length > 0 && attr.body.every((row) =>
              (row?.referenciaUbicacion ?? '').toString().trim() !== ''
            );
            break;

          case 'chequeoExtensionElectrica': {
            const blocks = Array.isArray(attr.body) ? attr.body : [];
            const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
            const normalizeDay = (raw) => {
              if (raw === true) return 'bueno';
              const value = (raw ?? '').toString().trim().toLowerCase();
              if (value === 'b') return 'bueno';
              if (value === 'm') return 'malo';
              if (value === 'na') return 'n/a';
              return value;
            };
            valor = blocks.length > 0 && blocks.every((b) => {
              if (!b?.numero) return false;
              const items = Array.isArray(b?.items) ? b.items : [];
              return items.length > 0 && items.every((item) => {
                const values = dayKeys
                  .map((k) => normalizeDay(item?.days?.[k]))
                  .filter((value) => ['bueno', 'malo', 'n/a'].includes(value));
                if (values.length === 0) return false;
                if (values.some((value) => value === 'malo' || value === 'n/a')) {
                  return (item?.observacion ?? item?.obs ?? '').toString().trim() !== '';
                }
                return true;
              });
            });
            break;
          }

          case 'checkMonofasicoTrifasico': {
            const rows = Array.isArray(attr.body) ? attr.body : [];
            const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
            const numeroInterno = (attr?.numeroInterno ?? '').toString().trim();
            const normalizeDay = (raw) => {
              if (raw === true) return 'cumple';
              const value = (raw ?? '').toString().trim().toLowerCase();
              if (value === 'si' || value === 'c') return 'cumple';
              if (value === 'no' || value === 'nc' || value === 'no cumple') return 'no_cumple';
              if (value === 'na') return 'n/a';
              return value;
            };
            valor = numeroInterno !== '' && rows.length > 0 && rows.every((row) => {
              const values = dayKeys
                .map((k) => normalizeDay(row?.days?.[k]))
                .filter((value) => ['cumple', 'no_cumple', 'n/a'].includes(value));
              if (values.length === 0) return false;
              if (values.some((value) => value === 'no_cumple') && (row?.fecha_reparacion ?? '').toString().trim() === '') {
                return false;
              }
              if (values.some((value) => value === 'no_cumple' || value === 'n/a')) {
                return (row?.observaciones ?? '').toString().trim() !== '';
              }
              return true;
            });
            break;
          }

          case 'vibropison': {
            const rows = Array.isArray(attr.body) ? attr.body : [];
            const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
            const normalizeDay = (raw) => {
              if (raw === true) return 'bueno';
              const value = (raw ?? '').toString().trim().toLowerCase();
              if (value === 'b') return 'bueno';
              if (value === 'm') return 'malo';
              if (value === 'na') return 'n/a';
              return value;
            };
            const hasData = rows.length > 0 && rows.every((row) => {
              const values = dayKeys
                .map((k) => normalizeDay(row?.days?.[k]))
                .filter((value) => ['bueno', 'malo', 'n/a'].includes(value));
              if (values.length === 0) return false;
              if (values.some((value) => value === 'malo' || value === 'n/a')) {
                return (row?.observacion ?? '').toString().trim() !== '';
              }
              return true;
            });
            const estado = (attr?.estado ?? '').toString().trim().toLowerCase();
            valor = hasData && (estado === 'aprobada' || estado === 'reprobada');
            break;
          }

          case 'chequeoSeguridadBetonera': {
            const rows = Array.isArray(attr.body) ? attr.body : [];
            const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
            const hasData = rows.length > 0 && rows.some((row) => {
              const hasDay = dayKeys.some((k) => Boolean(row?.days?.[k]));
              const hasObs = (row?.observacion ?? '').toString().trim() !== '';
              return hasDay || hasObs;
            });
            const estado = (attr?.estado ?? '').toString().trim().toLowerCase();
            valor = hasData && (estado === 'aprobada' || estado === 'reprobada');
            break;
          }

          case 'checkeoMartilloDemoledor': {
            const rows = Array.isArray(attr.body) ? attr.body : [];
            const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
            const hasData = rows.length > 0 && rows.some((row) => {
              const hasDay = dayKeys.some((k) => Boolean(row?.days?.[k]));
              const hasObs = (row?.observacion ?? '').toString().trim() !== '';
              return hasDay || hasObs;
            });
            const estado = (attr?.estado ?? '').toString().trim().toLowerCase();
            valor = hasData && (estado === 'aprobada' || estado === 'reprobada');
            break;
          }

          case 'checkEquiposIluminacion': {
            const rows = (Array.isArray(attr.body) ? attr.body : [])
              .filter((row) => row?.kind !== 'group');
            const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
            valor = rows.length > 0 && rows.some((row) => {
              const hasDay = dayKeys.some((k) => Boolean(row?.days?.[k]));
              const hasObs = dayKeys.some((k) => ((row?.obsByDay?.[k] ?? row?.obs ?? '').toString().trim() !== ''));
              return hasDay || hasObs;
            });
            break;
          }

          case 'checkDispensadorAguaPotable': {
            const rows = Array.isArray(attr.body) ? attr.body : [];
            const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
            const activeRows = rows.filter((row) => dayKeys.some((k) => Boolean(row?.days?.[k])));
            const hasData = activeRows.length > 0;
            const perRowComplete = activeRows.every((row) => {
              const hasResponsable = (row?.responsable ?? '').toString().trim() !== '' || !!row?.responsableId;
              const hasFecha = (row?.fecha ?? '').toString().trim() !== '';
              return hasResponsable && hasFecha;
            });
            valor = hasData && perRowComplete;
            break;
          }

          case 'checkListHerramientasManuales':
          case 'checklistHerramientasManuales':
          case 'CHECK LIST HERRAMIENTAS MANUALES': {
            const rows = (Array.isArray(attr.body) ? attr.body : [])
              .filter((row) => row?.kind === 'item');
            const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
            const activeRows = rows.filter((row) => dayKeys.some((k) => Boolean(row?.days?.[k])));
            valor = activeRows.length > 0 && activeRows.every((row) => {
              const estado = (row?.estado ?? '').toString().trim().toLowerCase();
              const hasObs = (row?.observacion ?? '').toString().trim() !== '';
              return estado !== '' && (estado !== 'con anomalia' || hasObs);
            });
            break;
          }

          case 'atsToggles':
          case 'atsBloquesToggle':
          case 'ATS BLOQUES TOGGLE': {
            const blocks = Array.isArray(attr.blocks) ? attr.blocks : [];
            valor = blocks.length > 0 && blocks.every((block) => {
              const items = Array.isArray(block?.items) ? block.items : [];
              return items.some((item) => Boolean(item?.tick));
            });
            break;
          }

          case 'tarea':
          case 'tareaAts':
          case 'TAREA ATS': {
            const rows = Array.isArray(attr.body) ? attr.body : [];
            valor = rows.length > 0 && rows.every((row) => {
              const tarea = (row?.tareaEtapa ?? '').toString().trim();
              const peligros = Array.isArray(row?.peligros) ? row.peligros : [];
              const hasPairInNested = peligros.some((p) => {
                const peligroTxt = (p?.peligro ?? '').toString().trim();
                const riesgos = Array.isArray(p?.riesgos) ? p.riesgos : [];
                const hasRiesgo = riesgos.some((r) => (r?.riesgo ?? '').toString().trim() !== '');
                return peligroTxt !== '' && hasRiesgo;
              });
              const peligro = (row?.peligro ?? '').toString().trim();
              const riesgo = (row?.riesgo ?? '').toString().trim();
              const hasLegacyPair = peligro !== '' && riesgo !== '';
              return tarea !== '' && (hasPairInNested || hasLegacyPair);
            });
            break;
          }

          case 'listaInspeccionCamion':
          case 'LISTA INSPECCION CAMION': {
            const rows = (Array.isArray(attr.body) ? attr.body : [])
              .filter((row) => row?.kind === 'item');
            const weekKeys = ['s1', 's2', 's3', 's4'];
            const hasChecks = rows.length > 0 && rows.some((row) =>
              weekKeys.some((k) => ['si', 'no', 'na'].includes((row?.weeks?.[k] ?? '').toString().trim().toLowerCase()))
            );
            const docLabels = ['Licencia Conducir', 'Revision Tecnica', 'Seguro Obligatorio', 'Control de Gases', 'Permiso de Circulacion'];
            const docsConCheck = rows.filter((row) =>
              docLabels.includes((row?.label ?? '').toString()) &&
              weekKeys.some((k) => ['si', 'no', 'na'].includes((row?.weeks?.[k] ?? '').toString().trim().toLowerCase()))
            );
            const docsOk = docsConCheck.every((row) => (row?.fechaVigencia ?? '').toString().trim() !== '');

            const resumen = Array.isArray(attr.resumenSemanal) ? attr.resumenSemanal : [];
            const hasResumen = resumen.some((r) => {
              const hasObs = (r?.observacion ?? '').toString().trim() !== '';
              const hasAccion = (r?.accionResponsable ?? '').toString().trim() !== '';
              const hasFecha = (r?.fecha ?? '').toString().trim() !== '';
              return hasObs || hasAccion || hasFecha;
            });

            valor = (hasChecks && docsOk) || hasResumen;
            break;
          }

          case 'checkListTecles':
          case 'checkListTecle':
          case 'CHECK LIST TECLES': {
            const items = Array.isArray(attr.checkBoby) ? attr.checkBoby : [];
            valor = items.every((item) => {
              if (item?.nullable === true) return true;
              const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
              const days = item?.days || {};
              const values = dayKeys.map((key) => {
                const raw = days?.[key];
                if (raw === true) return 'si';
                const value = (raw ?? '').toString().trim().toLowerCase();
                return value === 'na' ? 'n/a' : value;
              }).filter((value) => ['si', 'no', 'n/a'].includes(value));

              if (values.length === 0) return false;
              if (values.some((value) => value === 'no' || value === 'n/a')) {
                return (item?.obs ?? '').toString().trim() !== '';
              }
              return true;
            });
            break;
          }

          case 'matrizCheck': {
            valor = isMatrizCheckComplete(attr);
            break;
          }

          case 'checkExtintores': {
            valor = isCheckExtintoresComplete(attr);
            break;
          }

          case 'checkEpp':
          case 'checkEPP':
          case 'inspeccionEpp':
          case 'inspeccionEPP': {
            valor = isCheckEppComplete(attr);
            break;
          }

          default:
            valor = true;
        }

        if (!valor) {
          esValido = false;
          // Guardamos el error en una estructura para saber dónde está
          if (!errores.value[`survey-${idxSurvey}`]) {
            errores.value[`survey-${idxSurvey}`] = [];
          }
          errores.value[`survey-${idxSurvey}`].push({
            segmento: idxSegmento,
            atributo: idxAttr,
            label: attr.label,
            tipo: attr.type
          });
        }
      });
    });
  });

  console.log('Errores de validación:', errores.value);
  return esValido;
}

function segmentosCompletos() {

  //console.log("segmentosCompletos");
  surveyDetailStore.surveyDetail.forEach((survey, idxSurvey) => {
    const segmentos = getSegmentos(survey);
    console.log("segmentos", segmentos);
    segmentos.forEach((segmento, idxSegmento) => {
      const attrs = Array.isArray(segmento.attributes) ? segmento.attributes : [];
      const checkEppAttrs = attrs.filter((a) => ['checkEpp', 'checkEPP', 'inspeccionEpp', 'inspeccionEPP'].includes(a?.type));
      if (checkEppAttrs.length > 0) {
        segmento.touch = checkEppAttrs.every((a) => isCheckEppComplete(a));
        console.log("segmento.touch", segmento.touch)
        return;
      }

      const checkExtintoresAttrs = attrs.filter((a) => a?.type === 'checkExtintores');
      if (checkExtintoresAttrs.length > 0) {
        segmento.touch = checkExtintoresAttrs.every((a) => isCheckExtintoresComplete(a));
        console.log("segmento.touch", segmento.touch)
        return;
      }

      const matrizCheckAttrs = attrs.filter((a) => a?.type === 'matrizCheck');
      if (matrizCheckAttrs.length > 0) {
        segmento.touch = matrizCheckAttrs.every((a) => isMatrizCheckComplete(a));
        console.log("segmento.touch", segmento.touch)
        return;
      }

      segmento.attributes?.forEach((attr, idxAttr) => {
        if (attr.nullable == true && attr.type !== 'matrizCheck') return;
        console.log("segmento.type", attr.type);
        if (['textField', 'datePicker', 'dateHourPicker', 'textArea'].includes(attr.type)) {
          if (attr.default != '') {
            segmento.touch = true;
            console.log("segmento.touch", segmento.touch)
          }
          else {
            segmento.touch = false;
            console.log("segmento.touch", segmento.touch)
          }
        }
        if (['checkList'].includes(attr.type)) {
          console.log(attr.checkBoby)
          attr.checkBoby.forEach((check) => {
            if (check.nullable == true) return;
            if (check.default != '') {
              segmento.touch = true;
              console.log("segmento.touch", segmento.touch)
            }
            else {
              segmento.touch = false;
              console.log("segmento.touch", segmento.touch)
            }
          })
        }

        if (['checkListTecles', 'checkListTecle', 'CHECK LIST TECLES'].includes(attr.type)) {
          const items = Array.isArray(attr.checkBoby) ? attr.checkBoby : [];
          const completo = items.every((check) => {
            if (check?.nullable === true) return true;
            const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
            const days = check?.days || {};
            const values = dayKeys.map((key) => {
              const raw = days?.[key];
              if (raw === true) return 'si';
              const value = (raw ?? '').toString().trim().toLowerCase();
              return value === 'na' ? 'n/a' : value;
            }).filter((value) => ['si', 'no', 'n/a'].includes(value));

            if (values.length === 0) return false;
            if (values.some((value) => value === 'no' || value === 'n/a')) {
              return (check?.obs ?? '').toString().trim() !== '';
            }
            return true;
          });

          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['comboBox'].includes(attr.type)) {
          console.log("segmento.type", attr.type);
          if (attr.values.selected != '') {
            segmento.touch = true;
            console.log("segmento.touch", segmento.touch)
          }
          else {
            segmento.touch = false;
            console.log("segmento.touch", segmento.touch)
          }
        }

        if (['photoCapture'].includes(attr.type)) {
          console.log(attr)
          if (attr.galeria.length >= attr.obligatorioFotos) {
            segmento.touch = true;
            console.log("segmento.touch", segmento.touch)
          }
          else {
            segmento.touch = false;
            console.log("segmento.touch", segmento.touch)
          }
        }

        if (['fileUpload'].includes(attr.type)) {
          console.log(attr)
          if (attr.archivos.length >= attr.maxArchivos) {
            segmento.touch = true;
            console.log("segmento.touch", segmento.touch)
          }
          else {
            segmento.touch = false;
            console.log("segmento.touch", segmento.touch)
          }
        }

        if (['ingresoZanja'].includes(attr.type)) {
          const rows = Array.isArray(attr.body) ? attr.body : [];
          segmento.touch = rows.length > 0 && rows.every((row) =>
            (row?.referenciaUbicacion ?? '').toString().trim() !== ''
          );
          console.log("segmento.touch", segmento.touch)
        }

        if (['chequeoExtensionElectrica'].includes(attr.type)) {
          const blocks = Array.isArray(attr.body) ? attr.body : [];
          const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
          const normalizeDay = (raw) => {
            if (raw === true) return 'bueno';
            const value = (raw ?? '').toString().trim().toLowerCase();
            if (value === 'b') return 'bueno';
            if (value === 'm') return 'malo';
            if (value === 'na') return 'n/a';
            return value;
          };
          const completo = blocks.length > 0 && blocks.every((b) => {
            if (!b?.numero) return false;
            const items = Array.isArray(b?.items) ? b.items : [];
            return items.length > 0 && items.every((item) => {
              const values = dayKeys
                .map((k) => normalizeDay(item?.days?.[k]))
                .filter((value) => ['bueno', 'malo', 'n/a'].includes(value));
              if (values.length === 0) return false;
              if (values.some((value) => value === 'malo' || value === 'n/a')) {
                return (item?.observacion ?? item?.obs ?? '').toString().trim() !== '';
              }
              return true;
            });
          });
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['checkMonofasicoTrifasico'].includes(attr.type)) {
          const rows = Array.isArray(attr.body) ? attr.body : [];
          const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
          const numeroInterno = (attr?.numeroInterno ?? '').toString().trim();
          const normalizeDay = (raw) => {
            if (raw === true) return 'cumple';
            const value = (raw ?? '').toString().trim().toLowerCase();
            if (value === 'si' || value === 'c') return 'cumple';
            if (value === 'no' || value === 'nc' || value === 'no cumple') return 'no_cumple';
            if (value === 'na') return 'n/a';
            return value;
          };
          const completo = numeroInterno !== '' && rows.length > 0 && rows.every((row) => {
            const values = dayKeys
              .map((k) => normalizeDay(row?.days?.[k]))
              .filter((value) => ['cumple', 'no_cumple', 'n/a'].includes(value));
            if (values.length === 0) return false;
            if (values.some((value) => value === 'no_cumple') && (row?.fecha_reparacion ?? '').toString().trim() === '') {
              return false;
            }
            if (values.some((value) => value === 'no_cumple' || value === 'n/a')) {
              return (row?.observaciones ?? '').toString().trim() !== '';
            }
            return true;
          });
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['vibropison'].includes(attr.type)) {
          const rows = Array.isArray(attr.body) ? attr.body : [];
          const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
          const normalizeDay = (raw) => {
            if (raw === true) return 'bueno';
            const value = (raw ?? '').toString().trim().toLowerCase();
            if (value === 'b') return 'bueno';
            if (value === 'm') return 'malo';
            if (value === 'na') return 'n/a';
            return value;
          };
          const hasData = rows.length > 0 && rows.every((row) => {
            const values = dayKeys
              .map((k) => normalizeDay(row?.days?.[k]))
              .filter((value) => ['bueno', 'malo', 'n/a'].includes(value));
            if (values.length === 0) return false;
            if (values.some((value) => value === 'malo' || value === 'n/a')) {
              return (row?.observacion ?? '').toString().trim() !== '';
            }
            return true;
          });
          const estado = (attr?.estado ?? '').toString().trim().toLowerCase();
          const completo = hasData && (estado === 'aprobada' || estado === 'reprobada');
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['chequeoSeguridadBetonera'].includes(attr.type)) {
          const rows = Array.isArray(attr.body) ? attr.body : [];
          const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
          const hasData = rows.length > 0 && rows.some((row) => {
            const hasDay = dayKeys.some((k) => Boolean(row?.days?.[k]));
            const hasObs = (row?.observacion ?? '').toString().trim() !== '';
            return hasDay || hasObs;
          });
          const estado = (attr?.estado ?? '').toString().trim().toLowerCase();
          const completo = hasData && (estado === 'aprobada' || estado === 'reprobada');
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['checkeoMartilloDemoledor'].includes(attr.type)) {
          const rows = Array.isArray(attr.body) ? attr.body : [];
          const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
          const hasData = rows.length > 0 && rows.some((row) => {
            const hasDay = dayKeys.some((k) => Boolean(row?.days?.[k]));
            const hasObs = (row?.observacion ?? '').toString().trim() !== '';
            return hasDay || hasObs;
          });
          const estado = (attr?.estado ?? '').toString().trim().toLowerCase();
          const completo = hasData && (estado === 'aprobada' || estado === 'reprobada');
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['checkEquiposIluminacion'].includes(attr.type)) {
          const rows = (Array.isArray(attr.body) ? attr.body : [])
            .filter((row) => row?.kind !== 'group');
          const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
          const completo = rows.length > 0 && rows.some((row) => {
            const hasDay = dayKeys.some((k) => Boolean(row?.days?.[k]));
            const hasObs = dayKeys.some((k) => ((row?.obsByDay?.[k] ?? row?.obs ?? '').toString().trim() !== ''));
            return hasDay || hasObs;
          });
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['checkDispensadorAguaPotable'].includes(attr.type)) {
          const rows = Array.isArray(attr.body) ? attr.body : [];
          const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
          const activeRows = rows.filter((row) => dayKeys.some((k) => Boolean(row?.days?.[k])));
          const hasData = activeRows.length > 0;
          const perRowComplete = activeRows.every((row) => {
            const hasResponsable = (row?.responsable ?? '').toString().trim() !== '' || !!row?.responsableId;
            const hasFecha = (row?.fecha ?? '').toString().trim() !== '';
            return hasResponsable && hasFecha;
          });
          const completo = hasData && perRowComplete;
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['checkListHerramientasManuales', 'checklistHerramientasManuales', 'CHECK LIST HERRAMIENTAS MANUALES'].includes(attr.type)) {
          const rows = (Array.isArray(attr.body) ? attr.body : [])
            .filter((row) => row?.kind === 'item');
          const dayKeys = ['l', 'ma', 'mi', 'j', 'v'];
          const activeRows = rows.filter((row) => dayKeys.some((k) => Boolean(row?.days?.[k])));
          const completo = activeRows.length > 0 && activeRows.every((row) => {
            const estado = (row?.estado ?? '').toString().trim().toLowerCase();
            const hasObs = (row?.observacion ?? '').toString().trim() !== '';
            return estado !== '' && (estado !== 'con anomalia' || hasObs);
          });
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['atsToggles', 'atsBloquesToggle', 'ATS BLOQUES TOGGLE'].includes(attr.type)) {
          const blocks = Array.isArray(attr.blocks) ? attr.blocks : [];
          const completo = blocks.length > 0 && blocks.every((block) => {
            const items = Array.isArray(block?.items) ? block.items : [];
            return items.some((item) => Boolean(item?.tick));
          });
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (['tarea', 'tareaAts', 'TAREA ATS'].includes(attr.type)) {
          const rows = Array.isArray(attr.body) ? attr.body : [];
          const completo = rows.length > 0 && rows.some((row) => {
            const tarea = (row?.tareaEtapa ?? '').toString().trim();
            const peligros = Array.isArray(row?.peligros) ? row.peligros : [];
            const hasAnyNestedData = peligros.some((p) => {
              const peligroTxt = (p?.peligro ?? '').toString().trim();
              const riesgos = Array.isArray(p?.riesgos) ? p.riesgos : [];
              const hasRiesgo = riesgos.some((r) => (r?.riesgo ?? '').toString().trim() !== '');
              return peligroTxt !== '' || hasRiesgo;
            });
            const peligro = (row?.peligro ?? '').toString().trim();
            const riesgo = (row?.riesgo ?? '').toString().trim();
            const medidas = (row?.medidasControl ?? '').toString().trim();
            return tarea !== '' || peligro !== '' || riesgo !== '' || medidas !== '' || hasAnyNestedData;
          });
          segmento.touch = completo;
          console.log("segmento.touch", segmento.touch)
        }

        if (isCondicionesSeguridadType(attr.type)) {
          const blocks = Array.isArray(attr.blocks) ? attr.blocks : []
          const hasData = blocks.some((block) => {
            const hasApply = ['aplica', 'no_aplica'].includes(String(block?.aplica ?? '').toLowerCase())
            const items = Array.isArray(block?.items) ? block.items : []
            const hasItemData = items.some((item) => {
              const estado = String(item?.estado ?? '').trim().toUpperCase()
              const sev = String(item?.severidad ?? '').trim().toUpperCase()
              const obs = String(item?.observacion ?? '').trim()
              return ['NA', 'C', 'I', 'RI'].includes(estado) || ['L', 'G', 'MG'].includes(sev) || obs !== ''
            })
            return hasApply || hasItemData
          })
          segmento.touch = hasData
          console.log("segmento.touch", segmento.touch)
        }

        if (['checkBanosInstalaciones', 'checkBanos', 'CHECK BANOS INSTALACIONES'].includes(attr.type)) {
          const blocks = Array.isArray(attr.blocks) ? attr.blocks : [];
          const hasData = blocks.some((block) =>
            (Array.isArray(block?.items) ? block.items : []).some((item) => {
              const estado = (item?.estado ?? '').toString().trim().toUpperCase();
              const obs = (item?.observacion ?? '').toString().trim();
              const fecha = (item?.fechaCorreccion ?? '').toString().trim();
              return estado === 'SI' || estado === 'NO' || estado === 'NA' || obs !== '' || fecha !== '';
            })
          );
          segmento.touch = hasData;
          console.log("segmento.touch", segmento.touch)
        }

        if (['listaInspeccionCamion', 'LISTA INSPECCION CAMION'].includes(attr.type)) {
          const rows = (Array.isArray(attr.body) ? attr.body : [])
            .filter((row) => row?.kind === 'item');
          const weekKeys = ['s1', 's2', 's3', 's4'];
          const hasChecks = rows.length > 0 && rows.some((row) =>
            weekKeys.some((k) => ['si', 'no', 'na'].includes((row?.weeks?.[k] ?? '').toString().trim().toLowerCase()))
          );

          const resumen = Array.isArray(attr.resumenSemanal) ? attr.resumenSemanal : [];
          const hasResumen = resumen.some((r) => {
            const hasObs = (r?.observacion ?? '').toString().trim() !== '';
            const hasAccion = (r?.accionResponsable ?? '').toString().trim() !== '';
            const hasFecha = (r?.fecha ?? '').toString().trim() !== '';
            return hasObs || hasAccion || hasFecha;
          });

          segmento.touch = hasChecks || hasResumen;
          console.log("segmento.touch", segmento.touch)
        }

      })
    })
  });
}

// Opciones del combo
const isFalseyEditFlag = (v) => v === false || v === 'false' || v === 0 || v === '0';
const isEditable = (cell) => !isFalseyEditFlag(cell?.editable);
const canEdit = (cell) => cell?.editable !== false;
const checkItems = ['SI', 'NO', 'N/A'];

function onCheckChange(cell, val) {
  cell.value = (val ?? '').toString().trim().toUpperCase();
}
function onlyNumberKeypress(e) {
  const ch = e.key;
  const ok = /[0-9.,]/.test(ch) || ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(ch);
  if (!ok) e.preventDefault();
}
function sanitizeNumber(cell) {
  let s = String(cell?.value ?? '').trim();
  if (s === '') { cell.value = ''; return; }
  s = s.replace(/\s+/g, '').replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  cell.value = Number.isFinite(n) ? n : '';
}

// Devuelve un array de anchos por columna expandiendo los colspan del primer header row
function columnWidths(attr) {
  const firstRow = (attr?.headers?.[0] ?? []);
  const widths = [];
  for (const cell of firstRow) {
    const span = Number(cell.colspan || 1);
    const w = cell.width || '';
    for (let i = 0; i < span; i++) widths.push(w);
  }
  return widths;
}

// ==== Helpers IMAGEN (idéntico comportamiento a FotoCheck) ====

// genera un id único por celda para el input file oculto
const imageInputId = (rIdx, cIdx) => `matrizcheck-img-input-${rIdx}-${cIdx}`;

function openCameraForCell(attr, rIdx, cIdx) {
  const el = document.getElementById(imageInputId(rIdx, cIdx));
  if (el) el.click();
}

// limpia la imagen de la celda
function removeImageMatriz(attr, rIdx, cIdx) {
  const cell = attr.__editing ? attr.__draftBody?.[rIdx]?.[cIdx] : attr.body?.[rIdx]?.[cIdx];
  if (!cell) return;
  cell.galeria = [];
  cell.value = '';
}

async function onPickImageMatriz(event, attr, rIdx, cIdx) {
  const file = event.target.files?.[0];
  event.target.value = ''; // permite volver a elegir
  if (!file || !file.type.startsWith('image/')) return;

  const cell = attr.__editing ? attr.__draftBody?.[rIdx]?.[cIdx] : attr.body?.[rIdx]?.[cIdx];
  if (!cell) return;

  // compresión: si config viene como "10" => calidad 0.1
  const quality = (() => {
    const q = Number(cell.compression ?? 0.1);
    if (q <= 1) return Math.max(0.1, Math.min(1, q));
    return Math.max(0.1, Math.min(1, q / 100));
  })();

  try {
    const compressedDataUrl = await compressImageToDataURL(file, quality, 800, 800);
    // sube al backend y obtiene URL
    const dataArchivo = await uploadFileFromBase64(compressedDataUrl, file.name, file.type);
    if (dataArchivo?.archivo?.name_doc_interno) {
      const obj = {
        base64: '',
        url: '/archivo/terracon/' + dataArchivo.archivo.name_doc_interno,
        nombre: dataArchivo.archivo.name_doc_interno
      };
      cell.galeria = [obj];   // igual que FotoCheck: una imagen
      cell.value = obj.nombre || 'foto';
    } else {
      console.error('No se pudo subir el archivo correctamente.');
    }
  } catch (err) {
    console.error('Error procesando imagen:', err);
  }
}

// comprime a dataURL con canvas (como FotoCheck)
function compressImageToDataURL(file, quality = 0.1, maxW = 800, maxH = 800) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = (e) => {
      img.onload = () => {
        // escala manteniendo proporción
        let { width, height } = img;
        const scale = Math.min(1, maxW / width, maxH / height);
        const w = Math.round(width * scale);
        const h = Math.round(height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function base64ToFile(base64, filename, mime) {
  const arr = base64.split(',');
  const bstr = atob(arr[1] || '');
  const u8arr = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) u8arr[i] = bstr.charCodeAt(i);
  return new File([u8arr], filename, { type: mime || 'image/jpeg' });
}

async function uploadFileFromBase64(base64Data, originalName, mimeType) {
  const file = base64ToFile(base64Data, originalName, mimeType);
  const formData = new FormData();
  formData.append('archivo', file);
  formData.append('tipo_doc', 'DOCUMENTO');
  formData.append('mimetype', file.type);
  formData.append('name_doc_orig', file.name);
  formData.append('name_doc_interno', '');
  formData.append('path_doc', '/u05/LeanDocs/terracon/');
  formData.append('id_user', userDetailStore.userDetail?.id_user || '');
  formData.append('estado', '1');

  try {
    const { data } = await apiAxios.post(
      '/archivo/imagen',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data;
  } catch (error) {
    console.error('Error al subir archivo:', error);
    return null;
  }
}


// Máximo por ítem (si quieres parametrizarlo, lee attr.maxScore || 10)
const MCHECK_MAX_PER_ITEM = 10;

function normalizeCheck(v) {
  const s = (v ?? '').toString().trim().toLowerCase();
  // soporta 'si', 'sí', 'no', 'n/a' y variantes
  if (['si', 'sí'].includes(s)) return 'si';
  if (s === 'no') return 'no';
  if (s === 'n/a' || s === 'na') return 'n/a';
  return s;
}

function toNumber(val) {
  if (val === null || val === undefined) return 0;
  const s = String(val).trim().replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

function isReverseScoreRow(row) {
  if (!Array.isArray(row)) return false;
  if (row.some(c => c?.puntajeInvertido === true || c?.reverseScore === true || c?.scoreNo === true)) return true;
  return row.some(c => ['3.8', '3.11'].includes(String(c?.value ?? c?.numero ?? '').trim()));
}

function getScoreForCheck(chk, row, maxPorItem) {
  if (chk !== 'si' && chk !== 'no') return { obtenido: 0, maximo: 0 };
  const reverse = isReverseScoreRow(row);
  const favorable = reverse ? chk === 'no' : chk === 'si';
  return {
    obtenido: favorable ? maxPorItem : 0,
    maximo: maxPorItem
  };
}

// Calcula métricas en vivo (usa draft si estás editando)
function mcheckMetrics(attr) {
  const rows = attr?.__editing ? (attr.__draftBody || []) : (attr?.body || []);
  let obtenido = 0;
  let cuentaMax = 0;

  for (const row of rows) {
    if (!Array.isArray(row)) continue;

    const cellCheck = row.find(c => c?.type === 'check');
    const cellNumber = row.find(c => c?.type === 'number');

    // Máximo: cuenta SI/NO (descarta N/A)
    const chk = normalizeCheck(cellCheck?.value);
    if (cellNumber) {
      obtenido += toNumber(cellNumber?.value);
      if (chk === 'si' || chk === 'no') cuentaMax += 1;
    } else {
      const score = getScoreForCheck(chk, row, attr?.maxScore ?? MCHECK_MAX_PER_ITEM);
      obtenido += score.obtenido;
      cuentaMax += score.maximo / (attr?.maxScore ?? MCHECK_MAX_PER_ITEM);
    }
  }

  const maxPorItem = attr?.maxScore ?? MCHECK_MAX_PER_ITEM;
  const maximo = cuentaMax * maxPorItem;
  const desempeno = maximo > 0 ? `${Math.round((obtenido / maximo) * 100)}%` : '0%';

  return { obtenido, maximo, desempeno };
}

// total de columnas de la matriz (suma colspans de la primera fila del header)
function getMCheckColCount(attr) {
  const hdr = (attr?.headers?.[0] ?? []);
  return hdr.reduce((sum, c) => sum + (Number(c?.colspan ?? 1) || 1), 0);
}

// índice (0-based) de la columna cuyo label coincide (case-insensitive) con "Puntaje"
function puntajeColIndex(attr) {
  const hdr = (attr?.headers?.[0] ?? []);
  let idx = 0;
  for (const c of hdr) {
    const span = Number(c?.colspan ?? 1) || 1;
    const label = (c?.label ?? '').toString().trim().toLowerCase();
    if (label === 'puntaje') return idx;   // primer índice ocupado por esa celda
    idx += span;
  }
  // fallback si no se encuentra el header "Puntaje": por defecto 3 (N°, Elementos, Check, Puntaje)
  return 3;
}

function cellAlign(cell) {
  // soporta "text-align", "textAlign" y el typo "text-aling"
  const v = cell?.['text-align'] ?? cell?.textAlign ?? cell?.['text-aling'];
  if (v === 'left') return 'left';
  if (v === 'right') return 'right';
  // por defecto centrado
  return 'center';
}

// === helpers para matrizCheck ===
function getMCheckIndexes(attr) {
  // intenta detectar dinámicamente
  const firstRow = (attr.__editing ? attr.__draftBody : attr.body)?.[0] || [];
  let checkIdx = firstRow.findIndex(c => (c?.type || '').toLowerCase() === 'check');
  let numIdx = firstRow.findIndex(c => (c?.type || '').toLowerCase() === 'number');
  if (checkIdx < 0) checkIdx = 2;   // fallback
  if (numIdx < 0) numIdx = 3;   // fallback
  return { checkIdx, numIdx };
}

function ensureFooter(attr) {
  if (!Array.isArray(attr.footer)) attr.footer = [];
  // Garantiza 3 filas/objetos
  const def = [
    { label: 'Puntaje Obtenido', value: 0, colspan: 2, puntajeObtenido: 0 },
    { label: 'Puntaje Máximo', value: 0, colspan: 2, puntajeMaximo: 0 },
    { label: 'Desempeño', value: '0%', colspan: 2, desempeno: '0%' }
  ];
  for (let i = 0; i < def.length; i++) {
    if (!attr.footer[i]) attr.footer[i] = { ...def[i] };
    // llena claves si faltan
    attr.footer[i] = { ...def[i], ...attr.footer[i] };
  }
  return attr.footer;
}

function recomputeAndPersistMCheck(attr) {
  const body = (attr.__editing ? attr.__draftBody : attr.body) || [];
  const { checkIdx, numIdx } = getMCheckIndexes(attr);
  const maxPorItem = Number(attr.maxPuntaje || 10);

  let obtenido = 0;
  let maximo = 0;

  for (const row of body) {
    const c = (row?.[checkIdx]?.value ?? '').toString().trim().toUpperCase();
    const n = Number(row?.[numIdx]?.value ?? 0);
    if (Number.isFinite(n) && (row?.[numIdx]?.type || '').toLowerCase() === 'number') {
      obtenido += n;
      if (c === 'SI' || c === 'NO') maximo += maxPorItem; // descuenta N/A
    } else {
      const score = getScoreForCheck(normalizeCheck(c), row, maxPorItem);
      obtenido += score.obtenido;
      maximo += score.maximo;
    }
  }

  const porc = maximo > 0 ? Math.round((obtenido / maximo) * 100) : 0;

  const f = ensureFooter(attr);
  // fila 0: obtenido
  f[0].value = obtenido;
  f[0].puntajeObtenido = obtenido;

  // fila 1: máximo
  f[1].value = maximo;
  f[1].puntajeMaximo = maximo;

  // fila 2: desempeño
  f[2].value = `${porc}%`;
  f[2].desempeno = `${porc}%`;
  // opcional: valor numérico sin símbolo, por si lo quieres manipular luego
  f[2].desempenoNum = porc;
}

function isMatrizCheckComplete(attr) {
  const rows = Array.isArray(attr?.body) ? attr.body : [];
  const { checkIdx } = getMCheckIndexes(attr);
  const validChecks = ['SI', 'NO', 'N/A'];

  const rowsWithCheck = rows.filter((row) => Array.isArray(row) && row?.[checkIdx]);
  if (rowsWithCheck.length === 0) return false;

  return rowsWithCheck.every((row) =>
    validChecks.includes((row?.[checkIdx]?.value ?? '').toString().trim().toUpperCase())
  );
}

function isCheckExtintoresComplete(attr) {
  const rows = Array.isArray(attr?.body) ? attr.body : [];
  if (rows.length === 0) return false;

  return rows.every((row) => {
    const numeroExtintor = String(row?.numeroExtintor ?? '').trim();
    const capacidadNominal = String(row?.capacidadNominal ?? '').trim();
    const potencialExtincion = String(row?.potencialExtincion ?? '').trim();
    const claseExtintor = String(row?.claseExtintor ?? '').trim();
    const ubicacion = String(row?.ubicacion ?? '').trim();
    const nroSello = String(row?.nroSello ?? '').trim();
    const fechaVencimiento = String(row?.fechaVencimiento ?? '').trim();

    const checks = row?.checks && typeof row.checks === 'object' ? row.checks : {};
    const checksCompletos = Array.from({ length: 13 }, (_, i) => {
      const raw = String(checks[`c_${i}`] ?? '').trim().toUpperCase();
      const val = raw === 'CN' ? 'NC' : raw;
      return ['C', 'NC'].includes(val);
    }).every(Boolean);

    return (
      numeroExtintor !== '' &&
      capacidadNominal !== '' &&
      potencialExtincion !== '' &&
      checksCompletos &&
      claseExtintor !== '' &&
      ubicacion !== '' &&
      nroSello !== '' &&
      fechaVencimiento !== ''
    );
  });
}

function isCheckEppComplete(attr) {
  const rows = Array.isArray(attr?.body) ? attr.body : [];
  if (rows.length === 0) return false;

  return rows.every((row) => {
    const nombre = String(row?.nombre ?? '').trim();
    const cargo = String(row?.cargo ?? '').trim();
    const fotoOk = Array.isArray(row?.galeria) && row.galeria.length > 0;
    const items = Array.isArray(row?.items) ? row.items : [];
    if (!nombre || !cargo || items.length === 0 || !fotoOk) return false;

    const itemsOk = items.every((it) => {
      const estadoRaw = String(it?.estado ?? '').trim().toLowerCase();
      return ['b', 'm', 'bueno', 'malo', 'n/a', 'na'].includes(estadoRaw);
    });

    return itemsOk;
  });
}

function validarMatrizCheckRequerida() {
  const faltantes = [];

  surveyDetailStore.surveyDetail.forEach((survey) => {
    const segmentos = getSegmentos(survey);
    (segmentos || []).forEach((seg) => {
      (seg.attributes || []).forEach((attr) => {
        if (attr?.type !== 'matrizCheck') return;
        if (!isMatrizCheckComplete(attr)) {
          faltantes.push(`• ${seg?.label || 'Segmento sin nombre'}`);
        }
      });
    });
  });

  if (faltantes.length) {
    alert(
      'Debes responder todos los checks antes de pasar a flujo.\n\n' +
      faltantes.join('\n')
    );
    return false;
  }

  return true;
}

const isTemplate110 = computed(() => surveyDetailStore.surveyDetail?.[0]?.id_template === 110);
const isConexionActual = computed(() => {
  const s = surveyDetailStore.surveyDetail?.[0]
  return isConexionSurvey(s)
})
const jefeEditaTecConexion = computed(() => {
  if (!isConexionActual.value) return false
  return sessionStorage.getItem(`cnx_jefe_edita_tec_${String(idSurvey.value)}`) === '1'
})
const isGuardarFlotanteConexion = computed(() => hasCnxRole.value || isConexionActual.value)

function puedeEditar(attr) {
  if (isGerenteSesion.value) return true
  if (jefeEditaTecConexion.value) return true
  return puedeEditarPorRol(attr)
}

function isArtefactosReadonly() {
  return !isGerenteSesion.value
}

function isBlockedFotoCheck(attr) {
  if (!isTemplate110.value) return false;

  // Lista de items a bloquear si no es SI
  if (['Charla', 'ATS', 'T. Altura'].includes(attr.label)) {
    // Si selecciona cualquier cosa distinta de "si" (incluyendo vacío), se bloquea la foto
    return attr.default !== 'si';
  }
  return false;
}

// 1) NUEVO: valida que TODOS los photoCapture tengan al menos 1 foto
function validarFotosRequeridas() {
  const faltantes = [];

  surveyDetailStore.surveyDetail.forEach(survey => {
    const segmentos = getSegmentos(survey);
    (segmentos || []).forEach(seg => {
      (seg.attributes || []).forEach(attr => {
        if (attr?.type === 'photoCapture') {
          const req = Number(0);     // por defecto 1
          const tiene = Array.isArray(attr.galeria) ? attr.galeria.length : 0;

          // Si quieres que solo sea obligatorio cuando req > 0, usa: if (req > 0 && tiene < req)
          if (tiene < req) {
            faltantes.push(`• ${seg.label} (mín: ${req}, tiene: ${tiene})`);
          }
        }
      });
    });
  });

  if (faltantes.length) {
    alert(
      'Faltan fotos obligatorias en los siguientes ítems:\n\n' +
      faltantes.join('\n')
    );
    return false;
  }
  return true;
}

// === PPD: helpers para modo solo visual ===

// Detecta si el survey es PPD (ajusta condiciones si cambian los códigos)
function isPPDTemplate(survey) {
  if (!survey) return false;
  return (
    survey.codi_template_srv === 'PPD' ||
    survey.name_template_srv === 'Parte Producción Diaria' ||
    survey.codi_tipo_srv === 'PP'
  );
}

// body_exec puede venir string u objeto
function getBodyExecPPD(survey) {
  if (!survey) return null;
  const body = typeof survey.body_exec === 'string'
    ? (() => { try { return JSON.parse(survey.body_exec); } catch { return null; } })()
    : survey.body_exec;
  return body || null;
}

// Tareas PPD: se asume body.task (como en el print)
function getTasksPPD(survey) {
  const body = getBodyExecPPD(survey);
  if (body && Array.isArray(body.task)) return body.task;
  if (Array.isArray(body)) return body; // fallback por si algún día viene así
  return [];
}

// Agrupa tareas por cuadrilla y calcula totales
function getCuadrillasPPD(survey) {
  const tasks = getTasksPPD(survey);
  const map = {};

  tasks.forEach(t => {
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
}

function docUrl(attr) {
  // Soporta 2 formas:
  // 1) attr.src ya viene listo (URL o /archivo/...)
  // 2) attr.src viene como "terracon/archivo.pdf" o "subcarpeta/archivo.pdf"
  // 3) attr.id_doc (si después quieres resolverlo por API, por ahora solo lo mostramos)

  const src = (attr?.src ?? '').toString().trim();
  if (src) {
    // Si ya viene URL absoluta o ruta /archivo/...
    if (src.startsWith('http')) return src;
    if (src.startsWith('/archivo/')) return src;

    // Si viene "terracon/loquesea.pdf"
    const parts = src.split('/').filter(Boolean);
    if (parts.length >= 2) {
      const subcarpeta = parts[0];
      const nombre = parts.slice(1).join('/');
      return `/archivo/${subcarpeta}/${nombre}`;
    }
  }

  // Si no hay src, no hay cómo mostrarlo (por ahora)
  return '';
}

function abrirDoc(attr) {
  const url = docUrl(attr);
  if (!url) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function isValorServicio(attr) {
  const label = (attr?.label ?? '').toString().trim().toLowerCase();
  return label === 'valor servicio';
}

function getVisibleAttributes(attrs) {
  return (attrs || []).filter(attr => !isValorServicio(attr));
}

function normalizeTypeKey(v) {
  return String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

function isCondicionesSeguridadType(type) {
  const t = normalizeTypeKey(type)
  return [
    'condicionesseguridadtrabajo',
    'condiciones seguridad trabajo',
    'condiciones de seguridad en trabajos',
    'cond seg trabajo',
    'condicionesseguridadentrabajos'
  ].includes(t)
}

function getVisibleAttributesBySegment(segmento) {
  const rawAttrs = segmento?.attributes
  const baseAttrs = Array.isArray(rawAttrs)
    ? rawAttrs
    : (rawAttrs && typeof rawAttrs === 'object' ? [rawAttrs] : [])

  let attrs = getVisibleAttributes(baseAttrs);

  // Fallback: si el JSON se guardó al nivel del segmento (sin attributes[]), lo armamos aquí.
  if (!attrs.length && (isCondicionesSeguridadType(segmento?.type) || normalizeSegmentLabel(segmento?.label) === 'condiciones de seguridad en trabajos')) {
    attrs = [{
      type: 'condicionesSeguridadTrabajo',
      label: segmento?.label || 'CONDICIONES DE SEGURIDAD EN TRABAJOS',
      nullable: true,
      blocks: Array.isArray(segmento?.blocks) ? segmento.blocks : []
    }]
  }

  if (!isReclamosConSurveySegment(segmento)) return attrs;

  const idxObservacionProblema = attrs.findIndex(attr => {
    const raw = attr?.label ?? attr?.text ?? '';
    const norm = normalizeSegmentLabel(raw);
    return norm.includes('observacion') && norm.includes('problema');
  });

  if (idxObservacionProblema >= 0) {
    return attrs.slice(0, idxObservacionProblema);
  }

  const idxSlaReal = attrs.findIndex(attr => {
    const raw = attr?.label ?? attr?.text ?? '';
    return normalizeSegmentLabel(raw) === 'sla real';
  });

  if (idxSlaReal < 0) return attrs;
  return attrs.slice(0, idxSlaReal + 1);
}

function normalizeSegmentLabel(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function isReclamosConSurveySegment(segmento) {
  const label = normalizeSegmentLabel(segmento?.label);
  return label === 'reclamos (con survey)' || label === 'reclamos con survey';
}



const isTemplate101 = computed(() => {
  const s = surveyDetailStore.surveyDetail?.[0]
  return Number(s?.id_template) === 101 || Number(s?.id_template) === 103 || Number(s?.id_template) === 104 || Number(s?.id_template) === 105
})
</script>
<style scoped>
.sombra-resaltada {
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3) !important;
  border-radius: 12px;
}

/* Quitar padding en el expansion panel */
::v-deep(.v-expansion-panel-text__wrapper) {
  padding-left: 5px !important;
  padding-top: 0px !important;
  padding-bottom: 0px !important;
  padding-right: 5px !important;
}

.color-red input {
  border-color: red !important;
}

.text-custom-red {
  color: #f87171 !important;
}

.inspeccion-action-btn {
  background: linear-gradient(90deg, #1d4ed8 0%, #2563eb 42%, #3b82f6 100%) !important;
  color: #ffffff !important;
  border: 1px solid rgba(255, 255, 255, 0.25);
}

.inspeccion-action-btn--floating {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: calc(12px + env(safe-area-inset-bottom));
  z-index: 10;
  box-shadow: 0px 6px 16px rgba(0, 0, 0, 0.35) !important;
}

.segment-header {
  background: #f8fbff !important;
  border-left: 4px solid #3b82f6;
  border-bottom: 1px solid #dbeafe;
}

.segment-body {
  background: #ffffff !important;
}

.segment-body-readonly {
  pointer-events: none;
}

.checklist-item-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  align-items: start;
}

.checklist-item-label {
  line-height: 1.35;
  padding-top: 6px;
}

.checklist-toggle {
  border: 1px solid #c7d2e5;
  border-radius: 10px;
  background: #e9eef8;
  padding: 2px;
}

.checklist-toggle-btn {
  min-width: 52px;
  font-weight: 700;
  color: #25334d;
  background: #ffffff;
  border-radius: 8px;
}

.checklist-toggle :deep(.v-btn--active) {
  background: #1d4ed8 !important;
  color: #ffffff !important;
}

.conexion-header-compact {
  border: 1px solid #c8d7f2;
  border-radius: 14px;
  background: linear-gradient(180deg, #f8fbff 0%, #f2f7ff 100%);
  box-shadow: 0 5px 16px rgba(24, 58, 112, 0.12);
  padding: 10px;
}

.conexion-header-compact__meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.conexion-header-compact__chip {
  display: inline-flex;
  align-items: center;
  border: 1px solid #c8d7f2;
  border-radius: 999px;
  background: #ffffff;
  color: #1e2f4a;
  font-size: 12px;
  line-height: 1;
  font-weight: 700;
  padding: 6px 10px;
}

.conexion-header-compact__chip--accent {
  background: #e8f0ff;
  border-color: #99b8f3;
  color: #1c4db3;
}

.conexion-header-compact__address {
  background: #ffffff;
  border: 1px solid #d8e3f7;
  border-radius: 10px;
  color: #132238;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.25;
  padding: 8px 10px;
  margin-bottom: 8px;
  white-space: normal;
  word-break: break-word;
}

.conexion-header-compact__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.conexion-header-compact__item {
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid #d8e3f7;
  border-radius: 10px;
  padding: 7px 9px;
  min-width: 0;
}

.conexion-header-compact__label {
  display: block;
  color: #2768a8;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  margin-bottom: 2px;
}

.conexion-header-compact__value {
  display: block;
  color: #1d2f4a;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
  white-space: normal;
  word-break: break-word;
}

.conexion-header-simple {
  border: 1px solid #b9c8da;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.12);
  padding: 8px;
  display: grid;
  gap: 6px;
}

.conexion-header-simple__top {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.conexion-header-simple__meta-pill {
  font-size: 0.72rem;
  font-weight: 700;
  color: #1e293b;
  border: 1px solid #dbe3ef;
  border-radius: 999px;
  padding: 2px 6px;
  text-align: center;
  background: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conexion-header-simple__address {
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.2;
  color: #0f172a;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 6px 8px;
  text-transform: uppercase;
  white-space: normal;
  word-break: break-word;
}

.conexion-header-simple__people {
  display: grid;
  grid-template-columns: 1fr;
  gap: 4px;
}

.conexion-header-simple__person-line {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 6px;
  align-items: center;
  min-width: 0;
}

.conexion-header-simple__label-inline {
  font-size: 0.66rem;
  font-weight: 700;
  color: #0f766e;
  text-transform: uppercase;
}

.conexion-header-simple__value-inline {
  font-size: 0.78rem;
  font-weight: 700;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.conexion-header-simple__value-inline--multiline {
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
  word-break: break-word;
}

.estado-select-label {
  font-weight: 700;
}

.estado-option--conexion {
  color: #1565c0 !important;
}

.estado-option--trabajo-especial {
  color: #3949ab !important;
}

.estado-option--ejecucion {
  color: #ef6c00 !important;
}

.estado-option--reactivacion {
  color: #2e7d32 !important;
}

.estado-option--prodoral {
  color: #d84315 !important;
}

.estado-option--en-continuacion {
  color: #00838f !important;
}

:deep(.estado-option--conexion) {
  color: #1565c0 !important;
}

:deep(.estado-option--trabajo-especial) {
  color: #3949ab !important;
}

:deep(.estado-option--ejecucion) {
  color: #ef6c00 !important;
}

:deep(.estado-option--reactivacion) {
  color: #2e7d32 !important;
}

:deep(.estado-option--prodoral) {
  color: #d84315 !important;
}

:deep(.estado-option--en-continuacion) {
  color: #00838f !important;
}

.inspeccion-photo-thumb {
  cursor: zoom-in;
}

.preview-card {
  border-radius: 12px;
}

@media (max-width: 600px) {
  .conexion-header-compact {
    padding: 9px;
    border-radius: 12px;
  }

  .conexion-header-compact__address {
    font-size: 17px;
  }

  .conexion-header-compact__grid {
    grid-template-columns: 1fr;
  }

  .conexion-header-simple {
    padding: 7px;
    gap: 5px;
  }

  .conexion-header-simple__meta-pill {
    font-size: 0.68rem;
    padding: 2px 5px;
  }

  .conexion-header-simple__address {
    font-size: 0.8rem;
  }

}
</style>
