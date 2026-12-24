<template>
  <div class="kpis-conexion-container pa-1 d-flex flex-column ga-2">
    <!-- 1. SLIM TOPBAR: CONTROLES EN UNA SOLA FILA -->
    <v-card
      class="pa-2 px-3 rounded-lg surface-card"
      elevation="0"
      border
      style="border-color: #e2e8f0; background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);"
    >
      <div class="d-flex flex-wrap align-center justify-space-between ga-2">
        <!-- Título Compacto con Badge V2 -->
        <div class="d-flex align-center ga-2">
          <v-avatar size="30" color="purple-lighten-5" class="rounded-md">
            <v-icon color="purple-darken-2" size="18">mdi-chart-timeline-variant-shimmer</v-icon>
          </v-avatar>
          <div class="d-flex align-center ga-2">
            <span class="text-subtitle-2 font-weight-bold text-slate-800">
              Torre de Control KPIs Conexión
            </span>
            <v-chip size="x-small" color="primary" variant="flat" class="font-weight-bold px-1" style="height: 18px;">
              Metrogas
            </v-chip>
            <v-chip size="x-small" color="purple" variant="tonal" class="font-weight-bold px-1" style="height: 18px;">
              V2 · Vista Mixta (Clientes vs Visitas)
            </v-chip>
          </div>
        </div>

        <!-- Botonera Período + Rango + Acciones -->
        <div class="d-flex flex-wrap align-center ga-2">
          <!-- Toggle Período -->
          <v-btn-toggle
            v-model="periodoSeleccionado"
            mandatory
            density="compact"
            color="primary"
            variant="outlined"
            rounded="md"
            class="periodo-toggle-slim"
            @update:model-value="onPeriodoChange"
          >
            <v-btn value="semanal" class="text-none">Semana</v-btn>
            <v-btn value="mensual" class="text-none">Mes</v-btn>
            <v-btn value="trimestral" class="text-none">Trim</v-btn>
            <v-btn value="semestral" class="text-none">Sem</v-btn>
            <v-btn value="ytd" class="text-none">YTD</v-btn>
          </v-btn-toggle>

          <!-- Fechas Desde / Hasta -->
          <div class="d-flex align-center ga-1">
            <input
              v-model="fechaDesde"
              type="date"
              class="slim-date-input"
              title="Fecha Inicio"
              @change="onCustomDateChange"
            >
            <span class="text-medium-emphasis text-caption">-</span>
            <input
              v-model="fechaHasta"
              type="date"
              class="slim-date-input"
              title="Fecha Fin"
              @change="onCustomDateChange"
            >
          </div>

          <span class="text-caption text-medium-emphasis font-weight-medium d-none d-md-inline" style="font-size: 11px;">
            ({{ diasPeriodo }} días)
          </span>

          <v-divider vertical class="mx-1" style="height: 20px;" />

          <!-- Botón Refrescar -->
          <v-btn
            icon
            variant="tonal"
            color="primary"
            size="small"
            style="width: 28px; height: 28px;"
            :loading="cargando"
            @click="cargarDatosCompletos"
          >
            <v-icon size="16">mdi-refresh</v-icon>
            <v-tooltip activator="parent" location="bottom">Refrescar</v-tooltip>
          </v-btn>

          <!-- Botón Exportar Excel Especializado -->
          <v-btn
            color="success"
            variant="flat"
            size="small"
            prepend-icon="mdi-file-excel"
            class="text-none font-weight-bold"
            style="height: 28px; font-size: 12px;"
            :loading="exportando"
            @click="exportarReporteKpisExcel"
          >
            Exportar KPIs V2
          </v-btn>
        </div>
      </div>
    </v-card>

    <!-- LOADING STATE -->
    <v-card v-if="cargando" class="pa-6 text-center rounded-lg" border elevation="0">
      <v-progress-circular indeterminate color="primary" size="36" width="3" />
      <div class="text-caption font-weight-medium mt-2 text-medium-emphasis">
        Consolidando vista mixta de indicadores de conexión...
      </div>
    </v-card>

    <template v-else>
      <!-- 2. HERO KPI CARDS MIXTAS (5 TARJETAS EQUILIBRADAS) -->
      <v-row dense>
        <!-- CARD 1: CONEXIONES EFECTIVAS -->
        <v-col cols="12" sm="6" md="2" class="flex-grow-1">
          <v-card
            class="pa-2 px-3 rounded-lg h-100 kpi-card-compact"
            elevation="0"
            border
            :class="`border-${semaforoInfo.color}`"
          >
            <div class="d-flex align-center justify-space-between mb-1">
              <span class="kpi-label">Conexiones Realizadas</span>
              <v-chip
                size="x-small"
                :color="semaforoInfo.color"
                variant="flat"
                class="font-weight-bold text-uppercase"
                style="height: 18px; font-size: 10px;"
              >
                <v-icon start size="10">{{ semaforoInfo.bulletIcon }}</v-icon>
                {{ semaforoInfo.estado }}
              </v-chip>
            </div>

            <div class="d-flex align-baseline justify-space-between">
              <div class="text-h4 font-weight-bold text-slate-800 leading-none">
                {{ conexionesTotal }}
              </div>
              <div class="text-caption font-weight-bold" :style="{ color: semaforoInfo.text, fontSize: '11px' }">
                Meta: &gt; {{ semaforoUmbrales.verde }}
              </div>
            </div>

            <div class="text-caption text-medium-emphasis mt-1 text-truncate" style="font-size: 10px;">
              🔴 &le;{{ semaforoUmbrales.rojo }} | 🟡 {{ semaforoUmbrales.rojo + 1 }}–{{ semaforoUmbrales.amarillo }} | 🟢 &gt;{{ semaforoUmbrales.amarillo }}
            </div>
          </v-card>
        </v-col>

        <!-- CARD 2: CLIENTES ÚNICOS (ICs) -->
        <v-col cols="12" sm="6" md="2" class="flex-grow-1">
          <v-card
            class="pa-2 px-3 rounded-lg h-100 kpi-card-compact"
            elevation="0"
            border
            style="border-color: #bfdbfe;"
          >
            <div class="d-flex align-center justify-space-between mb-1">
              <span class="kpi-label">Clientes Únicos (ICs)</span>
              <v-chip size="x-small" color="primary" variant="flat" class="font-weight-bold" style="height: 18px; font-size: 10px;">
                {{ tasaEfectividadClientes }}% efectividad
              </v-chip>
            </div>

            <div class="d-flex align-baseline justify-space-between">
              <div class="text-h4 font-weight-bold text-blue-darken-3 leading-none">
                {{ icsUnicosTotal }}
              </div>
              <div class="text-caption font-weight-bold text-primary" style="font-size: 11px;">
                {{ conexionesTotal }} / {{ icsUnicosTotal }}
              </div>
            </div>

            <div class="text-caption text-medium-emphasis mt-1 text-truncate" style="font-size: 10px;">
              Clientes conectados s/ total clientes asignados
            </div>
          </v-card>
        </v-col>

        <!-- CARD 3: ESFUERZO EN TERRENO (VISITAS & RATIO) -->
        <v-col cols="12" sm="6" md="3" class="flex-grow-1">
          <v-card
            class="pa-2 px-3 rounded-lg h-100 kpi-card-compact"
            elevation="0"
            border
            style="border-color: #ddd6fe;"
          >
            <div class="d-flex align-center justify-space-between mb-1">
              <span class="kpi-label">Visitas a Terreno</span>
              <v-chip size="x-small" color="purple-darken-2" variant="tonal" class="font-weight-bold" style="height: 18px; font-size: 10px;">
                Ratio {{ ratioVisitasPorConexion }} visitas/conex
              </v-chip>
            </div>

            <div class="d-flex align-baseline justify-space-between">
              <div class="text-h4 font-weight-bold text-purple-darken-3 leading-none">
                {{ totalVisitasTerreno }}
              </div>
              <div class="text-caption font-weight-bold text-purple-darken-2" style="font-size: 11px;">
                {{ promedioVisitasPorCliente }} visitas/IC
              </div>
            </div>

            <div class="text-caption text-medium-emphasis mt-1 text-truncate" style="font-size: 10px;">
              {{ totalVisitasTerreno }} salidas a terreno para {{ conexionesTotal }} conexiones
            </div>
          </v-card>
        </v-col>

        <!-- CARD 4: CLIENTES SIN CONSUMO (*CSC*) -->
        <v-col cols="12" sm="6" md="2" class="flex-grow-1">
          <v-card
            class="pa-2 px-3 rounded-lg h-100 kpi-card-compact"
            elevation="0"
            border
            style="border-color: #fed7aa;"
          >
            <div class="d-flex align-center justify-space-between mb-1">
              <span class="kpi-label">Clientes Sin Consumo</span>
              <v-chip size="x-small" color="amber-darken-3" variant="tonal" class="font-weight-bold" style="height: 18px; font-size: 10px;">
                *CSC*
              </v-chip>
            </div>

            <div class="d-flex align-baseline justify-space-between">
              <div class="text-h4 font-weight-bold text-amber-darken-4 leading-none">
                {{ clientesSinConsumoTotal }}
              </div>
              <div class="text-caption font-weight-bold text-amber-darken-3" style="font-size: 11px;">
                {{ porcentajeCsc }}% incidencia
              </div>
            </div>

            <div class="text-caption text-medium-emphasis mt-1 text-truncate" style="font-size: 10px;">
              Órdenes marcadas con etiqueta *CSC*
            </div>
          </v-card>
        </v-col>

        <!-- CARD 5: RECLAMOS -->
        <v-col cols="12" sm="6" md="2" class="flex-grow-1">
          <v-card
            class="pa-2 px-3 rounded-lg h-100 kpi-card-compact"
            elevation="0"
            border
            :style="{ borderColor: reclamosTotal > 0 ? '#fecaca' : '#bbf7d0' }"
          >
            <div class="d-flex align-center justify-space-between mb-1">
              <span class="kpi-label">Reclamos Recibidos</span>
              <v-chip
                size="x-small"
                :color="reclamosTotal > 0 ? 'error' : 'success'"
                variant="flat"
                class="font-weight-bold"
                style="height: 18px; font-size: 10px;"
              >
                {{ reclamosTotal > 0 ? 'Atención' : 'Cero' }}
              </v-chip>
            </div>

            <div class="d-flex align-baseline justify-space-between">
              <div class="text-h4 font-weight-bold leading-none" :class="reclamosTotal > 0 ? 'text-red-darken-2' : 'text-green-darken-2'">
                {{ reclamosTotal }}
              </div>
              <div class="text-caption font-weight-bold" :class="reclamosTotal > 0 ? 'text-red-darken-3' : 'text-green-darken-3'" style="font-size: 11px;">
                {{ tasaReclamosGlobal }}% tasa
              </div>
            </div>

            <div class="text-caption text-medium-emphasis mt-1 text-truncate" style="font-size: 10px;">
              Reclamos s/ clientes atendidos
            </div>
          </v-card>
        </v-col>
      </v-row>

      <!-- 3. DISTRIBUCIÓN DUAL EN 2 COLUMNAS -->
      <v-row dense class="align-start">
        <!-- COLUMNA IZQUIERDA: EMBUDO COMPLETO CON TOGGLE VISTA -->
        <v-col cols="12" md="5">
          <v-card class="pa-2 px-3 rounded-lg surface-card" elevation="0" border style="border-color: #e2e8f0;">
            <div class="d-flex align-center justify-space-between mb-2">
              <div class="d-flex align-center ga-1">
                <v-icon color="primary" size="16">mdi-filter-variant</v-icon>
                <span class="text-caption font-weight-bold text-slate-800 text-uppercase">
                  Embudo de Estados y Aging
                </span>
              </div>

              <!-- Toggle Vista: Clientes Únicos vs Visitas Totales -->
              <v-btn-toggle
                v-model="vistaEmbudo"
                mandatory
                density="compact"
                color="primary"
                variant="outlined"
                rounded="sm"
                class="periodo-toggle-slim"
              >
                <v-btn value="clientes" class="text-none px-2" style="height: 22px; font-size: 10px;">
                  Por Clientes ({{ icsUnicosTotal }})
                </v-btn>
                <v-btn value="visitas" class="text-none px-2" style="height: 22px; font-size: 10px;">
                  Por Visitas ({{ totalVisitasTerreno }})
                </v-btn>
              </v-btn-toggle>
            </div>

            <!-- Lista completa de estados sin scroll -->
            <div class="embudo-lista-completa">
              <div
                v-for="est in estadosDistribucionActual"
                :key="est.estado"
                class="embudo-row py-1 d-flex align-center ga-2"
              >
                <!-- Badge Estado -->
                <div class="embudo-col-estado">
                  <span
                    class="embudo-chip text-truncate"
                    :style="getEstadoChipStyle(est.estado)"
                    :title="est.estado"
                  >
                    {{ est.estado }}
                  </span>
                </div>

                <!-- Barra de Progreso -->
                <div class="flex-grow-1" style="min-width: 60px;">
                  <v-progress-linear
                    :model-value="est.porcentaje"
                    height="6"
                    rounded
                    :color="getEstadoBarColor(est.estado)"
                  />
                </div>

                <!-- Cantidad + Porcentaje -->
                <div class="text-right text-caption font-weight-bold text-slate-700" style="min-width: 50px; font-size: 11px;">
                  {{ est.cantidad }}
                  <span class="text-medium-emphasis font-weight-regular" style="font-size: 10px;">({{ est.porcentaje }}%)</span>
                </div>

                <!-- Aging Promedio -->
                <div style="min-width: 45px;" class="text-right">
                  <span class="aging-pill-slim" :title="`Promedio: ${est.diasPromedio} días desde la asignación`">
                    {{ est.diasPromedio }}d
                  </span>
                </div>
              </div>
            </div>

            <div class="text-caption text-medium-emphasis mt-2 text-right" style="font-size: 10px;">
              * Mostrando distribución {{ vistaEmbudo === 'clientes' ? 'del estado final de cada cliente' : 'de todas las visitas a terreno realizadas' }}.
            </div>
          </v-card>
        </v-col>

        <!-- COLUMNA DERECHA: DESGLOSE TERRITORIAL + MATRIZ DE RENDIMIENTO POR TÉCNICO -->
        <v-col cols="12" md="7" class="d-flex flex-column ga-2">
          <!-- CARD A: DESGLOSE TERRITORIAL MIXTO -->
          <v-card class="pa-2 px-3 rounded-lg surface-card" elevation="0" border style="border-color: #e2e8f0;">
            <div class="d-flex align-center justify-space-between mb-1">
              <div class="d-flex align-center ga-1">
                <v-icon color="primary" size="16">mdi-map-marker-multiple</v-icon>
                <span class="text-caption font-weight-bold text-slate-800 text-uppercase">
                  Desglose Territorial Mixto
                </span>
              </div>
              <span class="text-caption text-medium-emphasis" style="font-size: 10px;">
                Santiago (RM) vs Rancagua (6ta Región)
              </span>
            </div>

            <v-table density="compact" class="territorio-table">
              <thead>
                <tr>
                  <th class="text-left">Zona</th>
                  <th class="text-center">Clientes (ICs)</th>
                  <th class="text-center">Conexiones</th>
                  <th class="text-center">Efectividad</th>
                  <th class="text-center">Visitas Terreno</th>
                  <th class="text-center">Ratio Vis/Conex</th>
                  <th class="text-center">% Total Clientes</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="font-weight-medium">
                    <v-icon size="14" color="blue" class="mr-1">mdi-city</v-icon>
                    Santiago (RM)
                  </td>
                  <td class="text-center font-weight-bold text-slate-800 py-1">{{ zonaSantiago.clientes }}</td>
                  <td class="text-center font-weight-bold text-green-darken-3 py-1">{{ zonaSantiago.conexiones }}</td>
                  <td class="text-center font-weight-bold text-blue-darken-3 py-1">{{ zonaSantiago.efectividad }}%</td>
                  <td class="text-center text-purple-darken-3 py-1">{{ zonaSantiago.visitas }}</td>
                  <td class="text-center font-weight-bold py-1">{{ zonaSantiago.ratio }}</td>
                  <td class="text-center text-medium-emphasis py-1">{{ zonaSantiago.porcentajeTotal }}%</td>
                </tr>
                <tr>
                  <td class="font-weight-medium">
                    <v-icon size="14" color="teal" class="mr-1">mdi-home-city</v-icon>
                    Rancagua (6ta Reg.)
                  </td>
                  <td class="text-center font-weight-bold text-slate-800 py-1">{{ zonaRancagua.clientes }}</td>
                  <td class="text-center font-weight-bold text-green-darken-3 py-1">{{ zonaRancagua.conexiones }}</td>
                  <td class="text-center font-weight-bold text-blue-darken-3 py-1">{{ zonaRancagua.efectividad }}%</td>
                  <td class="text-center text-purple-darken-3 py-1">{{ zonaRancagua.visitas }}</td>
                  <td class="text-center font-weight-bold py-1">{{ zonaRancagua.ratio }}</td>
                  <td class="text-center text-medium-emphasis py-1">{{ zonaRancagua.porcentajeTotal }}%</td>
                </tr>
              </tbody>
            </v-table>
          </v-card>

          <!-- CARD B: MATRIZ DE RENDIMIENTO POR TÉCNICO -->
          <v-card class="pa-2 px-3 rounded-lg surface-card" elevation="0" border style="border-color: #e2e8f0;">
            <div class="d-flex align-center justify-space-between mb-1">
              <div class="d-flex align-center ga-1">
                <v-icon color="primary" size="16">mdi-account-hard-hat</v-icon>
                <span class="text-caption font-weight-bold text-slate-800 text-uppercase">
                  Rendimiento Operacional por Técnico
                </span>
                <v-chip size="x-small" color="primary" variant="tonal" class="ml-1 font-weight-bold" style="height: 18px;">
                  {{ matrizTecnicosFiltrada.length }} activos
                </v-chip>
              </div>

              <!-- Filtro rápido por nombre -->
              <input
                v-model="filtroTecnicoTexto"
                type="text"
                placeholder="Buscar técnico..."
                class="slim-search-input"
              >
            </div>

            <!-- Tabla Compacta de Técnicos -->
            <v-table density="compact" class="tabla-tecnicos-slim">
              <thead>
                <tr>
                  <th class="text-left" style="min-width: 140px;">Técnico</th>
                  <th class="text-left" style="min-width: 90px;">Empresa</th>
                  <th class="text-center" title="Conexiones Realizadas">Conex.</th>
                  <th class="text-center" title="Visitas / Despachos Asignados">Visitas</th>
                  <th class="text-center" title="Viviendas tipo Casa">Casas</th>
                  <th class="text-center" title="Viviendas tipo Departamento">Deptos</th>
                  <th class="text-center" title="Asignaciones *CSC*">*CSC*</th>
                  <th class="text-center" title="Reclamos">Recl.</th>
                  <th class="text-right" title="Facturación Total de Servicios">Total ($)</th>
                  <th class="text-right" title="Promedio por Conexión">Prom/Conex ($)</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="t in matrizTecnicosFiltrada"
                  :key="t.nombreTecnico"
                  class="hover-row-slim"
                >
                  <!-- Técnico con Avatar -->
                  <td class="py-1">
                    <div class="d-flex align-center ga-2">
                      <v-avatar size="22" color="primary-lighten-4">
                        <span class="text-caption font-weight-bold text-primary" style="font-size: 9px;">
                          {{ getInitials(t.nombreTecnico) }}
                        </span>
                      </v-avatar>
                      <div class="text-truncate font-weight-medium text-slate-800" style="max-width: 130px;" :title="t.nombreTecnico">
                        {{ t.nombreTecnico }}
                      </div>
                    </div>
                  </td>

                  <!-- Empresa Contratista -->
                  <td class="py-1 text-slate-700">
                    <span class="badge-contratista text-truncate" :title="t.contratista">
                      {{ t.contratista }}
                    </span>
                  </td>

                  <!-- Conexiones -->
                  <td class="text-center font-weight-bold text-green-darken-3 py-1">
                    <span class="badge-count badge-green">{{ t.conexiones }}</span>
                  </td>

                  <!-- Visitas Asignadas -->
                  <td class="text-center text-slate-700 py-1">
                    <span class="badge-count badge-neutral">{{ t.asignaciones }}</span>
                  </td>

                  <!-- Casas -->
                  <td class="text-center text-slate-700 py-1">{{ t.casas }}</td>

                  <!-- Deptos -->
                  <td class="text-center text-slate-700 py-1">{{ t.deptos }}</td>

                  <!-- CSC -->
                  <td class="text-center text-amber-darken-3 font-weight-medium py-1">
                    <span v-if="t.cscTotal > 0" class="badge-count badge-amber">{{ t.cscTotal }}</span>
                    <span v-else class="text-disabled">-</span>
                  </td>

                  <!-- Reclamos -->
                  <td class="text-center py-1">
                    <span v-if="t.reclamos > 0" class="badge-count badge-red font-weight-bold">{{ t.reclamos }}</span>
                    <span v-else class="text-disabled">-</span>
                  </td>

                  <!-- Total $ -->
                  <td class="text-right font-weight-bold text-slate-800 py-1">
                    ${{ formatDinero(t.ingresoTotal) }}
                  </td>

                  <!-- Promedio $ -->
                  <td class="text-right text-medium-emphasis py-1" style="font-size: 10px;">
                    ${{ formatDinero(t.ingresoPromedio) }}
                  </td>
                </tr>

                <tr v-if="matrizTecnicosFiltrada.length === 0">
                  <td colspan="10" class="text-center py-4 text-medium-emphasis">
                    No se encontraron técnicos para los filtros aplicados.
                  </td>
                </tr>
              </tbody>
              <tfoot v-if="matrizTecnicosFiltrada.length > 0" class="footer-totals">
                <tr class="font-weight-bold">
                  <td colspan="2" class="py-1 text-uppercase">Total Consolidado</td>
                  <td class="text-center text-green-darken-3 py-1">{{ totalConexionesTecnicos }}</td>
                  <td class="text-center py-1">{{ totalAsignacionesTecnicos }}</td>
                  <td class="text-center py-1">{{ totalCasasTecnicos }}</td>
                  <td class="text-center py-1">{{ totalDeptosTecnicos }}</td>
                  <td class="text-center text-amber-darken-4 py-1">{{ totalCscTecnicos }}</td>
                  <td class="text-center text-red-darken-3 py-1">{{ totalReclamosTecnicos }}</td>
                  <td class="text-right py-1">${{ formatDinero(totalIngresoGeneral) }}</td>
                  <td class="text-right py-1 text-medium-emphasis" style="font-size: 10px;">
                    ${{ formatDinero(promedioIngresoGeneral) }}
                  </td>
                </tr>
              </tfoot>
            </v-table>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import apiAxios from '@/services/api'
