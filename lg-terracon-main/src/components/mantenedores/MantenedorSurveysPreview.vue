<template>
  <div class="pa-2">
    <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
      <div class="d-flex align-center flex-wrap ga-2">
        <v-select
          v-model="filtroArea"
          :items="areasOpciones"
          label="Área"
          density="compact"
          variant="outlined"
          hide-details
          clearable
          style="width: 190px;"
        />
        <v-select
          v-model="filtroEstado"
          :items="estadosOpciones"
          item-title="label"
          item-value="value"
          label="Estado"
          density="compact"
          variant="outlined"
          hide-details
          style="width: 150px;"
        />
        <v-chip size="small" color="blue-darken-3" variant="tonal" class="font-weight-bold">
          {{ templatesFiltrados.length }} formularios
        </v-chip>
      </div>

      <v-btn
        size="small"
        variant="tonal"
        prepend-icon="mdi-refresh"
        :loading="loading"
        @click="cargar"
      >
        Recargar
      </v-btn>
    </div>

    <v-table density="compact" fixed-header height="600px" class="text-caption">
      <thead>
        <tr>
          <th style="width: 65px;">ID</th>
          <th>Código</th>
          <th>Formulario / Template</th>
          <th>Área / Familia</th>
          <th>Flujo</th>
          <th>Tipo</th>
          <th>Estado</th>
          <th class="text-right">Tri-Vista</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="loading">
          <td colspan="8" class="text-center py-8">
            <v-progress-circular indeterminate color="primary" />
          </td>
        </tr>
        <tr v-else-if="!templatesFiltrados.length">
          <td colspan="8" class="text-center py-8 text-medium-emphasis">
            No se encontraron templates para el filtro seleccionado.
          </td>
        </tr>
        <tr v-for="t in templatesFiltrados" :key="t.id_template">
          <td class="font-weight-bold">#{{ t.id_template }}</td>
          <td>{{ t.codi_template_srv || '—' }}</td>
          <td>
            <div class="font-weight-medium">{{ t.name_template_srv }}</div>
            <div class="text-medium-emphasis">{{ t.total_segmentos }} segmentos</div>
          </td>
          <td>
            <div>{{ t.name_area }}</div>
            <div class="text-medium-emphasis">{{ t.name_tipo_srv }}</div>
          </td>
          <td>{{ t.flow_tmpl_name }}</td>
          <td>
            <v-chip size="x-small" :color="t.is_custom ? 'amber-darken-3' : 'blue-darken-2'" variant="tonal">
              {{ t.is_custom ? 'Custom' : 'Dinámico' }}
            </v-chip>
          </td>
          <td>
            <v-chip size="x-small" :color="t.estado === 'A' ? 'success' : 'grey'" variant="flat">
              {{ t.estado === 'A' ? 'Activo' : (t.estado || 'Inactivo') }}
            </v-chip>
          </td>
          <td class="text-right">
            <v-btn
              size="x-small"
              color="blue-darken-3"
              variant="flat"
              prepend-icon="mdi-cellphone-link"
              class="text-none font-weight-bold"
              @click="abrirTriVista(t)"
            >
              Móvil · Web · PDF
            </v-btn>
          </td>
        </tr>
      </tbody>
    </v-table>

    <VisorTriVistaSurvey
      v-model="dialogOpen"
      :id-template="templateActivo?.id_template"
      :pdf-url-override="templateActivo?.ultimo_pdf_url || ''"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import apiAxios from '@/services/api'
import VisorTriVistaSurvey from './VisorTriVistaSurvey.vue'

const props = defineProps({
  search: { type: String, default: '' },
  refreshKey: { type: Number, default: 0 },
})

const loading = ref(false)
const templates = ref([])
const filtroArea = ref(null)
const filtroEstado = ref('A')

const dialogOpen = ref(false)
const templateActivo = ref(null)

const estadosOpciones = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'A', label: 'Activos (A)' },
  { value: 'I', label: 'Inactivos (I)' },
]

const areasOpciones = computed(() =>
  Array.from(new Set(templates.value.map((t) => t.name_area).filter(Boolean))).sort()
)

const templatesFiltrados = computed(() => {
  let list = templates.value
  if (filtroEstado.value && filtroEstado.value !== 'TODOS') {
    list = list.filter((t) => String(t.estado || '').toUpperCase() === filtroEstado.value)
  }
  if (filtroArea.value) {
    list = list.filter((t) => t.name_area === filtroArea.value)
  }
  const q = String(props.search || '').trim().toLowerCase()
  if (q) {
    list = list.filter((t) =>
      [t.name_template_srv, t.codi_template_srv, t.name_area, t.name_tipo_srv, t.flow_tmpl_name, String(t.id_template)]
        .some((v) => String(v || '').toLowerCase().includes(q))
    )
  }
  return list
})

async function cargar() {
  loading.value = true
  try {
    const { data } = await apiAxios.get('/templates/catalogo-trivista')
    templates.value = Array.isArray(data?.templates) ? data.templates : []
  } catch (err) {
    console.error('Error cargando catálogo Tri-Vista:', err)
  } finally {
    loading.value = false
  }
}

function abrirTriVista(t) {
  templateActivo.value = t
  dialogOpen.value = true
}

watch(() => props.refreshKey, cargar)
onMounted(cargar)
</script>
