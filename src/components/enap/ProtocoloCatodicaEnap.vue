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
            MEDICIÓN DE POTENCIAL CATÓDICO
          </h2>
          <div class="text-caption text-grey-darken-2 font-weight-medium">
            "Servicio de mantenimiento mayor del oleoducto Hualpén - San Fernando de la dirección de almacenamiento y oleoductos de Enap refinerías S. A."
          </div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold text-blue-grey-darken-3">ENAP REFINERÍAS</div>
          <div class="text-caption text-grey-darken-1">Código: <strong>TPI-OTC-PRT-ENA02-14</strong></div>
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
            v-model="model.fechaPrueba"
            label="Fecha Prueba *"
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
            v-model="model.pkReferencia"
            label="PK Referencia *"
            placeholder="Ej: 147+300"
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
            placeholder="Ej: CAT-001"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 3. CONDICIONES GENERALES Y NORMA -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-battery-charging-high" class="mr-1" size="18" /> 1. Condiciones Generales y Equipamiento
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
            v-model="model.condiciones.electrodoReferencia"
            label="Electrodo Referencia"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.condiciones.equipoMedicion"
            label="Equipo de Medición"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="3">
          <v-text-field
            v-model="model.condiciones.marcaModelo"
            label="Marca / Modelo"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="6">
          <v-text-field
            v-model="model.condiciones.norma"
            label="Norma Aplicable"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="6">
          <v-text-field
            v-model="model.condiciones.refNorma"
            label="Ref. Norma (Párrafo)"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 4. REGISTRO DE VOLTAJE (POTENCIAL POLARIZADO) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="d-flex justify-space-between align-center mb-2">
        <div class="section-title text-subtitle-2 font-weight-bold color-primary">
          <v-icon icon="mdi-chart-line" class="mr-1" size="18" /> 2. Registro de Voltaje / Potencial Polarizado [mV]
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

      <v-alert density="compact" color="info" variant="tonal" class="mb-3 text-caption">
        <strong>Criterio NACE RP0169-2002 (Párr. 6.2.2.1.2):</strong> Potencial polarizado negativo de al menos <strong>850 mV</strong> respecto al electrodo $Cu/CuSO_4$.  
        [&gt; 1200 mV = <span class="text-info font-weight-bold">Sobre protegido</span>] |  
        [850 - 1200 mV = <span class="text-success font-weight-bold">Protegido (Aceptada)</span>] |  
        [500 - 849 mV = <span class="text-warning font-weight-bold">Insuficiente</span>] |  
        [&lt; 500 mV = <span class="text-error font-weight-bold">Desprotegido</span>]
      </v-alert>

      <v-table density="compact" class="tabla-enap border">
        <thead>
          <tr>
            <th class="text-center font-weight-bold" style="width: 50px;">N°</th>
            <th class="text-center font-weight-bold" style="width: 140px;">PK Medición</th>
            <th class="text-center font-weight-bold" style="width: 130px;">Medición [mV]</th>
            <th class="text-center font-weight-bold" style="width: 140px;">Condición</th>
            <th class="text-center font-weight-bold" style="width: 110px;">Estado</th>
            <th class="text-center font-weight-bold">Observación</th>
            <th v-if="!readonly" class="text-center" style="width: 50px;">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!model.voltajes || model.voltajes.length === 0">
            <td :colspan="readonly ? 6 : 7" class="text-center py-4 text-grey">
              No hay lecturas registradas. Presiona "Agregar Punto".
            </td>
          </tr>
          <tr v-for="(v, index) in model.voltajes" :key="index">
            <td class="text-center font-weight-bold">{{ index + 1 }}</td>
            <td>
              <v-text-field
                v-model="v.pk"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="v.medicionMv"
                type="number"
                step="1"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="evaluarPotencial(v)"
              />
            </td>
            <td class="text-center">
              <v-chip
                size="x-small"
                :color="getColorCondicion(v.condicion)"
                variant="flat"
                class="font-weight-bold"
              >
                {{ v.condicion || 'Pendiente' }}
              </v-chip>
            </td>
            <td class="text-center">
              <v-chip
                size="x-small"
                :color="v.estado === 'Aceptada' ? 'success' : 'error'"
                variant="flat"
                class="font-weight-bold"
              >
                {{ v.estado || 'Pendiente' }}
              </v-chip>
            </td>
            <td>
              <v-text-field
                v-model="v.observacion"
                density="compact"
                variant="plain"
                hide-details
                placeholder="Sin novedad"
                :readonly="readonly"
              />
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
        <v-icon icon="mdi-comment-text-outline" class="mr-1" size="18" /> 3. Observaciones Generales
      </div>
      <v-textarea
        v-model="model.observaciones"
        rows="2"
        density="compact"
        variant="outlined"
        placeholder="Ingrese observaciones sobre interferencias de corriente continua, ánodos de sacrificio o lecho de ánodos..."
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
  name: 'ProtocoloCatodicaEnap',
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
        fechaPrueba: new Date().toISOString().split('T')[0],
        kmRefEnap: '',
        pkReferencia: '',
        correlativo: '',
        condiciones: {
          procedimiento: 'TPI-OTC-PRO-ENA02-019',
          electrodoReferencia: 'Cu/CuSO4',
          equipoMedicion: 'Multitester',
          marcaModelo: 'Uni-T / UT89X',
          norma: 'NACE RP0169-2002',
          refNorma: 'Apartado 6.2.2.1.2'
        },
        voltajes: [],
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
            voltajes: Array.isArray(val.voltajes) ? [...val.voltajes] : []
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
      const idx = this.model.voltajes.length + 1;
      this.model.voltajes.push({
        pk: `PK ${idx * 50}`,
        medicionMv: 950,
        condicion: 'Protegido',
        estado: 'Aceptada',
        observacion: 'Cumple criterio polarizado'
      });
    },
    eliminarMedicion(index) {
      this.model.voltajes.splice(index, 1);
    },
    evaluarPotencial(v) {
      const val = Math.abs(Number(v.medicionMv) || 0);
      if (val > 1200) {
        v.condicion = 'Sobre protegido';
        v.estado = 'Aceptada';
      } else if (val >= 850 && val <= 1200) {
        v.condicion = 'Protegido';
        v.estado = 'Aceptada';
      } else if (val >= 500 && val < 850) {
        v.condicion = 'Insuficiente';
        v.estado = 'Rechazada';
      } else {
        v.condicion = 'Desprotegido';
        v.estado = 'Rechazada';
      }
    },
    getColorCondicion(cond) {
      if (cond === 'Protegido') return 'success';
      if (cond === 'Sobre protegido') return 'info';
      if (cond === 'Insuficiente') return 'warning';
      if (cond === 'Desprotegido') return 'error';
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
