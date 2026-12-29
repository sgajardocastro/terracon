<template>
  <DashboardLayout>
    <v-container fluid class="pa-3">
      <MarcoNormativoBanner ambito="MIS_DOCUMENTOS_DT428" />

      <!-- Cabecera y Resumen del Trabajador -->
      <v-card class="pa-4 mb-4 rounded-xl" border elevation="1">
        <div class="d-flex align-center justify-space-between flex-wrap ga-3">
          <div>
            <h2 class="text-h6 font-weight-bold d-flex align-center ga-2 text-blue-darken-4">
              <v-icon color="blue-darken-3">mdi-folder-lock-outline</v-icon>
              Mis Documentos Laborales y SST (Ord. DT N° 428/2026)
            </h2>
            <div class="text-caption text-medium-emphasis mt-1">
              {{ perfil.nombre || 'Trabajador' }} • RUT {{ perfil.rut || 'S/R' }} • {{ perfil.cargo || 'Operaciones' }}
            </div>
          </div>

          <div class="d-flex align-center flex-wrap ga-2">
            <v-chip
              v-if="perfil.modalidad_papel"
              color="warning"
              variant="flat"
              size="small"
              prepend-icon="mdi-file-document-outline"
            >
              Modalidad Papel
            </v-chip>
            <v-chip
              v-else-if="perfil.email_particular"
              color="success"
              variant="tonal"
              size="small"
              prepend-icon="mdi-email-check-outline"
            >
              Correo Particular: {{ perfil.email_particular }}
            </v-chip>
            <v-chip
              v-else
              color="error"
              variant="tonal"
              size="small"
              prepend-icon="mdi-email-alert-outline"
            >
              Sin correo particular DT registrado
            </v-chip>

            <v-btn
              size="small"
              variant="tonal"
              prepend-icon="mdi-refresh"
              :loading="loading"
              @click="cargar"
            >
              Actualizar
            </v-btn>
          </div>
        </div>
      </v-card>

      <!-- Filtros -->
      <v-card class="pa-4 rounded-xl" border elevation="1">
        <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
          <div class="d-flex flex-wrap ga-1">
            <v-chip
              v-for="cat in categorias"
              :key="cat.value"
              :color="categoriaActiva === cat.value ? 'blue-darken-3' : 'grey-darken-1'"
              :variant="categoriaActiva === cat.value ? 'flat' : 'outlined'"
              size="small"
              @click="categoriaActiva = cat.value"
            >
              {{ cat.label }}
            </v-chip>
          </div>
          <v-text-field
            v-model="busqueda"
            prepend-inner-icon="mdi-magnify"
            label="Buscar documento..."
            variant="outlined"
            density="compact"
            hide-details
            clearable
            style="max-width: 280px;"
          />
        </div>

        <v-table density="comfortable">
          <thead>
            <tr>
              <th>Documento</th>
              <th>Categoría</th>
              <th>Proyecto / Faena</th>
              <th>Fecha Firma</th>
              <th>Despacho Correo</th>
              <th>Integridad</th>
              <th class="text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="7" class="text-center py-8">
                <v-progress-circular indeterminate color="primary" />
              </td>
            </tr>
            <tr v-else-if="!documentosFiltrados.length">
              <td colspan="7" class="text-center py-8 text-medium-emphasis">
                No tienes documentos firmados en esta categoría aún.
              </td>
            </tr>
            <tr v-for="doc in documentosFiltrados" :key="`${doc.id_survey}-${doc.id_doc}`">
              <td>
                <div class="font-weight-medium">{{ doc.titulo }}</div>
                <div class="text-caption text-medium-emphasis">
                  Survey #{{ doc.id_survey }} • Doc #{{ doc.id_doc }}
                </div>
              </td>
              <td>
                <v-chip size="x-small" color="blue-grey" variant="tonal" class="font-weight-bold">
                  {{ labelCategoria(doc.categoria) }}
                </v-chip>
              </td>
              <td>{{ doc.proyecto }}</td>
              <td>{{ fmtFecha(doc.fecha_firma) }}</td>
              <td>
                <v-chip
                  v-if="doc.envio_email_particular?.estado_envio === 'ENVIADO'"
                  size="x-small"
                  color="success"
                  variant="tonal"
                  prepend-icon="mdi-check"
                >
                  Enviado
                </v-chip>
                <span v-else class="text-caption text-medium-emphasis">
                  {{ doc.envio_email_particular?.estado_envio || 'En bóveda' }}
                </span>
              </td>
              <td>
                <v-chip
                  size="x-small"
                  :color="doc.sha256_hash ? 'success' : 'grey'"
                  variant="outlined"
                >
                  {{ doc.sha256_hash ? `SHA ${doc.sha256_hash.slice(0, 8)}...` : 'Sin sello' }}
                </v-chip>
              </td>
              <td class="text-right">
                <v-btn
                  size="x-small"
                  color="blue-darken-3"
                  variant="flat"
                  prepend-icon="mdi-eye-outline"
                  @click="abrirDocumento(doc)"
                >
                  Ver PDF &amp; Custodia
                </v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </v-container>

    <PdfCustodiaModal
      v-model="modalOpen"
      :id-doc="docSeleccionado?.id_doc"
      :titulo="docSeleccionado?.titulo"
      :archivo-url="docSeleccionado ? `/mis-documentos/${docSeleccionado.id_doc}/archivo` : ''"
      :trazabilidad-url="docSeleccionado ? `/mis-documentos/${docSeleccionado.id_doc}/trazabilidad` : ''"
    />
  </DashboardLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import DashboardLayout from '../layouts/dashboard.vue'
import apiAxios from '@/services/api'
import MarcoNormativoBanner from '@/components/dt428/MarcoNormativoBanner.vue'
import PdfCustodiaModal from '@/components/dt428/PdfCustodiaModal.vue'

const loading = ref(false)
const perfil = ref({})
const documentos = ref([])
const categoriaActiva = ref('TODOS')
const busqueda = ref('')

const modalOpen = ref(false)
const docSeleccionado = ref(null)

const categorias = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'CONSENTIMIENTO', label: 'Consentimiento DT' },
  { value: 'IRL_DS44', label: 'IRL D.S. 44' },
  { value: 'EPP', label: 'Entrega EPP' },
  { value: 'COLECTIVA', label: 'Charlas y AST' },
  { value: 'PROTOCOLO_SST', label: 'Protocolos SST' },
]

function labelCategoria(cat) {
  return categorias.find((c) => c.value === cat)?.label || cat
}

function fmtFecha(val) {
  if (!val) return '—'
  try { return new Date(val).toLocaleDateString('es-CL') } catch { return String(val) }
}

const documentosFiltrados = computed(() => {
  let list = documentos.value
  if (categoriaActiva.value !== 'TODOS') {
    list = list.filter((d) => d.categoria === categoriaActiva.value)
  }
  const q = String(busqueda.value || '').trim().toLowerCase()
  if (q) {
    list = list.filter((d) =>
      [d.titulo, d.proyecto, d.codigo_documento, String(d.id_survey)].some((v) => String(v || '').toLowerCase().includes(q))
    )
  }
  return list
})

async function cargar() {
  loading.value = true
  try {
    const { data } = await apiAxios.get('/mis-documentos')
    perfil.value = data?.perfil || {}
    documentos.value = Array.isArray(data?.documentos) ? data.documentos : []
  } catch (err) {
    console.error('Error cargando Mis Documentos:', err)
  } finally {
    loading.value = false
  }
}

function abrirDocumento(doc) {
  docSeleccionado.value = doc
  modalOpen.value = true
}

onMounted(cargar)
</script>
