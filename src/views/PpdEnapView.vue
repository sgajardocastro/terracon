<template>
  <div class="pe-root">
    <div class="pe-wrap">
      <PpdEnapHome v-if="vista === 'home'" :dias="dias" :nombre="nombreCorto" :cargando="cargando" :error="errorCarga" @abrir="abrir" @pdf="verPdf" @recargar="cargarTodo" />
      <PpdEnapEditor
        v-else-if="S"
        ref="editor"
        :S="S"
        :maestro="maestro"
        :personas-cat="personasCat"
        :id-user="idUser"
        :nombre-usuario="nombreCompleto"
        :guardado="guardado"
        :firmando="firmando"
        @volver="volver"
        @cambio="programarGuardado"
        @reintentar="guardarAhora"
        @crear-persona="crearPersona"
        @firmar="firmar"
        @pdf="verPdf(S)"
      />
    </div>
    <div v-if="toast" class="pe-toast">{{ toast }}</div>
  </div>
</template>

<script setup>
/* eslint-disable */
import '@/styles/ppdEnap.css'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import PpdEnapHome from '@/components/ppdenap/PpdEnapHome.vue'
import PpdEnapEditor from '@/components/ppdenap/PpdEnapEditor.vue'
import { useUserDetailStore } from '@/store/userDetail'
import { PPD_ENAP_PROYECTO, construirDias, estadoDesdeDoc, estadoVacio, fromYmd, hoyYmd, payloadDesdeEstado, sha256Hex, toYmd, uuid } from '@/utils/ppdEnap'
import { firmarParte, getMaestro, getParte, getPartes, getPersonas, postPersona, putParte, urlArchivo } from '@/services/ppdEnapApi'

const userStore = useUserDetailStore()
const ud = computed(() => userStore.userDetail || {})
const idUser = computed(() => ud.value.id_user || null)
const nombreCompleto = computed(() => [ud.value.name_frst, ud.value.apellido_pat].filter(Boolean).join(' '))
const nombreCorto = computed(() => ud.value.name_frst || '')

const vista = ref('home')
const maestro = ref([])
const personasCat = ref([])
const partes = ref([])
const dias = computed(() => construirDias(partes.value, 10))
const cargando = ref(false)
const errorCarga = ref('')
const S = ref(null)
const guardado = reactive({ tipo: 'ok', texto: '' })
const firmando = ref(false)
const toast = ref('')
const editor = ref(null)
let tTimer = null
let guardandoP = Promise.resolve()
let ignorar = false
let sucio = false

