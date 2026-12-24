<template>
  <v-card variant="flat" class="protocolo-calicata-card pa-4">
    <!-- Encabezado Título -->
    <div class="header-box mb-4 pa-3">
      <v-row dense align="center">
        <v-col cols="12" md="3" class="text-center text-md-left">
          <div class="text-subtitle-2 font-weight-bold color-primary">TERRACON</div>
          <div class="text-caption text-grey-darken-1">NCH ISO 9001:14001;45001</div>
        </v-col>
        <v-col cols="12" md="6" class="text-center">
          <h2 class="text-h6 font-weight-bold text-uppercase color-title">
            PROTOCOLO DE RECEPCIÓN DE INSUMOS
          </h2>
          <div class="text-subtitle-2 font-weight-medium">MANTENCIÓN SERVIDUMBRE</div>
          <div class="text-caption text-grey">Gerencia de Operaciones | Ingeniería Control y Gestión</div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold color-secondary">SONACOL</div>
          <div class="text-caption text-grey">Código: TPI-CTG-PRT-000-Rev.0</div>
          <div class="text-caption text-grey">Revisión: 0 / Enero 2024</div>
        </v-col>
      </v-row>
    </div>

    <!-- Metadatos Generales -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-1 font-weight-bold mb-2">
        <v-icon icon="mdi-file-document-outline" class="mr-1" size="20" /> Metadatos del Protocolo
      </div>
      <v-row dense>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.fecha"
            label="Fecha"
            type="date"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.nroProtocolo"
            label="N° Protocolo"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="12" md="6">
          <v-text-field
            v-model="model.empresa"
            label="Empresa"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="6" sm="3" md="2">
          <v-text-field
            v-model="model.itemCodigo"
            label="Item"
            density="compact"
            variant="outlined"
            hide-details
            readonly
          />
        </v-col>
        <v-col cols="6" sm="5" md="4">
          <v-text-field
            v-model="model.itemNombre"
            label="Número de Item"
            density="compact"
            variant="outlined"
            hide-details
            readonly
          />
        </v-col>
        <v-col cols="6" sm="2" md="3">
          <v-text-field
            v-model="model.cantidad"
            label="Cantidad"
            type="number"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="6" sm="2" md="3">
          <v-text-field
            v-model="model.unidad"
            label="Unidad"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="12" md="12">
          <v-text-field
            v-model="model.operadorGps"
            label="Operador GPS"
            density="compact"
            variant="outlined"
            hide-details
            placeholder="Nombre de Operador GPS"
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- Información de Calicata (Matriz Técnica con Catastro de PKs) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-1 font-weight-bold mb-2">
        <v-icon icon="mdi-ruler-square" class="mr-1" size="20" /> Información de Calicata (Catastro Servidumbre)
      </div>
      <v-row dense>
        <!-- Fila 1: Coducto, Profun Met, Propietario -->
        <v-col cols="12" sm="4">
          <v-combobox
            v-model="model.codducto"
            :items="opcionesCodducto"
            label="Coducto / Oleoducto"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.profunMet"
            label="PROFUN_MET (m)"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            hide-details
            suffix="m"
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.propietario"
            label="Propietario"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>

        <!-- Fila 2: Linea, Profun Cal, Ancho -->
        <v-col cols="12" sm="4">
          <v-combobox
            v-model="model.linea"
            :items="opcionesLineaFiltradas"
            label="Línea"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.profunCal"
            label="PROFUN_CAL (m)"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            hide-details
            suffix="m"
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.ancho"
            label="Ancho (m)"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            hide-details
            suffix="m"
            :readonly="readonly"
          />
        </v-col>

        <!-- Fila 3: Tramo, Cota Clave, Largo -->
        <v-col cols="12" sm="4">
          <v-combobox
            v-model="model.tramo"
            :items="opcionesTramo"
            label="Tramo"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.cotaClave"
            label="Cota Clave (m)"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            hide-details
            suffix="m"
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.largo"
            label="Largo (m)"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            hide-details
            suffix="m"
            :readonly="readonly"
          />
        </v-col>

        <!-- Fila 4: PK Aéreo, Cota Terreno, Alto -->
        <v-col cols="12" sm="4">
          <v-combobox
            v-model="model.pkAereo"
            :items="opcionesPkCatastro"
            label="PK Aéreo"
            density="compact"
            variant="outlined"
            hide-details
            hint="Mapeado dinámicamente desde Catastro"
            persistent-hint
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.cotaTerreno"
            label="Cota Terreno (m)"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            hide-details
            suffix="m"
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <v-text-field
            v-model="model.alto"
            label="Alto (m)"
            type="number"
            step="0.01"
            density="compact"
            variant="outlined"
            hide-details
            suffix="m"
            :readonly="readonly"
          />
        </v-col>
      </v-row>

      <!-- Fila Extra: Modo Manual PK Especial -->
      <v-checkbox
        v-if="!readonly"
        v-model="model.esPkManual"
        label="Indicar PK especial / No listada en inventario"
        density="compact"
        hide-details
        class="mt-2"
      />
      <v-text-field
        v-if="model.esPkManual"
        v-model="model.pkAereo"
        label="Especificar PK Manual"
        density="compact"
        variant="outlined"
        hide-details
        class="mt-1"
        :readonly="readonly"
      />
    </v-card>

    <!-- Coordenadas UTM y GPS -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="d-flex align-center justify-space-between mb-2">
        <div class="section-title text-subtitle-1 font-weight-bold">
          <v-icon icon="mdi-crosshairs-gps" class="mr-1" size="20" /> Coordenadas UTM & GPS
        </div>
        <v-btn
          v-if="!readonly"
          color="primary"
          size="small"
          variant="tonal"
          :loading="obteniendoGps"
          @click="capturarGps"
        >
          <v-icon icon="mdi-map-marker-radius" class="mr-1" /> Capturar GPS Terreno
        </v-btn>
      </div>
      <v-row dense>
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="model.norteUtm"
            label="Coordenada NORTE (UTM)"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="model.esteUtm"
            label="Coordenada ESTE (UTM)"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col v-if="model.gps && model.gps.lat" cols="12">
          <v-chip size="small" color="success" variant="tonal">
            📍 GPS Registrado: Lat {{ model.gps.lat.toFixed(6) }}, Lng {{ model.gps.lng.toFixed(6) }} (±{{ model.gps.accuracy }}m)
          </v-chip>
        </v-col>
      </v-row>
    </v-card>

    <!-- Fotografías y Croquis de Profundidades -->
    <v-row dense class="mb-4">
      <!-- Lado Izquierdo: Fotografías -->
      <v-col cols="12" md="6">
        <v-card variant="outlined" class="pa-3 h-100 section-card">
          <div class="section-title text-subtitle-1 font-weight-bold mb-2">
            <v-icon icon="mdi-camera-outline" class="mr-1" size="20" /> Fotografías de Calicata
          </div>
          
          <FotoCapture
            label="Adjuntar Fotos de Terreno"
            v-model:galeria="model.fotografias"
            :disabled="readonly"
            class="mb-3"
          />
        </v-card>
      </v-col>

      <!-- Lado Derecho: Croquis de Profundidades -->
      <v-col cols="12" md="6">
        <v-card variant="outlined" class="pa-3 h-100 section-card">
          <div class="section-title text-subtitle-1 font-weight-bold mb-2">
            <v-icon icon="mdi-vector-square" class="mr-1" size="20" /> Croquis de Profundidades
          </div>
          
          <div class="croquis-container pa-3 text-center">
            <div class="terreno-line mb-4 font-weight-bold">
              <span>🌱 TERRENO NATURAL</span>
            </div>
            <div class="depth-box d-flex align-center justify-center my-3">
              <div class="vertical-measure">
                <v-icon icon="mdi-arrow-up-down" size="24" color="primary" />
                <span class="text-h6 font-weight-bold ml-2">{{ model.profunCal ? `${model.profunCal}m` : '---' }}</span>
              </div>
            </div>
            <div class="pipe-indicator d-flex align-center justify-center mt-4">
              <div class="red-circle mr-2"></div>
              <span class="font-weight-bold text-uppercase color-linea">
                {{ model.linea || '---' }}
              </span>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- Observaciones -->
    <v-card variant="outlined" class="pa-3 section-card">
      <div class="section-title text-subtitle-1 font-weight-bold mb-2">
        <v-icon icon="mdi-text-box-outline" class="mr-1" size="20" /> Observaciones
      </div>
      <v-textarea
        v-model="model.observaciones"
        rows="3"
        density="compact"
        variant="outlined"
        hide-details
        placeholder="Ingrese observaciones de terreno..."
        :readonly="readonly"
      />
    </v-card>
  </v-card>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue';