import * as XLSX from 'xlsx'

const props = defineProps({
  clienteId: [String, Number],
  proyectoId: [String, Number]
})

const cargando = ref(false)
const exportando = ref(false)
const periodoSeleccionado = ref('trimestral')
const filtroTecnicoTexto = ref('')
const vistaEmbudo = ref('clientes') // 'clientes' | 'visitas'

const fechaDesde = ref('')
const fechaHasta = ref('')

// DATA CRUDA
const rawSurveys = ref([])
const rawReclamos = ref([])
const personalExterno = ref([])
const empresasContratistas = ref([])

// CÁLCULO DE PERÍODOS
function calcularRangoPeriodo(tipo) {
  const hoy = new Date()
  let desde = new Date()
  const hasta = hoy

  switch (tipo) {
    case 'semanal':
      desde.setDate(hoy.getDate() - 7)
      break
    case 'mensual':
      desde = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
      break
    case 'trimestral':
      desde.setDate(hoy.getDate() - 90)
      break
    case 'semestral':
      desde.setDate(hoy.getDate() - 180)
      break
    case 'ytd':
      desde = new Date(hoy.getFullYear(), 0, 1)
      break
    default:
      desde = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  }

  return {
    desde: desde.toISOString().split('T')[0],
    hasta: hasta.toISOString().split('T')[0]
  }
}

