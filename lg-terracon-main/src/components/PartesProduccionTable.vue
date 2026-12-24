<template>
  <div class="partes-produccion-container">
    <!-- Tabular View Section (PPDs) -->
    <v-row dense>
      <v-col cols="12">
        <v-card
          class="pa-4 rounded-xl border"
          variant="flat"
          style="border-color: #e2e8f0 !important;"
        >
          <div class="d-flex align-center justify-space-between mb-4 flex-wrap gap-3">
            <div class="d-flex align-center">
              <v-avatar
                color="primary-lighten-5"
                size="40"
                class="mr-3"
              >
                <v-icon
                  icon="mdi-table-large"
                  color="primary"
                  size="22"
                />
              </v-avatar>
              <div>
                <span class="text-subtitle-1 font-weight-black text-slate-800">Partes de Producción Diaria (PPD)</span>
                <div class="text-caption text-slate-500">
                  Listado y estados de firmas de informes diarios
                </div>
              </div>
            </div>

            <!-- Filtros de Fecha y Búsqueda específicos de Partes de Producción -->
            <div class="d-flex align-center flex-wrap gap-3">
              <!-- Selector Fecha Desde -->
              <v-menu
                v-model="menuDesde"
                :close-on-content-click="false"
                location="bottom start"
              >
                <template #activator="{ props: menuProps }">
                  <v-text-field
                    v-bind="menuProps"
                    :model-value="formatDateDisplay(localFechaDesde)"
                    label="Fecha Desde"
                    prepend-inner-icon="mdi-calendar"
                    density="compact"
                    variant="outlined"
                    hide-details
                    readonly
                    style="min-width: 220px; width: 225px; cursor: pointer;"
                    clearable
                    @click:clear="localFechaDesde = ''; loadPpdReports()"
                  />
                </template>
                <v-card>
                  <v-date-picker
                    :model-value="parseDateObj(localFechaDesde)"
                    density="compact"
                    color="primary"
                    show-adjacent-months
                    @update:model-value="onSelectDesde"
                  />
                </v-card>
              </v-menu>

              <!-- Selector Fecha Hasta -->
              <v-menu
                v-model="menuHasta"
                :close-on-content-click="false"
                location="bottom start"
              >
                <template #activator="{ props: menuProps }">
                  <v-text-field
                    v-bind="menuProps"
                    :model-value="formatDateDisplay(localFechaHasta)"
                    label="Fecha Hasta"
                    prepend-inner-icon="mdi-calendar"
                    density="compact"
                    variant="outlined"
                    hide-details
                    readonly
                    style="min-width: 220px; width: 225px; cursor: pointer;"
                    clearable
                    @click:clear="localFechaHasta = ''; loadPpdReports()"
                  />
                </template>
                <v-card>
                  <v-date-picker
                    :model-value="parseDateObj(localFechaHasta)"
                    density="compact"
                    color="primary"
                    show-adjacent-months
                    @update:model-value="onSelectHasta"
                  />
                </v-card>
              </v-menu>

              <!-- Botón Filtrar -->
              <v-btn
                color="primary"
                variant="flat"
                prepend-icon="mdi-filter"
                class="font-weight-bold px-4"
                size="small"
                height="40"
                @click="loadPpdReports()"
              >
                Filtrar
              </v-btn>

              <!-- Search field -->
              <v-text-field
                v-model="searchQuery"
                prepend-inner-icon="mdi-magnify"
                label="Buscar..."
                density="compact"
                variant="outlined"
                hide-details
                style="min-width: 200px; width: 220px;"
                class="rounded-lg"
              />
            </div>
          </div>

          <v-data-table
            :headers="headers"
            :items="ppdReports"
            :search="searchQuery"
            density="comfortable"
            class="ppd-data-table border rounded-xl overflow-hidden"
            :loading="loadingReports"
            loading-text="Cargando informes PPD..."
            no-data-text="No se encontraron reportes PPD en el rango seleccionado."
            :items-per-page="10"
            :items-per-page-options="[5, 10, 20, 50]"
            show-expand
            item-value="idSurvey"
          >
            <!-- Format Fecha -->
            <template #[`item.fecha`]="{ item }">
              <span class="font-weight-bold text-slate-800">{{ formatDateString(item.fecha) }}</span>
            </template>

            <!-- Format KM -->
            <template #[`item.km`]="{ item }">
              <span
                v-if="Number(item.km) > 0"
                class="font-weight-bold text-slate-800"
              >{{ item.km }} KM</span>
              <span
                v-else
                class="text-slate-400"
              >—</span>
            </template>

            <!-- Format Cameras -->
            <template #[`item.camaras`]="{ item }">
              <v-chip
                v-if="item.camaras > 0"
                size="small"
                color="teal"
                variant="flat"
                class="text-white font-weight-bold"
              >
                {{ item.camaras }} cdo.
              </v-chip>
              <span
                v-else
                class="text-slate-400"
              >—</span>
            </template>

            <!-- Format Acceso al informe -->
            <template #[`item.acciones`]="{ item }">
              <v-btn
                size="small"
                variant="flat"
                color="primary"
                prepend-icon="mdi-file-document-outline"
                class="font-weight-bold px-4 rounded-lg"
                @click="openReportModalFromReport(item)"
              >
                Ver Reporte
              </v-btn>
              <v-btn
                v-if="getPdfUrlForReport(item)"
                size="small"
                variant="flat"
                color="success"
                prepend-icon="mdi-file-pdf-box"
                class="font-weight-bold px-4 ml-2 text-white rounded-lg"
                :href="getPdfUrlForReport(item)"
                target="_blank"
              >
                Ver PDF
              </v-btn>
            </template>

            <!-- Expanded row slot to show nested list of activities -->
            <template #expanded-row="{ columns, item }">
              <tr>
                <td
                  :colspan="columns.length"
                  class="bg-slate-50 pa-4"
                >
                  <v-card
                    variant="outlined"
                    class="border rounded-lg bg-white overflow-hidden"
                    style="border-color: #e2e8f0 !important;"
                  >
                    <v-table
                      density="compact"
                      class="text-caption"
                    >
                      <thead>
                        <tr style="background-color: #f8fafc;">
                          <th class="text-left font-weight-bold text-slate-700">
                            EDT
                          </th>
                          <th class="text-left font-weight-bold text-slate-700">
                            Partida
                          </th>
                          <th class="text-left font-weight-bold text-slate-700">
                            Actividad de Mantención
                          </th>
                          <th class="text-left font-weight-bold text-slate-700">
                            Geoloc
                          </th>
                          <th class="text-left font-weight-bold text-slate-700">
                            Oleoducto
                          </th>
                          <th class="text-left font-weight-bold text-slate-700">
                            Supervisor
                          </th>
                          <th class="text-left font-weight-bold text-slate-700">
                            Patrulla
                          </th>
                          <th class="text-center font-weight-bold text-slate-700">
                            Km Mantención
                          </th>
                          <th class="text-center font-weight-bold text-slate-700">
                            Cámaras
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="act in getActivitiesForDate(item)"
                          :key="act.idTarea"
                        >
                          <td class="py-2">
                            <v-chip
                              size="x-small"
                              variant="tonal"
                              color="slate-600"
                              class="font-weight-bold"
                            >
                              {{ act.codigoEdt || '—' }}
                            </v-chip>
                          </td>
                          <td class="py-2">
                            {{ act.partida }}
                          </td>
                          <td class="py-2 font-weight-bold text-slate-800">
                            {{ act.actividad }}
                          </td>
                          <td class="py-2">
                            <v-chip
                              v-if="act.lat && act.lon"
                              size="x-small"
                              color="primary"
                              variant="tonal"
                              class="font-weight-bold cursor-pointer"
                              style="cursor: pointer;"
                              title="Haga clic para ver ubicación en el mapa"
                              @click="openGeoModal(act)"
                            >
                              <v-icon
                                icon="mdi-map-marker"
                                size="14"
                                color="error"
                                class="mr-1"
                              />
                              {{ Number(act.lat).toFixed(4) }}, {{ Number(act.lon).toFixed(4) }}
                            </v-chip>
                            <span
                              v-else
                              class="text-slate-400 text-caption"
                            >—</span>
                          </td>
                          <td class="py-2">
                            {{ act.oleoducto }}
                          </td>
                          <td class="py-2 font-weight-medium text-slate-700">
                            {{ act.supervisor || 'Supervisor' }}
                          </td>
                          <td class="py-2">
                            {{ act.patrullas }}
                          </td>
                          <td class="py-2 text-center font-weight-bold">
                            {{ act.kmMantencion ? act.kmMantencion + ' KM' : '—' }}
                          </td>
                          <td class="py-2 text-center">
                            <v-chip
                              v-if="Number(act.camarasRealizadas) > 0"
                              size="x-small"
                              color="teal"
                              variant="flat"
                              class="text-white font-weight-bold"
                            >
                              {{ act.camarasRealizadas }}
                            </v-chip>
                            <span
                              v-else
                              class="text-slate-400"
                            >—</span>
                          </td>
                        </tr>
                        <tr v-if="!getActivitiesForDate(item).length">
                          <td
                            colspan="8"
                            class="text-center py-4 text-slate-400 italic"
                          >
                            No se registraron actividades para este día.
                          </td>
                        </tr>
                      </tbody>
                    </v-table>
                  </v-card>
                </td>
              </tr>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>

    <!-- Report Dialog Modal -->
    <v-dialog
      v-model="showReportModal"
      :max-width="smAndDown ? '100%' : 1000"
      :fullscreen="smAndDown"
      scrollable
    >
      <v-card class="d-flex flex-column rounded-xl overflow-hidden">
        <v-toolbar
          color="primary"
          density="compact"
          class="text-white px-4"
        >
          <v-toolbar-title class="font-weight-bold text-subtitle-1 d-flex align-center">
            <v-icon
              icon="mdi-file-document-box-multiple-outline"
              class="mr-2"
            />
            Parte de Producción Diaria (PPD) - Módulo Técnico
          </v-toolbar-title>
          <v-spacer />
          <v-btn
            icon
            color="white"
            variant="text"
            @click="showReportModal = false"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>

        <v-card-text
          class="pa-6 bg-slate-50"
          style="max-height: 80vh;"
        >
          <PpdReportDocument
            v-if="showReportModal"
            :survey-id="reportSurveyData?.id_survey"
            :proyecto-id="props.proyectoId"
            :fecha="selectedRow?.fecha"
            :gantt-tasks="ganttTasks"
            @signed="handleReportSigned"
          />
        </v-card-text>

        <v-card-actions class="pa-4 bg-slate-100 border-top justify-end">
          <v-btn
            color="slate-600"
            variant="flat"
            class="text-white font-weight-bold rounded-lg"
            @click="showReportModal = false"
          >
            Cerrar Visualizador
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Geo Map Modal (Leaflet / OSM) -->
    <v-dialog
      v-model="showGeoModal"
      max-width="650"
      scrollable
    >
      <v-card class="rounded-xl overflow-hidden">
        <v-toolbar
          color="slate-900"
          density="compact"
          class="text-white px-4"
        >
          <v-toolbar-title class="font-weight-bold text-subtitle-1 d-flex align-center">
            <v-icon
              icon="mdi-map-marker-radius"
              color="error"
              class="mr-2"
            />
            Ubicación de Actividad en Terreno
          </v-toolbar-title>
          <v-spacer />
          <v-btn
            icon
            color="white"
            variant="text"
            @click="showGeoModal = false"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>

        <v-card-text class="pa-4 bg-slate-50">
          <div
            v-if="selectedGeoAct"
            class="mb-1"
          >
            <div class="d-flex align-center justify-space-between flex-wrap gap-2 mb-2">
              <div>
                <span class="text-subtitle-2 font-weight-bold text-slate-800">{{ selectedGeoAct.actividad }}</span>
                <div class="text-caption text-slate-500">
                  <strong>EDT:</strong> {{ selectedGeoAct.codigoEdt || '—' }} | <strong>Partida:</strong> {{ selectedGeoAct.partida }}
                </div>
              </div>
              <v-chip
                size="small"
                color="primary"
                variant="flat"
                class="font-weight-bold text-white"
              >
                {{ selectedGeoAct.supervisor || 'Supervisor' }}
              </v-chip>
            </div>

            <div class="d-flex align-center justify-space-between bg-white pa-2 rounded-lg border text-caption mb-3">
              <div>
                <strong class="text-slate-700">Coordenadas:</strong>
                <span class="text-primary font-weight-bold ml-1">{{ Number(selectedGeoAct.lat).toFixed(6) }}, {{ Number(selectedGeoAct.lon).toFixed(6) }}</span>
              </div>
              <div v-if="selectedGeoAct.oleoducto && selectedGeoAct.oleoducto !== 'N/A'">
                <strong class="text-slate-700">Oleoducto:</strong>
                <span class="text-slate-800 font-weight-bold ml-1">{{ selectedGeoAct.oleoducto }} {{ selectedGeoAct.linea ? '/ ' + selectedGeoAct.linea : '' }}</span>
              </div>
            </div>

            <div
              class="rounded-lg overflow-hidden border"
              style="height: 380px; width: 100%; border-color: #cbd5e1 !important;"
            >
              <iframe
                v-if="selectedGeoAct.lat && selectedGeoAct.lon"
                :key="'geo-map-' + selectedGeoAct.lat + '-' + selectedGeoAct.lon"
                :src="getOsmEmbedUrl(selectedGeoAct.lat, selectedGeoAct.lon)"
                width="100%"
                height="100%"
                style="border: none;"
                loading="eager"
              />
            </div>
          </div>
        </v-card-text>

        <v-card-actions class="pa-3 bg-slate-100 border-top justify-space-between">
          <v-btn
            v-if="selectedGeoAct?.lat && selectedGeoAct?.lon"
            variant="text"
            color="primary"
            prepend-icon="mdi-google-maps"
            class="font-weight-bold text-caption"
            :href="`https://www.google.com/maps/search/?api=1&query=${selectedGeoAct.lat},${selectedGeoAct.lon}`"
            target="_blank"
          >
            Abrir en Google Maps
          </v-btn>
          <v-btn
            color="slate-700"
            variant="flat"
            size="small"
            class="text-white font-weight-bold rounded-lg px-4"
            @click="showGeoModal = false"
          >
            Cerrar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue'