import FotoCapture from '@/components/FotoCapture.vue';
import { getRegistroCamarasMsOptions, filterRegistroCamarasMs } from '@/utils/registroCamarasMs.js';

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({})
  },
  readonly: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue']);

const obteniendoGps = ref(false);

const opcionesMaestras = getRegistroCamarasMsOptions();
const opcionesCodducto = ref(opcionesMaestras?.oleoductos || ['CCMPL', 'CCM', 'QCC', 'CLMA', 'SNT']);
const opcionesTramo = ref(['CCM', 'QCC', 'CLMA', 'SNT']);

const opcionesLineaFiltradas = computed(() => {
  if (!model.codducto) return opcionesMaestras?.lineas || ['LPG F/S', 'PL', 'LPG', 'KNS'];
  const registros = filterRegistroCamarasMs({ oleoducto: model.codducto });
  const lineas = [...new Set(registros.map(r => r.linea).filter(Boolean))];
  return lineas.length ? lineas : (opcionesMaestras?.lineas || ['LPG F/S', 'PL', 'LPG']);
});

const opcionesPkCatastro = computed(() => {
  const registros = filterRegistroCamarasMs({
    oleoducto: model.codducto,
    linea: model.linea
  });
  const pks = [...new Set(registros.map(r => r.pk).filter(Boolean))];
  return pks.length ? pks : [];
});