function onPeriodoChange(val) {
  if (!val) return
  const r = calcularRangoPeriodo(val)
  fechaDesde.value = r.desde
  fechaHasta.value = r.hasta
  cargarDatosCompletos()
}

function onCustomDateChange() {
  cargarDatosCompletos()
}

const diasPeriodo = computed(() => {
  if (!fechaDesde.value || !fechaHasta.value) return 30
  const d1 = new Date(fechaDesde.value)
  const d2 = new Date(fechaHasta.value)
  const diffTime = Math.abs(d2 - d1)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
  return diffDays > 0 ? diffDays : 1
})

// ==========================================
// CÁLCULO DE SEMÁFORO PRO-RATA
// ==========================================
const semaforoUmbrales = computed(() => {
  const d = diasPeriodo.value
  const factor = d / 30.0
  const rojo = Math.round(30 * factor)
  const amarillo = Math.round(60 * factor)
  const verde = amarillo
  return { rojo, amarillo, verde, factor }
})

const semaforoInfo = computed(() => {
  const conexiones = conexionesTotal.value
  const u = semaforoUmbrales.value

  if (conexiones > u.amarillo) {
    return {
      estado: 'Óptimo',
      color: 'success',
      text: '#15803d',
      bulletIcon: 'mdi-check-circle'
    }
  } else if (conexiones > u.rojo) {
    return {
      estado: 'Alerta',
      color: 'warning',
      text: '#b45309',
      bulletIcon: 'mdi-alert-circle'
    }
  } else {
    return {
      estado: 'Crítico',
      color: 'error',
      text: '#b91c1c',
      bulletIcon: 'mdi-close-circle'
    }
  }
})

