<template>
  <v-dialog
    :model-value="modelValue"
    max-width="1280"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card class="rounded-xl">
      <v-toolbar color="blue-darken-4" density="compact" dark>
        <v-icon class="ml-3 mr-2">mdi-cellphone-link</v-icon>
        <v-toolbar-title class="text-subtitle-1 font-weight-bold">
          Tri-Vista Survey: {{ detalle?.name_template_srv || `Template #${idTemplate}` }}
        </v-toolbar-title>
        <v-spacer />
        <v-chip v-if="detalle?.codi_template_srv" size="x-small" color="amber-darken-2" variant="flat" class="mr-2 font-weight-bold">
          {{ detalle.codi_template_srv }}
        </v-chip>
        <v-btn icon="mdi-close" @click="$emit('update:modelValue', false)" />
      </v-toolbar>

      <!-- Barra de modo segmentado + metadatos -->
      <div class="pa-3 bg-grey-lighten-4 d-flex align-center justify-space-between flex-wrap ga-3 border-b">
        <v-btn-toggle
          v-model="modo"
          mandatory
          color="blue-darken-3"
          variant="outlined"
          density="compact"
          rounded="lg"
        >
          <v-btn value="movil" prepend-icon="mdi-cellphone" class="text-none font-weight-bold">
            Móvil PWA (390×844)
          </v-btn>
          <v-btn value="web" prepend-icon="mdi-monitor" class="text-none font-weight-bold">
            Vista Web
          </v-btn>
          <v-btn value="pdf" prepend-icon="mdi-file-pdf-box" class="text-none font-weight-bold">
            Hoja A4 PDF Real
          </v-btn>
        </v-btn-toggle>

        <div v-if="detalle" class="d-flex align-center flex-wrap ga-2 text-caption">
          <v-chip size="x-small" color="blue-darken-3" variant="tonal">
            {{ detalle.name_area }} › {{ detalle.name_tipo_srv }}
          </v-chip>
          <v-chip size="x-small" color="indigo" variant="tonal">
            Flujo: {{ detalle.flow_tmpl_name }} ({{ (detalle.flow_steps || []).length }} pasos)
          </v-chip>
          <v-chip size="x-small" :color="esCustom ? 'amber-darken-3' : 'success'" variant="tonal">
            {{ esCustom ? 'Componente Custom' : 'Dinámico (body_seed)' }}
          </v-chip>
          <v-chip size="x-small" color="grey-darken-2" variant="outlined">
            {{ segmentos.length }} seg. · {{ totalAtributos }} campos
          </v-chip>
        </div>
      </div>

      <v-card-text class="pa-4 tri-vista-body">
        <div v-if="loading" class="d-flex flex-column align-center justify-center py-12">
          <v-progress-circular indeterminate color="primary" size="46" />
          <div class="text-caption text-medium-emphasis mt-3">Cargando estructura y evidencia PDF...</div>
        </div>

        <v-alert v-else-if="errorMsg" type="error" variant="tonal" density="compact">
          {{ errorMsg }}
        </v-alert>

        <!-- MODO 1: MÓVIL PWA 390x844 -->
        <div v-else-if="modo === 'movil'" class="d-flex justify-center">
          <div class="phone-frame">
            <div class="phone-notch">
              <span>TERRACON PWA</span>
              <span>390 × 844</span>
            </div>
            <div class="phone-screen">
              <div class="phone-header">
                <div class="text-subtitle-2 font-weight-bold text-white">
                  {{ detalle?.name_template_srv }}
                </div>
                <div class="text-caption" style="color: #cbd5e1;">
                  {{ detalle?.codi_template_srv || `Template #${detalle?.id_template}` }} · {{ detalle?.name_tipo_srv }}
                </div>
              </div>

              <div class="pa-3">
                <v-alert v-if="!segmentos.length" type="info" variant="tonal" density="compact" class="text-caption">
                  Este formulario utiliza una vista especializada en la PWA ({{ detalle?.body_seed?.component || 'Custom' }}).
                </v-alert>

                <v-card
                  v-for="(seg, sIdx) in segmentos"
                  :key="`m-seg-${sIdx}`"
                  class="mb-3 rounded-lg"
                  variant="outlined"
                >
                  <div class="px-3 py-2 bg-blue-grey-lighten-5 text-caption font-weight-bold text-blue-darken-4">
                    {{ sIdx + 1 }}. {{ seg.label || seg.titulo || `Segmento ${sIdx + 1}` }}
                  </div>
                  <div class="pa-3 d-flex flex-column ga-2">
                    <div
                      v-for="(attr, aIdx) in (seg.attributes || [])"
                      :key="`m-a-${sIdx}-${aIdx}`"
                      class="mobile-field"
                    >
                      <template v-if="attr.type === 'labelLineH2' || attr.type === 'labelLine'">
                        <div :class="attr.type === 'labelLineH2' ? 'text-subtitle-2 font-weight-bold text-blue-darken-4' : 'text-caption text-grey-darken-2'">
                          {{ attr.text || attr.label }}
                        </div>
                      </template>
                      <template v-else>
                        <div class="text-caption font-weight-bold text-grey-darken-3 mb-1">
                          {{ attrLabel(attr) }}
                          <span v-if="attr.nullable === false || attr.required" class="text-error">*</span>
                        </div>
                        <div v-if="attr.type === 'photoCheck'" class="d-flex ga-1">
                          <v-chip size="x-small" color="success" variant="tonal">SI</v-chip>
                          <v-chip size="x-small" color="error" variant="tonal">NO</v-chip>
                          <v-chip size="x-small" color="grey" variant="tonal">N/A</v-chip>
                          <v-chip size="x-small" color="blue-darken-2" variant="outlined" prepend-icon="mdi-camera">Foto</v-chip>
                        </div>
                        <div v-else-if="attr.type === 'comboBox'" class="fake-input d-flex justify-space-between">
                          <span>{{ comboPreview(attr) }}</span>
                          <v-icon size="16">mdi-chevron-down</v-icon>
                        </div>
                        <div v-else-if="attr.type === 'textArea'" class="fake-textarea">
                          {{ attr.default || 'Texto multilínea...' }}
                        </div>
                        <div v-else-if="attr.type === 'photoCapture' || attr.type === 'fileUpload'" class="fake-upload">
                          <v-icon size="16" class="mr-1">{{ attr.type === 'photoCapture' ? 'mdi-camera-plus' : 'mdi-paperclip' }}</v-icon>
                          {{ attr.type === 'photoCapture' ? 'Capturar evidencia fotográfica' : 'Adjuntar archivo PDF / imagen' }}
                        </div>
                        <div v-else-if="attr.type === 'signatureCapture'" class="fake-upload">
                          <v-icon size="16" class="mr-1">mdi-draw-pen</v-icon>
                          Firma Electrónica Simple (FES)
                        </div>
                        <div v-else-if="attr.type === 'verDoc'" class="fake-upload">
                          <v-icon size="16" class="mr-1">mdi-file-document-outline</v-icon>
                          Lectura obligatoria: {{ attr.label || attr.src || 'Anexo Normativo' }}
                        </div>
                        <div v-else class="fake-input">
                          {{ attr.default || placeholderByType(attr.type) }}
                        </div>
                      </template>
                    </div>
                  </div>
                </v-card>

                <!-- Flujo de aprobación al pie -->
                <v-card v-if="(detalle?.flow_steps || []).length" variant="outlined" class="rounded-lg pa-2">
                  <div class="text-caption font-weight-bold text-blue-darken-4 mb-1">
                    Circuito de Firmas ({{ detalle.flow_tmpl_name }})
                  </div>
                  <div
                    v-for="st in detalle.flow_steps"
                    :key="st.flow_tmpl_step_orden"
                    class="text-caption d-flex justify-space-between py-1 border-b"
                  >
                    <span>Paso {{ st.flow_tmpl_step_orden }}: {{ st.cargo || st.name_rol }}</span>
                    <v-chip size="x-small" :color="st.flag_flow_fin ? 'success' : 'blue-grey'" variant="tonal">
                      {{ st.flag_equipo ? 'Colectiva' : (st.flag_flow_fin ? 'Cierre' : 'Firma') }}
                    </v-chip>
                  </div>
                </v-card>
              </div>
            </div>
          </div>
        </div>

        <!-- MODO 2: VISTA WEB ESCRITORIO -->
        <div v-else-if="modo === 'web'" class="mx-auto" style="max-width: 960px;">
          <v-card class="pa-5 rounded-xl mb-4" border>
            <div class="d-flex justify-space-between align-center flex-wrap ga-2 mb-3">
              <div>
                <div class="text-h6 font-weight-bold text-blue-darken-4">{{ detalle?.name_template_srv }}</div>
                <div class="text-caption text-medium-emphasis">
                  {{ detalle?.codi_template_srv || 'Sin código' }} • {{ detalle?.desc_template_srv || 'Formulario operacional Terracon' }}
                </div>
              </div>
              <v-chip color="blue-darken-3" variant="tonal" size="small">
                Solo Lectura · Vista Web
              </v-chip>
            </div>

            <v-alert v-if="!segmentos.length" type="info" variant="tonal" density="compact">
              Este template no declara <code>segmentos</code> estándar en <code>body_seed</code>; revisa la pestaña <strong>Hoja A4 PDF Real</strong>.
            </v-alert>

            <div v-for="(seg, sIdx) in segmentos" :key="`w-seg-${sIdx}`" class="mb-5">
              <div class="text-subtitle-2 font-weight-bold text-blue-darken-4 bg-blue-grey-lighten-5 px-3 py-2 rounded mb-3">
                Segmento {{ sIdx + 1 }} — {{ seg.label || seg.titulo || `Sección ${sIdx + 1}` }}
              </div>
              <v-row dense>
                <v-col
                  v-for="(attr, aIdx) in (seg.attributes || [])"
                  :key="`w-a-${sIdx}-${aIdx}`"
                  :cols="12"
                  :md="(attr.type === 'textArea' || attr.type === 'labelLine' || attr.type === 'labelLineH2' || attr.type === 'matrizCheck' || attr.type === 'verDoc') ? 12 : 6"
                >
                  <div class="pa-2 rounded border bg-white h-100">
                    <div class="d-flex justify-space-between align-center ga-1 mb-1">
                      <span class="text-caption font-weight-bold text-grey-darken-3">
                        {{ attrLabel(attr) }}
                        <span v-if="attr.nullable === false || attr.required" class="text-error">*</span>
                      </span>
                      <v-chip size="x-small" color="grey-darken-1" variant="outlined">
                        {{ attr.type || 'campo' }}
                      </v-chip>
                    </div>
                    <div class="text-caption text-medium-emphasis">
                      {{ attrSummaryWeb(attr) }}
                    </div>
                  </div>
                </v-col>
              </v-row>
            </div>
          </v-card>
        </div>

        <!-- MODO 3: HOJA A4 PDF REAL -->
        <div v-else-if="modo === 'pdf'">
          <div v-if="pdfUrlEfectivo" class="d-flex flex-column ga-2">
            <div class="d-flex align-center justify-space-between flex-wrap ga-2">
              <div class="text-caption text-medium-emphasis">
                Mostrando PDF oficial real emitido en <code>DEV</code>
                <span v-if="detalle?.ultimo_id_survey"> (Survey #{{ detalle.ultimo_id_survey }} • {{ detalle.ultimo_estado_srv }})</span>
              </div>
              <v-btn
                :href="pdfUrlEfectivo"
                target="_blank"
                rel="noopener"
                size="small"
                color="blue-darken-3"
                variant="tonal"
                prepend-icon="mdi-open-in-new"
                class="text-none"
              >
                Abrir PDF en nueva pestaña
              </v-btn>
            </div>
            <div class="pdf-preview-box rounded-lg">
              <iframe :src="pdfUrlEfectivo" style="width: 100%; height: 640px; border: none;" />
            </div>
          </div>

          <v-alert v-else type="warning" variant="tonal" class="my-4">
            Este template aún no tiene un PDF firmado emitido en <code>DEV</code>. Puedes inspeccionar su estructura en las pestañas
            <strong>Móvil PWA (390×844)</strong> y <strong>Vista Web</strong>.
          </v-alert>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import apiAxios from '@/services/api'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  idTemplate: { type: [Number, String], default: null },
  pdfUrlOverride: { type: String, default: '' },
})

