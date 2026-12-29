<!-- src/components/seguridad/VerificationTab.vue -->
<template>
  <div class="exec-portal" :class="{ 'is-standalone': standalone }">
    <div class="exec-container">
      <!-- HERO EJECUTIVO DARK SLATE + AMBAR TERRACON -->
      <section class="hero-card">
        <div class="hero-accent-bar" />
        <div class="hero-top">
          <div class="hero-brand">
            <div class="hero-icon-box">
              <v-icon size="24" icon="mdi-shield-check" color="#f59e0b" />
            </div>
            <div>
              <div class="hero-eyebrow">
                TERRACON • SEGURIDAD &amp; SALUD OCUPACIONAL (HSEC)
              </div>
              <h1 class="hero-title">
                Validación Ejecutiva — Trazabilidad DT
              </h1>
              <p class="hero-subtitle">
                Estado consolidado de plantillas, checklists, informes SST, firma colectiva e IRL D.S. N° 44 con acceso directo a evidencias PDF.
              </p>
            </div>
          </div>

          <div class="hero-actions">
            <div class="mode-pill" v-if="!standalone">
              <v-switch
                v-model="modoPresentacion"
                label="Modo Cliente"
                color="amber"
                density="compact"
                hide-details
                inset
              />
            </div>

            <v-btn
              size="small"
              variant="flat"
              class="btn-amber"
              prepend-icon="mdi-share-variant"
              @click="copiarLinkCliente"
            >
              Copiar Link Cliente
            </v-btn>

            <v-btn
              v-if="!modoPresentacion && !standalone"
              size="small"
              variant="outlined"
              class="btn-ghost"
              prepend-icon="mdi-download-outline"
              @click="exportState"
            >
              JSON
            </v-btn>

            <span class="status-dot-pill" :class="isServerConnected ? 'online' : 'local'">
              <span class="dot" />
              {{ isServerConnected ? 'En vivo' : 'Local' }}
            </span>

            <span v-if="autoSaveSuccess" class="saved-pill">
              Guardado
            </span>
          </div>
        </div>

        <!-- KPIs + DONUT DE CUMPLIMIENTO -->
        <div class="hero-metrics">
          <div class="donut-panel">
            <svg viewBox="0 0 120 120" class="donut-svg">
              <circle cx="60" cy="60" r="50" class="donut-track" />
              <circle
                cx="60"
                cy="60"
                r="50"
                class="donut-progress"
                :stroke-dasharray="donutCircumference"
                :stroke-dashoffset="donutOffset"
              />
            </svg>
            <div class="donut-center">
              <span class="donut-pct">{{ cumplimientoGlobalPct }}%</span>
              <span class="donut-lbl">Cumplimiento</span>
            </div>
          </div>

          <div class="kpi-grid">
            <div class="kpi-tile">
              <div class="kpi-label">Universo Total</div>
              <div class="kpi-value text-white">{{ totalCount }}</div>
              <div class="kpi-sub">{{ resumenFamilias.length }} familias evaluadas</div>
            </div>
            <div class="kpi-tile kpi-green">
              <div class="kpi-label">Resueltos / Verificados</div>
              <div class="kpi-value">{{ pdfOkCount }}</div>
              <div class="kpi-sub">PDF real + Visor Tri-Vista</div>
            </div>
            <div class="kpi-tile kpi-rose">
              <div class="kpi-label">Pendientes Reales</div>
              <div class="kpi-value">{{ pendientesRealesCount }}</div>
              <div class="kpi-sub">Por confirmar o cerrar</div>
            </div>
            <div class="kpi-tile kpi-amber">
              <div class="kpi-label">Con Obs. Karina</div>
              <div class="kpi-value">{{ obsExcelCount }}</div>
              <div class="kpi-sub">Planilla 260616</div>
            </div>
          </div>
        </div>
      </section>

      <!-- MATRIZ VISUAL DE FAMILIAS (CARDS CLICKEABLES) -->
      <section class="section-block">
        <div class="section-head">
          <div>
            <h2 class="section-title">Resumen por Familia</h2>
            <p class="section-desc">Haz clic en cualquier tarjeta para filtrar sus documentos y evidencias abajo.</p>
          </div>
          <v-btn
            v-if="selectedFamiliaId !== null"
            size="small"
            variant="tonal"
            color="primary"
            prepend-icon="mdi-filter-remove-outline"
            @click="selectedFamiliaId = null"
          >
            Mostrar todas ({{ totalCount }})
          </v-btn>
        </div>

        <div class="family-grid">
          <button
            v-for="fam in resumenFamilias"
            :key="'fam-card-' + fam.id"
            type="button"
            class="family-card"
            :class="{
              'is-selected': selectedFamiliaId === fam.id,
              'fam-complete': fam.pct === 100,
              'fam-partial': fam.pct >= 70 && fam.pct < 100,
              'fam-pending': fam.pct < 70
            }"
            @click="selectedFamiliaId = selectedFamiliaId === fam.id ? null : fam.id"
          >
            <div class="fam-top">
              <span class="fam-name">{{ fam.nombre }}</span>
              <span class="fam-pct-badge">{{ fam.pct }}%</span>
            </div>
            <div class="fam-bar-bg">
              <div class="fam-bar-fill" :style="{ width: fam.pct + '%' }" />
            </div>
            <div class="fam-foot">
              <span class="fam-ok">{{ fam.resueltos }} resueltos</span>
              <span class="fam-pend" v-if="fam.pendientes > 0">{{ fam.pendientes }} pend.</span>
              <span class="fam-all-ok" v-else>100% OK</span>
            </div>
          </button>
        </div>
      </section>

      <!-- BARRA DE FILTROS Y BÚSQUEDA -->
      <section class="toolbar-card">
        <div class="filter-pills">
          <button
            type="button"
            class="pill-btn"
            :class="{ active: quickFilter === 'ALL' }"
            @click="quickFilter = 'ALL'"
          >
            Todos <span>{{ totalCount }}</span>
          </button>
          <button
            type="button"
            class="pill-btn pill-rose"
            :class="{ active: quickFilter === 'PENDING' }"
            @click="quickFilter = 'PENDING'"
          >
            Pendientes <span>{{ pendientesRealesCount }}</span>
          </button>
          <button
            type="button"
            class="pill-btn pill-green"
            :class="{ active: quickFilter === 'RESOLVED' }"
            @click="quickFilter = 'RESOLVED'"
          >
            Resueltos <span>{{ pdfOkCount }}</span>
          </button>
          <button
            type="button"
            class="pill-btn pill-amber"
            :class="{ active: quickFilter === 'OBS' }"
            @click="quickFilter = 'OBS'"
          >
            Obs. Karina <span>{{ obsExcelCount }}</span>
          </button>
        </div>

        <div class="search-wrap">
          <v-icon size="18" icon="mdi-magnify" class="search-icon" />
          <input
            v-model="searchQuery"
            type="text"
            class="search-input"
            placeholder="Buscar por nombre, código, familia u observación..."
          >
          <button
            v-if="searchQuery"
            type="button"
            class="search-clear"
            @click="searchQuery = ''"
          >
            <v-icon size="16" icon="mdi-close" />
          </button>
        </div>
      </section>

      <!-- LISTADO MODERNO DE DOCUMENTOS Y EVIDENCIAS -->
      <section class="results-block">
        <div class="results-meta">
          Mostrando <strong>{{ filteredTemplates.length }}</strong> de <strong>{{ totalCount }}</strong> documentos
          <span v-if="selectedFamiliaId !== null" class="meta-chip">
            Familia filtrada
          </span>
        </div>

        <div v-if="!filteredTemplates.length" class="empty-state">
          <v-icon size="42" color="#94a3b8" icon="mdi-file-search-outline" />
          <h3>Sin resultados para el filtro actual</h3>
          <p>Prueba cambiando el filtro rápido o limpiando el texto de búsqueda.</p>
        </div>

        <div class="doc-list">
          <article
            v-for="t in filteredTemplates"
            :key="'doc-' + t.template_id"
            class="doc-card"
            :class="t.isFullyResolved ? 'state-ok' : (t.resolvedPointsCount > 0 ? 'state-partial' : 'state-pending')"
          >
            <div class="doc-main">
              <div class="doc-info">
                <div class="doc-tags">
                  <span class="id-chip">#{{ t.template_id }}</span>
                  <span class="fam-chip">{{ t.familia_nombre }}</span>
                  <span class="code-chip">{{ t.template_codigo }}</span>
                </div>
                <h3 class="doc-title">{{ t.template_nombre }}</h3>
              </div>

              <div class="doc-controls">
                <span
                  class="state-badge"
                  :class="t.isFullyResolved ? 'ok' : (t.resolvedPointsCount > 0 ? 'partial' : 'pending')"
                >
                  <v-icon
                    size="14"
                    :icon="t.isFullyResolved ? 'mdi-check-circle' : (t.resolvedPointsCount > 0 ? 'mdi-clock-outline' : 'mdi-alert-circle-outline')"
                  />
                  <template v-if="t.excelObsPoints.length > 0">
                    {{ t.isFullyResolved ? 'Resuelto' : 'Pendiente' }} ({{ t.resolvedPointsCount }}/{{ t.excelObsPoints.length }})
                  </template>
                  <template v-else>
                    {{ t.isFullyResolved ? 'Resuelto' : 'Pendiente' }}
                  </template>
                </span>

                <button
                  v-if="t.excelObs || t.notes || !modoPresentacion"
                  type="button"
                  class="btn-points"
                  @click="toggleRow(t.template_id)"
                >
                  <v-icon size="16" :icon="expandedRows[t.template_id] ? 'mdi-chevron-up' : 'mdi-chevron-down'" />
                  {{ expandedRows[t.template_id] ? 'Ocultar' : (t.excelObsPoints.length ? `Puntos (${t.excelObsPoints.length})` : 'Detalle') }}
                </button>

                <a
                  v-if="getDirectPdfUrl(t)"
                  :href="getDirectPdfUrl(t)"
                  target="_blank"
                  rel="noopener"
                  class="btn-pdf"
                >
                  <v-icon size="16" icon="mdi-file-pdf-box" />
                  Ver PDF
                </a>
                <button
                  v-else-if="isNumericTemplateId(t.template_id)"
                  type="button"
                  class="btn-trivista"
                  @click="abrirTriVista(t.template_id)"
                >
                  <v-icon size="16" icon="mdi-cellphone-link" />
                  Ver Formato (Tri-Vista)
                </button>
                <span v-else class="no-pdf-label">Sin PDF</span>

                <v-checkbox
                  v-if="!modoPresentacion && !standalone"
                  v-model="t.pdfOk"
                  density="compact"
                  hide-details
                  color="success"
                  class="ml-1"
                  @update:model-value="val => updateState(t.template_id, 'pdfOk', val)"
                />
              </div>
            </div>

            <!-- DRAWER EXPANDIBLE DE PUNTOS / RESPUESTAS -->
            <v-expand-transition>
              <div v-if="expandedRows[t.template_id]" class="doc-drawer">
                <div v-if="!modoPresentacion && !standalone" class="drawer-edit-bar">
                  <v-text-field
                    v-model="t.pdfUrl"
                    label="URL directa al PDF oficial sellado"
                    density="compact"
                    variant="outlined"
                    hide-details
                    class="flex-grow-1 bg-white"
                    placeholder="https://servidor.leanglobal.cl/lean-services-dev/api/archivo/terracon/..."
                    @update:model-value="val => updateState(t.template_id, 'pdfUrl', val)"
                  />
                  <v-text-field
                    v-model="t.evidenceId"
                    label="ID Survey"
                    density="compact"
                    variant="outlined"
                    hide-details
                    style="max-width: 140px;"
                    class="bg-white"
                    @update:model-value="val => updateState(t.template_id, 'evidenceId', val)"
                  />
                </div>

                <div v-if="t.excelObsPoints.length > 0" class="points-list">
                  <div
                    v-for="(ptText, pIdx) in t.excelObsPoints"
                    :key="`pt-${t.template_id}-${pIdx}`"
                    class="point-item"
                    :class="t.pointsState[pIdx]?.resolved ? 'pt-ok' : 'pt-pending'"
                  >
                    <div class="point-head">
                      <button
                        type="button"
                        class="pt-status-chip"
                        :class="[t.pointsState[pIdx]?.resolved ? 'ok' : 'pending', { editable: !modoPresentacion && !standalone }]"
                        @click="(!modoPresentacion && !standalone) && togglePointState(t.template_id, pIdx)"
                      >
                        {{ t.pointsState[pIdx]?.resolved ? 'Resuelto' : 'Pendiente' }}
                      </button>
                      <span class="pt-question">
                        <strong>Punto {{ pIdx + 1 }}:</strong> {{ ptText }}
                      </span>
                    </div>
                    <div v-if="modoPresentacion || standalone" class="pt-answer">
                      {{ t.pointsState[pIdx]?.note || (t.pointsState[pIdx]?.resolved ? 'Observación subsanada y verificada.' : 'En revisión / pendiente de confirmación.') }}
                    </div>
                    <v-text-field
                      v-else
                      v-model="t.pointsState[pIdx].note"
                      density="compact"
                      variant="outlined"
                      hide-details
                      placeholder="Escribe la respuesta o solución para el cliente..."
                      class="mt-2 bg-white"
                      @update:model-value="val => updatePointNote(t.template_id, pIdx, val)"
                    />
                  </div>
                </div>

                <div v-else class="note-box">
                  <template v-if="modoPresentacion || standalone">
                    <strong>Nota de verificación:</strong> {{ t.notes || 'Sin observaciones registradas.' }}
                  </template>
                  <v-textarea
                    v-else
                    v-model="t.notes"
                    label="Notas generales / Solución"
                    rows="2"
                    density="compact"
                    variant="outlined"
                    hide-details
                    class="bg-white"
                    @update:model-value="val => updateState(t.template_id, 'notes', val)"
                  />
                </div>
              </div>
            </v-expand-transition>
          </article>
        </div>
      </section>
    </div>

    <v-snackbar v-model="snack.open" :color="snack.color" timeout="2800" location="bottom right">
      {{ snack.text }}
    </v-snackbar>

    <VisorTriVistaSurvey
      v-model="triVistaOpen"
      :id-template="triVistaIdTemplate"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import apiAxios from '@/services/api'
