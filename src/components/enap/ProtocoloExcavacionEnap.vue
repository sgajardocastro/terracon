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
            EXCAVACIÓN DE ZANJA
          </h2>
          <div class="text-caption text-grey-darken-2 font-weight-medium">
            "Servicio de mantenimiento mayor del oleoducto Hualpén - San Fernando de la dirección de almacenamiento y oleoductos de Enap refinerías S. A."
          </div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold text-blue-grey-darken-3">ENAP REFINERÍAS</div>
          <div class="text-caption text-grey-darken-1">Código: <strong>TPI-OTC-PRT-ENA02-05</strong></div>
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
            v-model="model.kmRefEnap"
            label="Km REF ENAP"
            placeholder="Ej: Km 210.5"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.fechaInicio"
            label="Fecha Inicio Exc. *"
            type="date"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.fechaTermino"
            label="Fecha Término Exc."
            type="date"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="6" sm="6" md="3">
          <v-text-field
            v-model.number="model.largoExcavacion"
            label="Largo Excavación (m)"
            type="number"
            step="0.1"
            density="compact"
            variant="outlined"
            suffix="m"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="6" sm="6" md="3">
          <v-text-field
            v-model.number="model.cordonesDescubiertos"
            label="N° Cordones Descubiertos"
            type="number"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 3. SECCIÓN 1: CONDICIONES DE TERRENO (8 checks Si / No) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-terrain" class="mr-1" size="18" /> 1. Condiciones de Terreno
      </div>
      <v-row dense>
        <v-col
          v-for="cond in condicionesItems"
          :key="cond.key"
          cols="12"
          sm="6"
          md="3"
        >
          <div class="d-flex align-center justify-space-between pa-2 border rounded bg-grey-lighten-5">
            <span class="text-caption font-weight-medium">{{ cond.label }}</span>
            <v-btn-toggle
              v-model="model.condiciones[cond.key]"
              mandatory
              density="compact"
              color="primary"
              variant="outlined"
              divided
              :disabled="readonly"
            >
              <v-btn value="Si" size="x-small">Sí</v-btn>
              <v-btn value="No" size="x-small">No</v-btn>
            </v-btn-toggle>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- 4. SECCIÓN 2: CONDICIONES DE EXCAVACIÓN (PKS) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-map-marker-distance" class="mr-1" size="18" /> 2. Condiciones de Excavación
      </div>
      <v-row dense>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.pks.pkExcavacionSur"
            label="PK Excavación Sur"
            placeholder="Ej: 210+120"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.pks.pkExcavacionNorte"
            label="PK Excavación Norte"
            placeholder="Ej: 210+150"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.pks.pkReparacionSur"
            label="PK Reparación Sur"
            placeholder="Ej: 210+125"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.pks.pkReparacionNorte"
            label="PK Reparación Norte"
            placeholder="Ej: 210+145"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4" class="mt-2">
          <v-text-field
            v-model.number="model.pks.largoReparado"
            label="Largo Reparado (LREP.) [m]"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            suffix="m"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 5. SECCIÓN 5 DEL EXCEL: PERFILES DE ZANJA (HOJA DE DATOS) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="d-flex align-center justify-space-between mb-2">
        <div>
          <div class="section-title text-subtitle-2 font-weight-bold color-primary">
            <v-icon icon="mdi-chart-bell-curve-cumulative" class="mr-1" size="18" /> 5. Perfiles de Zanja (Cubicación Geométrica)
          </div>
          <div class="text-caption text-grey">
            Cálculo prismático trapezoidal: V = ((a + b) / 2) * ((c + d) / 2) * L
          </div>
        </div>
        <v-btn
          v-if="!readonly"
          color="primary"
          size="small"
          prepend-icon="mdi-plus"
          variant="tonal"
          @click="agregarTramo"
        >
          Agregar Tramo
        </v-btn>
      </div>

      <div class="table-responsive">
        <v-table density="compact" class="perfiles-table">
          <thead>
            <tr>
              <th class="text-center font-weight-bold" style="width: 50px;">N°</th>
              <th class="text-left font-weight-bold" style="width: 100px;">PK Enap</th>
              <th class="text-center font-weight-bold" style="width: 90px;">Ancho Sup.<br><span class="text-caption text-grey">a [m]</span></th>
              <th class="text-center font-weight-bold" style="width: 90px;">Ancho Inf.<br><span class="text-caption text-grey">b [m]</span></th>
              <th class="text-center font-weight-bold" style="width: 90px;">Prof. 1<br><span class="text-caption text-grey">c [m]</span></th>
              <th class="text-center font-weight-bold" style="width: 90px;">Prof. 2<br><span class="text-caption text-grey">d [m]</span></th>
              <th class="text-center font-weight-bold" style="width: 90px;">Largo<br><span class="text-caption text-grey">L [m]</span></th>
              <th class="text-center font-weight-bold bg-grey-lighten-4" style="width: 90px;">Acumulado<br><span class="text-caption text-grey">L [m]</span></th>
              <th class="text-center font-weight-bold bg-grey-lighten-4" style="width: 110px;">Volumen<br><span class="text-caption text-grey">V [m³]</span></th>
              <th v-if="!readonly" class="text-center" style="width: 50px;"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!model.perfiles || model.perfiles.length === 0">
              <td colspan="10" class="text-center py-4 text-grey">
                No hay perfiles de zanja registrados. Haz clic en "Agregar Tramo".
              </td>
            </tr>
            <tr v-for="(p, pIdx) in model.perfiles" :key="pIdx">
              <td class="text-center font-weight-bold">{{ pIdx + 1 }}</td>
              <td>
                <v-text-field
                  v-model="p.pkEnap"
                  placeholder="Ej: 210+120"
                  density="compact"
                  variant="underlined"
                  hide-details
                  :readonly="readonly"
                />
              </td>
              <td>
                <v-text-field
                  v-model.number="p.anchoSup"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  density="compact"
                  variant="underlined"
                  hide-details
                  class="text-right"
                  :readonly="readonly"
                  @update:model-value="recalcularPerfil(pIdx)"
                />
              </td>
              <td>
                <v-text-field
                  v-model.number="p.anchoInf"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  density="compact"
                  variant="underlined"
                  hide-details
                  class="text-right"
                  :readonly="readonly"
                  @update:model-value="recalcularPerfil(pIdx)"
                />
              </td>
              <td>
                <v-text-field
                  v-model.number="p.prof1"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  density="compact"
                  variant="underlined"
                  hide-details
                  class="text-right"
                  :readonly="readonly"
                  @update:model-value="recalcularPerfil(pIdx)"
                />
              </td>
              <td>
                <v-text-field
                  v-model.number="p.prof2"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  density="compact"
                  variant="underlined"
                  hide-details
                  class="text-right"
                  :readonly="readonly"
                  @update:model-value="recalcularPerfil(pIdx)"
                />
              </td>
              <td>
                <v-text-field
                  v-model.number="p.largo"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  density="compact"
                  variant="underlined"
                  hide-details
                  class="text-right"
                  :readonly="readonly"
                  @update:model-value="recalcularPerfil(pIdx)"
                />
              </td>
              <td class="text-right font-weight-medium bg-grey-lighten-4">
                {{ formatNumero(p.acumulado) }} m
              </td>
              <td class="text-right font-weight-bold bg-grey-lighten-4">
                {{ formatNumero(p.volumen) }} m³
              </td>
              <td v-if="!readonly" class="text-center">
                <v-btn
                  icon="mdi-delete-outline"
                  size="x-small"
                  variant="text"
                  color="error"
                  @click="eliminarTramo(pIdx)"
                />
              </td>
            </tr>
          </tbody>
          <tfoot v-if="model.perfiles && model.perfiles.length > 0">
            <tr class="bg-blue-grey-lighten-5 font-weight-bold">
              <td class="text-center">{{ model.perfiles.length }}</td>
              <td colspan="5" class="text-right pr-2">TOTALES:</td>
              <td class="text-right font-weight-black color-primary">{{ totalLargoPerfiles.toFixed(2) }} m</td>
              <td></td>
              <td class="text-right font-weight-black color-primary">{{ totalVolumenCalculado.toFixed(2) }} m³</td>
              <td v-if="!readonly"></td>
            </tr>
          </tfoot>
        </v-table>
      </div>
    </v-card>

    <!-- 6. SECCIÓN 3: VOLÚMENES DE EXCAVACIÓN (RESUMEN OFICIAL) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card bg-amber-lighten-5 border-amber">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 text-brown-darken-3">
        <v-icon icon="mdi-cube-outline" class="mr-1" size="18" /> 3. Volúmenes de Excavación
      </div>
      <v-row dense align="center">
        <v-col cols="12" sm="4">
          <div class="pa-2 bg-white rounded border">
            <div class="text-caption text-grey-darken-2 font-weight-bold">A.- Volumen Total Excavado</div>
            <div class="d-flex align-center justify-space-between mt-1">
              <span class="text-h6 font-weight-black color-primary">{{ model.volumenes.volumenTotalExcavado.toFixed(2) }}</span>
              <span class="text-caption font-weight-bold text-grey">m³</span>
            </div>
            <div class="text-caption text-grey-darken-1">Alimentado por Perfiles de Zanja</div>
          </div>
        </v-col>
        <v-col cols="12" sm="4">
          <div class="pa-2 bg-white rounded border">
            <div class="text-caption text-grey-darken-2 font-weight-bold">B.- Volumen Proyectado por ENAP</div>
            <v-text-field
              v-model.number="model.volumenes.volumenProyectado"
              type="number"
              step="0.01"
              density="compact"
              variant="underlined"
              suffix="m³"
              hide-details
              class="mt-1 font-weight-bold"
              :readonly="readonly"
              @update:model-value="recalcularSobreExcavacion"
            />
            <div class="text-caption text-grey-darken-1">Cubicación base de proyecto</div>
          </div>
        </v-col>
        <v-col cols="12" sm="4">
          <div class="pa-2 bg-white rounded border">
            <div class="text-caption text-grey-darken-2 font-weight-bold">D.- Volumen Sobre-Excavación (A - B)</div>
            <div class="d-flex align-center justify-space-between mt-1">
              <span
                class="text-h6 font-weight-black"
                :class="model.volumenes.volumenSobreExcavacion > 0 ? 'text-deep-orange-darken-3' : 'text-success'"
              >
                {{ model.volumenes.volumenSobreExcavacion.toFixed(2) }}
              </span>
              <span class="text-caption font-weight-bold text-grey">m³</span>
            </div>
            <div class="text-caption text-grey-darken-1">Diferencial computable</div>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- 7. SECCIÓN 4: OBSERVACIONES GENERALES -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-comment-text-outline" class="mr-1" size="18" /> 4. Observaciones
      </div>
      <v-textarea
        v-model="model.observaciones"
        rows="3"
        auto-grow
        density="compact"
        variant="outlined"
        placeholder="Ingrese observaciones sobre interferencias de terceros, sobre-excavación justificada o aspectos geotécnicos..."
        hide-details
        :readonly="readonly"
      />
    </v-card>

    <!-- 8. CUADRO DE FIRMAS Y TRAZABILIDAD (FLUJO 3 PASOS) -->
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

