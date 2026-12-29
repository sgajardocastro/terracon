<template>
  <div class="pa-2">
    <MarcoNormativoBanner ambito="IRL_CICLO_PERMANENTE_DS44" />

    <!-- KPIs de Ciclo Permanente D.S. N° 44 -->
    <v-row dense class="mb-3">
      <v-col cols="6" md="3">
        <v-card class="pa-3 rounded-xl" border elevation="1">
          <div class="text-caption font-weight-bold text-medium-emphasis text-uppercase">IRL Vigentes</div>
          <div class="text-h5 font-weight-black text-success mt-1">{{ kardex.kpis.vigentes }}</div>
        </v-card>
      </v-col>
      <v-col cols="6" md="3">
        <v-card class="pa-3 rounded-xl" border elevation="1">
          <div class="text-caption font-weight-bold text-medium-emphasis text-uppercase">Por Vencer (&le; 30d)</div>
          <div class="text-h5 font-weight-black text-warning mt-1">{{ kardex.kpis.por_vencer }}</div>
        </v-card>
      </v-col>
      <v-col cols="6" md="3">
        <v-card class="pa-3 rounded-xl" border elevation="1">
          <div class="text-caption font-weight-bold text-medium-emphasis text-uppercase">Requieren Re-instrucción</div>
          <div class="text-h5 font-weight-black text-error mt-1">{{ kardex.kpis.requieren_reinstruccion }}</div>
        </v-card>
      </v-col>
      <v-col cols="6" md="3">
        <v-card class="pa-3 rounded-xl" border elevation="1">
          <div class="text-caption font-weight-bold text-medium-emphasis text-uppercase">Sin IRL / Modalidad Papel</div>
          <div class="text-h5 font-weight-black text-blue-grey mt-1">{{ kardex.kpis.sin_irl_o_papel }}</div>
        </v-card>
      </v-col>
    </v-row>

    <v-tabs v-model="subTab" color="blue-darken-3" class="mb-3">
      <v-tab value="emitir">Emitir / Despachar IRL (6 Gatillos)</v-tab>
      <v-tab value="kardex">Kárdex de Cobertura y Vigencia Permanente</v-tab>
    </v-tabs>

    <v-tabs-window v-model="subTab">
      <!-- SUB-TAB 1: EMITIR / DESPACHAR -->
      <v-tabs-window-item value="emitir">
        <v-card class="pa-5 rounded-xl mb-4" border elevation="1">
          <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-4">
            <div>
              <h3 class="text-h6 font-weight-bold d-flex align-center ga-2">
                <v-icon color="amber-darken-3" icon="mdi-shield-account" />
                Protocolo IRL — D.S. N° 44 &amp; Entrega EPP (Doble Firma FES + TSA)
              </h3>
              <p class="text-body-2 text-medium-emphasis">
                Selecciona el gatillo legal Art. 15 D.S. 44, despacha el enlace único al correo particular del trabajador (Paso 1) y certifica con contrafirma del Prevencionista (Paso 2).
              </p>
            </div>
            <v-chip color="success" variant="tonal" size="small" class="font-weight-bold">
              Ley N° 19.799 • D.S. N° 44 Art. 15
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
            <v-col cols="12" md="4" class="mt-2">
              <v-select
                v-model="form.tipo_gatillo"
                :items="gatillosOpciones"
                item-title="label"
                item-value="value"
                label="Gatillo Legal D.S. 44 Art. 15 *"
                variant="outlined"
                density="compact"
                hide-details
              />
            </v-col>
            <v-col cols="12" md="8" class="mt-2">
              <v-text-field
                v-model="form.detalle_gatillo"
                label="Detalle / Motivo del Gatillo (opcional)"
                placeholder="Ej: Ingreso faena Sonacol, cambio de cargo a Operador o actualización MIPER v2.0"
                variant="outlined"
                density="compact"
                hide-details
              />
            </v-col>
          </v-row>

          <v-alert
            v-if="empleadoSeleccionado?.modalidad_papel"
            type="warning"
            variant="tonal"
            density="compact"
            class="mt-3"
          >
            Este trabajador optó expresamente por <strong>modalidad papel</strong> (Ord. DT 428/2026). Debe recibir su IRL en soporte físico.
          </v-alert>

          <div class="d-flex justify-end ga-2 mt-4">
            <v-btn
              variant="tonal"
              prepend-icon="mdi-lightning-bolt-outline"
              color="blue-darken-3"
              @click="dialogEvento = true"
            >
              Registrar Evento Gatillo
            </v-btn>
            <v-btn
              variant="tonal"
              prepend-icon="mdi-refresh"
              :loading="cargandoLista"
              @click="recargarTodo"
            >
              Actualizar
            </v-btn>
            <v-btn
              color="amber-darken-3"
              variant="elevated"
              prepend-icon="mdi-send-check"
              :loading="enviando"
              :disabled="Boolean(empleadoSeleccionado?.modalidad_papel)"
              @click="iniciarProceso"
            >
              Enviar Protocolo IRL por Correo (Magic Link)
            </v-btn>
          </div>
        </v-card>

        <!-- Bandeja de Seguimiento -->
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
      </v-tabs-window-item>

      <!-- SUB-TAB 2: KÁRDEX PERMANENTE -->
      <v-tabs-window-item value="kardex">
        <v-card class="pa-4 rounded-xl" border elevation="1">
          <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
            <div class="text-subtitle-1 font-weight-bold">
              Kárdex Permanente de Vigencia IRL por Trabajador ({{ kardex.registros.length }})
            </div>
            <v-btn
              size="small"
              variant="tonal"
              prepend-icon="mdi-refresh"
              @click="cargarKardex"
            >
              Actualizar Kárdex
            </v-btn>
          </div>
          <v-table density="compact">
            <thead>
              <tr>
                <th>Trabajador</th>
                <th>Cargo</th>
                <th>Centro de Trabajo / MIPER</th>
                <th>Último Gatillo</th>
                <th>Vencimiento</th>
                <th>Semáforo</th>
                <th class="text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in kardex.registros" :key="r.id_user">
                <td>
                  <div class="font-weight-medium">{{ r.nombre }}</div>
                  <div class="text-caption text-medium-emphasis">{{ r.rut }}</div>
                </td>
                <td>{{ r.cargo }}</td>
                <td>
                  <div>{{ r.nombre_proyecto }}</div>
                  <div class="text-caption text-medium-emphasis">
                    Faena: {{ r.version_miper_proyecto }}
                    <span v-if="r.version_miper_irl"> • IRL: {{ r.version_miper_irl }}</span>
                  </div>
                </td>
                <td class="text-caption">{{ r.tipo_gatillo || '—' }}</td>
                <td class="text-caption">{{ r.fecha_vencimiento || '—' }}</td>
                <td>
                  <v-chip size="x-small" :color="colorSemaforo(r.semaforo_estado)" variant="flat">
                    {{ r.semaforo_estado }}
                  </v-chip>
                </td>
                <td class="text-right">
                  <v-btn
                    v-if="!r.modalidad_papel"
                    size="x-small"
                    variant="tonal"
                    color="amber-darken-3"
                    @click="reinstruirDesdeKardex(r)"
                  >
                    Emitir IRL
                  </v-btn>
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-tabs-window-item>
    </v-tabs-window>

    <!-- Dialog Evento Gatillo D.S. 44 -->
    <v-dialog v-model="dialogEvento" max-width="560">
      <v-card class="rounded-xl">
        <v-card-title class="text-subtitle-1 font-weight-bold">
          Registrar Evento Gatillo D.S. N° 44 (Art. 15)
        </v-card-title>
        <v-card-text>
          <v-select
            v-model="eventoForm.tipo_evento"
            :items="gatillosEventos"
            item-title="label"
            item-value="value"
            label="Tipo de Evento *"
            variant="outlined"
            density="compact"
            class="mb-3"
          />
          <template v-if="eventoForm.tipo_evento === 'ACTUALIZACION_MIPER_ANUAL'">
            <v-autocomplete
              v-model="eventoForm.id_proyecto"
              :items="catalogo.proyectos"
              item-title="nombre_proyecto"
              item-value="id_proyecto"
              label="Proyecto / Faena *"
              variant="outlined"
              density="compact"
              class="mb-3"
            />
            <v-text-field
              v-model="eventoForm.nueva_version_miper"
              label="Nueva Versión MIPER (ej. v2.0) *"
              variant="outlined"
              density="compact"
              class="mb-3"
            />
          </template>
          <template v-else>
            <v-autocomplete
              v-model="eventoForm.id_user_trabajador"
              :items="empleadosConLabel"
              item-title="label"
              item-value="id_user"
              label="Trabajador Afectado *"
              variant="outlined"
              density="compact"
              class="mb-3"
            />
            <v-autocomplete
              v-if="eventoForm.tipo_evento === 'MOVILIZACION_CENTRO_TRABAJO'"
              v-model="eventoForm.nuevo_id_proyecto"
              :items="catalogo.proyectos"
              item-title="nombre_proyecto"
              item-value="id_proyecto"
              label="Nuevo Centro de Trabajo / Faena"
              variant="outlined"
              density="compact"
              class="mb-3"
            />
            <v-text-field
              v-if="eventoForm.tipo_evento === 'CAMBIO_CARGO'"
              v-model="eventoForm.nuevo_cargo"
              label="Nuevo Cargo"
              variant="outlined"
              density="compact"
              class="mb-3"
            />
          </template>
          <v-textarea
            v-model="eventoForm.motivo"
            label="Detalle / Justificación"
            rows="2"
            variant="outlined"
            density="compact"
          />
        </v-card-text>
        <v-card-actions class="justify-end pa-4 pt-0">
          <v-btn variant="text" @click="dialogEvento = false">Cancelar</v-btn>
          <v-btn color="blue-darken-3" variant="elevated" :loading="guardandoEvento" @click="ejecutarEventoGatillo">
            Aplicar Gatillo
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snack.open" :color="snack.color" timeout="4000">
      {{ snack.text }}
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import apiAxios from '@/services/api'
import { useUserDetailStore } from '@/stores/userDetail'
import MarcoNormativoBanner from '@/components/dt428/MarcoNormativoBanner.vue'

