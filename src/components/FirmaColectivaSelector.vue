<template>
  <v-card class="pa-4 rounded-xl elevation-2" border>
    <div class="d-flex align-center justify-space-between flex-wrap ga-2 mb-3">
      <div>
        <div class="text-subtitle-1 font-weight-bold d-flex align-center ga-2">
          <v-icon color="amber-darken-3" icon="mdi-account-group-check" />
          Nómina Dinámica &amp; Firma Colectiva DT (Ley 19.799)
        </div>
        <div class="text-caption text-medium-emphasis">
          Convoca trabajadores de Terracon o subcontratistas externos sin requerir PWA instalada.
        </div>
      </div>
      <v-chip
        :color="estadoMonitor.cerrado ? 'success' : (estadoMonitor.total > 0 ? 'amber-darken-2' : 'grey')"
        size="small"
        variant="flat"
        class="font-weight-bold"
      >
        {{ estadoMonitor.cerrado ? 'ACTIVIDAD CERTIFICADA DT' : `${estadoMonitor.firmados}/${estadoMonitor.total} Firmados` }}
      </v-chip>
    </div>

    <!-- Banner PDF Certificado si ya está cerrado -->
    <v-alert
      v-if="estadoMonitor.cerrado && estadoMonitor.pdf_url"
      type="success"
      variant="tonal"
      class="mb-4"
      density="comfortable"
    >
      <div class="d-flex align-center justify-space-between flex-wrap ga-2">
        <div>
          <strong>Actividad Colectiva Cerrada y Sellada con TSA.</strong>
          <div class="text-caption">El documento PDF consolidado incluye todas las firmas FES y código QR auditable.</div>
        </div>
        <v-btn
          color="success"
          variant="elevated"
          size="small"
          prepend-icon="mdi-file-pdf-box"
          :href="estadoMonitor.pdf_url"
          target="_blank"
        >
          Ver PDF Oficial DT
        </v-btn>
      </div>
    </v-alert>

    <!-- Controles de armado de nómina (visibles mientras no esté cerrado) -->
    <div v-if="!estadoMonitor.cerrado">
      <div class="d-flex flex-wrap ga-2 mb-3">
        <v-btn
          size="small"
          color="blue-darken-3"
          variant="elevated"
          prepend-icon="mdi-qrcode"
          :loading="cargandoQr"
          @click="abrirModalQr"
        >
          Mostrar QR en Terreno
        </v-btn>
        <v-btn
          v-if="sugeridosProyecto.length"
          size="small"
          color="primary"
          variant="tonal"
          prepend-icon="mdi-account-multiple-plus"
          @click="cargarSugeridosProyecto"
        >
          Cargar Cuadrilla Proyecto ({{ sugeridosProyecto.length }})
        </v-btn>
        <v-btn
          size="small"
          color="amber-darken-3"
          variant="tonal"
          prepend-icon="mdi-account-plus-outline"
          @click="dialogExterno = true"
        >
          + Agregar Externo / Subcontratista
        </v-btn>
        <v-btn
          size="small"
          variant="text"
          prepend-icon="mdi-refresh"
          :loading="cargandoEstado"
          @click="refrescarEstado"
        >
          Actualizar Firmas
        </v-btn>
      </div>

      <!-- Buscador global en padrón Terracon -->
      <v-autocomplete
        v-model="usuarioSeleccionado"
        :items="catalogoUsuarios"
        :loading="cargandoCatalogo"
        item-title="label_busqueda"
        return-object
        label="Buscar trabajador Terracon por Nombre, RUT o Cargo..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        clearable
        hide-details
        class="mb-3 bg-white"
        @update:model-value="agregarDesdeBuscador"
      />

      <!-- Lista preliminar pendiente de enviar -->
      <div v-if="borradorParticipantes.length" class="mb-4">
        <div class="text-caption font-weight-bold text-uppercase text-medium-emphasis mb-1">
          Nuevos convocados por notificar ({{ borradorParticipantes.length }})
        </div>
        <v-list density="compact" class="rounded-lg border mb-2 py-0">
          <v-list-item
            v-for="(p, idx) in borradorParticipantes"
            :key="'draft-' + idx"
          >
            <v-list-item-title class="text-body-2 font-weight-medium">
              {{ p.nombre }}
              <v-chip v-if="p.es_externo" size="x-small" color="orange-darken-2" class="ml-1">Externo</v-chip>
            </v-list-item-title>
            <v-list-item-subtitle class="text-caption">
              {{ p.rut || 'Sin RUT' }} • {{ p.cargo_empresa }} • {{ p.email || 'Enlace directo en terreno' }}
            </v-list-item-subtitle>
            <template #append>
              <v-btn
                icon="mdi-close"
                size="x-small"
                variant="text"
                color="error"
                @click="borradorParticipantes.splice(idx, 1)"
              />
            </template>
          </v-list-item>
        </v-list>

        <v-btn
          color="amber-darken-3"
          block
          :loading="enviandoNomina"
          prepend-icon="mdi-email-fast-outline"
          @click="despacharEnlacesFirma"
        >
          Guardar y Enviar Enlaces de Firma ({{ borradorParticipantes.length }})
        </v-btn>
      </div>
    </div>

    <!-- Monitor en vivo de participantes convocados -->
    <div v-if="estadoMonitor.participantes.length">
      <div class="d-flex align-center justify-space-between mb-1">
        <span class="text-caption font-weight-bold text-uppercase text-medium-emphasis">
          Monitor de Firmas en Tiempo Real ({{ estadoMonitor.porcentaje }}%)
        </span>
        <span class="text-caption text-medium-emphasis">Actualización automática cada 5s</span>
      </div>

      <v-progress-linear
        :model-value="estadoMonitor.porcentaje"
        color="success"
        height="8"
        rounded
        class="mb-3"
      />

      <v-table density="compact" class="rounded-lg border mb-3">
        <thead>
          <tr>
            <th>Participante</th>
            <th>Estado FES</th>
            <th class="text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in estadoMonitor.participantes" :key="item.id_fes_colectiva">
            <td class="py-2">
              <div class="font-weight-medium text-body-2">{{ item.nombre_participante }}</div>
              <div class="text-caption text-medium-emphasis">
                {{ item.rut_participante || 'S/R' }} • {{ item.cargo_empresa }}
              </div>
            </td>
            <td>
              <v-chip
                :color="item.estado_fes ? 'success' : 'grey-darken-1'"
                size="x-small"
                variant="flat"
              >
                {{ item.estado_fes ? 'FIRMADO' : 'PENDIENTE' }}
              </v-chip>
              <div v-if="item.fecha_fes" class="text-caption text-medium-emphasis mt-1">
                {{ formatearHora(item.fecha_fes) }}
              </div>
            </td>
            <td class="text-right">
              <div class="d-inline-flex ga-1">
                <v-btn
                  v-if="!item.estado_fes && item.enlace_firma"
                  icon="mdi-content-copy"
                  size="x-small"
                  variant="tonal"
                  color="primary"
                  title="Copiar enlace de firma"
                  @click="copiarEnlace(item.enlace_firma)"
                />
                <v-btn
                  v-if="!item.estado_fes && item.enlace_firma"
                  icon="mdi-open-in-new"
                  size="x-small"
                  variant="tonal"
                  color="amber-darken-3"
                  title="Abrir página de firma en celular"
                  :href="item.enlace_firma"
                  target="_blank"
                />
                <v-btn
                  v-if="!item.estado_fes && !estadoMonitor.cerrado"
                  icon="mdi-delete-outline"
                  size="x-small"
                  variant="text"
                  color="error"
                  title="Excluir participante no firmado"
                  @click="excluirConvocado(item)"
                />
              </div>
            </td>
          </tr>
        </tbody>
      </v-table>

      <v-btn
        v-if="!estadoMonitor.cerrado"
        color="success"
        size="large"
        block
        :disabled="estadoMonitor.firmados === 0"
        prepend-icon="mdi-stamper"
        @click="dialogCerrar = true"
      >
        Cerrar y Firmar Actividad como Relator ({{ estadoMonitor.firmados }}/{{ estadoMonitor.total }})
      </v-btn>
    </div>

    <!-- Modal QR de Asistencia en Terreno (B13) -->
    <v-dialog v-model="dialogQr" max-width="440">
      <v-card class="rounded-xl text-center pa-4">
        <v-card-title class="text-subtitle-1 font-weight-bold d-flex align-center justify-center ga-2">
          <v-icon color="blue-darken-3" icon="mdi-qrcode-scan" />
          QR de Registro en Terreno
        </v-card-title>
        <v-card-subtitle class="text-wrap">
          {{ qrData.actividad || 'Actividad Colectiva' }} • {{ qrData.proyecto || 'Faena Terracon' }}
        </v-card-subtitle>
        <v-card-text class="pt-3">
          <div v-if="qrData.qr_data_url" class="d-flex justify-center mb-3">
            <img
              :src="qrData.qr_data_url"
              alt="QR Asistencia Terreno"
              style="width: 260px; height: 260px; border: 2px solid #e2e8f0; border-radius: 14px; padding: 8px; background: #fff;"
            >
          </div>
          <v-chip color="success" variant="flat" size="small" class="font-weight-bold mb-2">
            {{ estadoMonitor.firmados }} asistente(s) firmado(s) en vivo
          </v-chip>
          <div class="text-caption text-medium-emphasis">
            Cualquier trabajador (interno o subcontratista externo) puede escanear este QR con su cámara, ingresar su RUT y firmar con PIN FES sin instalar la PWA.
          </div>
        </v-card-text>
        <v-card-actions class="justify-center flex-wrap ga-2 pb-3">
          <v-btn
            v-if="qrData.url_qr"
            size="small"
            variant="tonal"
            color="primary"
            prepend-icon="mdi-content-copy"
            @click="copiarEnlace(qrData.url_qr)"
          >
            Copiar Enlace
          </v-btn>
          <v-btn
            v-if="qrData.url_qr"
            size="small"
            variant="tonal"
            color="amber-darken-3"
            prepend-icon="mdi-open-in-new"
            :href="qrData.url_qr"
            target="_blank"
          >
            Abrir Vista Móvil
          </v-btn>
          <v-btn size="small" variant="text" @click="dialogQr = false">
            Cerrar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Modal Agregar Externo / Subcontratista -->
    <v-dialog v-model="dialogExterno" max-width="460">
      <v-card class="rounded-xl">
        <v-card-title class="text-subtitle-1 font-weight-bold">
          Agregar Participante Externo / Visita
        </v-card-title>
        <v-card-text>
          <v-text-field
            v-model="formExterno.nombre"
            label="Nombre Completo *"
            variant="outlined"
            density="compact"
            class="mb-2"
          />
          <v-text-field
            v-model="formExterno.rut"
            label="RUT (Ej: 15.432.198-K) *"
            variant="outlined"
            density="compact"
            class="mb-2"
          />
          <v-text-field
            v-model="formExterno.cargo_empresa"
            label="Cargo y Empresa Subcontratista *"
            placeholder="Ej: Soldador - Ingeniería Sur SpA"
            variant="outlined"
            density="compact"
            class="mb-2"
          />
          <v-text-field
            v-model="formExterno.email"
            label="Correo Electrónico (recibirá enlace FES)"
            type="email"
            variant="outlined"
            density="compact"
          />
        </v-card-text>
        <v-card-actions class="justify-end px-4 pb-4">
          <v-btn variant="text" @click="dialogExterno = false">Cancelar</v-btn>
          <v-btn color="amber-darken-3" variant="elevated" @click="confirmarExterno">
            Agregar a Nómina
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Modal Cierre y Certificación del Relator -->
    <v-dialog v-model="dialogCerrar" max-width="440">
      <v-card class="rounded-xl">
        <v-card-title class="text-subtitle-1 font-weight-bold">
          Certificación y Cierre del Relator (FES + TSA)
        </v-card-title>
        <v-card-text>
          <v-alert
            v-if="estadoMonitor.pendientes > 0"
            type="warning"
            variant="tonal"
            density="compact"
            class="mb-3 text-caption"
          >
            Hay {{ estadoMonitor.pendientes }} convocado(s) sin firmar. Puedes excluirlos antes de cerrar o dejar constancia en las observaciones.
          </v-alert>
          <v-textarea
            v-model="formCierre.observaciones"
            label="Observaciones de Cierre"
            rows="2"
            variant="outlined"
            density="compact"
            class="mb-3"
          />
          <v-text-field
            v-model="formCierre.pin"
            label="Tu PIN FES de Relator (4 dígitos)"
            type="password"
            inputmode="numeric"
            maxlength="6"
            variant="outlined"
            density="compact"
            prepend-inner-icon="mdi-lock-check"
          />
        </v-card-text>
        <v-card-actions class="justify-end px-4 pb-4">
          <v-btn variant="text" :disabled="cerrandoActividad" @click="dialogCerrar = false">Cancelar</v-btn>
          <v-btn
            color="success"
            variant="elevated"
            :loading="cerrandoActividad"
            @click="confirmarCierreRelator"
          >
            Firmar y Sellar PDF Oficial
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.open" :color="snackbar.color" timeout="3200">
      {{ snackbar.text }}
    </v-snackbar>
  </v-card>