import rawDbTemplates from '../../assets/database_templates.json'
import VisorTriVistaSurvey from '@/components/mantenedores/VisorTriVistaSurvey.vue'

const props = defineProps({
  standalone: { type: Boolean, default: false },
  initialPresentation: { type: Boolean, default: false }
})

const router = useRouter()
const rawExcelObs = ref([])
const dbTemplates = ref([])
const expandedRows = reactive({})
const triVistaOpen = ref(false)
const triVistaIdTemplate = ref(null)

function isNumericTemplateId(id) {
  return /^\d+$/.test(String(id || '').trim())
}

function abrirTriVista(idTemplate) {
  triVistaIdTemplate.value = Number(idTemplate)
  triVistaOpen.value = true
}

const searchQuery = ref('')
const quickFilter = ref('ALL')
const selectedFamiliaId = ref(null)
const modoPresentacion = ref(props.initialPresentation)
const isServerConnected = ref(false)
const autoSaveSuccess = ref(false)
const snack = reactive({ open: false, text: '', color: 'success' })

const templateToExcelMapping = {
  169: '9', 170: '3', 165: '8', 171: '7', 172: '5', 167: '11', 168: '10',
  108: '27', 86: '20', 200: '26', 173: '4', 174: '6', 101: '30', 109: '38',
  199: '28', 166: '12', 89: '1', 201: '24', 180: '33', 175: '13', 82: '21',
  94: '21', 194: '23', 195: '22', 74: '42', 78: '41', 77: '40', 76: '43',
  96: '14', 100: '15', 146: '45', 147: '48', 148: '46', 149: '47', 150: '44',
  143: '49', 'WEB-SST': '16', 'WEB-AUD': '51', 187: '25', 197: '29', 189: '32',
  186: '31', 198: '35', 104: '34', 105: '36'
}

