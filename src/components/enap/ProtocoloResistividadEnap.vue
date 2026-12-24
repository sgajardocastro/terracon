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
            MEDICIÓN DE RESISTIVIDAD
          </h2>
          <div class="text-caption text-grey-darken-2 font-weight-medium">
            "Servicio de mantenimiento mayor del oleoducto Hualpén - San Fernando de la dirección de almacenamiento y oleoductos de Enap refinerías S. A."
          </div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold text-blue-grey-darken-3">ENAP REFINERÍAS</div>
          <div class="text-caption text-grey-darken-1">Código: <strong>TPI-OTC-PRT-ENA02-04</strong></div>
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
          <v-select
            v-model="model.diametroOleoducto"
            :items="opcionesDiametro"
            label="Diámetro Oleoducto *"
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
            placeholder="Ej: RES-001"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 3. CONDICIONES TÉCNICAS (MÉTODO WENNER) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-tune-vertical" class="mr-1" size="18" /> 1. Condiciones Técnicas Inspección Directa del Suelo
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
        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="model.condiciones.metodoMedicion"
            :items="['Wenner', 'Schlumberger', 'Otro']"
            label="Método de Medición"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="model.condiciones.unidadBase"
            :items="['20 ohm', '200,0 ohm', '2000 ohm']"
            label="Unidad Base de Medición"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 4. TABLA DE MEDICIÓN DE RESISTIVIDAD -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="d-flex justify-space-between align-center mb-2">
        <div class="section-title text-subtitle-2 font-weight-bold color-primary">
          <v-icon icon="mdi-chart-bell-curve" class="mr-1" size="18" /> 2. Medición de Resistividad por Punto
        </div>
        <v-btn
          v-if="!readonly"
          color="primary"
          size="small"
          variant="tonal"
          prepend-icon="mdi-plus"
          @click="agregarPunto"
        >
          Agregar Punto
        </v-btn>
      </div>

      <v-alert density="compact" color="info" variant="tonal" class="mb-3 text-caption">
        <strong>Escala Oficial ENAP de Agresividad (&Omega;/m):</strong>
        [&lt; 10 = <span class="text-error font-weight-bold">Severo</span>] |
        [10 - 100 = <span class="text-warning font-weight-bold">Discreto</span>] |
        [100 - 1000 = <span class="text-info font-weight-bold">Escaso</span>] |
        [&gt; 1000 = <span class="text-success font-weight-bold">Nulo</span>]
      </v-alert>

      <v-table density="compact" class="tabla-enap border">
        <thead>
          <tr>
            <th class="text-center font-weight-bold" style="width: 140px;">Punto / Tramo</th>
            <th class="text-center font-weight-bold" style="width: 90px;">PK</th>
            <th class="text-center font-weight-bold">Espaciamiento</th>
            <th class="text-center font-weight-bold" style="width: 110px;">Resistencia [&Omega;]</th>
            <th class="text-center font-weight-bold" style="width: 130px;">Resistividad [&Omega;/m]</th>
            <th class="text-center font-weight-bold" style="width: 130px;">Agresividad</th>
            <th v-if="!readonly" class="text-center" style="width: 50px;">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!model.puntos || model.puntos.length === 0">
            <td :colspan="readonly ? 6 : 7" class="text-center py-4 text-grey">
              No hay puntos de resistividad registrados. Presiona "Agregar Punto".
            </td>
          </tr>
          <tr v-for="(p, index) in model.puntos" :key="index">
            <td>
              <v-text-field
                v-model="p.nombre"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
              />
            </td>
            <td>
              <v-text-field
                v-model="p.pk"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
              />
            </td>
            <td>
              <v-select
                v-model="p.espaciamiento"
                :items="['a 1 metro', 'a 2 metros', 'a 4 metros']"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @update:model-value="calcularResistividad(p)"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="p.resistencia"
                type="number"
                step="0.01"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularResistividad(p)"
              />
            </td>
            <td class="text-center font-weight-bold">
              {{ p.resistividad ? p.resistividad.toFixed(2) : '-' }}
            </td>
            <td class="text-center">
              <v-chip
                size="x-small"
                :color="getColorAgresividad(p.agresividad)"
                variant="flat"
                class="font-weight-bold"
              >
                {{ p.agresividad || 'Pendiente' }}
              </v-chip>
            </td>
            <td v-if="!readonly" class="text-center">
              <v-btn icon size="x-small" color="error" variant="text" @click="eliminarPunto(index)">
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
        <v-icon icon="mdi-comment-text-outline" class="mr-1" size="18" /> 3. Observaciones Generales
      </div>
      <v-textarea
        v-model="model.observaciones"
        rows="2"
        density="compact"
        variant="outlined"
        placeholder="Ingrese observaciones sobre el suelo, humedad superficial, interferencias o condiciones climáticas..."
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
  name: 'ProtocoloResistividadEnap',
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
      opcionesDiametro: ['8 pulg', '10 pulg', '12 pulg', 'Otro'],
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
        diametroOleoducto: '8"',
        correlativo: '',
        condiciones: {
          procedimiento: 'TRE-GOP-PRO-007',
          equipo: 'Megabras - MTD20KWe',
          certCalibracion: '',
          metodoMedicion: 'Wenner',
          unidadBase: '20 ohm'
        },
        puntos: [],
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
            puntos: Array.isArray(val.puntos) ? [...val.puntos] : []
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
    agregarPunto() {
      const num = this.model.puntos.length + 1;
      this.model.puntos.push({
        nombre: `Punto ${num}`,
        pk: '',
        espaciamiento: 'a 1 metro',
        resistencia: 0,
        resistividad: 0,
        agresividad: 'Nulo'
      });
    },
    eliminarPunto(index) {
      this.model.puntos.splice(index, 1);
    },
    calcularResistividad(p) {
      // Fórmula de Wenner: rho = 2 * pi * a * R
      let a = 1.0;
      if (p.espaciamiento === 'a 2 metros') a = 2.0;
      if (p.espaciamiento === 'a 4 metros') a = 4.0;
      const r = Number(p.resistencia) || 0;
      const rho = 2 * Math.PI * a * r;
      p.resistividad = rho;

      if (rho < 10) {
        p.agresividad = 'Severo';
      } else if (rho >= 10 && rho < 100) {
        p.agresividad = 'Discreto';
      } else if (rho >= 100 && rho <= 1000) {
        p.agresividad = 'Escaso';
      } else {
        p.agresividad = 'Nulo';
      }
    },
    getColorAgresividad(agr) {
      if (agr === 'Severo') return 'error';
      if (agr === 'Discreto') return 'warning';
      if (agr === 'Escaso') return 'info';
      if (agr === 'Nulo') return 'success';
      return 'grey';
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
