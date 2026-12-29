<template>
  <v-dialog
    :model-value="modelValue"
    max-width="1240"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card class="rounded-xl">
      <v-toolbar color="blue-darken-4" density="compact" dark>
        <v-icon class="ml-3 mr-2">mdi-file-pdf-box</v-icon>
        <v-toolbar-title class="text-subtitle-1 font-weight-bold">
          {{ titulo || `Documento #${idDoc}` }}
        </v-toolbar-title>
        <v-spacer />
        <v-btn
          v-if="blobUrl"
          variant="text"
          prepend-icon="mdi-download"
          class="text-none"
          @click="descargar"
        >
          Descargar PDF
        </v-btn>
        <v-btn icon="mdi-close" @click="$emit('update:modelValue', false)" />
      </v-toolbar>

      <v-card-text class="pa-3">
        <v-row dense>
          <v-col cols="12" md="8">
            <div class="pdf-box rounded-lg d-flex align-center justify-center">
              <v-progress-circular v-if="loading" indeterminate color="primary" size="42" />
              <iframe
                v-else-if="blobUrl"
                :src="blobUrl"
                style="width: 100%; height: 680px; border: none;"
              />
              <div v-else class="text-center pa-6 text-medium-emphasis">
                <v-icon size="48" color="grey-lighten-1">mdi-file-alert-outline</v-icon>
                <div class="mt-2">{{ errorMsg || 'No se pudo cargar el documento PDF.' }}</div>
              </div>
            </div>
          </v-col>
          <v-col cols="12" md="4" style="max-height: 680px; overflow-y: auto;">
            <TrazabilidadCustodiaDrawer
              :integridad="trazabilidad?.integridad"
              :eventos="trazabilidad?.eventos || []"
              :notificaciones="trazabilidad?.notificaciones_smtp || []"
            />
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import apiAxios from '@/services/api'
import TrazabilidadCustodiaDrawer from './TrazabilidadCustodiaDrawer.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  idDoc: { type: [Number, String], default: null },
  titulo: { type: String, default: '' },
  archivoUrl: { type: String, default: '' },
  trazabilidadUrl: { type: String, default: '' },
  bearerToken: { type: String, default: '' },
})

defineEmits(['update:modelValue'])

const loading = ref(false)
const blobUrl = ref('')
const errorMsg = ref('')
const trazabilidad = ref(null)

function clearBlob() {
  if (blobUrl.value) {
    URL.revokeObjectURL(blobUrl.value)
    blobUrl.value = ''
  }
}

async function cargar() {
  clearBlob()
  errorMsg.value = ''
  trazabilidad.value = null
  if (!props.modelValue || !props.idDoc || !props.archivoUrl) return

  loading.value = true
  try {
    const headers = props.bearerToken ? { Authorization: `Bearer ${props.bearerToken}` } : {}
    const [pdfRes, trazRes] = await Promise.all([
      apiAxios.get(props.archivoUrl, { responseType: 'blob', headers }),
      props.trazabilidadUrl ? apiAxios.get(props.trazabilidadUrl, { headers }).catch(() => ({ data: null })) : Promise.resolve({ data: null }),
    ])
    blobUrl.value = URL.createObjectURL(new Blob([pdfRes.data], { type: 'application/pdf' }))
    trazabilidad.value = trazRes?.data || null
  } catch (err) {
    errorMsg.value = err?.response?.data?.error || 'Error cargando el PDF real desde el servidor.'
  } finally {
    loading.value = false
  }
}

function descargar() {
  if (!blobUrl.value) return
  const a = document.createElement('a')
  a.href = blobUrl.value
  a.download = `${(props.titulo || `documento_${props.idDoc}`).replace(/[^A-Za-z0-9_-]/g, '_')}.pdf`
  a.click()
}

watch(() => [props.modelValue, props.idDoc, props.archivoUrl], cargar)
onBeforeUnmount(clearBlob)
</script>

<style scoped>
.pdf-box {
  background: #f1f5f9;
  min-height: 680px;
  border: 1px solid #cbd5e1;
  overflow: hidden;
}
</style>