// ==========================================
// PARSEO Y NORMALIZACIÓN DE DATOS (CONEXIÓN METROGAS)
// ==========================================
function parseJsonSafe(val, fallback = {}) {
  if (!val) return fallback
  if (typeof val === 'object') return val
  try { return JSON.parse(val) } catch { return fallback }
}

function normalizeText(v) {
  return String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function normalizeBodyValueKey(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]+/gi, ' ')
    .trim()
    .toUpperCase()
}

function getBodyValues(raw) {
  if (!raw) return {}
  const res = {}
  try {
    const obj = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (obj?.segmentos) {
      for (const seg of obj.segmentos) {
        for (const attr of (seg?.attributes || [])) {
          if (attr.label) {
            const label = String(attr.label).trim()
            const key = label.toUpperCase()
            const keyNorm = normalizeBodyValueKey(label)
            let val = attr.value
            if (val === undefined || val === null) val = attr.answer
            if (val === undefined || val === null) val = attr.respuesta
            if (val === undefined || val === null) val = attr?.values?.selected
            if (val === undefined || val === null) val = attr.default
            const strVal = val !== undefined && val !== null ? String(val) : ''
            res[key] = strVal
            if (keyNorm && res[keyNorm] === undefined) res[keyNorm] = strVal
          }
        }
      }
    }
  } catch (e) { }
  return res
}

function getFirstBodyValue(vals, keys = []) {
  for (const k of keys) {
    const directKey = String(k || '').trim().toUpperCase()
    const normalizedKey = normalizeBodyValueKey(k)
    const v = vals?.[directKey] ?? vals?.[normalizedKey]
    if (v !== undefined && v !== null && String(v).trim() !== '') return String(v)
  }
  return ''
}

function isInvalidEstadoValue(value) {
  const raw = String(value ?? '').trim()
  if (!raw) return true
  const normalized = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '')
    .toUpperCase()
  return raw === '-' || raw === '—' || ['NULL', 'UNDEFINED', 'NA', 'NAN'].includes(normalized)
}

function esEstadoConectado(estadoStr) {
  if (!estadoStr) return false
  const norm = normalizeText(estadoStr).toUpperCase()
  return (
    norm.includes('CONEXION') ||
    norm.includes('CONEXIÓN') ||
    norm.includes('EJECUTADO') ||
    norm.includes('PD TERMINADO') ||
    norm.includes('GASIFICACION') ||
    norm.includes('GASIFICACIÓN') ||
    norm.includes('REACTIVACION') ||
    norm.includes('REACTIVACIÓN') ||
    norm.includes('CCT') ||
    norm === 'TERMINADO OK' ||
    norm === 'APROBADO'
  )
}

function esClienteSinConsumo(s) {
  if (s?.es_csc === true || s?.es_csc === 'true') return true
  const proyecto = String(s?.proyecto || s?.nombre_proyecto || s?.valores?.['PROYECTO'] || s?.valores?.['NOMBRE PROYECTO'] || '').toUpperCase()
  const orden = String(s?.orden || s?.valores?.['NMRO ORDEN MG'] || s?.valores?.['ORDEN'] || '').toUpperCase()
  const obs = String(s?.observacion || s?.valores?.['OBSERVACION'] || s?.valores?.['OBSERVACIÓN'] || '').toUpperCase()
  return (
    proyecto.includes('*CSC*') ||
    proyecto.includes('CSC') ||
    proyecto.includes('SIN CONSUMO') ||
    orden.includes('CSC') ||
    obs.includes('CSC')
  )
}

function getAttrValueFromSegmentos(segmentos, targetLabelOrLabels) {
  if (!Array.isArray(segmentos)) return null
  const labels = Array.isArray(targetLabelOrLabels) ? targetLabelOrLabels : [targetLabelOrLabels]
  const normalizedTargets = labels.map(l => normalizeText(l).toLowerCase().trim()).filter(Boolean)

  for (const seg of segmentos) {
    for (const attr of (seg?.attributes || [])) {
      const attrNorm = normalizeText(attr?.label).toLowerCase().trim()
      const isMatch = normalizedTargets.some(t => attrNorm === t || (t.length >= 5 && attrNorm.includes(t)))
      if (isMatch) {
        let val = null
        if (attr.value !== undefined && attr.value !== null && String(attr.value).trim() !== '') val = attr.value
        else if (attr.answer !== undefined && attr.answer !== null && String(attr.answer).trim() !== '') val = attr.answer
        else if (attr.respuesta !== undefined && attr.respuesta !== null && String(attr.respuesta).trim() !== '') val = attr.respuesta
        else if (attr?.values?.selected !== undefined && attr?.values?.selected !== null && String(attr?.values?.selected).trim() !== '') val = attr?.values?.selected
        else if (attr.default !== undefined && attr.default !== null && String(attr.default).trim() !== '') val = attr.default

        if (val !== null && val !== undefined && String(val).trim() !== '') {
          return String(val).trim()
        }
      }
    }
  }
  return null
}

