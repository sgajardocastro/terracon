<template>
  <v-container class="qr-page">
    <v-card class="qr-shell mx-auto" max-width="520" variant="outlined">
      <v-card-text class="pa-4">
        <div v-if="loading" class="text-center py-10">
          <v-progress-circular indeterminate color="primary" />
        </div>

        <v-alert v-else-if="error" type="warning" variant="tonal">
          {{ error }}
        </v-alert>

        <template v-else-if="item">
          <div class="qr-header">
            <div>
              <div class="qr-kicker">{{ isVehiculo ? 'Vehiculo' : 'Equipamiento' }}</div>
              <h1 class="qr-title">{{ itemTitle }}</h1>
              <div class="qr-subtitle">{{ itemSubtitle }}</div>
            </div>

            <v-chip
              size="small"
              :color="getDisplayEstadoColor()"
              class="font-weight-bold text-white"
              variant="flat"
            >
              {{ getDisplayEstado() }}
            </v-chip>
          </div>

          <div class="qr-info-grid">
            <div v-for="field in fields" :key="field.label" class="qr-info-item">
              <div class="qr-info-label">{{ field.label }}</div>
              <div class="qr-info-value">{{ field.value || '-' }}</div>
            </div>
          </div>

          <div class="history-head">
            <v-icon icon="mdi-history" color="primary" size="20" />
            <span>Historial de Certificaciones</span>
          </div>

          <div v-if="docs.length" class="history-list">
            <v-card
              v-for="doc in docs"
              :key="doc.id_acreditacion || doc.id_doc || JSON.stringify(doc)"
              class="history-card"
              variant="outlined"
            >
              <div class="history-card__top">
                <div>
                  <div class="history-card__title">
                    {{ doc.registro_acreditacion || doc.tipo_documento || 'Certificado' }}
                  </div>
                  <div class="history-card__caption">
                    Responsable: {{ getResponsibleName(doc) }}
                  </div>
                </div>

                <v-chip
                  size="x-small"
                  :color="getCalibrationStatusColor(doc.fecha_prox_calibracion)"
                  class="font-weight-bold text-white"
                  variant="flat"
                >
                  {{ doc.estado || getCalibrationStateLabel(doc.fecha_prox_calibracion) }}
                </v-chip>
              </div>

              <div class="history-grid">
                <div>
                  <div class="history-label">Fecha Calibracion</div>
                  <div class="history-value">{{ formatDate(doc.fecha_ult_calibracion || doc.fecha_acreditacion || doc.fecha_registro) }}</div>
                </div>
                <div>
                  <div class="history-label">Prox. Calib</div>
                  <div class="history-value">{{ formatDate(doc.fecha_prox_calibracion) }}</div>
                </div>
                <div>
                  <div class="history-label">Presion</div>
                  <div class="history-value">{{ doc.json_data?.presion || item.presion || 'NA' }}</div>
                </div>
              </div>

              <div class="history-actions">
                <div class="history-action-group">
                  <span class="history-label">Fotos</span>
                  <div v-if="getParsedDocs(doc.fotografias).length" class="photo-row">
                    <v-avatar
                      v-for="(photo, idx) in getParsedDocs(doc.fotografias)"
                      :key="idx"
                      size="36"
                      class="cursor-pointer photo-thumb"
                      color="grey-lighten-4"
                      @click="openPhoto(photo)"
                    >
                      <v-img :src="getFileUrl(photo)" cover />
                    </v-avatar>
                  </div>
                  <span v-else class="history-empty">-</span>
                </div>

                <div class="history-action-group">
                  <span class="history-label">Documentos</span>
                  <div v-if="getParsedDocs(doc.documentos_adjuntos).length" class="doc-row">
                    <v-btn
                      v-for="(file, idx) in getParsedDocs(doc.documentos_adjuntos)"
                      :key="idx"
                      icon="mdi-file-document-outline"
                      size="small"
                      density="comfortable"
                      variant="tonal"
                      color="primary"
                      title="Ver documento"
                      @click="openDocument(file)"
                    />
                  </div>
                  <span v-else class="history-empty">-</span>
                </div>
              </div>
            </v-card>
          </div>

          <div v-else class="empty-history">
            Sin documentacion registrada.
          </div>
        </template>
      </v-card-text>
    </v-card>

    <v-dialog v-model="previewOpen" fullscreen>
      <v-card class="preview-shell">
        <v-toolbar color="primary" density="comfortable">
          <v-toolbar-title class="text-subtitle-1">{{ previewTitle }}</v-toolbar-title>
          <v-spacer />
          <v-btn icon="mdi-close" variant="text" @click="previewOpen = false" />
        </v-toolbar>

        <div class="preview-body">
          <v-img
            v-if="previewType === 'image'"
            :src="previewUrl"
            contain
            max-height="calc(100vh - 64px)"
          />
          <iframe
            v-else
            :src="previewUrl"
            title="Documento"
            class="doc-frame"
          />
        </div>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import apiAxios from '@/services/api'

