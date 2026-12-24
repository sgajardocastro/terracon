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
            IIFF - INSTALACIÓN DE FAENA
          </h2>
          <div class="text-caption text-grey-darken-2 font-weight-medium">
            "Servicio de mantenimiento mayor del oleoducto Hualpén - San Fernando de la dirección de almacenamiento y oleoductos de Enap refinerías S. A."
          </div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold text-blue-grey-darken-3">ENAP REFINERÍAS</div>
          <div class="text-caption text-grey-darken-1">Código: <strong>TPI-OTC-PRT-ENA02-01</strong></div>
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
            placeholder="Ej: Km 147.3"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="model.fechaInicio"
            label="Fecha Inicio Faena *"
            type="date"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="model.fechaTermino"
            label="Fecha Término Faena"
            type="date"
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

    <!-- 3. SECCIÓN 1: ACCESOS INSTALACIÓN DE FAENA -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="d-flex align-center justify-space-between mb-2">
        <div class="section-title text-subtitle-2 font-weight-bold color-primary">
          <v-icon icon="mdi-road" class="mr-1" size="18" /> 1. Accesos Instalación de Faena
        </div>
        <div class="d-flex align-center ga-2">
          <span class="text-caption font-weight-bold">Mejoramiento camino acceso:</span>
          <v-btn-toggle
            v-model="model.accesos.requiereMejoramiento"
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
      </div>

      <div v-if="model.accesos.requiereMejoramiento === 'Si'" class="pa-2 bg-grey-lighten-5 rounded border mt-2">
        <div class="text-caption font-weight-bold text-grey-darken-3 mb-2">Mejoras de acceso requeridas / ejecutadas:</div>
        <v-row dense>
          <v-col v-for="mejora in itemsMejorasAcceso" :key="mejora.key" cols="12" sm="6">
            <div class="d-flex align-center justify-space-between pa-1 border-bottom">
              <span class="text-caption">{{ mejora.label }}</span>
              <v-btn-toggle
                v-model="model.accesos.detalles[mejora.key]"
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
          <v-col cols="12" class="mt-2">
            <v-text-field
              v-model="model.accesos.otro"
              label="Otro tipo de mejora"
              placeholder="Describa si aplica otra intervención de acceso"
              density="compact"
              variant="outlined"
              hide-details
              :readonly="readonly"
            />
          </v-col>
        </v-row>
      </div>
    </v-card>

    <!-- 4. SECCIÓN 2: ELEMENTOS DE PREVENCIÓN -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-shield-alert-outline" class="mr-1" size="18" /> 2. Elementos de Prevención Instalación de Faena
      </div>
      <v-table density="compact" class="prevencion-table">
        <thead>
          <tr>
            <th class="text-left font-weight-bold">Elemento de Prevención</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Cant. Exigida</th>
            <th class="text-center font-weight-bold" style="width: 140px;">Condición</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="elem in itemsPrevencion" :key="elem.key">
            <td>{{ elem.label }}</td>
            <td class="text-center font-weight-medium text-grey-darken-3">{{ elem.cant }}</td>
            <td class="text-center">
              <v-btn-toggle
                v-model="model.prevencion[elem.key]"
                mandatory
                density="compact"
                color="primary"
                variant="outlined"
                divided
                :disabled="readonly"
              >
                <v-btn value="Cumple" size="x-small">Cumple</v-btn>
                <v-btn value="No Cumple" size="x-small">No Cumple</v-btn>
              </v-btn-toggle>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- 5. SECCIÓN 3: HABILITACIÓN INSTALACIÓN DE FAENA -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-home-city-outline" class="mr-1" size="18" /> 3. Habilitación Instalación de Faena
      </div>
      <v-table density="compact" class="habilitacion-table">
        <thead>
          <tr>
            <th class="text-left font-weight-bold">Ítem de Habilitación</th>
            <th class="text-center font-weight-bold" style="width: 140px;">Condición</th>
            <th class="text-left font-weight-bold">Observaciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="hab in itemsHabilitacion" :key="hab.key">
            <td>{{ hab.label }}</td>
            <td class="text-center">
              <v-btn-toggle
                v-model="model.habilitacion[hab.key].estado"
                mandatory
                density="compact"
                color="primary"
                variant="outlined"
                divided
                :disabled="readonly"
              >
                <v-btn value="Cumple" size="x-small">Cumple</v-btn>
                <v-btn value="No Cumple" size="x-small">No Cumple</v-btn>
              </v-btn-toggle>
            </td>
            <td>
              <v-text-field
                v-model="model.habilitacion[hab.key].obs"
                placeholder="Obs..."
                density="compact"
                variant="underlined"
                hide-details
                :readonly="readonly"
              />
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- 6. SECCIÓN 4: OBSERVACIONES GENERALES -->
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
        placeholder="Ingrese observaciones sobre el montaje de faena, autorizaciones del propietario o compromisos..."
        hide-details
        :readonly="readonly"
      />
    </v-card>

    <!-- 7. CUADRO DE FIRMAS Y TRAZABILIDAD (FLUJO 3 PASOS) -->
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