function enriquecerSurveysConexion(listaRaw) {
  const todos = (listaRaw || []).map(s => {
    const rawBody = s.body_exec || s.json_exec
    const vals = getBodyValues(rawBody)

    const estadoBody = getFirstBodyValue(vals, ['ESTADO CONEXION', 'ESTADO CONEXIÓN', 'ESTADO', 'ESTADO CONEXION DETALLE'])
    const estadoDirecto = !isInvalidEstadoValue(estadoBody)
      ? estadoBody
      : (!isInvalidEstadoValue(s.estado_srv) ? s.estado_srv : '')

    const proyectoDirecto = getFirstBodyValue(vals, [
      'PROYECTO',
      'NOMBRE PROYECTO',
      'NOMBRE_PROYECTO',
      'PROYECTO CLIENTE',
      'PROYECTO / CLIENTE',
      'PROYECTO/CLIENTE'
    ]) || s.nombre_proyecto || s.proyecto || ''

    const ordenDirecta = getFirstBodyValue(vals, ['NMRO ORDEN MG', 'ORDEN', 'NUMERO ORDEN']) || s.orden || ''
    const icDirecto = getFirstBodyValue(vals, ['IC', 'IC SAP', 'IC_SAP', 'IC SAP MG', 'IC_SAP MG']) || s.ic || s.ic_sap || s.ic_sap_mg || ''
    const comunaDirecta = getFirstBodyValue(vals, ['COMUNA']) || s.comuna || ''
    const direccionDirecta = getFirstBodyValue(vals, [
      'DIRECCIÓN', 'DIRECCION', 'DIRECCION CLIENTE', 'DIRECCIÓN CLIENTE',
      'DIRECCION COMUNA', 'DIRECCIÓN COMUNA'
    ]) || s.direccion || s.direccion_comuna || ''

    const valorServicio = Number(getFirstBodyValue(vals, ['VALOR SERVICIO', 'VALOR SERVCIO']) || s.valor_servicio || 0)
    const contratistaDirecto = vals['CONTRATISTA'] || s.contratista || s.codi_tipo_srv || 'Terracon'
    const tecnicoDirecto = String(s.nombre_tecnico_asignado || s.nombre_tecnico || s.tecnico || '').trim() ||
      getFirstBodyValue(vals, ['TECNICO', 'TÉCNICO', 'TECNICO ASIGNADO']) || 'Sin Asignar'

    const fechaTabla = getFirstBodyValue(vals, ['FECHA', 'FECHA CONEXION', 'FECHA DE CONEXION', 'FECHA DE CONEXIÓN']) ||
      s.fecha_plan_ini || s.fecha_creacion || ''

    return {
      ...s,
      valores: vals,
      orden: ordenDirecta,
      ic: icDirecto,
      estado_conexion: estadoDirecto,
      proyecto: proyectoDirecto,
      comuna: comunaDirecta,
      direccion: direccionDirecta,
      valor_servicio: valorServicio,
      contratista: contratistaDirecto,
      nombre_tecnico: tecnicoDirecto,
      fecha_tabla: fechaTabla
    }
  })

  // Cruce Padre <-> Hijos para heredar estados de terreno ejecutados
  const hijosPorPadre = new Map()
  for (const item of todos) {
    const idPadre = Number(item.id_survey_padre || 0)
    if (!idPadre) continue
    if (!hijosPorPadre.has(idPadre)) hijosPorPadre.set(idPadre, [])
    hijosPorPadre.get(idPadre).push(item)
  }

  for (const padre of todos) {
    if (Number(padre.id_survey_padre || 0)) continue
    const hijos = hijosPorPadre.get(Number(padre.id_survey || 0)) || []

    const estadoPadreNorm = normalizeText(padre.estado_conexion).toUpperCase()
    const esPendiente = isInvalidEstadoValue(padre.estado_conexion) ||
      estadoPadreNorm === 'ASIGNADO' ||
      estadoPadreNorm === 'CREADO' ||
      estadoPadreNorm === 'EN FLUJO' ||
      estadoPadreNorm === 'INICIADO'

    if (esPendiente && hijos.length > 0) {
      const hijoConEstado = hijos.find(h => !isInvalidEstadoValue(h.estado_conexion) &&
        !['ASIGNADO', 'CREADO', 'EN FLUJO'].includes(normalizeText(h.estado_conexion).toUpperCase()))
      if (hijoConEstado) {
        padre.estado_conexion = hijoConEstado.estado_conexion
      }
    }

    if ((!padre.nombre_tecnico || padre.nombre_tecnico === 'Sin Asignar') && hijos.length > 0) {
      const hijoConTec = hijos.find(h => h.nombre_tecnico && h.nombre_tecnico !== 'Sin Asignar')
      if (hijoConTec) padre.nombre_tecnico = hijoConTec.nombre_tecnico
    }

    if (!padre.comuna && hijos.length > 0) {
      const hijoConComuna = hijos.find(h => h.comuna)
      if (hijoConComuna) padre.comuna = hijoConComuna.comuna
    }
  }

  return todos
}

// ==========================================
// DEDUPLICACIÓN Y AGREGACIÓN MIXTA
// ==========================================
function dedupeSurveysPadresPorCliente(listaPadres) {
  const mapPorCliente = new Map()
  const ordenados = [...(listaPadres || [])].sort((a, b) => Number(a?.id_survey || 0) - Number(b?.id_survey || 0))

  for (const s of ordenados) {
    const ic = String(s.ic || s.ic_sap || s.ic_sap_mg || '').trim()
    const orden = String(s.orden || '').trim()
    const dir = normalizeText(s.direccion || s.direccion_comuna || '')
    const key = (ic && dir) ? `IC|${ic}|${dir}` : (ic ? `IC|${ic}` : (orden ? `ORD|${orden}` : `SRV|${s.id_survey}`))

    if (!mapPorCliente.has(key)) {
      mapPorCliente.set(key, { ...s, total_visitas_ic: 1 })
    } else {
      const prev = mapPorCliente.get(key)
      const totalVisitas = (prev.total_visitas_ic || 1) + 1
      const yaConectado = esEstadoConectado(prev.estado_conexion) || esEstadoConectado(s.estado_conexion)
      const esCsc = esClienteSinConsumo(prev) || esClienteSinConsumo(s)

      const estadoFinal = yaConectado
        ? (esEstadoConectado(s.estado_conexion) ? s.estado_conexion : prev.estado_conexion)
        : (s.estado_conexion || prev.estado_conexion)

      mapPorCliente.set(key, {
        ...s,
        estado_conexion: estadoFinal,
        es_csc: esCsc,
        total_visitas_ic: totalVisitas
      })
    }
  }

  return Array.from(mapPorCliente.values())
}

// 1. Visitas a Terreno Totales (Surveys Padres Brutos)
const surveysPadresBrutos = computed(() => {
  return rawSurveys.value.filter(s => !Number(s?.id_survey_padre || 0))
})
const totalVisitasTerreno = computed(() => surveysPadresBrutos.value.length)

// 2. Clientes Únicos (Surveys Padres Deduplicados)
const surveysClientesUnicos = computed(() => {
  return dedupeSurveysPadresPorCliente(surveysPadresBrutos.value)
})
const icsUnicosTotal = computed(() => surveysClientesUnicos.value.length)

// 3. Conexiones Realizadas (sobre Clientes Únicos)
const conexionesTotal = computed(() => {
  return surveysClientesUnicos.value.filter(s => esEstadoConectado(s.estado_conexion)).length
})

// 4. Clientes Sin Consumo (*CSC*)
const clientesSinConsumoTotal = computed(() => {
  return surveysClientesUnicos.value.filter(s => esClienteSinConsumo(s)).length
})

const porcentajeCsc = computed(() => {
  if (!icsUnicosTotal.value) return 0
  return Math.round((clientesSinConsumoTotal.value / icsUnicosTotal.value) * 100)
})

// 5. Ratios y Efectividad Mixta
const tasaEfectividadClientes = computed(() => {
  if (!icsUnicosTotal.value) return 0
  return Math.round((conexionesTotal.value / icsUnicosTotal.value) * 100)
})

const ratioVisitasPorConexion = computed(() => {
  if (!conexionesTotal.value) return '0.00'
  return (totalVisitasTerreno.value / conexionesTotal.value).toFixed(2)
})

const promedioVisitasPorCliente = computed(() => {
  if (!icsUnicosTotal.value) return '0.0'
  return (totalVisitasTerreno.value / icsUnicosTotal.value).toFixed(1)
})

// 6. Reclamos
const reclamosTotal = computed(() => rawReclamos.value.length)
const tasaReclamosGlobal = computed(() => {
  if (!icsUnicosTotal.value) return '0.0'
  return ((reclamosTotal.value / icsUnicosTotal.value) * 100).toFixed(1)
})