</template>

<script setup>
/* eslint-disable */
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import apiAxios from '@/services/api'
import { useUserDetailStore } from '@/store/userDetail'
import { useSurveyDetailStore } from '@/store/surveyDetail'

const props = defineProps({
  attr: { type: Object, default: null },
  survey: { type: Object, default: null }
})

const emit = defineEmits(['guardar-survey'])

const userDetailStore = useUserDetailStore()
const surveyDetailStore = useSurveyDetailStore()

const activeSurvey = computed(() => props.survey || surveyDetailStore.surveyDetail?.[0] || null)
const idSurvey = computed(() => Number(activeSurvey.value?.id_survey || 0))
const idProyecto = computed(() => Number(activeSurvey.value?.id_proyecto || 0))

const cargandoCatalogo = ref(false)
const cargandoEstado = ref(false)
const enviandoNomina = ref(false)
const cerrandoActividad = ref(false)

const catalogoUsuarios = ref([])
const sugeridosProyecto = ref([])
const usuarioSeleccionado = ref(null)
const borradorParticipantes = ref([])

const estadoMonitor = reactive({
  cerrado: false,
  pdf_url: null,
  total: 0,
  firmados: 0,
  pendientes: 0,
  porcentaje: 0,
  participantes: []
})

const dialogExterno = ref(false)
const dialogQr = ref(false)
const cargandoQr = ref(false)
const qrData = reactive({
  token_qr: null,
  url_qr: null,
  qr_data_url: null,
  actividad: '',
  proyecto: ''
})

