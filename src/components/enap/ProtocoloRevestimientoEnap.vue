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
            REVESTIMIENTO EN FRÍO
          </h2>
          <div class="text-caption text-grey-darken-2 font-weight-medium">
            "Servicio de mantenimiento mayor del oleoducto Hualpén - San Fernando de la dirección de almacenamiento y oleoductos de Enap refinerías S. A."
          </div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold text-blue-grey-darken-3">ENAP REFINERÍAS</div>
          <div class="text-caption text-grey-darken-1">Código: <strong>TPI-OTC-PRT-ENA02-03</strong></div>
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
            placeholder="Ej: Km 217.3"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="model.fechaInicioEnc"
            label="Fecha Inicio Encintado *"
            type="date"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="model.fechaTerminoEnc"
            label="Fecha Término Encintado"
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

    <!-- 3. SECCIÓN 1: ANTECEDENTES GENERALES -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-file-certificate-outline" class="mr-1" size="18" /> 1. Antecedentes Generales y Especificaciones
      </div>
      <v-row dense>
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="model.antecedentes.procedimiento"
            label="Procedimiento Aplicable"
            density="compact"
            variant="outlined"
            hide-details
            readonly
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="model.antecedentes.tipoRevestimiento"
            label="Sistema de Revestimiento"
            density="compact"
            variant="outlined"
            hide-details
            readonly
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-select
            v-model="model.antecedentes.tipoMantaTermo"
            :items="['Polypipe PXAR', 'Otro Homologado']"
            label="Tipo de Cinta Termocontraíble"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-select
            v-model="model.antecedentes.tipoProteccionMecanica"
            :items="['Manta MP1500', 'Malla RochShield', 'Ambas']"
            label="Tipo Manta Protección Mecánica"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12">
          <v-text-field
            v-model="model.antecedentes.certCalibracionDetector"
            label="Certificado Calibración Detector de Poros (Holiday Detector)"
            placeholder="N° Certificado y fecha de calibración vigente"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 4. SECCIÓN 2: ENCINTADO REVESTIMIENTO EN FRÍO (MÉTRICA DE AVANCE) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card bg-blue-lighten-5 border-blue">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 text-blue-darken-4">
        <v-icon icon="mdi-tape-measure" class="mr-1" size="18" /> 2. Encintado Revestimiento en Frío (Metraje)
      </div>
      <v-row dense align="center">
        <v-col cols="12" sm="4">
          <v-text-field
            v-model.number="model.encintado.metrajeInicio"
            label="Metraje de Inicio (m) *"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            suffix="m"
            hide-details
            :readonly="readonly"
            @update:model-value="recalcularLargoEncintado"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model.number="model.encintado.metrajeTermino"
            label="Metraje de Término (m) *"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            suffix="m"
            hide-details
            :readonly="readonly"
            @update:model-value="recalcularLargoEncintado"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <div class="pa-2 bg-white rounded border d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-grey-darken-2 font-weight-bold">Largo Encintado:</div>
              <div class="text-h6 font-weight-black color-primary">{{ model.encintado.largoEncintado.toFixed(2) }} m</div>
            </div>
            <v-chip color="primary" size="small" variant="flat">Avance Lineal</v-chip>
          </div>
        </v-col>
      </v-row>
    </v-card>

    <!-- 5. SECCIÓN 3: INSTALACIÓN MANTA TERMOCONTRAÍBLE -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-shield-check-outline" class="mr-1" size="18" /> 3. Instalación Manta Termocontraíble
      </div>
      <v-row dense>
        <v-col cols="12" sm="6">
          <div class="d-flex align-center justify-space-between pa-2 border rounded bg-grey-lighten-5">
            <span class="text-caption font-weight-medium">Instalación extremo Sur</span>
            <v-btn-toggle
              v-model="model.manta.extremoSur"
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
          </div>
        </v-col>
        <v-col cols="12" sm="6">
          <div class="d-flex align-center justify-space-between pa-2 border rounded bg-grey-lighten-5">
            <span class="text-caption font-weight-medium">Instalación extremo Norte</span>
            <v-btn-toggle
              v-model="model.manta.extremoNorte"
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
          </div>
        </v-col>
        <v-col v-if="model.manta.extremoSur === 'No Aplica' || model.manta.extremoNorte === 'No Aplica'" cols="12" class="mt-2">
          <v-combobox
            v-model="model.manta.motivoNoAplica"
            :items="['Cont. Profundización', 'Solicitud ITO', 'Condición climática', 'Otro']"
            label="Motivo No Aplica"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 6. SECCIÓN 4: DETECTOR DE POROS Y PROTECCIÓN MECÁNICA -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-leak" class="mr-1" size="18" /> 4. Inspección con Detector de Poros y Protección Mecánica
      </div>
      <v-row dense>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.detector.fechaInspeccion"
            label="Fecha Inspección Detector"
            type="date"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.detector.marcaEquipo"
            label="Marca / Modelo Detector"
            placeholder="Ej: PCWI / Tinker & Rasor"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <div class="d-flex align-center justify-space-between pa-2 border rounded bg-grey-lighten-5">
            <span class="text-caption font-weight-medium">¿Irregularidades?</span>
            <v-btn-toggle
              v-model="model.detector.detectanIrregularidades"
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
        <v-col cols="12" sm="6" class="mt-2">
          <v-text-field
            v-model="model.detector.fechaInstalacionProteccion"
            label="Fecha Instalación Protección Mecánica"
            type="date"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 7. SECCIÓN 5: OBSERVACIONES GENERALES -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-comment-text-outline" class="mr-1" size="18" /> 5. Observaciones
      </div>
      <v-textarea
        v-model="model.observaciones"
        rows="3"
        auto-grow
        density="compact"
        variant="outlined"
        placeholder="Ingrese observaciones sobre el encintado, traslapes, temperatura de aplicación o recomendaciones de la ITO..."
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