defineEmits(['update:modelValue'])

const modo = ref('movil')
const loading = ref(false)
const errorMsg = ref('')
const detalle = ref(null)

const segmentos = computed(() => {
  const segs = detalle.value?.body_seed?.segmentos
  return Array.isArray(segs) ? segs : []
})

const esCustom = computed(() => Boolean(detalle.value?.body_seed?.isCustom))

const totalAtributos = computed(() =>
  segmentos.value.reduce((acc, s) => acc + (Array.isArray(s.attributes) ? s.attributes.length : 0), 0)
)

const pdfUrlEfectivo = computed(() => props.pdfUrlOverride || detalle.value?.ultimo_pdf_url || '')

function attrLabel(attr) {
  return attr?.values?.quest || attr?.label || attr?.text || attr?.titulo || attr?.type || 'Campo'
}

function comboPreview(attr) {
  const opts = attr?.values?.options || attr?.options || []
  if (!opts.length) return 'Seleccionar opción...'
  return opts
    .slice(0, 3)
    .map((o) => (typeof o === 'object' ? (o.label || o.value) : String(o)))
    .join(' / ')
}

function placeholderByType(type) {
  const map = {
    datePicker: 'DD/MM/AAAA',
    dateHourPicker: 'DD/MM/AAAA HH:mm',
    number: '0',
    decimal: '0.00',
    geoLocation: 'Lat / Lng GPS automático',
  }
  return map[type] || 'Ingresar valor...'
}

