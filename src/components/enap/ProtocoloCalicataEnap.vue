<template>
  <v-card variant="flat" class="protocolo-enap-card pa-3 pa-sm-4">
    <!-- 1. ENCABEZADO OFICIAL ENAP -->
    <div class="header-box mb-4 pa-3">
      <v-row dense align="center">
        <v-col cols="12" md="3" class="text-center text-md-left">
          <div class="text-subtitle-2 font-weight-bold color-primary">TERRACON PROYECTOS DE INGENIERÍA SPA</div>
          <div class="text-caption text-grey-darken-1">DA MANDANTE: <strong>DA 31090486</strong></div>
        </v-col>
        <v-col cols="12" md="6" class="text-center">
          <h2 class="text-h6 font-weight-bold text-uppercase color-title">
            CALICATAS DE INSPECCIÓN
          </h2>
          <div class="text-caption text-grey-darken-2 font-weight-medium">
            "Servicio de mantenimiento mayor del oleoducto Hualpén - San Fernando de la dirección de almacenamiento y oleoductos de Enap refinerías S. A."
          </div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold text-blue-grey-darken-3">ENAP REFINERÍAS</div>
          <div class="text-caption text-grey-darken-1">Código: <strong>TPI-OTC-PRT-ENA02-02</strong></div>
          <div class="text-caption text-grey-darken-1">Revisión: <strong>0</strong></div>
        </v-col>
      </v-row>
    </div>

    <!-- 2. DATOS GENERALES DE LA FAENA -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-information-outline" class="mr-1" size="18" /> Datos Generales de la Faena
      </div>
      <v-row dense>
        <v-col cols="12" sm="6" md="4">
          <v-select
            v-model="model.faena"
            :items="opcionesFaena"
            label="Faena ENAP *"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="model.supervisor"
            label="Supervisor TERRACON *"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="4">
          <v-text-field
            v-model="model.fecha"
            label="Fecha *"
            type="date"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="4">
          <v-text-field
            v-model="model.kmRefEnap"
            label="Km REF ENAP"
            placeholder="Ej: Km 147.3"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="4">
          <v-combobox
            v-model="model.diametroOleoducto"
            :items="opcionesDiametro"
            label="Diámetro Oleoducto"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="4">
          <v-text-field
            v-model="model.correlativo"
            label="N° Correlativo"
            placeholder="Ej: 001"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 3. SECCIÓN 1: CHECKLIST PREVIO -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-clipboard-check-outline" class="mr-1" size="18" /> 1. Check List Previo
      </div>
      <v-table density="compact" class="checklist-table">
        <thead>
          <tr>
            <th class="text-left font-weight-bold" style="width: 50px;">Ítem</th>
            <th class="text-left font-weight-bold">Descripción</th>
            <th class="text-center font-weight-bold" style="width: 140px;">Condición</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in checklistItems" :key="item.key">
            <td class="font-weight-medium">{{ item.num }}</td>
            <td>{{ item.label }}</td>
            <td class="text-center">
              <v-btn-toggle
                v-model="model.checklist[item.key]"
                mandatory
                density="compact"
                color="primary"
                variant="outlined"
                divided
                :disabled="readonly"
              >
                <v-btn value="Aplica" size="x-small">Aplica</v-btn>
                <v-btn value="No Aplica" size="x-small">No Aplica</v-btn>
              </v-btn-toggle>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- 4. SECCIÓN 2: CALICATAS DE INSPECCIÓN (TABLA MULTIFILA) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="d-flex align-center justify-space-between mb-2">
        <div class="section-title text-subtitle-2 font-weight-bold color-primary">
          <v-icon icon="mdi-ruler-square" class="mr-1" size="18" /> 2. Calicatas de Inspección Oleoducto
        </div>
        <v-btn
          v-if="!readonly"
          color="primary"
          size="small"
          prepend-icon="mdi-plus"
          variant="tonal"
          @click="agregarCalicata"
        >
          Agregar Calicata
        </v-btn>
      </div>

      <div class="table-responsive">
        <v-table density="compact" class="calicatas-table">
          <thead>
            <tr>
              <th class="text-center font-weight-bold" style="width: 70px;">N°</th>
              <th class="text-left font-weight-bold" style="width: 120px;">PK (metraje)</th>
              <th class="text-center font-weight-bold" style="width: 100px;">Prof. (m)</th>
              <th class="text-center font-weight-bold" style="width: 100px;">Ancho (m)</th>
              <th class="text-center font-weight-bold" style="width: 100px;">Largo (m)</th>
              <th class="text-center font-weight-bold bg-grey-lighten-4" style="width: 110px;">Volumen (m³)</th>
              <th class="text-left font-weight-bold">Observaciones</th>
              <th v-if="!readonly" class="text-center" style="width: 50px;"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!model.calicatas || model.calicatas.length === 0">
              <td colspan="8" class="text-center py-4 text-grey">
                No hay calicatas registradas. Haz clic en "Agregar Calicata".
              </td>
            </tr>
            <tr v-for="(cal, cIdx) in model.calicatas" :key="cIdx">
              <td class="text-center font-weight-bold">{{ cIdx + 1 }}</td>
              <td>
                <v-text-field
                  v-model="cal.pk"
                  placeholder="Ej: 015+240"
                  density="compact"
                  variant="underlined"
                  hide-details
                  :readonly="readonly"
                />
              </td>
              <td>
                <v-text-field
                  v-model.number="cal.profundidad"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  density="compact"
                  variant="underlined"
                  hide-details
                  class="text-right"
                  :readonly="readonly"
                  @update:model-value="recalcularVolumen(cal)"
                />
              </td>
              <td>
                <v-text-field
                  v-model.number="cal.ancho"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  density="compact"
                  variant="underlined"
                  hide-details
                  class="text-right"
                  :readonly="readonly"
                  @update:model-value="recalcularVolumen(cal)"
                />
              </td>
              <td>
                <v-text-field
                  v-model.number="cal.largo"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  density="compact"
                  variant="underlined"
                  hide-details
                  class="text-right"
                  :readonly="readonly"
                  @update:model-value="recalcularVolumen(cal)"
                />
              </td>
              <td class="text-right font-weight-bold bg-grey-lighten-4">
                {{ formatNumero(cal.volumen) }} m³
              </td>
              <td>
                <v-text-field
                  v-model="cal.observaciones"
                  placeholder="Detalle o interferencia"
                  density="compact"
                  variant="underlined"
                  hide-details
                  :readonly="readonly"
                />
              </td>
              <td v-if="!readonly" class="text-center">
                <v-btn
                  icon="mdi-delete-outline"
                  size="x-small"
                  variant="text"
                  color="error"
                  @click="eliminarCalicata(cIdx)"
                />
              </td>
            </tr>
          </tbody>
          <tfoot v-if="model.calicatas && model.calicatas.length > 0">
            <tr class="bg-blue-grey-lighten-5 font-weight-bold">
              <td class="text-center">{{ model.calicatas.length }}</td>
              <td colspan="4" class="text-right pr-2">TOTAL VOLUMEN EXCAVADO CALICATAS:</td>
              <td class="text-right font-weight-black color-primary">{{ totalVolumen.toFixed(2) }} m³</td>
              <td :colspan="readonly ? 1 : 2"></td>
            </tr>
          </tfoot>
        </v-table>
      </div>
    </v-card>

    <!-- 5. SECCIÓN 3: OBSERVACIONES GENERALES -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-comment-text-outline" class="mr-1" size="18" /> 3. Observaciones Generales
      </div>
      <v-textarea
        v-model="model.observaciones"
        rows="3"
        auto-grow
        density="compact"
        variant="outlined"
        placeholder="Ingrese observaciones técnicas, condiciones especiales de terreno o interferencias detectadas..."
        hide-details
        :readonly="readonly"
      />
    </v-card>

    <!-- 6. CUADRO DE FIRMAS Y TRAZABILIDAD (FLUJO 3 PASOS) -->
    <v-card variant="outlined" class="pa-3 section-card bg-grey-lighten-5">
      <div class="section-title text-caption font-weight-bold mb-2 text-grey-darken-2">
        <v-icon icon="mdi-draw" class="mr-1" size="16" /> Trazabilidad de Firmas FES (Flujo ENAP)
      </div>
      <v-row dense class="text-center">
        <v-col cols="12" md="4" class="border-right-sm">
          <div class="text-caption font-weight-bold color-primary">Paso 1: Ejecutor en Terreno</div>
          <div class="text-caption text-grey-darken-3 font-weight-medium">Supervisor TERRACON TPI</div>
          <div class="text-caption text-grey">{{ model.supervisor || 'Juan Pablo Pérez Larenas' }}</div>
          <v-chip size="x-small" color="success" variant="flat" class="mt-1">In-Situ PWA</v-chip>
        </v-col>
        <v-col cols="12" md="4" class="border-right-sm">
          <div class="text-caption font-weight-bold color-primary">Paso 2: Aprobación Interna</div>
          <div class="text-caption text-grey-darken-3 font-weight-medium">Planificación / Jefe Terreno / ADM</div>
          <div class="text-caption text-grey">Luciano Ortiz / Cristián Aguilera / Lorena López</div>
          <v-chip size="x-small" color="info" variant="outlined" class="mt-1">Revisión FES</v-chip>
        </v-col>
        <v-col cols="12" md="4">
          <div class="text-caption font-weight-bold text-deep-purple">Paso 3: Validación Mandante</div>
          <div class="text-caption text-grey-darken-3 font-weight-medium">ITO Cliente (P&A)</div>
          <div class="text-caption text-grey">Marcelo Hernando Lara Gambi</div>
          <v-chip size="x-small" color="deep-purple" variant="outlined" class="mt-1">Validación ITO</v-chip>
        </v-col>
      </v-row>
    </v-card>
  </v-card>
