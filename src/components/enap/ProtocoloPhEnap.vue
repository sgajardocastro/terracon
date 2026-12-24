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
            MEDICIÓN DE PH
          </h2>
          <div class="text-caption text-grey-darken-2 font-weight-medium">
            "Servicio de mantenimiento mayor del oleoducto Hualpén - San Fernando de la dirección de almacenamiento y oleoductos de Enap refinerías S. A."
          </div>
        </v-col>
        <v-col cols="12" md="3" class="text-center text-md-right">
          <div class="text-subtitle-2 font-weight-bold text-blue-grey-darken-3">ENAP REFINERÍAS</div>
          <div class="text-caption text-grey-darken-1">Código: <strong>TPI-OTC-PRT-ENA02-10</strong></div>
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
            v-model.number="model.totalMuestras"
            type="number"
            label="Total Muestras Analizadas *"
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
            placeholder="Ej: PH-001"
            density="compact"
            variant="outlined"
            hide-details
            :readonly="readonly"
          />
        </v-col>
      </v-row>
    </v-card>

    <!-- 3. METODOLOGÍA MEDICIÓN DE PH (CHECKLIST 1.1 A 1.11) -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="section-title text-subtitle-2 font-weight-bold mb-2 color-primary">
        <v-icon icon="mdi-clipboard-check-outline" class="mr-1" size="18" /> 1. Metodología Medición de pH (Checklist Operativo)
      </div>
      <v-table density="compact" class="tabla-enap border">
        <thead>
          <tr>
            <th class="font-weight-bold" style="width: 50px;">Item</th>
            <th class="font-weight-bold">Descripción de la Actividad</th>
            <th class="text-center font-weight-bold" style="width: 120px;">Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in pasosMetodologia" :key="idx">
            <td class="font-weight-bold text-center">1.{{ idx + 1 }}</td>
            <td>{{ item.texto }}</td>
            <td class="text-center">
              <v-btn-toggle
                v-model="model.metodologia['paso_' + (idx + 1)]"
                density="compact"
                color="primary"
                mandatory
                :disabled="readonly"
              >
                <v-btn size="x-small" value="Cumple">Cumple</v-btn>
                <v-btn size="x-small" value="No Aplica">N/A</v-btn>
              </v-btn-toggle>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- 4. TABLA DE MEDICIÓN DE PH POR PUNTO -->
    <v-card variant="outlined" class="mb-4 pa-3 section-card">
      <div class="d-flex justify-space-between align-center mb-2">
        <div class="section-title text-subtitle-2 font-weight-bold color-primary">
          <v-icon icon="mdi-flask-outline" class="mr-1" size="18" /> 2. Medición de pH (Grado de Acidez del Suelo)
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
        <strong>Escala Oficial ENAP de Acidez:</strong>
        [0 - 6 = <span class="text-error font-weight-bold">Ácido</span>] |
        [7 = <span class="text-success font-weight-bold">Neutro</span>] |
        [8 - 14 = <span class="text-info font-weight-bold">Básico / Alcalino</span>]
      </v-alert>

      <v-table density="compact" class="tabla-enap border">
        <thead>
          <tr>
            <th class="text-center font-weight-bold" style="width: 50px;">Item</th>
            <th class="text-center font-weight-bold" style="width: 100px;">PK</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Distancia [m]</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Lat. Derecho</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Lat. Izquierdo</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Fondo Zanja</th>
            <th class="text-center font-weight-bold" style="width: 100px;">Promedio pH</th>
            <th class="text-center font-weight-bold" style="width: 120px;">Clasificación</th>
            <th v-if="!readonly" class="text-center" style="width: 50px;">Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!model.muestras || model.muestras.length === 0">
            <td :colspan="readonly ? 8 : 9" class="text-center py-4 text-grey">
              No hay muestras registradas. Presiona "Agregar Punto".
            </td>
          </tr>
          <tr v-for="(m, index) in model.muestras" :key="index">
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
                v-model.number="m.latDerecho"
                type="number"
                step="0.1"
                min="0"
                max="14"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPh(m)"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="m.latIzquierdo"
                type="number"
                step="0.1"
                min="0"
                max="14"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPh(m)"
              />
            </td>
            <td>
              <v-text-field
                v-model.number="m.superficie"
                type="number"
                step="0.1"
                min="0"
                max="14"
                density="compact"
                variant="plain"
                hide-details
                :readonly="readonly"
                @input="calcularPh(m)"
              />
            </td>
            <td class="text-center font-weight-bold">
              {{ m.promedio ? m.promedio.toFixed(1) : '-' }}
            </td>
            <td class="text-center">
              <v-chip
                size="x-small"
                :color="getColorAcidez(m.clasificacion)"
                variant="flat"
                class="font-weight-bold"
              >
                {{ m.clasificacion || 'Pendiente' }}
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
        placeholder="Ingrese observaciones sobre el tipo de suelo, presencia de humedad o sales..."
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
  name: 'ProtocoloPhEnap',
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
      pasosMetodologia: [
        { texto: 'Tomar una muestra de tierra lateral izquierdo' },
        { texto: 'Tomar una muestra de tierra lateral derecho' },
        { texto: 'Tomar una muestra de tierra superficie inferior de zanja' },
        { texto: 'Colocar cada muestra en vaso precipitado independiente' },
        { texto: 'Añadir agua desmineralizada a cada vaso precipitado' },
        { texto: 'Mezclar hasta generar una pasta homogénea en cada vaso' },
        { texto: 'Comprobar que no quedan terrones en la pasta' },
        { texto: 'Sumergir tira de medición pH' },
        { texto: 'Lavar con agua desmineralizada zona sumergida' },
        { texto: 'Secar tira de medición al aire' },
        { texto: 'Realizar medición contra patrón de color' }
      ],
      model: {
        faena: '',
        supervisor: 'Nicolás Gándara Briceño',
        fechaInspeccion: new Date().toISOString().split('T')[0],
        kmRefEnap: '',
        totalMuestras: 3,
        correlativo: '',
        metodologia: {
          paso_1: 'Cumple',
          paso_2: 'Cumple',
          paso_3: 'Cumple',
          paso_4: 'Cumple',
          paso_5: 'Cumple',
          paso_6: 'Cumple',
          paso_7: 'Cumple',
          paso_8: 'Cumple',
          paso_9: 'Cumple',
          paso_10: 'Cumple',
          paso_11: 'Cumple'
        },
        muestras: [],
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
            metodologia: { ...this.model.metodologia, ...(val.metodologia || {}) },
            muestras: Array.isArray(val.muestras) ? [...val.muestras] : []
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
      const idx = this.model.muestras.length;
      const dist = idx * 50;
      this.model.muestras.push({
        pk: `PK ${dist}`,
        distancia: dist,
        latDerecho: 7.0,
        latIzquierdo: 7.0,
        superficie: 7.0,
        promedio: 7.0,
        clasificacion: 'Neutro (7)'
      });
      this.model.totalMuestras = this.model.muestras.length * 3;
    },
    eliminarMedicion(index) {
      this.model.muestras.splice(index, 1);
      this.model.totalMuestras = this.model.muestras.length * 3;
    },
    calcularPh(m) {
      const vals = [Number(m.latDerecho) || 0, Number(m.latIzquierdo) || 0, Number(m.superficie) || 0];
      const prom = vals.reduce((a, b) => a + b, 0) / 3;
      m.promedio = prom;

      if (prom < 6.8) {
        m.clasificacion = 'Ácido (0-6)';
      } else if (prom >= 6.8 && prom <= 7.4) {
        m.clasificacion = 'Neutro (7)';
      } else {
        m.clasificacion = 'Básico (8-14)';
      }
    },
    getColorAcidez(clas) {
      if (clas && clas.includes('Ácido')) return 'error';
      if (clas && clas.includes('Neutro')) return 'success';
      if (clas && clas.includes('Básico')) return 'info';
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