function attrSummaryWeb(attr) {
  if (attr.type === 'comboBox') return `Opciones: ${comboPreview(attr)}`
  if (attr.type === 'photoCheck') return 'Selector SI / NO / N/A + evidencia fotográfica'
  if (attr.type === 'verDoc') return `Anexo: ${attr.src || attr.label || 'Documento normativo'}`
  if (attr.default) return `Valor por defecto: ${attr.default}`
  return placeholderByType(attr.type)
}

async function cargarDetalle() {
  if (!props.modelValue || !props.idTemplate) return
  loading.value = true
  errorMsg.value = ''
  detalle.value = null
  modo.value = 'movil'
  try {
    const { data } = await apiAxios.get(`/templates/${props.idTemplate}/detalle`)
    detalle.value = data?.template || null
  } catch (err) {
    errorMsg.value = err?.response?.data?.error || 'No se pudo cargar el detalle del template.'
  } finally {
    loading.value = false
  }
}

watch(() => [props.modelValue, props.idTemplate], cargarDetalle)
</script>

<style scoped>
.tri-vista-body {
  background: #f1f5f9;
  min-height: 540px;
  max-height: 78vh;
  overflow-y: auto;
}
.phone-frame {
  width: 390px;
  min-height: 680px;
  background: #0f172a;
  border-radius: 34px;
  padding: 12px;
  box-shadow: 0 22px 45px rgba(15, 23, 42, 0.35);
}
.phone-notch {
  color: #94a3b8;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.8px;
  display: flex;
  justify-content: space-between;
  padding: 2px 12px 8px;
}
.phone-screen {
  background: #f8fafc;
  border-radius: 22px;
  min-height: 630px;
  max-height: 680px;
  overflow-y: auto;
}
.phone-header {
  background: #2a3c67;
  padding: 14px 16px;
}
.fake-input {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 12px;
  color: #64748b;
}
.fake-textarea {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 8px 10px;
  min-height: 52px;
  font-size: 12px;
  color: #64748b;
}
.fake-upload {
  background: #eef4ff;
  border: 1px dashed #3b82f6;
  border-radius: 6px;
  padding: 8px 10px;
  font-size: 11.5px;
  color: #1e40af;
  display: flex;
  align-items: center;
}
.pdf-preview-box {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  overflow: hidden;
}
</style>