const donutRadius = 50
const donutCircumference = 2 * Math.PI * donutRadius
const donutOffset = computed(() => donutCircumference - (cumplimientoGlobalPct.value / 100) * donutCircumference)

function notify(text, color = 'success') {
  snack.text = text
  snack.color = color
  snack.open = true
}

function copiarLinkCliente() {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
  const url = `${window.location.origin}${base}/validacion-seguridad`
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(url)
      .then(() => notify('Enlace ejecutivo copiado para compartir con el cliente.'))
      .catch(() => window.prompt('Copia este enlace:', url))
  } else {
    window.prompt('Copia este enlace:', url)
  }
}

function toggleRow(id) {
  expandedRows[id] = !expandedRows[id]
}

function parseCommentsIntoPoints(commentText) {
  if (!commentText) return []
  const lines = String(commentText).replace(/\r\n/g, '\n').split('\n')
  const points = []
  let current = ''
  for (const line of lines) {
    const t = line.trim()
    if (!t) continue
    if (/^\d+\s*[.\)-]/.test(t) || t.startsWith('*')) {
      if (current) points.push(current)
      current = t
    } else {
      current = current ? `${current} ${t}` : t
    }
  }
  if (current) points.push(current)
  return points.length ? points : (commentText.trim() ? [commentText.trim()] : [])
}