const props = defineProps({
  proyectoId: { type: [Number, String], default: null }
})

const userDetailStore = useUserDetailStore()

const subTab = ref('emitir')
const cargandoLista = ref(false)
const enviando = ref(false)
const busqueda = ref('')
const dialogEvento = ref(false)
const guardandoEvento = ref(false)

const gatillosOpciones = [
  { value: 'INGRESO_INICIAL', label: '1. Ingreso Inicial del Trabajador' },
  { value: 'MOVILIZACION_CENTRO_TRABAJO', label: '2. Movilización a Nuevo Centro de Trabajo / Faena' },
  { value: 'CAMBIO_CARGO', label: '3. Cambio de Cargo o Función' },
  { value: 'ANEXO_NUEVA_TAREA_EQUIPO_QUIMICO', label: '4. Nueva Tarea, Equipo o Sustancia Química' },
  { value: 'ACTUALIZACION_MIPER_ANUAL', label: '5. Actualización MIPER Anual / Extraordinaria' },
  { value: 'REINSTRUCCION_POST_INCIDENTE', label: '6. Re-instrucción Post-Incidente / Accidente' },
]

const gatillosEventos = gatillosOpciones.slice(1)

const catalogo = reactive({
  templates_irl: [],
  proyectos: [],
  empleados: [],
  prevencionistas: []
})