</template>

<script setup>
import { computed, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({})
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'change'])

const opcionesFaena = [
  'Santa Ana (C-147-3)',
  'Valle Frío - Santa Elena (C-210-A)',
  'Los Quillayes (C-217-H - Tramo 3)',
  'El Quelmén (C-266BD1-266E)'
]

const opcionesDiametro = ['6"', '8"', '10"', '12"', '14"', '16"']

const checklistItems = [
  { num: '1.1', key: 'terrenoLibre', label: 'Se encuentra terreno libre de material suelto y capa vegetal' },
  { num: '1.2', key: 'evaluacionArea', label: 'Se realiza evaluación área de trabajo' },
  { num: '1.3', key: 'deteccionIto', label: 'Se realiza detección oleoducto por parte de I.T.O.' },
  { num: '1.4', key: 'marcacionTerreno', label: 'Se realiza marcación del terreno' }
]

// Inicialización defensiva
const model = computed({
  get() {
    const val = props.modelValue || {}
    if (!val.faena) val.faena = ''
    if (!val.supervisor) val.supervisor = 'Juan Pablo Perez Larenas'
    if (!val.fecha) val.fecha = new Date().toISOString().substring(0, 10)
    if (!val.kmRefEnap) val.kmRefEnap = ''
    if (!val.diametroOleoducto) val.diametroOleoducto = '10"'
    if (!val.correlativo) val.correlativo = ''
    if (!val.checklist) {
      val.checklist = {
        terrenoLibre: 'Aplica',
        evaluacionArea: 'Aplica',
        deteccionIto: 'Aplica',
        marcacionTerreno: 'Aplica'
      }
    }
    if (!Array.isArray(val.calicatas)) {
      val.calicatas = []
    }
    if (val.observaciones === undefined) val.observaciones = ''
    return val
  },
  set(newVal) {
    emit('update:modelValue', newVal)
    emit('change', newVal)
  }
})