const props = defineProps({
  tipo: { type: String, default: 'equipamiento' }
})

const route = useRoute()
const loading = ref(false)
const error = ref('')
const item = ref(null)
const docs = ref([])
const usersMap = ref({})
const previewOpen = ref(false)
const previewUrl = ref('')
const previewTitle = ref('')
const previewType = ref('document')

const API_BASE = (process.env.VUE_APP_API_BASE_URL || '').replace(/\/$/, '')

const isVehiculo = computed(() => props.tipo === 'vehiculo')
const latestDoc = computed(() => docs.value?.[0] || null)
const itemTitle = computed(() => {
  if (!item.value) return ''
  return isVehiculo.value
    ? (item.value.nombre_vehiculo || item.value.patente || `Equipo ${item.value.id_equipo}`)
    : (item.value.marca || `Equipo ${item.value.id_equipo}`)
})
const itemSubtitle = computed(() => {
  if (!item.value) return ''
  return isVehiculo.value
    ? `Patente ${item.value.patente || '-'}`
    : `Serie ${item.value.serie || '-'}`
})

const fields = computed(() => {
  if (!item.value) return []
  if (isVehiculo.value) {
    return [
      { label: 'ID', value: item.value.id_equipo },
      { label: 'Vehiculo', value: item.value.nombre_vehiculo },
      { label: 'Patente', value: item.value.patente },
      { label: 'Responsable', value: getDisplayUsuario() },
      { label: 'Ult. Calib', value: getDisplayUltCalib() },
      { label: 'Prox. Calib', value: getDisplayProxCalib() }
    ]
  }

  return [
    { label: 'ID', value: item.value.id_equipo },
    { label: 'Tipo', value: item.value.tipo },
    { label: 'Presion', value: getDisplayPresion() },
    { label: 'Responsable', value: getDisplayUsuario() },
    { label: 'Ult. Calib', value: getDisplayUltCalib() },
    { label: 'Prox. Calib', value: getDisplayProxCalib() }
  ]
})

onMounted(async () => {
  await fetchUsers()
  await fetchData()
})