import apiAxios from '@/services/api'
import PpdReportDocument from './PpdReportDocument.vue'
import { useDisplay } from 'vuetify'

const { smAndDown } = useDisplay()

const props = defineProps({
  fechaDesde: String,
  fechaHasta: String,
  clienteId: [String, Number],
  proyectoId: [String, Number]
})

// 🔹 Rango por defecto: 30 días atrás y 30 días adelante desde hoy
const today = new Date()
const d30Before = new Date(today)
d30Before.setDate(d30Before.getDate() - 30)
const iso30DaysBefore = d30Before.toISOString().split('T')[0]

const d30After = new Date(today)
d30After.setDate(d30After.getDate() + 30)
const iso30DaysAfter = d30After.toISOString().split('T')[0]

const localFechaDesde = ref(props.fechaDesde || iso30DaysBefore)
const localFechaHasta = ref(props.fechaHasta || iso30DaysAfter)

const menuDesde = ref(false)
const menuHasta = ref(false)

const formatDateDisplay = (dateStr) => {
  if (!dateStr) return ''
  const parts = String(dateStr).split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return String(dateStr)
}

const parseDateObj = (dateStr) => {
  if (!dateStr) return null
  const parts = String(dateStr).split('-')
  if (parts.length === 3) {
    const y = Number(parts[0])
    const m = Number(parts[1]) - 1
    const d = Number(parts[2])
    return new Date(y, m, d, 12, 0, 0)
  }
  const d = new Date(dateStr)
  return Number.isNaN(d.getTime()) ? null : d
}

