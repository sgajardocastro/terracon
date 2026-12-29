<template>
  <div class="check-mono-tri">
    <v-row dense class="mb-3">
      <v-col cols="12" md="6">
        <v-text-field
          v-model="attr.numeroInterno"
          :disabled="disabled"
          variant="outlined"
          density="compact"
          hide-details
          label="N° interno del elemento inspeccionado"
          @update:model-value="emitChange"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-select
          v-model="attr.codigoColorMes"
          :items="['AMARILLO (Ene/May/Sep)', 'ROJO (Feb/Jun/Oct)', 'AZUL (Mar/Jul/Nov)', 'VERDE (Abr/Ago/Dic)']"
          :disabled="disabled"
          variant="outlined"
          density="compact"
          hide-details
          label="Código de Color Mantención (Mes)"
          @update:model-value="emitChange"
        />
      </v-col>
    </v-row>

    <v-expansion-panels multiple>
      <v-expansion-panel
        v-for="day in days"
        :key="day.key"
        class="mb-3"
      >
        <v-expansion-panel-title class="font-weight-bold">
          {{ getDaySegmentTitle(day.title) }}
        </v-expansion-panel-title>

        <v-expansion-panel-text>
          <div
            v-for="(row, idx) in rows"
            :key="`${day.key}-${row.uid || idx}`"
            class="d-flex align-center justify-space-between py-1 day-row"
          >
            <div class="question-text pr-3">
              {{ row.label }}
            </div>

            <div class="check-col">
              <v-btn-toggle
                :model-value="getDayValue(row, day.key)"
                :disabled="disabled"
                density="compact"
                class="day-toggle"
                @update:model-value="(val) => onToggleDay(idx, day.key, val)"
              >
                <v-btn
                  v-for="option in estadoDiaOptions"
                  :key="`${day.key}-${option.value}`"
                  :value="option.value"
                  size="x-small"
                >
                  {{ option.label }}
                </v-btn>
              </v-btn-toggle>
            </div>
          </div>
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>

    <v-card variant="outlined" class="mt-4">
      <v-card-title class="text-subtitle-2 font-weight-bold">
        Resumen Semanal
      </v-card-title>

      <v-card-text>
        <div
          v-for="(row, idx) in rows"
          :key="`summary-${row.uid || idx}`"
          class="mb-4"
        >
          <div class="font-weight-medium mb-2">
            {{ row.label }}
          </div>

          <div class="daily-summary">
            <div
              v-for="day in days"
              :key="`summary-${row.uid || idx}-${day.key}`"
              class="daily-summary__day"
            >
              <div class="daily-summary__label">{{ dayLabel(day.key) }}</div>
              <v-btn-toggle
                :model-value="getDayValue(row, day.key)"
                :disabled="disabled"
                density="compact"
                class="day-toggle"
                @update:model-value="(val) => onToggleDay(idx, day.key, val)"
              >
                <v-btn
                  v-for="option in estadoDiaOptions"
                  :key="`summary-${row.uid || idx}-${day.key}-${option.value}`"
                  :value="option.value"
                  size="x-small"
                >
                  {{ option.label }}
                </v-btn>
              </v-btn-toggle>
            </div>
          </div>

          <v-text-field
            v-model="row.fecha_reparacion"
            type="date"
            variant="outlined"
            density="compact"
            hide-details
            label="Fecha reparacion"
            class="mb-2"
            :disabled="disabled || !requiresRepairDate(row)"
            @update:model-value="emitChange"
          />

          <v-textarea
            v-model="row.observaciones"
            :disabled="disabled"
            variant="outlined"
            rows="2"
            auto-grow
            hide-details
            :label="requiresObservation(row) ? 'Observaciones (obligatorio)' : 'Observaciones'"
            :placeholder="requiresObservation(row)
              ? 'Ingrese observacion para dias con No cumple o N/A'
              : 'Observacion opcional'"
            @update:model-value="emitChange"
          />
        </div>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, toRef } from 'vue'