function extractUrlFromText(text) {
  const m = String(text || '').match(/https?:\/\/[^\s"'<>]+\.pdf/i)
  return m ? m[0] : ''
}

function getDirectPdfUrl(t) {
  const url = String(t.pdfUrl || '').trim()
  if (/^https?:\/\/.+\.pdf(\?.*)?$/i.test(url)) return url
  const fromNotes = extractUrlFromText(t.notes)
  if (fromNotes) return fromNotes
  if (t.pointsState) {
    for (const pt of Object.values(t.pointsState)) {
      const fromPt = extractUrlFromText(pt?.note)
      if (fromPt) return fromPt
    }
  }
  return ''
}

function computeTemplateMeta(t) {
  const pts = Object.values(t.pointsState || {})
  const resolvedCount = pts.filter(p => p && p.resolved).length
  t.resolvedPointsCount = resolvedCount
  t.isFullyResolved = !!t.pdfOk
}

async function loadData() {
  try {
    const respExcel = await fetch(`${import.meta.env.BASE_URL}excel_observations.json?t=` + Date.now())
    if (respExcel.ok) rawExcelObs.value = await respExcel.json()
  } catch (e) {
    console.error('Error cargando excel_observations.json:', e)
  }

  let savedState = {}
  isServerConnected.value = false
  try {
    const res = await apiAxios.get('/observaciones', { timeout: 3500 })
    if (Array.isArray(res.data)) {
      res.data.forEach(item => {
        if (item.template_id) {
          savedState[String(item.template_id)] = {
            evidenceId: item.evidenceId || '',
            pdfUrl: item.pdfUrl || '',
            pdfOk: !!item.pdfOk,
            notes: item.notes || '',
            pointsState: item.pointsState || {}
          }
        }
      })
      isServerConnected.value = true
    }
  } catch (err) {
    try {
      const local = localStorage.getItem('terracon_survey_trazabilidad')
      if (local) savedState = JSON.parse(local)
    } catch (_) {}
  }

  // Excluir duplicados desactivados (82, 94, 96, 100), duplicados legacy (95, 99),
  // placeholders web (102, 106, 107) y la familia temporal Auxiliar (familia_id = 37, que se muestra aparte en Estructura Seguridad)
  const EXCLUDED_OBSOLETE_IDS = new Set([82, 94, 95, 96, 99, 100, 102, 106, 107])
  const baseList = [
    ...rawDbTemplates.filter(t => (t.area_id === 2 || t.area_nombre === 'Seguridad') && Number(t.familia_id) !== 37 && !EXCLUDED_OBSOLETE_IDS.has(Number(t.template_id))),
    { template_id: 'WEB-SST', template_nombre: 'Módulo Web: Informe Mensual SST', template_codigo: 'WEB-MOD-SST', familia_id: 999, familia_nombre: 'Módulos Web' },
    { template_id: 'WEB-AUD', template_nombre: 'Módulo Web: Auditoría Legal SST', template_codigo: 'WEB-MOD-AUD', familia_id: 999, familia_nombre: 'Módulos Web' }
  ]

  dbTemplates.value = baseList.map(t => {
    const key = String(t.template_id)
    const stored = savedState[key] || {}
    const exNum = templateToExcelMapping[key]
    let matchedObs = null

    if (key === 'WEB-SST') {
      matchedObs = { num: '16', comentarios: '1. Zona corporal afectada\n2. Sexo Otro\n3. Mutualidad ACHS\n4. Botón incidente\n5. Sexo Otro incidente\n6. Grupo de procesos\n7. Nombres admin/prevención\n8. Suma días perdidos\n9. Automatización tasa\n10. Métrica días perdidos / cumplimiento\n11. Relatoría capacitaciones\n12. Evidencia Campaña SST\n13. Avance total Protocolos MINSAL\n14. Índice de gravedad\n15. Alimentación real al Dashboard', isGreen: false }
    } else if (key === 'WEB-AUD') {
      matchedObs = { num: '51', comentarios: '1. Categoría de multa por dotación del contrato (1-49, 50-199, 200+)\n2. Resultado de auditoría alimenta Dashboard\n3. Aplicación de los 26 ajustes literales de Auditoria SST.pdf', isGreen: false }
    } else if (exNum) {
      matchedObs = rawExcelObs.value.find(row => String(row.num) === String(exNum)) || null
    }

    const isExcelGreen = matchedObs ? !!matchedObs.isGreen : false
    const excelObsPoints = matchedObs ? parseCommentsIntoPoints(matchedObs.comentarios) : []
    const pointsState = {}
    excelObsPoints.forEach((_, pIdx) => {
      const sPt = stored.pointsState?.[pIdx] || {}
      pointsState[pIdx] = {
        resolved: sPt.resolved !== undefined ? !!sPt.resolved : isExcelGreen,
        note: sPt.note || matchedObs?.pointsState?.[pIdx]?.note || ''
      }
    })

    const item = {
      template_id: t.template_id,
      template_nombre: t.template_nombre,
      template_codigo: t.template_codigo,
      familia_id: t.familia_id,
      familia_nombre: t.familia_nombre,
      excelObs: matchedObs,
      excelObsPoints,
      evidenceId: stored.evidenceId || '',
      pdfUrl: stored.pdfUrl || '',
      pdfOk: !!stored.pdfOk,
      notes: stored.notes || matchedObs?.notes || '',
      pointsState,
      isFullyResolved: false,
      resolvedPointsCount: 0
    }
    computeTemplateMeta(item)
    return item
  })
}

const totalCount = computed(() => dbTemplates.value.length)
const pdfOkCount = computed(() => dbTemplates.value.filter(t => t.isFullyResolved).length)
const pendientesRealesCount = computed(() => dbTemplates.value.filter(t => !t.isFullyResolved).length)
const obsExcelCount = computed(() => dbTemplates.value.filter(t => !!t.excelObs).length)
const cumplimientoGlobalPct = computed(() => totalCount.value > 0 ? Math.round((pdfOkCount.value / totalCount.value) * 100) : 0)

const resumenFamilias = computed(() => {
  const map = new Map()
  dbTemplates.value.forEach(t => {
    if (!map.has(t.familia_id)) {
      map.set(t.familia_id, { id: t.familia_id, nombre: t.familia_nombre, total: 0, resueltos: 0, pendientes: 0, pct: 0 })
    }
    const g = map.get(t.familia_id)
    g.total++
    if (t.isFullyResolved) g.resueltos++
    else g.pendientes++
  })
  return [...map.values()]
    .map(g => ({ ...g, pct: g.total > 0 ? Math.round((g.resueltos / g.total) * 100) : 0 }))
    .sort((a, b) => a.id - b.id)
})

const filteredTemplates = computed(() => {
  const q = String(searchQuery.value || '').trim().toLowerCase()
  return dbTemplates.value.filter(t => {
    if (selectedFamiliaId.value !== null && t.familia_id !== selectedFamiliaId.value) return false
    if (quickFilter.value === 'PENDING' && t.isFullyResolved) return false
    if (quickFilter.value === 'RESOLVED' && !t.isFullyResolved) return false
    if (quickFilter.value === 'OBS' && !t.excelObs) return false
    if (q) {
      const hay = [t.template_nombre, t.template_codigo, t.familia_nombre, t.notes, t.excelObs?.comentarios || '']
        .some(v => String(v || '').toLowerCase().includes(q))
      if (!hay) return false
    }
    return true
  })
})

async function saveStateData() {
  const rawArray = dbTemplates.value.map(t => ({
    template_id: t.template_id,
    template_nombre: t.template_nombre,
    template_codigo: t.template_codigo,
    familia_id: t.familia_id,
    familia_nombre: t.familia_nombre,
    evidenceId: t.evidenceId,
    pdfUrl: t.pdfUrl,
    pdfOk: t.pdfOk,
    notes: t.notes,
    pointsState: t.pointsState
  }))

  if (isServerConnected.value) {
    try {
      await apiAxios.post('/observaciones', rawArray)
      autoSaveSuccess.value = true
      setTimeout(() => { autoSaveSuccess.value = false }, 1200)
      return
    } catch (e) {
      isServerConnected.value = false
    }
  }
  const obj = {}
  rawArray.forEach(i => { obj[String(i.template_id)] = i })
  localStorage.setItem('terracon_survey_trazabilidad', JSON.stringify(obj))
  autoSaveSuccess.value = true
  setTimeout(() => { autoSaveSuccess.value = false }, 1200)
}

async function updateState(id, key, val) {
  const t = dbTemplates.value.find(x => x.template_id === id)
  if (!t) return
  t[key] = val
  computeTemplateMeta(t)
  await saveStateData()
}

async function togglePointState(id, pIdx) {
  const t = dbTemplates.value.find(x => x.template_id === id)
  if (!t || !t.pointsState[pIdx]) return
  t.pointsState[pIdx].resolved = !t.pointsState[pIdx].resolved
  t.pdfOk = Object.values(t.pointsState).every(p => p.resolved)
  computeTemplateMeta(t)
  await saveStateData()
}

async function updatePointNote(id, pIdx, val) {
  const t = dbTemplates.value.find(x => x.template_id === id)
  if (!t || !t.pointsState[pIdx]) return
  t.pointsState[pIdx].note = val
  await saveStateData()
}

function exportState() {
  const blob = new Blob([JSON.stringify(dbTemplates.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'terracon_validacion_seguridad_dev.json'
  a.click()
  URL.revokeObjectURL(url)
}

onMounted(loadData)
</script>

<style scoped>
.exec-portal {
  background: #f1f5f9;
  padding: 16px;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #0f172a;
}
.exec-portal.is-standalone {
  padding: 28px 20px 44px;
}
.exec-container {
  max-width: 1360px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* HERO CARD */
.hero-card {
  position: relative;
  background: linear-gradient(135deg, #0b1120 0%, #1e293b 100%);
  border-radius: 22px;
  padding: 28px;
  color: #f8fafc;
  overflow: hidden;
  box-shadow: 0 20px 40px -15px rgba(15, 23, 42, 0.45);
}
.hero-accent-bar {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 4px;
  background: linear-gradient(90deg, #d97706 0%, #f59e0b 55%, #10b981 100%);
}
.hero-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
}
.hero-brand {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  max-width: 720px;
}
.hero-icon-box {
  width: 48px; height: 48px;
  border-radius: 14px;
  background: rgba(245, 158, 11, 0.14);
  border: 1px solid rgba(245, 158, 11, 0.35);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.hero-eyebrow {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.4px;
  color: #f59e0b;
  text-transform: uppercase;
  margin-bottom: 4px;
}
.hero-title {
  font-size: 24px;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -0.4px;
  margin: 0 0 6px 0;
  color: #ffffff;
}
.hero-subtitle {
  font-size: 13.5px;
  color: #94a3b8;
  margin: 0;
  line-height: 1.5;
}
.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.mode-pill {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  padding: 2px 12px 2px 6px;
  color: #f8fafc;
}
.mode-pill :deep(.v-label) {
  color: #e2e8f0 !important;
  font-size: 12px;
  font-weight: 600;
  opacity: 1 !important;
}
.btn-amber {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%) !important;
  color: #0b1120 !important;
  font-weight: 800 !important;
  border-radius: 10px !important;
  text-transform: none !important;
}
.btn-ghost {
  border-color: rgba(255, 255, 255, 0.25) !important;
  color: #e2e8f0 !important;
  border-radius: 10px !important;
  text-transform: none !important;
}
.status-dot-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 999px;
}
.status-dot-pill.online { background: rgba(16, 185, 129, 0.18); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.35); }
.status-dot-pill.local { background: rgba(148, 163, 184, 0.18); color: #cbd5e1; }
.status-dot-pill .dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
.saved-pill { font-size: 11px; font-weight: 700; color: #052e16; background: #4ade80; padding: 5px 10px; border-radius: 999px; }

/* HERO METRICS */
.hero-metrics {
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: 20px;
  align-items: center;
}
@media (max-width: 760px) {
  .hero-metrics { grid-template-columns: 1fr; justify-items: center; }
  .kpi-grid { width: 100%; }
}
.donut-panel {
  position: relative;
  width: 132px; height: 132px;
  display: flex; align-items: center; justify-content: center;
}
.donut-svg { width: 132px; height: 132px; transform: rotate(-90deg); }
.donut-track { fill: none; stroke: rgba(255, 255, 255, 0.1); stroke-width: 12; }
.donut-progress {
  fill: none;
  stroke: #10b981;
  stroke-width: 12;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.6s ease;
}
.donut-center {
  position: absolute;
  display: flex; flex-direction: column; align-items: center;
}
.donut-pct { font-size: 28px; font-weight: 900; color: #ffffff; line-height: 1; }
.donut-lbl { font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.6px; margin-top: 4px; }

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}
@media (max-width: 960px) { .kpi-grid { grid-template-columns: repeat(2, 1fr); } }
.kpi-tile {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 16px 18px;
}
.kpi-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: #94a3b8; }
.kpi-value { font-size: 30px; font-weight: 900; line-height: 1.15; margin: 4px 0; }
.kpi-sub { font-size: 11.5px; color: #64748b; }
.kpi-green .kpi-value { color: #34d399; }
.kpi-rose .kpi-value { color: #fb7185; }
.kpi-amber .kpi-value { color: #fbbf24; }

/* FAMILIAS */
.section-block {
  background: #ffffff;
  border-radius: 20px;
  padding: 20px 22px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 20px -10px rgba(15, 23, 42, 0.08);
}
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}
.section-title { font-size: 16px; font-weight: 800; color: #0f172a; margin: 0; }
.section-desc { font-size: 12.5px; color: #64748b; margin: 2px 0 0; }

.family-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}
.family-card {
  text-align: left;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 14px;
  padding: 13px 15px;
  cursor: pointer;
  transition: all 0.16s ease;
}
.family-card:hover {
  transform: translateY(-2px);
  border-color: #94a3b8;
  box-shadow: 0 8px 18px -8px rgba(15, 23, 42, 0.15);
}
.family-card.is-selected {
  background: #fffbeb;
  border-color: #d97706;
  box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.18);
}
.fam-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 9px; }
.fam-name { font-size: 13px; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fam-pct-badge { font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 999px; flex-shrink: 0; }
.fam-complete .fam-pct-badge { background: #dcfce7; color: #166534; }
.fam-partial .fam-pct-badge { background: #fef3c7; color: #92400e; }
.fam-pending .fam-pct-badge { background: #fee2e2; color: #991b1b; }
.fam-bar-bg { height: 7px; border-radius: 999px; background: #e2e8f0; overflow: hidden; margin-bottom: 8px; }
.fam-bar-fill { height: 100%; border-radius: 999px; transition: width 0.35s ease; }
.fam-complete .fam-bar-fill { background: #10b981; }
.fam-partial .fam-bar-fill { background: #f59e0b; }
.fam-pending .fam-bar-fill { background: #ef4444; }
.fam-foot { display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 600; }
.fam-ok { color: #475569; }
.fam-pend { color: #dc2626; font-weight: 700; }
.fam-all-ok { color: #059669; font-weight: 700; }

/* TOOLBAR */
.toolbar-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.filter-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.pill-btn {
  display: inline-flex; align-items: center; gap: 7px;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  color: #334155;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}
.pill-btn span { background: rgba(15, 23, 42, 0.08); padding: 1px 7px; border-radius: 999px; font-size: 11px; }
.pill-btn.active { background: #0f172a; border-color: #0f172a; color: #ffffff; }
.pill-btn.active span { background: rgba(255, 255, 255, 0.2); color: #ffffff; }
.pill-rose.active { background: #dc2626; border-color: #dc2626; }
.pill-green.active { background: #059669; border-color: #059669; }
.pill-amber.active { background: #d97706; border-color: #d97706; }

.search-wrap { position: relative; min-width: 280px; flex: 1; max-width: 400px; }
.search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #64748b; }
.search-input {
  width: 100%;
  border: 1.5px solid #e2e8f0;
  background: #f8fafc;
  border-radius: 12px;
  padding: 9px 34px 9px 38px;
  font-size: 13px;
  outline: none;
  transition: border-color 0.15s ease;
}
.search-input:focus { border-color: #d97706; background: #ffffff; }
.search-clear { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: transparent; border: none; color: #64748b; cursor: pointer; }

/* DOC LIST */
.results-meta { font-size: 12.5px; color: #64748b; margin-bottom: 10px; display: flex; align-items: center; gap: 8px; }
.meta-chip { background: #fef3c7; color: #92400e; font-size: 11px; font-weight: 700; padding: 2px 9px; border-radius: 999px; }
.empty-state { background: #ffffff; border: 1px dashed #cbd5e1; border-radius: 18px; padding: 48px 20px; text-align: center; color: #64748b; }
.empty-state h3 { margin: 12px 0 4px; color: #0f172a; font-size: 16px; }

.doc-list { display: flex; flex-direction: column; gap: 10px; }
.doc-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-left: 5px solid #cbd5e1;
  border-radius: 16px;
  overflow: hidden;
  transition: box-shadow 0.15s ease;
}
.doc-card:hover { box-shadow: 0 8px 22px -12px rgba(15, 23, 42, 0.2); }
.doc-card.state-ok { border-left-color: #10b981; }
.doc-card.state-partial { border-left-color: #f59e0b; }
.doc-card.state-pending { border-left-color: #ef4444; }

.doc-main {
  padding: 14px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.doc-info { min-width: 240px; flex: 1; }
.doc-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 5px; align-items: center; }
.id-chip { background: #0f172a; color: #f8fafc; font-size: 10.5px; font-weight: 800; padding: 2px 8px; border-radius: 6px; }
.fam-chip { background: #eff6ff; color: #1d4ed8; font-size: 10.5px; font-weight: 700; padding: 2px 8px; border-radius: 6px; }
.code-chip { font-family: monospace; font-size: 11px; color: #64748b; }
.doc-title { font-size: 14.5px; font-weight: 800; color: #0f172a; margin: 0; line-height: 1.3; }

.doc-controls { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.state-badge {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11.5px; font-weight: 800;
  padding: 5px 12px;
  border-radius: 999px;
}
.state-badge.ok { background: #dcfce7; color: #166534; }
.state-badge.partial { background: #fef3c7; color: #92400e; }
.state-badge.pending { background: #fee2e2; color: #991b1b; }

.btn-points {
  display: inline-flex; align-items: center; gap: 4px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #1e293b;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 9px;
  cursor: pointer;
}
.btn-points:hover { background: #e2e8f0; }

.btn-pdf {
  display: inline-flex; align-items: center; gap: 5px;
  background: #dc2626;
  color: #ffffff;
  font-size: 12px;
  font-weight: 800;
  padding: 6px 14px;
  border-radius: 9px;
  text-decoration: none;
  box-shadow: 0 4px 10px -2px rgba(220, 38, 38, 0.35);
}
.btn-pdf:hover { background: #b91c1c; }
.btn-trivista {
  display: inline-flex; align-items: center; gap: 5px;
  background: #1d4ed8;
  color: #ffffff;
  border: none;
  font-size: 12px;
  font-weight: 800;
  padding: 6px 14px;
  border-radius: 9px;
  cursor: pointer;
  box-shadow: 0 4px 10px -2px rgba(29, 78, 216, 0.35);
}
.btn-trivista:hover { background: #1e40af; }
.no-pdf-label { font-size: 11.5px; color: #94a3b8; font-weight: 600; padding: 0 8px; }

/* DRAWER */
.doc-drawer {
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
  padding: 16px 18px;
}
.drawer-edit-bar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; }
.points-list { display: flex; flex-direction: column; gap: 9px; }
.point-item {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-left: 4px solid #cbd5e1;
  border-radius: 11px;
  padding: 11px 14px;
}
.point-item.pt-ok { border-left-color: #10b981; }
.point-item.pt-pending { border-left-color: #ef4444; }
.point-head { display: flex; align-items: flex-start; gap: 10px; }
.pt-status-chip {
  border: none;
  font-size: 10.5px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  flex-shrink: 0;
  cursor: default;
}
.pt-status-chip.editable { cursor: pointer; }
.pt-status-chip.ok { background: #dcfce7; color: #166534; }
.pt-status-chip.pending { background: #fee2e2; color: #991b1b; }
.pt-question { font-size: 12.5px; color: #0f172a; line-height: 1.4; }
.pt-answer { margin: 6px 0 0 0; font-size: 12.5px; color: #475569; padding-left: 10px; border-left: 2px solid #cbd5e1; }
.note-box { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 11px; padding: 12px 14px; font-size: 13px; color: #334155; }
</style>
