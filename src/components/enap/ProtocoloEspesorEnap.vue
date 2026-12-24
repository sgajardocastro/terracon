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
            MEDICIÓN DE ESPESOR OLEODUCTO
          </h2>
          <div class="text-caption text-grey-darken-2 font-weight-medium">
            "Servicio de mantenimiento mayor del oleoducto Hualpén - San Fernando de la dirección de almacenamiento y oleoductos de Enap refinerías S. A."
          </div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold text-blue-grey-darken-3">ENAP REFINERÍAS</div>
          <div class="text-caption text-grey-darken-1">Código: <strong>TPI-OTC-PRT-ENA02-07</strong></div>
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
            placeholder="Ej: ESP-001"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 3. CONDICIONES TÉCNICAS Y MEDIOAMBIENTALES -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-shield-check-outline" class="mr-1" size="18" /> 1. Condiciones Técnicas y Medio Ambientales
      </div>
      <v-row dense>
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
        <v-col cols="12" sm="4" md="2">
          <v-text-field
            v-model="model.condiciones.sch"
            label="Schedule Cañería"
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
            label="Espesor Nominal [mm]"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="4" md="2">
          <v-text-field
            v-model.number="model.condiciones.minEspesorPermitido"
            type="number"
            step="0.01"
            label="Mín. Permitido [mm] *"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="model.condiciones.tipoCaneria"
            label="Tipo de Cañería"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="model.condiciones.temperaturaServicio"
            label="Temperatura de Servicio"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
        <v-col cols="12" sm="6" md="4">
          <v-text-field
            v-model="model.condiciones.humedadRelativa"
            label="Humedad Relativa Aire"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 4. TABLA MATRICIAL DE MEDICIÓN DE ESPESOR (HORARIO) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="d-flex justify-space-between align-center mb-2">
        <div class="section-title text-subtitle-2 font-weight-bold color-primary">
          <v-icon icon="mdi-clock-outline" class="mr-1" size="18" /> 2. Medición de Espesor (Cuadrantes Horarios)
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
        <strong>Criterio de Aceptación ENAP:</strong> Todo punto con espesor promedio o cuadrante &ge; {{ model.condiciones.minEspesorPermitido }} mm es <span class="text-success font-weight-bold">Aceptado</span>. Si es menor, se clasifica como <span class="text-error font-weight-bold">Rechazado</span>.
      </v-alert>

      <v-table density="compact" class="tabla-enap border">
        <thead>
          <tr>
            <th class="text-center font-weight-bold" style="width: 50px;">Item</th>
            <th class="text-center font-weight-bold" style="width: 100px;">PK</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Distancia [m]</th>
            <th class="text-center font-weight-bold" style="width: 90px;">12:00 hrs</th>
            <th class="text-center font-weight-bold" style="width: 90px;">03:00 hrs</th>
            <th class="text-center font-weight-bold" style="width: 90px;">06:00 hrs</th>
            <th class="text-center font-weight-bold" style="width: 90px;">09:00 hrs</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Promedio [mm]</th>
            <th class="text-center font-weight-bold" style="width: 110px;">Estado</th>
            <th v-if="!readonly" class="text-center" style="width: 50px;">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!model.mediciones || model.mediciones.length === 0">
            <td :colspan="readonly ? 9 : 10" class="text-center py-4 text-grey">
              No hay mediciones registradas. Presiona "Agregar Punto".
            </td>
          </tr>
          <tr v-for="(m, index) in model.mediciones" :key="index">
            <td class="text-center font-weight-bold">{{ index + 1 }}</td>
            <td>
              <v-text-field
                v-model="m.pk"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="m.distancia"
                type="number"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="m.h12"
                type="number"
                step="0.01"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPromedio(m)"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="m.h3"
                type="number"
                step="0.01"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPromedio(m)"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="m.h6"
                type="number"
                step="0.01"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPromedio(m)"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="m.h9"
                type="number"
                step="0.01"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPromedio(m)"
              />
            </td>
            <td class="text-center font-weight-bold">
              {{ m.promedio ? m.promedio.toFixed(2) : '-' }}
            </td>
            <td class="text-center">
              <v-chip
                size="x-small"
                :color="m.estado === 'Aceptado' ? 'success' : 'error'"
                variant="flat"
                class="font-weight-bold"
              >
                {{ m.estado || 'Pendiente' }}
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
        <v-icon icon="mdi-comment-text-outline" class="mr-1" size="18" /> 3. Observaciones
      </div>
      <v-textarea
        v-model="model.observaciones"
        rows="2"
        density="compact"
        variant="outlined"
        placeholder="Ingrese observaciones sobre el estado de la tubería, corrosión localizada, picaduras o acoplante utilizado..."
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
  name: 'ProtocoloEspesorEnap',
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
          equipo: 'Elcometer MTG2',
          certCalibracion: '',
          sch: '20',
          espesorNominal: 6.35,
          tipoCaneria: 'API 5L X42',
          procedimiento: 'TPI-OTC-TPR-ENA02-07',
          minEspesorPermitido: 5.5,
          temperaturaServicio: 'Desde -20 °C hasta 60 °C',
          humedadRelativa: 'Inferior a 90%'
        },
        mediciones: [],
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
            mediciones: Array.isArray(val.mediciones) ? [...val.mediciones] : []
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
      const idx = this.model.mediciones.length;
      const dist = idx * 50;
      this.model.mediciones.push({
        pk: `PK ${dist}`,
        distancia: dist,
        h12: 6.35,
        h3: 6.35,
        h6: 6.35,
        h9: 6.35,
        promedio: 6.35,
        estado: 'Aceptado'
      });
    },
    eliminarPunto(index) {
      this.model.mediciones.splice(index, 1);
    },
    calcularPromedio(m) {
      const vals = [Number(m.h12) || 0, Number(m.h3) || 0, Number(m.h6) || 0, Number(m.h9) || 0];
      const sum = vals.reduce((a, b) => a + b, 0);
      const prom = sum / 4;
      m.promedio = prom;

      const minPerm = Number(this.model.condiciones.minEspesorPermitido) || 5.5;
      if (prom >= minPerm && vals.every(v => v >= minPerm)) {
        m.estado = 'Aceptado';
      } else {
        m.estado = 'Rechazado';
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