const props = defineProps({
  attr: {
    type: Object,
    required: true
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['change'])
const attr = toRef(props, 'attr')
const dayKeys = ['l', 'ma', 'mi', 'j', 'v']
const days = [
  { key: 'l', title: 'LUNES' },
  { key: 'ma', title: 'MARTES' },
  { key: 'mi', title: 'MIERCOLES' },
  { key: 'j', title: 'JUEVES' },
  { key: 'v', title: 'VIERNES' }
]

const estadoDiaOptions = [
  { value: 'cumple', label: 'Cumple' },
  { value: 'no_cumple', label: 'No cumple' },
  { value: 'n/a', label: 'N/A' }
]

const defaultItems = [
  'CABLE FLEXIBLE DANADO O DESILACHADO',
  'CONEXIONES SUELTAS',
  'NUMERO DE REGISTRO CONECTADA',
  'CONEXIONES BIEN HECHAS',
  'CABLE FLEXIBLE ASEGURADO A LA ENTRADA DEL ENCHUFE',
  'DANADOS O TRIZADOS',
  'ESTAR OPERABLES',
  'ESTAR DANADAS, EXPONIENDO CONEXIONES VIVAS',
  'PRUEBA DE PERDIDA DE AISLACION (FUGA A TIERRA)',
  'CODIGO DE COLOR DEL MES'
]

const rows = computed(() => (Array.isArray(attr.value?.body) ? attr.value.body : []))

onMounted(() => {
  ensureBody()
})

function getDaySegmentTitle(dayName) {
  return `Check Monofasico Trifasico (${dayName})`
}

function ensureBody() {
  if (!Array.isArray(attr.value.body)) attr.value.body = []
  if (typeof attr.value.numeroInterno !== 'string') {
    attr.value.numeroInterno = (attr.value.numeroInterno ?? '').toString()
  }

  if (!attr.value.body.length) {
    attr.value.body = defaultItems.map((label) => ({
      uid: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      label,
      days: { l: '', ma: '', mi: '', j: '', v: '' },
      fecha_reparacion: '',
      observaciones: ''
    }))
    return
  }

  attr.value.body = attr.value.body.map((row, idx) => ({
    uid: row?.uid || `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
    label: row?.label || defaultItems[idx] || `ITEM ${idx + 1}`,
    days: {
      l: normalizeDayValue(row?.days?.l),
      ma: normalizeDayValue(row?.days?.ma),
      mi: normalizeDayValue(row?.days?.mi),
      j: normalizeDayValue(row?.days?.j),
      v: normalizeDayValue(row?.days?.v)
    },
    fecha_reparacion: row?.fecha_reparacion || '',
    observaciones: row?.observaciones || ''
  }))
}

function onToggleDay(rowIdx, day, val) {
  const row = rows.value?.[rowIdx]
  if (!row) return
  if (!row.days || typeof row.days !== 'object') {
    row.days = { l: '', ma: '', mi: '', j: '', v: '' }
  }
  row.days[day] = normalizeDayValue(val)
  if (!requiresRepairDate(row)) row.fecha_reparacion = ''
  emitChange()
}

function normalizeDayValue(val) {
  if (typeof val === 'boolean') return val ? 'cumple' : ''
  const value = (val ?? '').toString().trim().toLowerCase()
  if (value === 'si' || value === 'c') return 'cumple'
  if (value === 'no' || value === 'nc' || value === 'no cumple') return 'no_cumple'
  if (value === 'na') return 'n/a'
  return ['cumple', 'no_cumple', 'n/a'].includes(value) ? value : ''
}

function getDayValue(row, day) {
  if (!row.days || typeof row.days !== 'object') {
    row.days = { l: '', ma: '', mi: '', j: '', v: '' }
  }
  row.days[day] = normalizeDayValue(row.days[day])
  return row.days[day]
}

function requiresRepairDate(row) {
  return dayKeys.some((day) => getDayValue(row, day) === 'no_cumple')
}

function requiresObservation(row) {
  return dayKeys.some((day) => {
    const value = getDayValue(row, day)
    return value === 'no_cumple' || value === 'n/a'
  })
}

function dayLabel(day) {
  if (day === 'l') return 'LUN'
  if (day === 'ma') return 'MAR'
  if (day === 'mi') return 'MIE'
  if (day === 'j') return 'JUE'
  return 'VIE'
}

function emitChange() {
  emit('change')
}
</script>

<style scoped>
.day-row {
  border-bottom: 1px solid #e5e7eb;
  min-height: 56px;
  padding-top: 10px !important;
  padding-bottom: 10px !important;
}

.day-row:last-child {
  border-bottom: none;
}

.question-text {
  flex: 1;
  line-height: 1.45;
  padding-right: 20px;
}

.check-col {
  min-width: 56px;
  display: flex;
  justify-content: flex-end;
}

.day-toggle {
  flex-shrink: 0;
}

.daily-summary {
  display: grid;
  gap: 8px;
  margin-bottom: 8px;
}

.daily-summary__day {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.daily-summary__label {
  min-width: 40px;
  font-size: 12px;
  font-weight: 700;
}
</style>