function normalizeText(v) {
  return String(v ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function toNum(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

function formatDate(v) {
  if (!v) return '-'
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return String(v).slice(0, 10) || '-'
  return d.toLocaleDateString('es-CL')
}

function getCalibrationStateLabel(fechaProx) {
  if (!fechaProx) return 'NA'
  const color = getCalibrationStatusColor(fechaProx)
  if (color === 'red') return 'Vencido'
  if (color === 'amber') return 'Por Vencer'
  return 'Vigente'
}

function getCalibrationStatusColor(fechaProx) {
  if (!fechaProx) return 'grey'
  const today = new Date()
  const prox = new Date(fechaProx)
  if (Number.isNaN(prox.getTime())) return 'grey'
  today.setHours(0, 0, 0, 0)
  prox.setHours(0, 0, 0, 0)
  const diffDays = Math.ceil((prox - today) / (1000 * 60 * 60 * 24))
  if (diffDays <= 0) return 'red'
  if (diffDays <= 14) return 'amber'
  return 'green'
}

async function fetchUsers() {
  try {
    const response = await apiAxios.get('/servicio/leanglobal/obtenerUsuarios')
    const rows = Array.isArray(response?.data) ? response.data : []
    rows.forEach((u) => {
      usersMap.value[u.id_user] = `${u.name_frst || ''} ${u.apellido_pat || ''}`.trim() || `Usuario ${u.id_user}`
    })
  } catch {
    usersMap.value = {}
  }
}

async function fetchData() {
  const id = toNum(route.query.id)
  if (!id) {
    error.value = 'QR sin identificador valido.'
    return
  }

  loading.value = true
  error.value = ''

  try {
    if (isVehiculo.value) {
      await fetchVehiculo(id)
    } else {
      await fetchEquipamiento(id)
    }
  } catch {
    error.value = 'No se pudo cargar la informacion del equipo.'
  } finally {
    loading.value = false
  }
}

async function fetchVehiculo(id) {
  const [equiposRes, movilesRes, docsRes] = await Promise.all([
    apiAxios.get('/tequ-equipos'),
    apiAxios.get('/servicio/leanglobal/obtenerEquiposMoviles'),
    apiAxios.get(`/tequ-documentacion/${id}`).catch(() => ({ data: { data: [] } }))
  ])

  const equiposRaw = Array.isArray(equiposRes?.data?.data) ? equiposRes.data.data : []
  const movilesRaw = Array.isArray(movilesRes?.data) ? movilesRes.data : []
  const base = equiposRaw.find(e => Number(e?.id_equipo) === id)
  const movil = movilesRaw.find(e => Number(e?.id_equipo) === id) || {}

  if (!base && !movil?.id_equipo) {
    error.value = 'Vehiculo no encontrado.'
    return
  }

  item.value = {
    id_equipo: id,
    nombre_vehiculo: movil?.json_data?.nombre || movil?.elemento || base?.json_data?.nombre || '',
    patente: movil?.patente || movil?.json_data?.patente || base?.json_data?.patente || base?.numero_serie || '',
    nombre_responsable: movil?.nombre || base?.json_data?.nombre_responsable || ''
  }
  docs.value = await hydrateCerts(Array.isArray(docsRes?.data?.data) ? docsRes.data.data : [])
}

async function fetchEquipamiento(id) {
  const [equiposRes, docsRes] = await Promise.all([
    apiAxios.get('/servicio/leanglobal/obtenerEquipoAcreditacion'),
    apiAxios.get(`/tequ-documentacion/${id}`).catch(() => ({ data: { data: [] } }))
  ])

  const rows = Array.isArray(equiposRes?.data?.data)
    ? equiposRes.data.data
    : (Array.isArray(equiposRes?.data) ? equiposRes.data : [])
  const e = rows.find(row => Number(row?.id_equipo) === id)

  if (!e) {
    error.value = 'Equipamiento no encontrado.'
    return
  }

  item.value = {
    id_equipo: id,
    marca: e?.marca || e?.json_data?.marca || '-',
    serie: e?.numero_serie || e?.json_data?.serie || '-',
    tipo: e?.tipo_equipo || e?.elemento || '-',
    presion: e?.json_data?.presion ?? 'NA',
    nombre_responsable: e?.json_data?.nombre_responsable || ''
  }
  docs.value = await hydrateCerts((Array.isArray(docsRes?.data?.data) ? docsRes.data.data : [])
    .filter(doc => {
      const tipo = normalizeText(doc?.tipo_equipo || doc?.elemento || '')
      return !tipo.includes('equipo movil') && !tipo.includes('vehiculo')
    }))
}

async function hydrateCerts(certs) {
  const rows = Array.isArray(certs) ? certs : []
  for (const cert of rows) {
    cert.fotografias = await hydrateDocField(cert.fotografias)
    cert.documentos_adjuntos = await hydrateDocField(cert.documentos_adjuntos)
  }
  return rows.sort((a, b) => (b.id_acreditacion || 0) - (a.id_acreditacion || 0))
}

async function hydrateDocField(fieldValue) {
  if (!fieldValue) return []

  let files = []
  try {
    files = typeof fieldValue === 'string' ? JSON.parse(fieldValue) : fieldValue
  } catch {
    return []
  }

  if (!Array.isArray(files)) return []

  return Promise.all(
    files.map(async (file) => {
      if (file.name_doc_interno) return file

      const id = file.id || file.id_doc
      if (!id) return file

      try {
        const res = await apiAxios.get(`/archivo/id/${id}`)
        if (res.data?.data) {
          return {
            ...file,
            name_doc_interno: res.data.data.name_doc_interno
          }
        }
      } catch {
        return file
      }
      return file
    })
  )
}

function getParsedDocs(files) {
  if (!files) return []
  if (Array.isArray(files)) return files
  try {
    const parsed = JSON.parse(files)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function getFileUrl(file) {
  if (!file || !API_BASE) return ''
  const filename = typeof file === 'string' ? file : file.name_doc_interno || file.filename || file.file
  if (!filename) return ''
  return `${API_BASE}/archivo/terracon/${filename}`
}

function getResponsibleName(doc) {
  if (doc?.id_usuario_responsable) return usersMap.value[doc.id_usuario_responsable] || `Usuario ${doc.id_usuario_responsable}`
  return doc?.nombre_responsable || doc?.usuario || item.value?.nombre_responsable || '-'
}

function getDisplayPresion() {
  return latestDoc.value?.json_data?.presion || item.value?.presion || 'NA'
}

function getDisplayUsuario() {
  if (latestDoc.value?.id_usuario_responsable) return getResponsibleName(latestDoc.value)
  return item.value?.nombre_responsable || '-'
}

function getDisplayUltCalib() {
  return formatDate(latestDoc.value?.fecha_ult_calibracion)
}

function getDisplayProxCalib() {
  return formatDate(latestDoc.value?.fecha_prox_calibracion)
}

function getDisplayEstado() {
  return latestDoc.value?.fecha_prox_calibracion
    ? getCalibrationStateLabel(latestDoc.value.fecha_prox_calibracion)
    : 'NA'
}

function getDisplayEstadoColor() {
  return latestDoc.value?.fecha_prox_calibracion
    ? getCalibrationStatusColor(latestDoc.value.fecha_prox_calibracion)
    : 'grey'
}

function openPhoto(file) {
  const url = getFileUrl(file)
  if (!url) return
  previewUrl.value = url
  previewTitle.value = 'Foto'
  previewType.value = 'image'
  previewOpen.value = true
}

function openDocument(file) {
  const url = getFileUrl(file)
  if (!url) return
  previewUrl.value = url
  previewTitle.value = file.name_doc_orig || file.nombre || file.name || 'Documento'
  previewType.value = 'document'
  previewOpen.value = true
}
</script>

<style scoped>
.qr-page {
  min-height: 100vh;
  background: #f5f7fb;
  padding: 12px;
}

.qr-shell {
  border-color: #dbe3ef;
  border-radius: 12px;
  background: #ffffff;
}

.qr-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}

.qr-kicker {
  color: #64748b;
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
}

.qr-title {
  color: #0f172a;
  font-size: 1.15rem;
  line-height: 1.2;
  font-weight: 800;
  margin: 2px 0;
}

.qr-subtitle {
  color: #475569;
  font-size: 0.86rem;
  font-weight: 600;
}

.qr-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 16px;
}

.qr-info-item {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #f8fafc;
  padding: 8px;
  min-width: 0;
}

.qr-info-label,
.history-label {
  color: #64748b;
  font-size: 0.68rem;
  font-weight: 800;
  text-transform: uppercase;
}

.qr-info-value,
.history-value {
  color: #1e293b;
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.25;
  word-break: break-word;
}

.history-head {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #334155;
  font-size: 0.92rem;
  font-weight: 800;
  margin: 4px 0 10px;
}

.history-list {
  display: grid;
  gap: 10px;
}

.history-card {
  border-color: #dbe3ef;
  border-radius: 10px;
  padding: 10px;
}

.history-card__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 10px;
}

.history-card__title {
  color: #0f172a;
  font-size: 0.92rem;
  font-weight: 800;
}

.history-card__caption {
  color: #64748b;
  font-size: 0.76rem;
  font-weight: 600;
}

.history-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.history-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 12px;
}

.history-action-group {
  border-top: 1px solid #eef2f7;
  padding-top: 8px;
}

.photo-row,
.doc-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.photo-thumb {
  border: 1px solid #dbe3ef;
}

.history-empty,
.empty-history {
  color: #94a3b8;
  font-size: 0.86rem;
}

.empty-history {
  border: 1px dashed #cbd5e1;
  border-radius: 10px;
  padding: 16px;
  text-align: center;
}

.cursor-pointer {
  cursor: pointer;
}

.preview-shell {
  background: #ffffff;
}

.preview-body {
  height: calc(100vh - 56px);
  background: #0f172a;
}

.doc-frame {
  width: 100%;
  height: 100%;
  border: 0;
  background: #ffffff;
}

@media (max-width: 380px) {
  .qr-info-grid,
  .history-grid,
  .history-actions {
    grid-template-columns: 1fr;
  }
}
</style>