const itemsMejorasAcceso = [
  { key: 'nivelacion', label: 'a. Uso excavadora nivelación camino' },
  { key: 'estabilizado', label: 'b. Aplicación material de estabilizado' },
  { key: 'cercos', label: 'c. Mejora de cercos propietarios' },
  { key: 'retiroZarzas', label: 'd. Retiro de zarzas - árboles' },
  { key: 'puentes', label: 'e. Mejora puentes de acceso' },
  { key: 'pasadaAgua', label: 'f. Instalación ductos pasada de agua' }
]

const itemsPrevencion = [
  { key: 'extintores', label: 'Extintores', cant: 'Mín 6' },
  { key: 'estacionesAgua', label: 'Estaciones de agua potable', cant: 'Mín 2' },
  { key: 'banoM1', label: 'Baño personal M1', cant: '2' },
  { key: 'lavaManos', label: 'Estaciones lava manos', cant: 'Mín 2' },
  { key: 'banoMujeres', label: 'Baño mujeres', cant: '1' },
  { key: 'estacionEmergencia', label: 'Estación de emergencia', cant: 'Mín 1' },
  { key: 'jaulaSuspel', label: 'Jaula SUSPEL', cant: '1' },
  { key: 'puntosCovid', label: 'Puntos Covid', cant: '1' },
  { key: 'pretilRespel', label: 'Pretil RESPEL', cant: '1' }
]

const itemsHabilitacion = [
  { key: 'estacionamientos', label: '- Estacionamientos delimitados' },
  { key: 'sendaPeatonal', label: '- Senda tránsito peatonal' },
  { key: 'alimentacionElectrica', label: '- Alimentación eléctrica de contenedores' },
  { key: 'senalizacion', label: '- Señalización (señaléticas) de faena' },
  { key: 'cubiertaContenedores', label: '- Cubierta contenedores' },
  { key: 'puntoSOS', label: '- Punto de encuentro de emergencia SOS' },
  { key: 'zonaAcopio', label: '- Zona de acopio de materiales' },
  { key: 'pretilGenerador', label: '- Pretil generador principal' }
]

// Modelo reactivo defensivo
const model = computed({
  get() {
    const val = props.modelValue || {}
    if (!val.faena) val.faena = ''
    if (!val.supervisor) val.supervisor = 'Juan Pablo Perez Larenas'
    if (!val.kmRefEnap) val.kmRefEnap = ''
    if (!val.fechaInicio) val.fechaInicio = new Date().toISOString().substring(0, 10)
    if (!val.fechaTermino) val.fechaTermino = ''
    if (!val.correlativo) val.correlativo = ''
    if (!val.accesos) {
      val.accesos = {
        requiereMejoramiento: 'No',
        detalles: {
          nivelacion: 'No',
          estabilizado: 'No',
          cercos: 'No',
          retiroZarzas: 'No',
          puentes: 'No',
          pasadaAgua: 'No'
        },
        otro: ''
      }
    }
    if (!val.prevencion) {
      val.prevencion = {
        extintores: 'Cumple',
        estacionesAgua: 'Cumple',
        banoM1: 'Cumple',
        lavaManos: 'Cumple',
        banoMujeres: 'Cumple',
        estacionEmergencia: 'Cumple',
        jaulaSuspel: 'Cumple',
        puntosCovid: 'Cumple',
        pretilRespel: 'Cumple'
      }
    }
    if (!val.habilitacion) {
      val.habilitacion = {}
      itemsHabilitacion.forEach(h => {
        val.habilitacion[h.key] = { estado: 'Cumple', obs: '' }
      })
    }
    if (val.observaciones === undefined) val.observaciones = ''
    return val
  },
  set(newVal) {
    emit('update:modelValue', newVal)
    emit('change', newVal)
  }
})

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

.prevencion-table th,
.prevencion-table td,
.habilitacion-table th,
.habilitacion-table td {
  padding: 6px 12px !important;
  font-size: 0.85rem;
}

@media (min-width: 960px) {
  .border-right-sm {
    border-right: 1px dashed #cbd5e1;
  }
}
</style>