function formatNumero(val) {
  const num = parseFloat(val)
  return isNaN(num) ? '0.00' : num.toFixed(2)
}

function recalcularVolumen(cal) {
  const p = parseFloat(cal.profundidad) || 0
  const a = parseFloat(cal.ancho) || 0
  const l = parseFloat(cal.largo) || 0
  cal.volumen = parseFloat((p * a * l).toFixed(3))
  emit('change', model.value)
}

const totalVolumen = computed(() => {
  if (!model.value.calicatas) return 0
  return model.value.calicatas.reduce((sum, c) => sum + (parseFloat(c.volumen) || 0), 0)
})

function agregarCalicata() {
  if (!model.value.calicatas) model.value.calicatas = []
  model.value.calicatas.push({
    nCalicata: model.value.calicatas.length + 1,
    pk: '',
    profundidad: null,
    ancho: null,
    largo: null,
    volumen: 0,
    observaciones: ''
  })
  emit('change', model.value)
}

function eliminarCalicata(index) {
  model.value.calicatas.splice(index, 1)
  // Renumerar
  model.value.calicatas.forEach((c, idx) => {
    c.nCalicata = idx + 1
  })
  emit('change', model.value)
}

watch(
  () => model.value,
  (newVal) => {
    emit('update:modelValue', newVal)
  },
  { deep: true }
)
</script>

<style scoped>
.protocolo-enap-card {
  border-radius: 8px;
  background-color: #ffffff;
}

.header-box {
  background: linear-gradient(135deg, #f0f4f8 0%, #e2e8f0 100%);
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}

.section-card {
  border-color: #cbd5e1;
  background-color: #ffffff;
}

.color-primary {
  color: #0f172a;
}

.color-title {
  color: #1e3a8a;
  letter-spacing: 0.5px;
}

.checklist-table th,
.checklist-table td {
  padding: 6px 12px !important;
  font-size: 0.85rem;
}

.calicatas-table th,
.calicatas-table td {
  padding: 4px 8px !important;
  font-size: 0.85rem;
}

.table-responsive {
  overflow-x: auto;
}

@media (min-width: 960px) {
  .border-right-sm {
    border-right: 1px dashed #cbd5e1;
  }
}
</style>