const condicionesItems = [
  { key: 'requiereEntibacion', label: 'Requiere entibación' },
  { key: 'presenciaNapas', label: 'Presencia de napas' },
  { key: 'requiereMartillo', label: 'Requiere martillo hidr.' },
  { key: 'terrenoRocoso', label: 'Terreno rocoso' },
  { key: 'existeCapaVegetal', label: 'Existe capa vegetal' },
  { key: 'requiereRipper', label: 'Requiere Ripper' },
  { key: 'reexcavacionSur', label: 'Reexcavación Sur' },
  { key: 'reexcavacionNorte', label: 'Reexcavación Norte' }
]

// Modelo reactivo defensivo
const model = computed({
  get() {
    const val = props.modelValue || {}
    if (!val.faena) val.faena = ''
    if (!val.supervisor) val.supervisor = 'Juan Pablo Perez Larenas'
    if (!val.fechaInicio) val.fechaInicio = new Date().toISOString().substring(0, 10)
    if (!val.fechaTermino) val.fechaTermino = ''
    if (!val.kmRefEnap) val.kmRefEnap = ''
    if (val.largoExcavacion === undefined) val.largoExcavacion = 0
    if (val.cordonesDescubiertos === undefined) val.cordonesDescubiertos = 0
    if (!val.condiciones) {
      val.condiciones = {
        requiereEntibacion: 'No',
        presenciaNapas: 'No',
        requiereMartillo: 'No',
        terrenoRocoso: 'No',
        existeCapaVegetal: 'No',
        requiereRipper: 'No',
        reexcavacionSur: 'No',
        reexcavacionNorte: 'No'
      }
    }
    if (!val.pks) {
      val.pks = {
        pkExcavacionSur: '',
        pkExcavacionNorte: '',
        pkReparacionSur: '',
        pkReparacionNorte: '',
        largoReparado: 0
      }
    }
    if (!Array.isArray(val.perfiles)) {
      val.perfiles = []
    }
    if (!val.volumenes) {
      val.volumenes = {
        volumenTotalExcavado: 0,
        volumenProyectado: 0,
        volumenSobreExcavacion: 0
      }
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

function recalcularPerfil() {
  let acumulado = 0
  let totalVol = 0

  model.value.perfiles.forEach((p) => {
    const a = parseFloat(p.anchoSup) || 0
    const b = parseFloat(p.anchoInf) || 0
    const c = parseFloat(p.prof1) || 0
    const d = parseFloat(p.prof2) || 0
    const l = parseFloat(p.largo) || 0

    // V = ((a+b)/2) * ((c+d)/2) * L
    const vol = ((a + b) / 2) * ((c + d) / 2) * l
    p.volumen = parseFloat(vol.toFixed(3))

    acumulado += l
    p.acumulado = parseFloat(acumulado.toFixed(2))

    totalVol += p.volumen
  })

  model.value.volumenes.volumenTotalExcavado = parseFloat(totalVol.toFixed(2))
  recalcularSobreExcavacion()
  emit('change', model.value)
}

function recalcularSobreExcavacion() {
  const a = parseFloat(model.value.volumenes.volumenTotalExcavado) || 0
  const b = parseFloat(model.value.volumenes.volumenProyectado) || 0
  model.value.volumenes.volumenSobreExcavacion = parseFloat((a - b).toFixed(2))
  emit('change', model.value)
}

const totalLargoPerfiles = computed(() => {
  if (!model.value.perfiles) return 0
  return model.value.perfiles.reduce((sum, p) => sum + (parseFloat(p.largo) || 0), 0)
})

const totalVolumenCalculado = computed(() => {
  if (!model.value.perfiles) return 0
  return model.value.perfiles.reduce((sum, p) => sum + (parseFloat(p.volumen) || 0), 0)
})

function agregarTramo() {
  if (!model.value.perfiles) model.value.perfiles = []
  const prevAcum = model.value.perfiles.length > 0 ? model.value.perfiles[model.value.perfiles.length - 1].acumulado : 0
  model.value.perfiles.push({
    pkEnap: '',
    anchoSup: null,
    anchoInf: null,
    prof1: null,
    prof2: null,
    largo: null,
    acumulado: prevAcum,
    volumen: 0
  })
  emit('change', model.value)
}

function eliminarTramo(idx) {
  model.value.perfiles.splice(idx, 1)
  recalcularPerfil()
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

.border-amber {
  border-color: #f59e0b !important;
}

.color-primary {
  color: #0f172a;
}

.color-title {
  color: #1e3a8a;
  letter-spacing: 0.5px;
}

.perfiles-table th,
.perfiles-table td {
  padding: 4px 6px !important;
  font-size: 0.8rem;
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