const onSelectDesde = (val) => {
  if (!val) {
    localFechaDesde.value = ''
    menuDesde.value = false
    loadPpdReports()
    return
  }
  const d = Array.isArray(val) ? val[0] : val
  if (d instanceof Date && !Number.isNaN(d.getTime())) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    localFechaDesde.value = `${y}-${m}-${day}`
  } else if (typeof d === 'string' && d.match(/^\d{4}-\d{2}-\d{2}/)) {
    localFechaDesde.value = d.slice(0, 10)
  }
  menuDesde.value = false
  loadPpdReports()
}

const onSelectHasta = (val) => {
  if (!val) {
    localFechaHasta.value = ''
    menuHasta.value = false
    loadPpdReports()
    return
  }
  const d = Array.isArray(val) ? val[0] : val
  if (d instanceof Date && !Number.isNaN(d.getTime())) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    localFechaHasta.value = `${y}-${m}-${day}`
  } else if (typeof d === 'string' && d.match(/^\d{4}-\d{2}-\d{2}/)) {
    localFechaHasta.value = d.slice(0, 10)
  }
  menuHasta.value = false
  loadPpdReports()
}

const ganttTasks = ref([])
const loadingTasks = ref(false)
const searchQuery = ref('')

const headers = [
  { title: '', key: 'data-table-expand' },
  { title: 'Fecha', key: 'fecha', sortable: true },
  { title: 'Cantidad Km', key: 'km', sortable: true },
  { title: 'Cámaras', key: 'camaras', sortable: true },
  { title: 'Acceso al informe', key: 'acciones', sortable: false }
]