async function abrirModalQr() {
  if (!idSurvey.value) {
    notify('Guarda primero el formulario para generar el QR.', 'warning')
    return
  }
  cargandoQr.value = true
  try {
    const idRel = userDetailStore.userDetail?.id_user || ''
    const q = idRel ? `?id_user_relator=${idRel}` : ''
    const { data } = await apiAxios.get(`/colectiva/qr-sesion/${idSurvey.value}${q}`)
    if (!data?.ok || !data?.qr_data_url) {
      notify(data?.cerrado ? 'Esta actividad ya fue cerrada.' : 'No se pudo generar el QR de sesión.', 'warning')
      return
    }
    qrData.token_qr = data.token_qr
    qrData.url_qr = data.url_qr
    qrData.qr_data_url = data.qr_data_url
    qrData.actividad = data.actividad || ''
    qrData.proyecto = data.proyecto || ''
    dialogQr.value = true
  } catch (e) {
    notify(e?.response?.data?.error || 'Error generando QR en terreno.', 'error')
  } finally {
    cargandoQr.value = false
  }
}
const formExterno = reactive({
  nombre: '',
  rut: '',
  cargo_empresa: '',
  email: ''
})

const dialogCerrar = ref(false)
const formCierre = reactive({
  pin: '',
  observaciones: 'Certificación de asistencia y toma de conocimiento conforme a D.S. N° 44 y Ley 19.799.'
})

