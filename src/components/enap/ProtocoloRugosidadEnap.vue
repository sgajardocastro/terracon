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
            MEDICIÓN DE RUGOSIDAD
          </h2>
          <div class="text-caption text-grey-darken-2 font-weight-medium">
            "Servicio de mantenimiento mayor del oleoducto Hualpén - San Fernando de la dirección de almacenamiento y oleoductos de Enap refinerías S. A."
          </div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold text-blue-grey-darken-3">ENAP REFINERÍAS</div>
          <div class="text-caption text-grey-darken-1">Código: <strong>TPI-OTC-PRT-ENA02-09</strong></div>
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
            label="Encargado Calidad / Supervisor *"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="4">
          <v-text-field
            v-model="model.fechaInspeccion"
            label="Fecha Inspección *"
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
            label="Km Ref ENAP *"
            placeholder="Ej: Km 147.3"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="4">
          <v-text-field
            v-model.number="model.largoInspeccion"
            type="number"
            step="0.1"
            label="Largo Inspección [m] *"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="4">
          <v-text-field
            v-model="model.correlativo"
            label="Correlativo Protocolo"
            placeholder="Ej: RUG-001"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 3. CONDICIONES TÉCNICAS -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-tools" class="mr-1" size="18" /> 1. Condiciones Técnicas Inspección Directa de la Tubería
      </div>
      <v-row dense>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.condiciones.procedimiento"
            label="Procedimiento"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.condiciones.equipo"
            label="Equipo de Medición"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.condiciones.certCalibracion"
            label="Certificado Calibración *"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="1">
          <v-text-field
            v-model="model.condiciones.sch"
            label="Sch"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="2">
          <v-text-field
            v-model.number="model.condiciones.espesorNominal"
            type="number"
            step="0.01"
            label="Espesor Nom. [mm]"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="3">
          <v-text-field
            v-model="model.condiciones.tipoCaneria"
            label="Tipo de Cañería"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="3">
          <v-text-field
            v-model="model.condiciones.rangoAceptacion"
            label="Rango Aceptación [&mu;m]"
            placeholder="50 - 100 µm"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 4. TABLA DE MEDICIÓN DE RUGOSIDAD (0°, 90°, 180°, 270°) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="d-flex justify-space-between align-center mb-2">
        <div class="section-title text-subtitle-2 font-weight-bold color-primary">
          <v-icon icon="mdi-texture" class="mr-1" size="18" /> 2. Medición de Rugosidad Superficial [&mu;m]
        </div>
        <v-btn
          v-if="!readonly"
          color="primary"
          size="small"
          variant="tonal"
          prepend-icon="mdi-plus"
          @click="agregarMedicion"
        >
          Agregar Punto
        </v-btn>
      </div>

      <v-table density="compact" class="tabla-enap border">
        <thead>
          <tr>
            <th class="text-center font-weight-bold" style="width: 50px;">Item</th>
            <th class="text-center font-weight-bold" style="width: 100px;">PK</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Distancia [m]</th>
            <th class="text-center font-weight-bold" style="width: 90px;">0&deg;</th>
            <th class="text-center font-weight-bold" style="width: 90px;">90&deg;</th>
            <th class="text-center font-weight-bold" style="width: 90px;">180&deg;</th>
            <th class="text-center font-weight-bold" style="width: 90px;">270&deg;</th>
            <th class="text-center font-weight-bold" style="width: 110px;">Promedio [&mu;m]</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Estado</th>
            <th v-if="!readonly" class="text-center" style="width: 50px;">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!model.lecturas || model.lecturas.length === 0">
            <td :colspan="readonly ? 9 : 10" class="text-center py-4 text-grey">
              No hay mediciones registradas. Presiona "Agregar Punto".
            </td>
          </tr>
          <tr v-for="(l, index) in model.lecturas" :key="index">
            <td class="text-center font-weight-bold">{{ index + 1 }}</td>
            <td>
              <v-text-field
                v-model="l.pk"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="l.distancia"
                type="number"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="l.ang0"
                type="number"
                step="0.1"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPromedio(l)"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="l.ang90"
                type="number"
                step="0.1"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPromedio(l)"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="l.ang180"
                type="number"
                step="0.1"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPromedio(l)"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="l.ang270"
                type="number"
                step="0.1"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPromedio(l)"
              />
            </td>
            <td class="text-center font-weight-bold">
              {{ l.promedio ? l.promedio.toFixed(1) : '-' }}
            </td>
            <td class="text-center">
              <v-chip
                size="x-small"
                :color="l.estado === 'Cumple' ? 'success' : 'error'"
                variant="flat"
                class="font-weight-bold"
              >
                {{ l.estado || 'Pendiente' }}
              </v-chip>
            </td>
            <td v-if="!readonly" class="text-center">
              <v-btn icon size="x-small" color="error" variant="text" @click="eliminarMedicion(index)">
                <v-icon size="16">mdi-delete</v-icon>
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- 5. OBSERVACIONES -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-comment-text-outline" class="mr-1" size="18" /> 3. Observaciones
      </div>
      <v-textarea
        v-model="model.observaciones"
        rows="2"
        density="compact"
        variant="outlined"
        placeholder="Ingrese observaciones sobre el perfil de anclaje, granalla utilizada, limpieza y desengrase..."
        hide-details
        :readonly="readonly"
      />
    </v-card>

    <!-- 6. CUADRO DE FIRMAS FES -->
    <div class="firmas-box mt-4 pa-3 border rounded">
      <v-row dense class="text-center">
        <v-col cols="12" md="4" class="firma-col border-right-md mb-3 mb-md-0">
          <div class="text-caption font-weight-bold text-uppercase color-primary">Paso 1: Ejecutor Calidad</div>
          <div class="text-body-2 font-weight-medium">Encargado Calidad</div>
          <div class="text-caption text-grey-darken-1">{{ model.supervisor || 'Nicolás Gándara Briceño' }}</div>
          <div class="firma-linea mt-6 mx-auto"></div>
          <div class="text-caption text-grey">Firma in-situ FES (PIN)</div>
        </v-col>
        <v-col cols="12" md="4" class="firma-col border-right-md mb-3 mb-md-0">
          <div class="text-caption font-weight-bold text-uppercase color-primary">Paso 2: Revisión Interna</div>
          <div class="text-body-2 font-weight-medium">Planificación y Control / Jefe Terreno</div>
          <div class="text-caption text-grey-darken-1">Lorena López / Luciano Ortiz</div>
          <div class="firma-linea mt-6 mx-auto"></div>
          <div class="text-caption text-grey">Firma FES</div>
        </v-col>
        <v-col cols="12" md="4" class="firma-col">
          <div class="text-caption font-weight-bold text-uppercase color-primary">Paso 3: Validación Mandante</div>
          <div class="text-body-2 font-weight-medium">Inspección Técnica ITO</div>
          <div class="text-caption text-grey-darken-1">Marcelo Lara Gambi (P&amp;A)</div>
          <div class="firma-linea mt-6 mx-auto"></div>
          <div class="text-caption text-grey">Firma FES / Aprobación Final</div>
        </v-col>
      </v-row>
    </div>
  </v-card>