const showReportModal = ref(false)
const selectedRow = ref(null)
const reportSurveyData = ref(null)
const ppdReports = ref([])
const loadingReports = ref(false)

const showGeoModal = ref(false)
const selectedGeoAct = ref(null)

const openGeoModal = (act) => {
  selectedGeoAct.value = act
  showGeoModal.value = true
}

const getOsmEmbedUrl = (lat, lon) => {
  const nLat = Number(lat)
  const nLon = Number(lon)
  const delta = 0.008
  const bbox = `${nLon - delta}%2C${nLat - delta}%2C${nLon + delta}%2C${nLat + delta}`
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${nLat}%2C${nLon}`
}

// Utility functions
const toYmd = (v) => {
  if (!v) return ''
  const s = String(v).trim()
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return `${m[1]}-${m[2]}-${m[3]}`
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 10)
}

const getPdfUrlForReport = (item) => {
  if (!item) return null
  const directPdf = item.url_pdf || item.urlPdf
  const ARCHIVO_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://servidor.leanglobal.cl'
  if (directPdf) {
    return directPdf.startsWith('http') ? directPdf : `${ARCHIVO_BASE_URL}/archivo/ppd/${directPdf}`
  }
  
  const targetDate = toYmd(item.fecha)
  if (!targetDate) return null
  
  const tasks = ganttTasks.value || []
  for (const task of tasks) {
    let diarios = []
    if (Array.isArray(task.json_data)) {
      diarios = task.json_data
    } else if (typeof task.json_data === 'string') {
      try {
        diarios = JSON.parse(task.json_data)
      } catch {
        diarios = []
      }
    }
    if (!Array.isArray(diarios)) continue
    
    for (const entry of diarios) {
      const entryDate = toYmd(entry.fecha || entry.date || entry.dia || '')
      if (entryDate === targetDate) {
        const pdfName = entry.pdf || entry.pdf_name || entry.name_doc_interno
        if (pdfName) {
          return `${ARCHIVO_BASE_URL}/archivo/ppd/${pdfName}`
        }
      }
    }
  }
  return null
}

const normalizeText = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()

const toNumberSafe = (v) => {
  if (v === null || v === undefined) return 0
  const n = parseFloat(String(v).replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}

const formatDateString = (dateStr) => {
  if (!dateStr) return ''
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`
  }
  return dateStr
}