// Modelo reactivo defensivo
const model = computed({
  get() {
    const val = props.modelValue || {}
    if (!val.faena) val.faena = ''
    if (!val.supervisor) val.supervisor = 'Juan Pablo Perez Larenas'
    if (!val.kmRefEnap) val.kmRefEnap = ''
    if (!val.fechaInicioEnc) val.fechaInicioEnc = new Date().toISOString().substring(0, 10)
    if (!val.fechaTerminoEnc) val.fechaTerminoEnc = ''
    if (!val.correlativo) val.correlativo = ''
    if (!val.antecedentes) {
      val.antecedentes = {
        procedimiento: 'TRE-GOP-PRO-009 - Instalación de revestimientos en cañería',
        tipoRevestimiento: 'Primer Polypipe + Cinta 665 Interior (Negra) + Cinta 665 Exterior (Blanca)',
        tipoMantaTermo: 'Polypipe PXAR',
        tipoProteccionMecanica: 'Malla RochShield',
        certCalibracionDetector: ''
      }
    }
    if (!val.encintado) {
      val.encintado = {
        metrajeInicio: 0,
        metrajeTermino: 0,
        largoEncintado: 0
      }
    }
    if (!val.manta) {
      val.manta = {
        extremoSur: 'Aplica',
        extremoNorte: 'Aplica',
        motivoNoAplica: ''
      }
    }
    if (!val.detector) {
      val.detector = {
        fechaInspeccion: new Date().toISOString().substring(0, 10),
        marcaEquipo: '',
        detectanIrregularidades: 'No',
        fechaInstalacionProteccion: ''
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

function recalcularLargoEncintado() {
  const ini = parseFloat(model.value.encintado.metrajeInicio) || 0
  const ter = parseFloat(model.value.encintado.metrajeTermino) || 0
  const diff = ter - ini
  model.value.encintado.largoEncintado = diff > 0 ? parseFloat(diff.toFixed(2)) : 0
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

.border-blue {
  border-color: #0284c7 !important;
}

.color-primary {
  color: #0f172a;
}

.color-title {
  color: #1e3a8a;
  letter-spacing: 0.5px;
}

@media (min-width: 960px) {
  .border-right-sm {
    border-right: 1px dashed #cbd5e1;
  }
}
</style>