const snackbar = reactive({ open: false, text: '', color: 'success' })
let pollTimer = null

function notify(text, color = 'success') {
  snackbar.text = text
  snackbar.color = color
  snackbar.open = true
}

function formatearHora(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return isNaN(d) ? '' : d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
}

async function cargarCatalogo() {
  cargandoCatalogo.value = true
  try {
    const q = idProyecto.value ? `?id_proyecto=${idProyecto.value}` : ''
    const { data } = await apiAxios.get(`/colectiva/catalogo${q}`)
    const lista = Array.isArray(data?.usuarios_terracon) ? data.usuarios_terracon : []
    catalogoUsuarios.value = lista.map((u) => ({
      ...u,
      label_busqueda: `${u.nombre} (${u.rut || 'S/R'}) — ${u.cargo_empresa}`
    }))
    sugeridosProyecto.value = Array.isArray(data?.sugeridos_proyecto) ? data.sugeridos_proyecto : []
  } catch (e) {
    console.error('Error cargando catálogo firma colectiva:', e)
  } finally {
    cargandoCatalogo.value = false
  }
}

async function refrescarEstado() {
  if (!idSurvey.value) return
  cargandoEstado.value = true
  try {
    const { data } = await apiAxios.get(`/colectiva/estado/${idSurvey.value}`)
    estadoMonitor.cerrado = Boolean(data?.cerrado)
    estadoMonitor.pdf_url = data?.pdf_url || null
    estadoMonitor.total = Number(data?.total || 0)
    estadoMonitor.firmados = Number(data?.firmados || 0)
    estadoMonitor.pendientes = Number(data?.pendientes || 0)
    estadoMonitor.porcentaje = Number(data?.porcentaje || 0)
    estadoMonitor.participantes = Array.isArray(data?.participantes) ? data.participantes : []
  } catch (e) {
    console.error('Error consultando estado firma colectiva:', e)
  } finally {
    cargandoEstado.value = false
  }
}