// Flat computed list of reported tasks per date (PPD Rows)
const ppdRows = computed(() => {
  const rows = []
  const tasks = ganttTasks.value || []
  const tasksMap = new Map(tasks.map((t) => [String(t.id_tarea), t]))

  const desde = toYmd(props.fechaDesde)
  const hasta = toYmd(props.fechaHasta)

  for (const task of tasks) {
    let diarios = task.json_data
    if (typeof diarios === 'string') {
      try {
        diarios = JSON.parse(diarios)
      } catch {
        diarios = []
      }
    }
    if (!Array.isArray(diarios)) continue

    const hierarchy = getTaskHierarchy(task, tasksMap)
    const contrato = hierarchy[0] || ''
    const nivel2 = hierarchy[1] || ''

    const segment = inferSegmentByTask(task)

    const taskResources = Array.isArray(task.recursos) ? task.recursos : []
    const equiposJson = parseRecursos(task.equipos_json)
    const taskPatrullas = dedupePatrullas([...taskResources, ...equiposJson])

    for (const entry of diarios) {
      const rawDate = entry.fecha || entry.date || entry.dia || ''
      if (!rawDate) continue

      const dateStr = toYmd(rawDate)
      if (!dateStr) continue

      const matchDesde = !desde || dateStr >= desde
      const matchHasta = !hasta || dateStr <= hasta
      if (!matchDesde || !matchHasta) continue

      const pkAvance = entry.pk_avance_diario ?? entry.pkAvanceDiario ?? entry.pk_avance ?? entry.pkAvance ?? ''
      const pkInicio = entry.pk_inicio ?? entry.pkInicio ?? entry.pk_ini ?? ''
      const pkFinal = entry.pk_final ?? entry.pk_fin ?? entry.pkFinal ?? ''
      const oleoducto = entry.oleoducto || ''
      const horasRealizadas = toNumberSafe(entry.horas_realizadas ?? entry.horasRealizadas ?? entry.totalHorasActividad ?? entry.real)
      const horasTraslado = toNumberSafe(entry.horas_traslado ?? entry.horasTraslado ?? 0)
      const lat = entry.latitud ?? entry.lat ?? null
      const lon = entry.longitud ?? entry.long ?? entry.lon ?? entry.lng ?? null

      const camarasRealizadasVal = entry.camaras_realizadas ?? entry.camarasRealizadas ?? ''
      const camarasSeleccionadas = Array.isArray(entry.camaras_seleccionadas)
        ? entry.camaras_seleccionadas
        : Array.isArray(entry.camarasSeleccionadas)
          ? entry.camarasSeleccionadas
          : []

      rows.push({
        idTarea: task.id_tarea,
        fecha: dateStr,
        codigoEdt: task.codigo_edt || '',
        partida: nivel2 || contrato || 'Sin partida',
        actividad: (segment === 'actividad' && (entry.actividad || entry.actividad_nombre)) ? (entry.actividad || entry.actividad_nombre) : (task.nombre_tarea || 'Sin actividad'),
        segment,
        patrullas: taskPatrullas.join(', ') || 'Sin patrulla',
        oleoducto: oleoducto || 'N/A',
        pkInicio,
        pkFinal,
        kmMantencion: pkAvance !== '' ? pkAvance : (pkInicio && pkFinal ? String(Math.abs(toNumberSafe(pkFinal) - toNumberSafe(pkInicio)) / 1000) : ''),
        camarasRealizadas: camarasRealizadasVal !== '' ? camarasRealizadasVal : (camarasSeleccionadas.length ? String(camarasSeleccionadas.length) : ''),
        horasRealizadas,
        horasTraslado,
        lat,
        lon,
        entry: {
          ...entry,
          total_calicatas_realizadas: entry.total_calicatas_realizadas ?? entry.totalCalicatasRealizadas ?? 0,
          reposicion_pilar: entry.reposicion_pilar ?? entry.reposicionPilar ?? 0,
          total_hitos_pintados: entry.total_hitos_pintados ?? entry.totalHitosPintados ?? 0,
          instalacion_senaletica_nueva: entry.instalacion_senaletica_nueva ?? entry.instalacionSenaleticaNueva ?? 0
        },
        task
      })
    }
  }

  return rows.sort((a, b) => {
    const dateCmp = b.fecha.localeCompare(a.fecha)
    if (dateCmp !== 0) return dateCmp
    return String(a.codigoEdt).localeCompare(String(b.codigoEdt))
  })
})