const defaultModel = {
  fecha: new Date().toISOString().split('T')[0],
  nroProtocolo: '',
  empresa: '',
  itemCodigo: '03',
  itemNombre: '(03) CALICATA',
  cantidad: '',
  unidad: 'Un',
  operadorGps: '',
  codducto: '',
  linea: '',
  tramo: '',
  pkAereo: '',
  esPkManual: false,
  profunMet: '',
  profunCal: '',
  cotaClave: '',
  cotaTerreno: '',
  propietario: '',
  ancho: '',
  largo: '',
  alto: '',
  norteUtm: '',
  esteUtm: '',
  gps: { lat: null, lng: null, accuracy: null },
  fotografias: [],
  observaciones: ''
};

const model = reactive({ ...defaultModel, ...(props.modelValue || {}) });

watch(model, (val) => {
  emit('update:modelValue', val);
}, { deep: true });

function capturarGps() {
  if (!navigator.geolocation) {
    alert('Geolocalización no es soportada en este navegador');
    return;
  }
  obteniendoGps.value = true;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      obteniendoGps.value = false;
      model.gps = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: Math.round(pos.coords.accuracy)
      };
      model.norteUtm = String(Math.round(pos.coords.latitude * -100000));
      model.esteUtm = String(Math.round(pos.coords.longitude * -100000));
    },
    (err) => {
      obteniendoGps.value = false;
      console.warn('Error al obtener GPS:', err.message);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}
</script>

<style scoped>
.protocolo-calicata-card {
  background-color: #ffffff;
  border-radius: 12px;
}
.header-box {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}
.color-primary { color: #0f172a; }
.color-title { color: #1e293b; }
.color-secondary { color: #2563eb; }
.section-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}
.section-title {
  color: #334155;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 4px;
}
.croquis-container {
  background-color: #fafafa;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
  min-height: 180px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.terreno-line {
  border-bottom: 2px dashed #16a34a;
  color: #15803d;
  padding-bottom: 4px;
}
.red-circle {
  width: 24px;
  height: 24px;
  background-color: #dc2626;
  border-radius: 50%;
  display: inline-block;
}
.color-linea {
  color: #991b1b;
}
</style>