</template>

<script>
export default {
  name: 'ProtocoloRugosidadEnap',
  props: {
    value: {
      type: Object,
      default: () => ({})
    },
    readonly: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      opcionesFaena: [
        'Faena C-147-3 Santa Ana',
        'Faena C-210-A Valle Frío - Santa Elena',
        'Faena C-217-H Los Quillayes',
        'Faena C-266BD1-266E El Quelmén',
        'Otra Faena'
      ],
      model: {
        faena: '',
        supervisor: 'Nicolás Gándara Briceño',
        fechaInspeccion: new Date().toISOString().split('T')[0],
        kmRefEnap: '',
        largoInspeccion: 0,
        correlativo: '',
        condiciones: {
          procedimiento: 'TRE-GOP-PRO-007',
          equipo: 'Elcometer 224-WH19342-G',
          certCalibracion: '',
          sch: '20',
          espesorNominal: 6.35,
          tipoCaneria: 'API 5L X42',
          rangoAceptacion: '50 - 100 µm'
        },
        lecturas: [],
        observaciones: ''
      }
    };
  },
  watch: {
    value: {
      immediate: true,
      handler(val) {
        if (val && Object.keys(val).length > 0) {
          this.model = {
            ...this.model,
            ...val,
            condiciones: { ...this.model.condiciones, ...(val.condiciones || {}) },
            lecturas: Array.isArray(val.lecturas) ? [...val.lecturas] : []
          };
        }
      }
    },
    model: {
      deep: true,
      handler(val) {
        this.$emit('input', val);
        this.$emit('update:modelValue', val);
      }
    }
  },
  methods: {
    agregarMedicion() {
      const idx = this.model.lecturas.length;
      const dist = idx * 5;
      this.model.lecturas.push({
        pk: `PK ${dist}`,
        distancia: dist,
        ang0: 65,
        ang90: 70,
        ang180: 68,
        ang270: 72,
        promedio: 68.8,
        estado: 'Cumple'
      });
    },
    eliminarMedicion(index) {
      this.model.lecturas.splice(index, 1);
    },
    calcularPromedio(l) {
      const vals = [Number(l.ang0) || 0, Number(l.ang90) || 0, Number(l.ang180) || 0, Number(l.ang270) || 0];
      const sum = vals.reduce((a, b) => a + b, 0);
      const prom = sum / 4;
      l.promedio = prom;

      // Criterio perfil de anclaje típico: 50 a 100 micrones
      if (prom >= 50 && prom <= 100) {
        l.estado = 'Cumple';
      } else {
        l.estado = 'No Cumple';
      }
    }
  }
};
</script>

<style scoped>
.protocolo-enap-card {
  font-family: Arial, Helvetica, sans-serif;
  color: #2c3e50;
  background-color: #ffffff;
}
.header-box {
  background-color: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
}
.color-primary {
  color: #0f4c81;
}
.color-title {
  color: #1e293b;
  letter-spacing: 0.5px;
}
.section-card {
  border-color: #e2e8f0;
}
.tabla-enap th {
  background-color: #f1f5f9;
  color: #1e293b;
  font-size: 0.75rem;
  border-bottom: 2px solid #cbd5e1 !important;
}
.tabla-enap td {
  font-size: 0.8rem;
  padding: 4px 8px !important;
}
.firma-linea {
  width: 140px;
  height: 1px;
  background-color: #64748b;
  margin-bottom: 4px;
}
@media (min-width: 960px) {
  .border-right-md {
    border-right: 1px solid #e2e8f0;
  }
}
</style>