const procesos = ref([])
const kardex = reactive({
  kpis: { total: 0, vigentes: 0, por_vencer: 0, requieren_reinstruccion: 0, pendientes_firma: 0, sin_irl_o_papel: 0 },
  registros: []
})

const form = reactive({
  id_proyecto: null,
  id_template_irl: null,
  id_user_empleado: null,
  id_user_prevencionista: null,
  tipo_gatillo: 'INGRESO_INICIAL',
  detalle_gatillo: '',
})

const eventoForm = reactive({
  tipo_evento: 'ACTUALIZACION_MIPER_ANUAL',
  id_proyecto: null,
  id_user_trabajador: null,
  nuevo_id_proyecto: null,
  nuevo_cargo: '',
  nueva_version_miper: 'v2.0',
  motivo: '',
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
    label: `${u.nombre} (${u.rut || 'S/R'}) — ${u.email_particular || u.email || 'Sin email'}${u.modalidad_papel ? ' [PAPEL]' : ''}`
  }))
)

const empleadoSeleccionado = computed(() =>
  catalogo.empleados.find((u) => Number(u.id_user) === Number(form.id_user_empleado)) || null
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

function colorSemaforo(est) {
  if (est === 'VIGENTE') return 'success'
  if (est === 'POR_VENCER' || est?.startsWith('PENDIENTE')) return 'warning'
  if (est === 'REQUIERE_REINSTRUCCION' || est === 'VENCIDO') return 'error'
  return 'blue-grey'
}

async function cargarCatalogo() {
  try {
    const { data } = await apiAxios.get('/irl/catalogo')
    catalogo.templates_irl = Array.isArray(data?.templates_irl) ? data.templates_irl : []
    catalogo.proyectos = Array.isArray(data?.proyectos) ? data.proyectos : []
    catalogo.empleados = Array.isArray(data?.empleados) ? data.empleados : []
    catalogo.prevencionistas = Array.isArray(data?.prevencionistas) ? data.prevencionistas : []

    if (!form.id_proyecto && (props.proyectoId || catalogo.proyectos[0]?.id_proyecto)) {
      form.id_proyecto = Number(props.proyectoId || catalogo.proyectos[0].id_proyecto)
      eventoForm.id_proyecto = form.id_proyecto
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

async function cargarKardex() {
  try {
    const q = props.proyectoId ? `?id_proyecto=${props.proyectoId}` : ''
    const { data } = await apiAxios.get(`/irl/kardex-cobertura${q}`)
    kardex.kpis = data?.kpis || kardex.kpis
    kardex.registros = Array.isArray(data?.registros) ? data.registros : []
  } catch (e) {
    console.error('Error cargando kárdex IRL:', e)
  }
}

async function recargarTodo() {
  await Promise.all([cargarProcesos(), cargarKardex()])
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
      id_user_prevencionista: form.id_user_prevencionista,
      tipo_gatillo: form.tipo_gatillo,
      detalle_gatillo: form.detalle_gatillo,
    })
    await recargarTodo()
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

function reinstruirDesdeKardex(r) {
  form.id_user_empleado = r.id_user
  if (r.id_proyecto) form.id_proyecto = Number(r.id_proyecto)
  form.tipo_gatillo = r.semaforo_estado === 'REQUIERE_REINSTRUCCION' ? 'ACTUALIZACION_MIPER_ANUAL' : 'INGRESO_INICIAL'
  subTab.value = 'emitir'
}

async function ejecutarEventoGatillo() {
  guardandoEvento.value = true
  try {
    await apiAxios.post('/irl/evento-gatillo', { ...eventoForm })
    dialogEvento.value = false
    notify('Evento gatillo aplicado. Kárdex IRL actualizado.')
    await cargarKardex()
  } catch (e) {
    notify(e?.response?.data?.error || 'Error aplicando evento gatillo', 'error')
  } finally {
    guardandoEvento.value = false
  }
}

async function copiarEnlace(url, msg) {
  try {
    await navigator.clipboard.writeText(url)
    notify(msg || 'Enlace copiado al portapapeles.')
  } catch {
    notify(`Enlace listo: ${url}`, 'info')
  }
}

watch(() => props.proyectoId, (nv) => {
  if (nv) form.id_proyecto = Number(nv)
  recargarTodo()
})

onMounted(async () => {
  await cargarCatalogo()
  await recargarTodo()
})
</script>