const getActivitiesForDate = (item) => {
  if (!item) return []
  if (Array.isArray(item.actividades) && item.actividades.length > 0) {
    return item.actividades.map((act) => ({
      idTarea: act.id_tarea || act.id_ppd_detalle,
      codigoEdt: act.codigo_edt || '',
      partida: act.partida || 'Sin partida',
      actividad: act.nombre_tarea || 'Sin actividad',
      segment: act.segmento || 'servidumbre',
      patrullas: act.patrullas || 'Sin patrulla',
      oleoducto: act.oleoducto || 'N/A',
      linea: act.linea || '',
      pkInicio: act.pk_inicio || '',
      pkFinal: act.pk_final || '',
      kmMantencion: Number(act.km_avance) > 0 ? String(act.km_avance) : '',
      camarasRealizadas: Number(act.camaras_realizadas) > 0 ? String(act.camaras_realizadas) : '',
      horasRealizadas: Number(act.horas_realizadas) || 0,
      horasTraslado: Number(act.horas_traslado) || 0,
      supervisor: act.supervisor_nombre || 'Supervisor',
      observaciones: act.observaciones || '',
      lat: act.latitud || null,
      lon: act.longitud || null
    }))
  }
  const date = item.fecha
  return ppdRows.value.filter((r) => r.fecha === date).map(r => ({ ...r }))
}