function yaEstaEnLista(candidato) {
  const idCand = Number(candidato?.id_user || 0)
  const rutCand = String(candidato?.rut || '').trim().toLowerCase()
  const enBorrador = borradorParticipantes.value.some((p) =>
    (idCand > 0 && Number(p.id_user) === idCand) || (rutCand && String(p.rut || '').trim().toLowerCase() === rutCand)
  )
  const enServidor = estadoMonitor.participantes.some((p) =>
    (idCand > 0 && Number(p.id_usuario) === idCand) || (rutCand && String(p.rut_participante || '').trim().toLowerCase() === rutCand)
  )
  return enBorrador || enServidor
}

function agregarDesdeBuscador(u) {
  if (!u) return
  if (yaEstaEnLista(u)) {
    notify('El trabajador ya se encuentra en la nómina.', 'warning')
    usuarioSeleccionado.value = null
    return
  }
  borradorParticipantes.value.push({
    id_user: u.id_user,
    nombre: u.nombre,
    rut: u.rut,
    cargo_empresa: u.cargo_empresa,
    es_externo: Boolean(u.es_externo),
    email: u.email,
    telefono: u.telefono
  })
  usuarioSeleccionado.value = null
}

function cargarSugeridosProyecto() {
  let agregados = 0
  sugeridosProyecto.value.forEach((u) => {
    if (!yaEstaEnLista(u)) {
      borradorParticipantes.value.push({
        id_user: u.id_user,
        nombre: u.nombre,
        rut: u.rut,
        cargo_empresa: u.cargo_empresa,
        es_externo: Boolean(u.es_externo),
        email: u.email,
        telefono: u.telefono
      })
      agregados++
    }
  })
  notify(agregados ? `Se agregaron ${agregados} integrantes sugeridos del proyecto.` : 'La cuadrilla ya estaba cargada.')
}

function confirmarExterno() {
  if (!formExterno.nombre.trim() || !formExterno.rut.trim()) {
    notify('Ingresa al menos Nombre y RUT del participante externo.', 'error')
    return
  }
  const nuevo = {
    id_user: null,
    nombre: formExterno.nombre.trim(),
    rut: formExterno.rut.trim(),
    cargo_empresa: formExterno.cargo_empresa.trim() || 'Subcontratista Externo',
    es_externo: true,
    email: formExterno.email.trim() || null
  }
  if (yaEstaEnLista(nuevo)) {
    notify('Ese RUT ya está incluido en la nómina.', 'warning')
    return
  }
  borradorParticipantes.value.push(nuevo)
  formExterno.nombre = ''
  formExterno.rut = ''
  formExterno.cargo_empresa = ''
  formExterno.email = ''
  dialogExterno.value = false
}