// ==========================================
// EMBUDO CON TOGGLE: CLIENTES vs VISITAS
// ==========================================
function buildDistribucionEstados(lista, totalRef) {
  const total = totalRef || 1
  const map = {}
  const hoy = new Date()

  for (const s of lista) {
    const est = String(s.estado_conexion || s.estado_srv || 'Sin Estado').trim()
    if (!map[est]) {
      map[est] = { cantidad: 0, totalDias: 0 }
    }
    map[est].cantidad++

    const fechaRef = s.fecha_tabla || s.fecha_plan_ini || s.fecha_creacion
    if (fechaRef) {
      const f = new Date(fechaRef)
      if (!isNaN(f.getTime())) {
        const diffDias = Math.max(0, Math.floor((hoy - f) / (1000 * 60 * 60 * 24)))
        map[est].totalDias += diffDias
      }
    }
  }

  return Object.keys(map).map(est => {
    const cant = map[est].cantidad
    const diasProm = cant > 0 ? Math.round(map[est].totalDias / cant) : 0
    const pct = Math.round((cant / total) * 100)
    return {
      estado: est,
      cantidad: cant,
      porcentaje: pct,
      diasPromedio: diasProm
    }
  }).sort((a, b) => b.cantidad - a.cantidad)
}

const estadosDistribucionActual = computed(() => {
  if (vistaEmbudo.value === 'visitas') {
    return buildDistribucionEstados(surveysPadresBrutos.value, totalVisitasTerreno.value)
  }
  return buildDistribucionEstados(surveysClientesUnicos.value, icsUnicosTotal.value)
})