// Helpers for resource and patrol parsing
const parseRecursos = (raw) => {
  const recursos = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? (() => {
          try {
            const parsed = JSON.parse(raw)
            return Array.isArray(parsed) ? parsed : []
          } catch {
            return []
          }
        })()
      : []
  return recursos.map((r) => String(r?.nombre_excel || '').trim()).filter(Boolean)
}

const normalizePatrullaName = (value) => String(value ?? '').trim()

const dedupePatrullas = (items) => {
  const seen = new Set()
  const out = []
  for (const item of Array.isArray(items) ? items : []) {
    const nombre = normalizePatrullaName(item)
    if (!nombre) continue
    const key = normalizeText(nombre)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(nombre)
  }
  return out
}

const inferSegmentByTask = (task) => {
  if (String(task?.manualSegment || '').trim().toLowerCase() === 'actividad') return 'actividad'
  const text = normalizeText([
    task?.nombre_tarea ?? task?.nombreTarea,
    task?.contexto_contrato ?? task?.contextoContrato,
    task?.contexto_nivel ?? task?.contextoNivel,
    task?.codigo_edt ?? task?.codigoEdt
  ].filter(Boolean).join(' '))
  if (!text) return 'servidumbre'

  if (/(otros|otras)/.test(text)) return 'actividad'

  const isCamara = /(camara|camaras|cámara|cámaras)/.test(text)
  const isServidumbre = /(servidumbre|desmalezado|acceso|porton|portón|senalet|señalet|pk)/.test(text)

  if (isCamara && !isServidumbre) return 'camaras'
  if (isCamara && isServidumbre) return 'camaras'
  if (isServidumbre) return 'servidumbre'
  return 'servidumbre'
}