async function despacharEnlacesFirma() {
  if (!idSurvey.value) return
  enviandoNomina.value = true
  try {
    emit('guardar-survey')
    // Conservar también los pendientes actuales del servidor para que iniciar no los descarte
    const pendientesActuales = estadoMonitor.participantes
      .filter((p) => !p.estado_fes)
      .map((p) => ({
        id_user: p.id_usuario,
        nombre: p.nombre_participante,
        rut: p.rut_participante,
        cargo_empresa: p.cargo_empresa,
        es_externo: p.es_externo,
        email: p.email,
        telefono: p.telefono
      }))

    const idRelator = Number(userDetailStore.userDetail?.id_user || activeSurvey.value?.id_user || 0) || null
    const { data } = await apiAxios.post('/colectiva/iniciar', {
      id_survey: idSurvey.value,
      id_user_relator: idRelator,
      participantes: [...pendientesActuales, ...borradorParticipantes.value]
    })

    borradorParticipantes.value = []
    await refrescarEstado()
    notify(`Nómina actualizada (${data?.correos_enviados || 0} correos enviados).`)
  } catch (e) {
    notify(e?.response?.data?.error || e.message || 'Error al enviar enlaces de firma', 'error')
  } finally {
    enviandoNomina.value = false
  }
}

async function excluirConvocado(item) {
  try {
    await apiAxios.delete(`/colectiva/participante/${item.id_fes_colectiva}`)
    await refrescarEstado()
    notify(`Se excluyó a ${item.nombre_participante} de la nómina.`)
  } catch (e) {
    notify(e?.response?.data?.error || 'No se pudo excluir al participante', 'error')
  }
}

async function copiarEnlace(url) {
  try {
    await navigator.clipboard.writeText(url)
    notify('Enlace personal copiado al portapapeles.')
  } catch (_) {
    window.prompt('Copia el enlace de firma:', url)
  }
}

async function confirmarCierreRelator() {
  if (!formCierre.pin || formCierre.pin.trim().length < 4) {
    notify('Ingresa tu PIN FES de 4 dígitos para certificar el cierre.', 'error')
    return
  }
  const idRelator = Number(userDetailStore.userDetail?.id_user || activeSurvey.value?.id_user || 0)
  if (!idRelator) {
    notify('No se identificó la sesión del relator.', 'error')
    return
  }

  cerrandoActividad.value = true
  try {
    // Persistir body_exec actual antes de que Puppeteer compile el PDF final
    if (activeSurvey.value?.body_exec) {
      const bodyStr = typeof activeSurvey.value.body_exec === 'string'
        ? activeSurvey.value.body_exec
        : JSON.stringify(activeSurvey.value.body_exec)
      await apiAxios.put(`/survey/${idSurvey.value}`, { body_exec: bodyStr }).catch(() => {})
    }

    const { data } = await apiAxios.post('/colectiva/cerrar', {
      id_survey: idSurvey.value,
      id_user_relator: idRelator,
      pass_fes_relator: formCierre.pin.trim(),
      observaciones: formCierre.observaciones
    })

    dialogCerrar.value = false
    formCierre.pin = ''
    await refrescarEstado()
    if (data?.pdf_url) {
      estadoMonitor.pdf_url = data.pdf_url
      estadoMonitor.cerrado = true
    }
    notify('Actividad cerrada y PDF certificado con éxito.')
  } catch (e) {
    notify(e?.response?.data?.error || e.message || 'Error al cerrar actividad colectiva', 'error')
  } finally {
    cerrandoActividad.value = false
  }
}

onMounted(async () => {
  await Promise.all([cargarCatalogo(), refrescarEstado()])
  pollTimer = setInterval(() => {
    if (!estadoMonitor.cerrado && idSurvey.value) {
      refrescarEstado()
    }
  }, 5000)
})

watch(idSurvey, async (nv) => {
  if (nv) await Promise.all([cargarCatalogo(), refrescarEstado()])
})

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer)
})
</script>