function getEstadoChipStyle(est) {
  const n = normalizeText(est).toUpperCase()
  if (esEstadoConectado(est)) {
    return { backgroundColor: '#e8f5e9', color: '#1b5e20', border: '1px solid #a5d6a7' }
  }
  if (n.includes('EJECUCION') || n.includes('CONTINUACION')) {
    return { backgroundColor: '#fff3e0', color: '#e65100', border: '1px solid #ffcc80' }
  }
  if (n.includes('NO SE EJECUTA') || n.includes('RECHAZO')) {
    return { backgroundColor: '#ffebee', color: '#b71c1c', border: '1px solid #ef9a9a' }
  }
  if (n.includes('PRODORAL') || n.includes('ESPECIAL')) {
    return { backgroundColor: '#fbe9e7', color: '#bf360c', border: '1px solid #ffab91' }
  }
  if (n.includes('ASIGNADO') || n.includes('CREADO') || n.includes('POR VISITAR')) {
    return { backgroundColor: '#e0f2f1', color: '#004d40', border: '1px solid #80cbc4' }
  }
  return { backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1' }
}

function getEstadoBarColor(est) {
  const n = normalizeText(est).toUpperCase()
  if (esEstadoConectado(est)) return 'success'
  if (n.includes('EJECUCION') || n.includes('CONTINUACION')) return 'warning'
  if (n.includes('NO SE EJECUTA') || n.includes('RECHAZO')) return 'error'
  if (n.includes('PRODORAL') || n.includes('ESPECIAL')) return 'deep-orange'
  if (n.includes('ASIGNADO') || n.includes('CREADO') || n.includes('POR VISITAR')) return 'teal'
  return 'blue-grey'
}

// ==========================================
// DESGLOSE TERRITORIAL MIXTO
// ==========================================
const COMUNAS_RANCAGUA_6TA = new Set([
  'RANCAGUA', 'MACHALI', 'MACHALÍ', 'GRANEROS', 'RENGO', 'SAN FERNANDO',
  'MOSTAZAL', 'SAN FRANCISCO DE MOSTAZAL', 'REQUINOA', 'REQUÍNOA', 'COLTAUCO',
  'DOÑIHUE', 'COINCO', 'OLIVAR', 'PEUMO', 'PICHIDEGUA', 'SAN VICENTE'
])

function esComunaRancagua(comunaStr) {
  if (!comunaStr) return false
  const c = normalizeText(comunaStr).toUpperCase()
  if (COMUNAS_RANCAGUA_6TA.has(c)) return true
  return c.includes('RANCAGUA') || c.includes('MACHALI') || c.includes('6TA') || c.includes('VI REGION')
}

const zonaSantiago = computed(() => {
  const clientes = surveysClientesUnicos.value.filter(s => !esComunaRancagua(s.comuna || s.direccion || s.direccion_comuna))
  const visitas = surveysPadresBrutos.value.filter(s => !esComunaRancagua(s.comuna || s.direccion || s.direccion_comuna))
  const cCount = clientes.length
  const vCount = visitas.length
  const conex = clientes.filter(s => esEstadoConectado(s.estado_conexion)).length
  const ratio = conex > 0 ? (vCount / conex).toFixed(2) : '0.00'
  const efectividad = cCount > 0 ? Math.round((conex / cCount) * 100) : 0
  const pct = icsUnicosTotal.value > 0 ? Math.round((cCount / icsUnicosTotal.value) * 100) : 0
  return { clientes: cCount, visitas: vCount, conexiones: conex, ratio, efectividad, porcentajeTotal: pct }
})

const zonaRancagua = computed(() => {
  const clientes = surveysClientesUnicos.value.filter(s => esComunaRancagua(s.comuna || s.direccion || s.direccion_comuna))
  const visitas = surveysPadresBrutos.value.filter(s => esComunaRancagua(s.comuna || s.direccion || s.direccion_comuna))
  const cCount = clientes.length
  const vCount = visitas.length
  const conex = clientes.filter(s => esEstadoConectado(s.estado_conexion)).length
  const ratio = conex > 0 ? (vCount / conex).toFixed(2) : '0.00'
  const efectividad = cCount > 0 ? Math.round((conex / cCount) * 100) : 0
  const pct = icsUnicosTotal.value > 0 ? Math.round((cCount / icsUnicosTotal.value) * 100) : 0
  return { clientes: cCount, visitas: vCount, conexiones: conex, ratio, efectividad, porcentajeTotal: pct }
})

// ==========================================
// RENDIMIENTO POR TÉCNICO
// ==========================================
function esDepartamento(direccionStr) {
  if (!direccionStr) return false
  const d = String(direccionStr).toUpperCase()
  return /(?:DEP|DPTO|DEPARTAMENTO|BLOCK|TORRE)\b/i.test(d)
}

const matrizTecnicos = computed(() => {
  const mapTecnicos = {}
  const mapNormToTec = {}

  const contratistaPorTecnico = {}
  for (const p of personalExterno.value) {
    const nombre = String(p.nombre || `${p.name_frst || ''} ${p.apellido_pat || ''}`).trim()
    if (nombre) {
      contratistaPorTecnico[nombre.toUpperCase()] = p.contratista || 'S/E'
    }
  }

  const mapOrdenToTecnico = {}
  const mapIcToTecnico = {}

  for (const s of surveysPadresBrutos.value) {
    const tecNombre = String(s.nombre_tecnico || s.tecnico || 'Sin Asignar').trim()
    if (!mapTecnicos[tecNombre]) {
      const c = contratistaPorTecnico[tecNombre.toUpperCase()] || s.contratista || 'Terracon'
      const obj = {
        nombreTecnico: tecNombre,
        contratista: c,
        asignaciones: 0,
        conexiones: 0,
        casas: 0,
        deptos: 0,
        cscTotal: 0,
        reclamos: 0,
        ingresoTotal: 0
      }
      mapTecnicos[tecNombre] = obj
      const normK = normalizeText(tecNombre).toUpperCase()
      if (normK && !mapNormToTec[normK]) {
        mapNormToTec[normK] = obj
      }
    }

    const t = mapTecnicos[tecNombre]
    t.asignaciones++

    const esConex = esEstadoConectado(s.estado_conexion)
    if (esConex) {
      t.conexiones++
      if (esDepartamento(s.direccion || s.direccion_comuna)) {
        t.deptos++
      } else {
        t.casas++
      }
    }

    if (esClienteSinConsumo(s)) {
      t.cscTotal++
    }

    if (s.valor_servicio) {
      t.ingresoTotal += Number(s.valor_servicio) || 0
    }

    if (s.orden) mapOrdenToTecnico[String(s.orden).trim().toUpperCase()] = tecNombre
    if (s.ic) mapIcToTecnico[String(s.ic).trim().toUpperCase()] = tecNombre
  }

  // Atribución de Reclamos a Técnicos
  for (const r of rawReclamos.value) {
    let tecAsignado = String(r.parsed?.tecnico_conexion_original || r.parsed?.tecnico || '').trim()
    if (!tecAsignado && r.parsed?.orden) {
      tecAsignado = mapOrdenToTecnico[String(r.parsed.orden).trim().toUpperCase()] || ''
    }
    if (!tecAsignado && r.parsed?.ic) {
      tecAsignado = mapIcToTecnico[String(r.parsed.ic).trim().toUpperCase()] || ''
    }
    if (tecAsignado) {
      const norm = normalizeText(tecAsignado).toUpperCase()
      const target = mapNormToTec[norm] || mapTecnicos[tecAsignado]
      if (target) target.reclamos++
    }
  }

  return Object.values(mapTecnicos).map(t => {
    const prom = t.conexiones > 0 ? Math.round(t.ingresoTotal / t.conexiones) : 0
    return {
      ...t,
      ingresoPromedio: prom
    }
  }).sort((a, b) => (b.conexiones - a.conexiones) || (b.asignaciones - a.asignaciones))
})

const matrizTecnicosFiltrada = computed(() => {
  const f = normalizeText(filtroTecnicoTexto.value).toUpperCase()
  if (!f) return matrizTecnicos.value
  return matrizTecnicos.value.filter(t =>
    normalizeText(t.nombreTecnico).toUpperCase().includes(f) ||
    normalizeText(t.contratista).toUpperCase().includes(f)
  )
})

// Totales de la matriz
const totalConexionesTecnicos = computed(() =>
  matrizTecnicosFiltrada.value.reduce((acc, t) => acc + (t.conexiones || 0), 0)
)
const totalAsignacionesTecnicos = computed(() =>
  matrizTecnicosFiltrada.value.reduce((acc, t) => acc + (t.asignaciones || 0), 0)
)
const totalCasasTecnicos = computed(() =>
  matrizTecnicosFiltrada.value.reduce((acc, t) => acc + (t.casas || 0), 0)
)
const totalDeptosTecnicos = computed(() =>
  matrizTecnicosFiltrada.value.reduce((acc, t) => acc + (t.deptos || 0), 0)
)
const totalCscTecnicos = computed(() =>
  matrizTecnicosFiltrada.value.reduce((acc, t) => acc + (t.cscTotal || 0), 0)
)
const totalReclamosTecnicos = computed(() =>
  matrizTecnicosFiltrada.value.reduce((acc, t) => acc + (t.reclamos || 0), 0)
)
const totalIngresoGeneral = computed(() =>
  matrizTecnicosFiltrada.value.reduce((acc, t) => acc + (t.ingresoTotal || 0), 0)
)
const promedioIngresoGeneral = computed(() => {
  const conx = totalConexionesTecnicos.value
  return conx > 0 ? Math.round(totalIngresoGeneral.value / conx) : 0
})

// ==========================================
// CARGA DE DATOS DESDE APIS
// ==========================================
async function cargarDatosCompletos() {
  cargando.value = true
  try {
    const paramsConexion = new URLSearchParams()
    if (fechaDesde.value) paramsConexion.append('fecha_desde', fechaDesde.value)
    if (fechaHasta.value) paramsConexion.append('fecha_hasta', fechaHasta.value)

    const paramsReclamos = new URLSearchParams()
    paramsReclamos.append('ts.id_template', 153)

    const [respSurveys, respReclamos, respPersonal, respEmpresas] = await Promise.all([
      apiAxios.get(`/servicio/leanglobal/kpisConexionConsolidado?${paramsConexion.toString()}`).catch(async () => {
        const fallback = await apiAxios.get(`/servicio/leanglobal/procesosSurveyV3?${paramsConexion.toString()}`)
        const list = Array.isArray(fallback?.data?.datos) ? fallback.data.datos.filter(s => Number(s.id_area) === 8 && Number(s.id_template) !== 153) : []
        return { data: { datos: enriquecerSurveysConexion(list) } }
      }),
      apiAxios.get(`/servicio/leanglobal/procesosSurveyV3?${paramsReclamos.toString()}`),
      apiAxios.get('/servicio/leanglobal/obtenerPersonalExterno'),
      apiAxios.get('/servicio/leanglobal/obtenerEmpresas')
    ])

    const datosSurveys = Array.isArray(respSurveys?.data?.datos) ? respSurveys.data.datos : []
    rawSurveys.value = datosSurveys.map(s => ({
      ...s,
      estado_conexion: s.estado_consolidado || s.estado_conexion || s.estado_srv || 'Sin Estado',
      nombre_tecnico: s.nombre_tecnico || 'Sin Asignar',
      fecha_tabla: s.fecha_tabla || s.fecha_asignacion || '',
      ic: s.ic || s.ic_sap || ''
    }))

    const datosReclamos = Array.isArray(respReclamos?.data?.datos) ? respReclamos.data.datos : []
    const reclamosFiltradosTemp = datosReclamos.filter(r => Number(r.id_template) === 153)

    const reclamosEnriquecidos = await Promise.all(
      reclamosFiltradosTemp.map(async item => {
        try {
          const detailResp = await apiAxios.get(`/servicio/leanglobal/procesosSurveyDetail?id_survey=${item.id_survey}`)
          const detailData = Array.isArray(detailResp.data) ? detailResp.data[0] : detailResp.data?.surveyDetail?.[0]
          const bodyJson = parseJsonSafe(detailData?.body_exec || detailData?.json_exec, { segmentos: [] })
          const parsed = {
            tecnico: getAttrValueFromSegmentos(bodyJson?.segmentos, ['Técnico', 'Tecnico', 'Tecnico Asignado', 'Técnico Asignado', 'Tecnico Responsable', 'Técnico Responsable']),
            tecnico_conexion_original: getAttrValueFromSegmentos(bodyJson?.segmentos, ['Técnico conexión original', 'Tecnico conexion original', 'Técnico conexión', 'Tecnico conexion', 'Tecnico Conector', 'Técnico Conector', 'Empresa / Tecnico', 'Empresa / Técnico']),
            ic: getAttrValueFromSegmentos(bodyJson?.segmentos, ['IC', 'IC SAP', 'IC_SAP', 'IC SAP MG']),
            orden: getAttrValueFromSegmentos(bodyJson?.segmentos, ['NMRO ORDEN MG', 'ORDEN', 'Numero Orden', 'Número Orden', 'Nro Orden']),
            nro_reclamo: getAttrValueFromSegmentos(bodyJson?.segmentos, ['Nro Reclamo', 'Nmro Reclamo', 'N° Reclamo', 'Numero Reclamo', 'Número Reclamo']),
            fecha_recepcion: getAttrValueFromSegmentos(bodyJson?.segmentos, ['Fecha Recepcion Reclamo', 'Fecha Recepción Reclamo', 'Fecha de recepción del reclamo', 'Fecha de recepcion del reclamo', 'Fecha Llegada', 'Fecha Recepcion'])
          }
          return { ...item, parsed }
        } catch {
          return { ...item, parsed: {} }
        }
      })
    )

    rawReclamos.value = reclamosEnriquecidos.filter(r => {
      const fecha = String(r.parsed?.fecha_recepcion || r.fecha_plan_ini || r.fecha_creacion || '').slice(0, 10)
      if (!fecha) return true
      if (fechaDesde.value && fecha < fechaDesde.value) return false
      if (fechaHasta.value && fecha > fechaHasta.value) return false
      return true
    })

    personalExterno.value = Array.isArray(respPersonal?.data) ? respPersonal.data : (respPersonal?.data?.data || [])
    empresasContratistas.value = Array.isArray(respEmpresas?.data) ? respEmpresas.data : []
  } catch (err) {
    console.error('Error cargando KPIs V2 de Conexión:', err)
  } finally {
    cargando.value = false
  }
}

// ==========================================
// EXPORTADOR EXCEL ESPECIALIZADO V2
// ==========================================
async function exportarReporteKpisExcel() {
  exportando.value = true
  try {
    const wb = XLSX.utils.book_new()

    // 1. Resumen Mixto
    const resumenData = [
      ['INDICADOR', 'VALOR', 'UNIDAD / NOTA'],
      ['Período Analizado', periodoSeleccionado.value.toUpperCase(), `${diasPeriodo.value} días`],
      ['Fecha Desde', fechaDesde.value, ''],
      ['Fecha Hasta', fechaHasta.value, ''],
      ['Clientes Únicos (ICs)', icsUnicosTotal.value, 'Puntos de servicio únicos'],
      ['Conexiones Realizadas', conexionesTotal.value, 'Clientes conectados'],
      ['Efectividad Comercial s/ Clientes', `${tasaEfectividadClientes.value}%`, 'Clientes conectados / Clientes únicos'],
      ['Semáforo Pro-Rata', semaforoInfo.value.estado, `Meta: > ${semaforoUmbrales.value.verde}`],
      ['Total Visitas a Terreno', totalVisitasTerreno.value, 'Despachos / Salidas a terreno'],
      ['Ratio Visitas por Conexión', ratioVisitasPorConexion.value, 'Visitas por cada conexión lograda'],
      ['Promedio de Visitas por Cliente', promedioVisitasPorCliente.value, 'Visitas promedio por IC'],
      ['Clientes Sin Consumo (*CSC*)', clientesSinConsumoTotal.value, `${porcentajeCsc.value}% del total clientes`],
      ['Total Reclamos Recibidos', reclamosTotal.value, 'Reclamos'],
      ['Tasa de Reclamos', `${tasaReclamosGlobal.value}%`, 's/ clientes únicos'],
      ['Conexiones Santiago (RM)', zonaSantiago.value.conexiones, `Ratio: ${zonaSantiago.value.ratio}`],
      ['Conexiones Rancagua (6ta Reg.)', zonaRancagua.value.conexiones, `Ratio: ${zonaRancagua.value.ratio}`],
      ['Facturación Total Servicios', totalIngresoGeneral.value, 'CLP']
    ]
    const wsResumen = XLSX.utils.aoa_to_sheet(resumenData)
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen KPIs V2')

    // 2. Rendimiento Técnicos
    const tecnicosRows = matrizTecnicos.value.map(t => ({
      'TÉCNICO': t.nombreTecnico,
      'CONTRATISTA': t.contratista,
      'CONEXIONES': t.conexiones,
      'VISITAS ASIGNADAS': t.asignaciones,
      'CASAS': t.casas,
      'DEPARTAMENTOS': t.deptos,
      'ASIGNACIONES CSC': t.cscTotal,
      'RECLAMOS': t.reclamos,
      'INGRESO TOTAL ($)': t.ingresoTotal,
      'PROMEDIO POR CONEXIÓN ($)': t.ingresoPromedio
    }))
    const wsTecnicos = XLSX.utils.json_to_sheet(tecnicosRows)
    XLSX.utils.book_append_sheet(wb, wsTecnicos, 'Rendimiento Técnicos')

    // 3. Detalle Clientes Únicos
    const clientesRows = surveysClientesUnicos.value.map(s => {
      const dir = s.direccion || s.direccion_comuna || ''
      const tipoVivienda = esDepartamento(dir) ? 'DEPARTAMENTO' : 'CASA'
      const zona = esComunaRancagua(s.comuna || dir) ? 'RANCAGUA' : 'SANTIAGO'
      const esCsc = esClienteSinConsumo(s) ? 'SI' : 'NO'
      return {
        'IC': s.ic || '',
        'ORDEN': s.orden || '',
        'PROYECTO': s.proyecto || s.nombre_proyecto || '',
        'CLIENTE CSC': esCsc,
        'ZONA': zona,
        'TIPO VIVIENDA': tipoVivienda,
        'COMUNA': s.comuna || '',
        'DIRECCIÓN': dir,
        'ESTADO FINAL': s.estado_conexion || s.estado_srv || '',
        'TOTAL VISITAS IC': s.total_visitas_ic || 1,
        'TÉCNICO FINAL': s.nombre_tecnico || s.tecnico || '',
        'CONTRATISTA': s.contratista || '',
        'VALOR SERVICIO': s.valor_servicio || ''
      }
    })
    const wsClientes = XLSX.utils.json_to_sheet(clientesRows)
    XLSX.utils.book_append_sheet(wb, wsClientes, 'Clientes Únicos')

    XLSX.writeFile(wb, `Reporte_KPIs_V2_Conexion_${fechaDesde.value}_al_${fechaHasta.value}.xlsx`)
  } catch (err) {
    console.error('Error exportando Excel de KPIs V2:', err)
  } finally {
    exportando.value = false
  }
}

// Helpers formato
function formatDinero(val) {
  if (!val) return '0'
  return Number(val).toLocaleString('es-CL')
}

function getInitials(nombre) {
  if (!nombre) return 'TE'
  const p = nombre.trim().split(' ')
  if (p.length === 1) return p[0].substring(0, 2).toUpperCase()
  return (p[0][0] + p[1][0]).toUpperCase()
}

onMounted(() => {
  const r = calcularRangoPeriodo('trimestral')
  fechaDesde.value = r.desde
  fechaHasta.value = r.hasta
  cargarDatosCompletos()
})
</script>

<style scoped>
.kpis-conexion-container {
  width: 100%;
}

.text-slate-800 { color: #1e293b; }
.text-slate-700 { color: #334155; }
.leading-none { line-height: 1; }

.kpi-card-compact {
  background: white;
  min-height: 75px;
}

.kpi-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #64748b;
}

.border-success { border-color: #86efac !important; }
.border-warning { border-color: #fde047 !important; }
.border-error   { border-color: #fca5a5 !important; }

/* Controles Slim */
.periodo-toggle-slim :deep(.v-btn) {
  height: 26px;
  font-size: 11px;
  padding: 0 8px;
}

.slim-date-input {
  height: 26px;
  font-size: 11px;
  padding: 2px 6px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: white;
  color: #334155;
  outline: none;
}

.slim-date-input:focus {
  border-color: #3b82f6;
}

.slim-search-input {
  height: 24px;
  font-size: 11px;
  padding: 2px 6px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  background: white;
  width: 150px;
  outline: none;
}

.slim-search-input:focus {
  border-color: #3b82f6;
}

/* Embudo Lista Completa */
.embudo-lista-completa {
  width: 100%;
}

.embudo-row {
  border-bottom: 1px solid #f1f5f9;
}

.embudo-row:last-child {
  border-bottom: none;
}

.embudo-col-estado {
  width: 115px;
  flex-shrink: 0;
}

.embudo-chip {
  display: inline-block;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 4px;
  max-width: 110px;
}

.aging-pill-slim {
  background-color: #f1f5f9;
  color: #475569;
  font-size: 10px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}

/* Territorio Table */
.territorio-table th {
  background-color: #f8fafc;
  color: #475569;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  padding: 3px 8px !important;
}

.territorio-table td {
  font-size: 11px;
  padding: 3px 8px !important;
  border-bottom: 1px solid #f1f5f9;
}

/* Tabla de Técnicos Slim */
.tabla-tecnicos-slim th {
  background-color: #f8fafc;
  color: #475569;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  padding: 4px 6px !important;
  border-bottom: 1px solid #e2e8f0;
}

.tabla-tecnicos-slim td {
  font-size: 11px;
  padding: 4px 6px !important;
  border-bottom: 1px solid #f1f5f9;
}

.hover-row-slim:hover {
  background-color: #f8fafc;
}

.badge-contratista {
  background: #f1f5f9;
  color: #334155;
  font-size: 9px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 3px;
  display: inline-block;
  max-width: 110px;
}

.badge-count {
  display: inline-block;
  font-size: 10px;
  font-weight: 700;
  padding: 0 4px;
  border-radius: 3px;
  min-width: 18px;
  text-align: center;
}

.badge-neutral { background: #f1f5f9; color: #64748b; }
.badge-amber   { background: #fef3c7; color: #b45309; }
.badge-red     { background: #fee2e2; color: #b91c1c; }
.badge-green   { background: #dcfce7; color: #15803d; }

.footer-totals td {
  background-color: #f8fafc;
  font-size: 10px;
  border-top: 2px solid #cbd5e1;
  padding: 4px 6px !important;
}
</style>
