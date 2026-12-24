<template>
  <div class="pa-2">
    <v-row dense>
      <!-- Tarjeta de Despacho IRL DS 44 -->
      <v-col cols="12">
        <v-card class="pa-5 rounded-xl mb-4" border elevation="1">
          <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-4">
            <div>
              <h3 class="text-h6 font-weight-bold d-flex align-center ga-2">
                <v-icon color="amber-darken-3" icon="mdi-shield-account" />
                Protocolo IRL — D.S. N° 44 &amp; Entrega EPP (Doble Firma FES + TSA)
              </h3>
              <p class="text-body-2 text-medium-emphasis">
                Envía el enlace único de revisión y firma electrónica al correo del trabajador (Paso 1) y certifica con contrafirma del Prevencionista (Paso 2).
              </p>
            </div>
            <v-chip color="success" variant="tonal" size="small" class="font-weight-bold">
              Ley N° 19.799 • D.S. N° 44 DT
            </v-chip>
          </div>

          <v-row dense>
            <v-col cols="12" md="3">
              <v-autocomplete
                v-model="form.id_proyecto"
                :items="catalogo.proyectos"
                item-title="nombre_proyecto"
                item-value="id_proyecto"
                label="Proyecto / Faena *"
                variant="outlined"
                density="compact"
                hide-details
              />
            </v-col>
            <v-col cols="12" md="3">
              <v-autocomplete
                v-model="form.id_template_irl"
                :items="catalogo.templates_irl"
                item-title="name_template_srv"
                item-value="id_template"
                label="Protocolo IRL por Cargo / EPP *"
                variant="outlined"
                density="compact"
                hide-details
              />
            </v-col>
            <v-col cols="12" md="3">
              <v-autocomplete
                v-model="form.id_user_empleado"
                :items="empleadosConLabel"
                item-title="label"
                item-value="id_user"
                label="Trabajador Convocado *"
                variant="outlined"
                density="compact"
                hide-details
              />
            </v-col>
            <v-col cols="12" md="3">
              <v-autocomplete
                v-model="form.id_user_prevencionista"
                :items="prevencionistasConLabel"
                item-title="label"
                item-value="id_user"
                label="Prevencionista Certificador *"
                variant="outlined"
                density="compact"
                hide-details
              />
            </v-col>
          </v-row>

          <div class="d-flex justify-end ga-2 mt-4">
            <v-btn
              variant="tonal"
              prepend-icon="mdi-refresh"
              :loading="cargandoLista"
              @click="cargarProcesos"
            >
              Actualizar Bandeja
            </v-btn>
            <v-btn
              color="amber-darken-3"
              variant="elevated"
              prepend-icon="mdi-send-check"
              :loading="enviando"
              @click="iniciarProceso"
            >
              Enviar Protocolo IRL por Correo (Magic Link)
            </v-btn>
          </div>
        </v-card>
      </v-col>

      <!-- Tabla de Seguimiento Doble Firma -->
      <v-col cols="12">
        <v-card class="pa-4 rounded-xl" border elevation="1">
          <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
            <div class="text-subtitle-1 font-weight-bold">
              Bandeja de Trazabilidad IRL — D.S. N° 44 ({{ procesosFiltrados.length }})
            </div>
            <v-text-field
              v-model="busqueda"
              prepend-inner-icon="mdi-magnify"
              label="Filtrar por trabajador, RUT o protocolo..."
              variant="outlined"
              density="compact"
              hide-details
              clearable
              style="max-width: 340px;"
            />
          </div>

          <v-table density="comfortable">
            <thead>
              <tr>
                <th>ID</th>
                <th>Protocolo / Proyecto</th>
                <th>Trabajador (Firma 1)</th>
                <th>Prevencionista (Firma 2)</th>
                <th>Estado Global</th>
                <th class="text-right">Enlaces &amp; PDF Oficial</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!procesosFiltrados.length">
                <td colspan="6" class="text-center py-6 text-medium-emphasis">
                  No hay procesos IRL D.S. N° 44 registrados aún para el filtro seleccionado.
                </td>
              </tr>
              <tr v-for="p in procesosFiltrados" :key="p.id_survey">
                <td class="font-weight-bold">#{{ p.id_survey }}</td>
                <td>
                  <div class="font-weight-medium">{{ p.name_template_srv }}</div>
                  <div class="text-caption text-medium-emphasis">{{ p.nombre_proyecto || 'Terracon' }}</div>
                </td>
                <td>
                  <div class="font-weight-medium">{{ p.nombre_empleado }}</div>
                  <div class="text-caption text-medium-emphasis">{{ p.rut_empleado || 'S/R' }}</div>
                  <v-chip
                    size="x-small"
                    :color="p.estado_paso_1 === 'APROBADO' ? 'success' : 'warning'"
                    class="mt-1"
                  >
                    {{ p.estado_paso_1 === 'APROBADO' ? 'Firmado Trabajador' : 'Pendiente Firma 1' }}
                  </v-chip>
                </td>
                <td>
                  <div class="font-weight-medium">{{ p.nombre_prevencionista || 'Sin asignar' }}</div>
                  <v-chip
                    size="x-small"
                    :color="p.estado_paso_2 === 'APROBADO' ? 'success' : (p.estado_paso_1 === 'APROBADO' ? 'amber-darken-3' : 'grey')"
                    class="mt-1"
                  >
                    {{ p.estado_paso_2 === 'APROBADO' ? 'Certificado HSEC' : (p.estado_paso_1 === 'APROBADO' ? 'Listo para Certificar' : 'En Espera') }}
                  </v-chip>
                </td>
                <td>
                  <v-chip
                    :color="p.estado_srv === 'APROBADO' ? 'success' : (p.estado_srv === 'RECHAZADO' ? 'error' : 'info')"
                    size="small"
                    variant="flat"
                  >
                    {{ p.estado_srv }}
                  </v-chip>
                </td>
                <td class="text-right">
                  <div class="d-inline-flex ga-1 align-center">
                    <v-btn
                      v-if="p.estado_paso_1 !== 'APROBADO' && p.enlace_empleado"
                      size="x-small"
                      variant="tonal"
                      color="primary"
                      prepend-icon="mdi-link-variant"
                      @click="copiarEnlace(p.enlace_empleado, 'Enlace del trabajador copiado')"
                    >
                      Link Trabajador
                    </v-btn>
                    <v-btn
                      v-if="p.estado_paso_1 === 'APROBADO' && p.estado_paso_2 !== 'APROBADO' && p.enlace_prevencionista"
                      size="x-small"
                      variant="elevated"
                      color="amber-darken-3"
                      prepend-icon="mdi-stamper"
                      :href="p.enlace_prevencionista"
                      target="_blank"
                    >
                      Certificar (Firma 2)
                    </v-btn>
                    <v-btn
                      v-if="p.pdf_url"
                      size="x-small"
                      variant="tonal"
                      color="success"
                      prepend-icon="mdi-file-pdf-box"
                      :href="p.pdf_url"
                      target="_blank"
                    >
                      PDF
                    </v-btn>
                  </div>
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-col>
    </v-row>

    <v-snackbar v-model="snack.open" :color="snack.color" timeout="3500">
      {{ snack.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import apiAxios from '@/services/api'
import { useUserDetailStore } from '@/stores/userDetail'

const props = defineProps({
  proyectoId: { type: [Number, String], default: null }
})

const userDetailStore = useUserDetailStore()

const cargandoLista = ref(false)
const enviando = ref(false)
const busqueda = ref('')

const catalogo = reactive({
  templates_irl: [],
  proyectos: [],
  empleados: [],
  prevencionistas: []
})

const procesos = ref([])

const form = reactive({
  id_proyecto: null,
  id_template_irl: null,
  id_user_empleado: null,
  id_user_prevencionista: null
})

const snack = reactive({ open: false, text: '', color: 'success' })

function notify(text, color = 'success') {
  snack.text = text
  snack.color = color
  snack.open = true
}

const empleadosConLabel = computed(() =>
  catalogo.empleados.map((u) => ({
    ...u,
    label: `${u.nombre} (${u.rut || 'S/R'}) — ${u.email || 'Sin email'}`
  }))
)

const prevencionistasConLabel = computed(() =>
  catalogo.prevencionistas.map((u) => ({
    ...u,
    label: `${u.nombre} (${u.rut || 'S/R'}) — ${u.cargo}`
  }))
)

const procesosFiltrados = computed(() => {
  const q = String(busqueda.value || '').trim().toLowerCase()
  if (!q) return procesos.value
  return procesos.value.filter((p) =>
    [p.name_template_srv, p.nombre_empleado, p.rut_empleado, p.nombre_prevencionista, p.nombre_proyecto, String(p.id_survey)]
      .some((v) => String(v || '').toLowerCase().includes(q))
  )
})

async function cargarCatalogo() {
  try {
    const { data } = await apiAxios.get('/irl/catalogo')
    catalogo.templates_irl = Array.isArray(data?.templates_irl) ? data.templates_irl : []
    catalogo.proyectos = Array.isArray(data?.proyectos) ? data.proyectos : []
    catalogo.empleados = Array.isArray(data?.empleados) ? data.empleados : []
    catalogo.prevencionistas = Array.isArray(data?.prevencionistas) ? data.prevencionistas : []

    if (!form.id_proyecto && (props.proyectoId || catalogo.proyectos[0]?.id_proyecto)) {
      form.id_proyecto = Number(props.proyectoId || catalogo.proyectos[0].id_proyecto)
    }
    if (!form.id_template_irl && catalogo.templates_irl[0]?.id_template) {
      form.id_template_irl = catalogo.templates_irl[0].id_template
    }
    const loggedUserId = Number(userDetailStore.userDetail?.id_user || 0)
    if (!form.id_user_prevencionista) {
      const hit = catalogo.prevencionistas.find((u) => Number(u.id_user) === loggedUserId)
      form.id_user_prevencionista = hit?.id_user || catalogo.prevencionistas[0]?.id_user || null
    }
  } catch (e) {
    console.error('Error cargando catálogo IRL:', e)
  }
}

async function cargarProcesos() {
  cargandoLista.value = true
  try {
    const q = props.proyectoId ? `?id_proyecto=${props.proyectoId}` : ''
    const { data } = await apiAxios.get(`/irl/procesos${q}`)
    procesos.value = Array.isArray(data?.procesos) ? data.procesos : []
  } catch (e) {
    console.error('Error cargando procesos IRL:', e)
  } finally {
    cargandoLista.value = false
  }
}

async function iniciarProceso() {
  if (!form.id_proyecto || !form.id_template_irl || !form.id_user_empleado || !form.id_user_prevencionista) {
    notify('Completa Proyecto, Protocolo IRL, Trabajador y Prevencionista.', 'error')
    return
  }
  enviando.value = true
  try {
    const pry = catalogo.proyectos.find((p) => Number(p.id_proyecto) === Number(form.id_proyecto))
    const { data } = await apiAxios.post('/irl/iniciar', {
      id_proyecto: form.id_proyecto,
      id_empresa_cliente: pry?.id_empresa_cliente || 2,
      id_template_irl: form.id_template_irl,
      id_user_empleado: form.id_user_empleado,
      id_user_prevencionista: form.id_user_prevencionista
    })
    await cargarProcesos()
    notify(
      data?.correo_enviado
        ? `Protocolo IRL #${data.id_survey} creado y enviado por correo.`
        : `Protocolo IRL #${data.id_survey} creado (copia el Magic Link desde la tabla).`
    )
  } catch (e) {
    notify(e?.response?.data?.error || e.message || 'Error al iniciar protocolo IRL', 'error')
  } finally {
    enviando.value = false
  }
}

async function copiarEnlace(url, msg) {
  try {
    await navigator.clipboard.writeText(url)
    notify(msg || 'Enlace copiado al portapapeles.')
  } catch (_) {
    window.prompt('Copia el enlace:', url)
  }
}

watch(() => props.proyectoId, (nv) => {
  if (nv) form.id_proyecto = Number(nv)
  cargarProcesos()
})

onMounted(async () => {
  await Promise.all([cargarCatalogo(), cargarProcesos()])
})
</script>