const getTaskHierarchy = (task, tasksMap) => {
  const visited = new Set()
  let current = task
  const names = []
  let guard = 0
  while (current && guard < 10) {
    guard++
    const key = String(current.id_tarea ?? '')
    if (!key || visited.has(key)) break
    visited.add(key)
    const name = String(current.nombre_tarea ?? '').trim()
    if (name) names.unshift(name)
    const parentId = current.id_tarea_padre
    if (parentId === null || parentId === undefined || parentId === '') break
    current = tasksMap.get(String(parentId))
  }
  return names
}

async function loadGanttTasks() {
  try {
    if (!props.proyectoId) {
      ganttTasks.value = []
      return
    }
    loadingTasks.value = true
    const response = await apiAxios.get('/servicio/leanglobal/obtenerGanttsTareasV3', {
      params: {
        id_proyecto: Number(props.proyectoId)
      }
    })
    ganttTasks.value = response.data?.datos ?? response.data ?? []
  } catch (err) {
    console.error('Error loading tasks for PPD table:', err)
  } finally {
    loadingTasks.value = false
  }
}

async function loadPpdReports() {
  try {
    loadingReports.value = true
    ppdReports.value = []

    const desde = toYmd(localFechaDesde.value)
    const hasta = toYmd(localFechaHasta.value)
    const pId = Number(props.proyectoId) || 1

    const { data } = await apiAxios.get('/ppd/resumen', {
      params: {
        id_proyecto: pId,
        fecha_desde: desde || undefined,
        fecha_hasta: hasta || undefined
      }
    })

    const list = data?.datos || []
    ppdReports.value = list.map((item) => {
      const fecha = toYmd(item.fecha)
      return {
        idSurvey: item.id_ppd_diario,
        id_ppd_diario: item.id_ppd_diario,
        fecha,
        km: Number(item.total_km) > 0 ? Number(item.total_km).toFixed(3) : '—',
        camaras: Number(item.total_camaras) > 0 ? String(item.total_camaras) : '—',
        hh: Number(item.total_hh) || 0,
        total_actividades: Number(item.total_actividades) || 0,
        actividades: item.actividades || [],
        url_pdf: item.url_pdf,
        estado: item.estado,
        survey: { 
          id_survey: item.id_ppd_diario, 
          fecha, 
          url_pdf: item.url_pdf, 
          estado_srv: item.estado, 
          approval_exec: item.approval_exec 
        }
      }
    })

  } catch (err) {
    console.error('Error loading PPD reports from TPPD:', err)
  } finally {
    loadingReports.value = false
  }
}

function openReportModalFromReport(item) {
  selectedRow.value = { fecha: item.fecha }
  reportSurveyData.value = item.survey
  showReportModal.value = true
}

async function handleReportSigned() {
  await Promise.all([
    loadPpdReports(),
    loadGanttTasks()
  ])
}

const loadAllData = async () => {
  await loadGanttTasks()
  await loadPpdReports()
}

watch(
  () => props.fechaDesde,
  (val) => {
    if (val) {
      localFechaDesde.value = val
      loadPpdReports()
    }
  }
)

watch(
  () => props.fechaHasta,
  (val) => {
    if (val) {
      localFechaHasta.value = val
      loadPpdReports()
    }
  }
)

watch(
  [() => props.clienteId, () => props.proyectoId],
  () => {
    loadAllData()
  }
)

watch(showReportModal, (isOpen) => {
  if (!isOpen) {
    loadPpdReports()
  }
})

onMounted(() => {
  loadAllData()
})
</script>

<style scoped>
.ppd-data-table {
  background-color: #ffffff;
}
.ppd-data-table :deep(thead) {
  background-color: #f8fafc;
}
.text-slate-800 {
  color: #1e293b;
}
.text-slate-700 {
  color: #334155;
}
.text-slate-500 {
  color: #64748b;
}
.bg-slate-50 {
  background-color: #f8fafc;
}
.border {
  border: 1px solid #e2e8f0 !important;
}
:deep(.v-field__input) {
  font-size: 13.5px !important;
  letter-spacing: 0.3px;
}
</style>
