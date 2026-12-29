<template>
  <v-container class="pa-3">
    <v-card class="pa-4 rounded-xl mb-3" border elevation="1">
      <div class="d-flex align-center justify-space-between mb-1">
        <div class="text-subtitle-1 font-weight-bold text-blue-darken-4 d-flex align-center ga-2">
          <v-icon color="blue-darken-3">mdi-folder-lock-outline</v-icon>
          Mis Documentos (DT)
        </div>
        <v-btn icon="mdi-refresh" size="x-small" variant="tonal" :loading="loading" @click="cargar" />
      </div>
      <div class="text-caption text-medium-emphasis">
        Bóveda privada Ord. DT N° 428/2026 • {{ perfil.nombre || 'Trabajador' }} ({{ perfil.rut || 'S/R' }})
      </div>
      <v-chip
        v-if="perfil.email_particular"
        size="x-small"
        color="success"
        variant="tonal"
        class="mt-2"
      >
        {{ perfil.email_particular }}
      </v-chip>
    </v-card>

    <div v-if="loading" class="text-center py-8">
      <v-progress-circular indeterminate color="primary" />
    </div>
    <v-alert v-else-if="errorMsg" type="error" variant="tonal" density="compact">
      {{ errorMsg }}
    </v-alert>
    <div v-else-if="!documentos.length" class="text-center py-8 text-medium-emphasis text-body-2">
      No tienes documentos laborales firmados aún.
    </div>

    <v-card
      v-for="doc in documentos"
      :key="`${doc.id_survey}-${doc.id_doc}`"
      class="pa-3 rounded-xl mb-2"
      border
      elevation="1"
    >
      <div class="d-flex justify-space-between align-start ga-2">
        <div>
          <div class="text-body-2 font-weight-bold">{{ doc.titulo }}</div>
          <div class="text-caption text-medium-emphasis">
            {{ doc.proyecto }} • {{ fmtFecha(doc.fecha_firma) }}
          </div>
          <div class="mt-1 d-flex flex-wrap ga-1">
            <v-chip size="x-small" color="blue-grey" variant="tonal">{{ doc.categoria }}</v-chip>
            <v-chip v-if="doc.sha256_hash" size="x-small" color="success" variant="outlined">
              SHA {{ doc.sha256_hash.slice(0, 8) }}...
            </v-chip>
          </div>
        </div>
        <v-btn
          size="small"
          color="blue-darken-3"
          variant="flat"
          icon="mdi-file-pdf-box"
          @click="abrirPdf(doc)"
        />
      </div>
    </v-card>

    <v-snackbar v-model="snack.open" :color="snack.color" timeout="3500">
      {{ snack.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import apiAxios from '@/services/api'

const loading = ref(false)
const errorMsg = ref('')
const perfil = ref({})
const documentos = ref([])
const snack = reactive({ open: false, text: '', color: 'error' })

function fmtFecha(val) {
  if (!val) return '—'
  try { return new Date(val).toLocaleDateString('es-CL') } catch { return String(val) }
}

async function cargar() {
  loading.value = true
  errorMsg.value = ''
  try {
    const { data } = await apiAxios.get('/mis-documentos')
    perfil.value = data?.perfil || {}
    documentos.value = Array.isArray(data?.documentos) ? data.documentos : []
  } catch (err) {
    errorMsg.value = err?.response?.data?.error || 'Error cargando tus documentos.'
  } finally {
    loading.value = false
  }
}

async function abrirPdf(doc) {
  try {
    const res = await apiAxios.get(`/mis-documentos/${doc.id_doc}/archivo`, { responseType: 'blob' })
    const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
    window.open(url, '_blank', 'noopener')
  } catch (err) {
    snack.text = err?.response?.data?.error || 'No se pudo abrir el documento PDF.'
    snack.color = 'error'
    snack.open = true
  }
}

onMounted(cargar)
</script>