function avisar(t, ms = 3200) { toast.value = t; clearTimeout(tTimer); tTimer = setTimeout(() => (toast.value = ''), ms) }
const hhmm = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` }

async function cargarTodo() {
  cargando.value = true; errorCarga.value = ''
  try {
    const desde = toYmd(new Date(fromYmd(hoyYmd()).getTime() - 40 * 86400000))
    const [m, p, ps] = await Promise.all([getMaestro(), getPersonas(PPD_ENAP_PROYECTO), getPartes(PPD_ENAP_PROYECTO, desde, hoyYmd())])
    maestro.value = m; personasCat.value = p; partes.value = ps
  } catch (e) {
    errorCarga.value = 'No se pudo cargar la información: ' + (e?.response?.data?.error || e?.message || 'sin conexión')
  } finally { cargando.value = false }
}

async function abrir(fecha) {
  const d = dias.value.find((x) => x.fecha === fecha)
  if (d && d.estado === 'signed') return verPdf(d.parte)
  cargando.value = true
  try {
    const doc = await getParte(PPD_ENAP_PROYECTO, fecha)
    ignorar = true; sucio = false
    if (doc) S.value = reactive(estadoDesdeDoc(doc))
    else {
      const e = estadoVacio(PPD_ENAP_PROYECTO, fecha)
      e.personas = personasCat.value.map((p) => p.id_persona)
      S.value = reactive(e)
    }
    S.value.id_user_supervisor = idUser.value
    guardado.tipo = 'ok'; guardado.texto = doc ? 'Cargado' : 'Parte nuevo'
    vista.value = 'editor'
    await nextTick(); ignorar = false
  } catch (e) { avisar('No se pudo abrir el parte: ' + (e?.response?.data?.error || e?.message || 'error')) }
  finally { cargando.value = false }
}

async function volver() {
  if (sucio) await guardarAhora()
  vista.value = 'home'; S.value = null
  await cargarTodo()
}

// ---- guardado automatico del borrador ----
let gTimer = null
function programarGuardado() { if (!ignorar) { sucio = true; clearTimeout(gTimer); gTimer = setTimeout(guardarAhora, 1200); guardado.tipo = 'ok'; guardado.texto = 'Cambios sin guardar' } }
watch(() => S.value && JSON.stringify(S.value), () => { if (S.value && !ignorar && S.value.estado !== 'FIRMADO') programarGuardado() })

function guardarAhora() {
  clearTimeout(gTimer)
  guardandoP = guardandoP.then(async () => {
    if (!S.value || S.value.estado === 'FIRMADO' || !sucio) return true
    if (!navigator.onLine) { guardado.tipo = 'offline'; guardado.texto = 'Sin señal: reintenta al volver'; return false }
    guardado.tipo = 'ok'; guardado.texto = 'Guardando...'
    try {
      const doc = await putParte(payloadDesdeEstado(S.value))
      S.value.id_parte = doc.cabecera.id_parte; S.value.folio = doc.cabecera.folio
      sucio = false; guardado.tipo = 'ok'; guardado.texto = 'Guardado ' + hhmm()
      return true
    } catch (e) {
      guardado.tipo = 'error'
      guardado.texto = e?.response?.status === 409 ? 'El parte ya está firmado' : 'Error al guardar. Toca para reintentar'
      return false
    }
  })
  return guardandoP
}
const reintentarOnline = () => { if (sucio) guardarAhora() }

async function crearPersona(p) {
  try {
    const nueva = await postPersona({ id_proyecto: PPD_ENAP_PROYECTO, nombre: p.nombre, cargo: p.cargo, rut: p.rut })
    personasCat.value.push(nueva)
    S.value.personas.push(nueva.id_persona)
    avisar('Persona agregada a la dotación')
  } catch (e) { avisar('No se pudo agregar: ' + (e?.response?.data?.error || e?.message)) }
}

async function firmar(pin) {
  if (!S.value) return
  firmando.value = true
  try {
    sucio = true
    const ok = await guardarAhora()
    if (!ok || !S.value.id_parte) { avisar('No se pudo guardar el parte antes de firmar'); return }
    const pass_fes = await sha256Hex(pin)
    const nombre = [ud.value.name_frst, ud.value.name_sec, ud.value.apellido_pat, ud.value.apellido_mat].filter(Boolean).join(' ')
    const r = await firmarParte({
      id_parte: S.value.id_parte, id_user: idUser.value, pass_fes,
      nuevaFirma: { firma: { nombre, rut: ud.value.rut || null, rol: 'SUP_TERRENO', metodo_autenticacion: 'PIN', id_user: idUser.value, fecha: null,
        geo_latitude: S.value.lat_ref, geo_longitude: S.value.lon_ref, observaciones: 'Cierre de jornada' } }
    })
    avisar('Parte firmado y sellado. ' + (r?.parte?.folio || ''))
    sucio = false; ignorar = true
    await volver()
  } catch (e) {
    const d = e?.response?.data
    if (e?.response?.status === 422 && d?.validacion) avisar('El parte tiene errores: ' + d.validacion.errores.map((x) => x.mensaje).join(' '), 6000)
    else avisar('No se pudo firmar: ' + (d?.error || e?.message || 'error'), 5000)
  } finally { firmando.value = false; ignorar = false }
}

function verPdf(p) {
  const nombre = p && p.url_pdf
  if (nombre) window.open(/^https?:/.test(nombre) ? nombre : urlArchivo(nombre), '_blank')
  else avisar('El PDF del parte estará disponible en la próxima entrega.')
}

onMounted(() => { window.addEventListener('online', reintentarOnline); cargarTodo() })
onBeforeUnmount(() => { window.removeEventListener('online', reintentarOnline); clearTimeout(gTimer); clearTimeout(tTimer) })
</script>
