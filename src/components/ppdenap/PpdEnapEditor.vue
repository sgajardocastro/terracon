<template>
  <div>
    <div class="pe-top">
      <div class="pe-row">
        <button class="pe-back" @click="$emit('volver')">&#8592; Mis partes</button>
        <button class="pe-badge" :class="{ off: guardado.tipo === 'offline', err: guardado.tipo === 'error' }" @click="$emit('reintentar')">{{ guardado.texto }}</button>
      </div>
      <h2>{{ titulo }}</h2>
      <small>Faena Santa Margarita &middot; {{ diaLargo(S.fecha) }} {{ S.fecha.slice(0, 4) }}<template v-if="S.folio"> &middot; {{ S.folio }}</template></small>
    </div>

    <div v-if="firmado" class="pe-alert ok"><span>Parte firmado y sellado. Ya no se puede modificar.</span></div>

    <div class="pe-tabs">
      <button v-for="t in tabs" :key="t.id" :class="{ on: tab === t.id }" @click="tab = t.id">{{ t.nombre }}<span v-if="punto(t.id)" class="pe-dot" :class="{ w: !punto(t.id).rojo }">{{ punto(t.id).n }}</span></button>
    </div>

    <!-- JORNADA -->
    <div v-show="tab === 'jornada'">
      <div class="pe-kpi">
        <div><b>{{ S.personas.length }}</b><small>Personas presentes</small></div>
        <div><b>{{ fmt(totalHH(S)) }}</b><small>Horas hombre (HH)</small></div>
        <div><b>{{ S.actividades.length }}</b><small>Actividades</small></div>
      </div>
      <div class="pe-card"><h3>Datos de la jornada <span class="pe-chip" :class="firmado ? 'pe-c-ok' : 'pe-c-w'">{{ firmado ? 'Firmado' : 'Borrador' }}</span></h3>
        <div class="pe-grid2">
          <div><label class="pe-lbl">Fecha</label><div class="pe-f">{{ fechaCL }}</div></div>
          <div><label class="pe-lbl">Supervisor</label><div class="pe-f">{{ nombreUsuario || 'Sesión actual' }}</div></div>
          <div><label class="pe-lbl">Hora de inicio</label><input type="time" :value="S.hora_inicio" :disabled="firmado" @input="setS('hora_inicio', $event.target.value)" /></div>
          <div><label class="pe-lbl">Hora de término</label><input type="time" :value="S.hora_termino" :disabled="firmado" @input="setS('hora_termino', $event.target.value)" /></div>
        </div>
        <label class="pe-lbl" style="margin-top:10px">Jornada de referencia (Horas hombre por persona)</label>
        <div class="pe-step" style="justify-content:flex-start">
          <button :disabled="firmado" @click="setJornada(-0.5)">&minus;</button><input type="number" step="0.5" min="1" :value="S.jornada_hh" :disabled="firmado" @change="setJornada(0, $event.target.value)" /><small>HH</small><button :disabled="firmado" @click="setJornada(0.5)">+</button>
        </div>
        <label class="pe-lbl" style="margin-top:10px">Coordenada de referencia</label>
        <div class="pe-row2">
          <div class="pe-f" style="font-family:Consolas,monospace;font-size:12px">{{ S.lat_ref != null ? Number(S.lat_ref).toFixed(5) + ' , ' + Number(S.lon_ref).toFixed(5) : 'Sin coordenada' }}</div>
          <button class="pe-btn ghost sm" style="flex:none" :disabled="firmado || buscandoGps" @click="usarUbicacion">{{ buscandoGps ? 'Buscando...' : 'Usar mi ubicación' }}</button>
        </div>
      </div>
      <div class="pe-card"><h3>Personal presente <span class="pe-chip pe-c-n">{{ S.personas.length }}</span></h3>
        <div v-if="!personasCat.length" class="pe-fx">Aún no hay personal en la dotación de esta faena. Agrégalo abajo.</div>
        <div v-for="p in personasCat" :key="p.id_persona" class="pe-it">
          <span class="t">{{ p.nombre }}<small style="display:block;color:#5d6b79;font-weight:600;font-size:11px">{{ p.cargo }}</small></span>
          <button class="pe-btn sm" :class="S.personas.includes(p.id_persona) ? '' : 'ghost'" :disabled="firmado" style="min-width:104px" @click="togglePersona(p.id_persona)">{{ S.personas.includes(p.id_persona) ? 'Presente' : 'Ausente' }}</button>
        </div>
        <div v-if="!firmado" style="margin-top:10px">
          <button v-if="!nuevaPersona" class="pe-addb" style="margin-bottom:0" @click="nuevaPersona = { nombre: '', cargo: '', rut: '' }">+ Agregar persona a la dotación</button>
          <div v-else>
            <label class="pe-lbl">Nombre completo</label><input type="text" v-model="nuevaPersona.nombre" />
            <div class="pe-grid2" style="margin-top:8px"><div><label class="pe-lbl">Cargo</label><input type="text" v-model="nuevaPersona.cargo" placeholder="Ej. M1, APR, Op EXC" /></div><div><label class="pe-lbl">RUT (opcional)</label><input type="text" v-model="nuevaPersona.rut" /></div></div>
            <div class="pe-row2" style="margin-top:10px"><button class="pe-btn ghost sm" @click="nuevaPersona = null">Cancelar</button><button class="pe-btn sm" :disabled="!nuevaPersona.nombre.trim()" @click="guardarPersona">Agregar</button></div>
          </div>
        </div>
      </div>
      <div class="pe-card"><h3>Observaciones de proceso</h3><textarea rows="3" :value="S.observaciones" :disabled="firmado" placeholder="Observaciones de la jornada" @input="setS('observaciones', $event.target.value)"></textarea></div>
    </div>

    <!-- ACTIVIDADES -->
    <div v-show="tab === 'actividades'">
      <div v-for="e in erroresTab('actividades')" :key="e.mensaje" class="pe-alert b"><span>{{ e.mensaje }}</span></div>
      <div v-for="e in avisosTab('actividades')" :key="e.mensaje" class="pe-alert w"><span>{{ e.mensaje }}</span></div>
      <div v-for="(a, i) in S.actividades" :key="a.orden + '-' + i" class="pe-act" :class="[estadoAct(a), { open: abierta === i }]" :id="'pe-act-' + i">
        <div class="hd" @click="abierta = abierta === i ? -1 : i">
          <div class="n">{{ a.orden }}</div>
          <div class="t">
            <b><span v-if="a.codigo" class="pe-code">{{ a.codigo }}</span>{{ a.codigo ? nombreAct(a.codigo) : 'Elegir actividad' }}</b>
            <small>{{ a.codigo ? procesoAct(a.codigo) + ' · ' : '' }}{{ personasActividad(S, a) }} persona{{ personasActividad(S, a) === 1 ? '' : 's' }}</small>
          </div>
          <div class="hh"><b>{{ fmt(horasActividad(S, a)) }}</b><small>HH</small></div>
        </div>
        <div class="bd">
          <button class="pe-sel" :class="{ empty: !a.codigo }" :disabled="firmado" @click="abrirSheet(i)">
            <span><span class="l">Actividad {{ a.orden }} (del maestro)</span><template v-if="a.codigo"><span class="pe-code">{{ a.codigo }}</span>{{ nombreAct(a.codigo) }}</template><template v-else>Toca para elegir el código de actividad</template></span><span>&#9662;</span>
          </button>
          <div v-if="a.codigo && contempla(a.codigo)" class="pe-fx" style="margin-bottom:8px">Contempla: {{ contempla(a.codigo) }}</div>
          <div class="pe-grid2">
            <div><label class="pe-lbl">Avance del día</label><input type="number" inputmode="decimal" v-model="a.avance_dia" :disabled="firmado" placeholder="0" /></div>
            <div><label class="pe-lbl">Unidad</label><select v-model="a.unidad_avance" :disabled="firmado"><option>m</option><option>m3</option><option>unid</option><option>calicatas</option><option>uniones</option></select></div>
          </div>
          <label class="pe-lbl" style="margin-top:10px">Personal en esta actividad y sus Horas hombre (HH)</label>
          <div v-if="!firmado" class="pe-row2" style="margin-bottom:8px"><button class="pe-btn sec sm" @click="todaCuadrilla(i)">Toda la cuadrilla</button><button class="pe-btn ghost sm" @click="a.hh = {}">Quitar a todos</button></div>
          <div v-for="id in idsEnAct(a)" :key="id" class="pe-pr">
            <div class="nm">{{ nombrePersona(id) }}<small>{{ cargoPersona(id) }}</small><small :class="horasPersona(S, id) > S.jornada_hh ? 'ov' : (horasPersona(S, id) < S.jornada_hh ? 'fr' : '')">Jornada: {{ fmt(horasPersona(S, id)) }} de {{ fmt(S.jornada_hh) }} HH</small></div>
            <div class="pe-step"><button :disabled="firmado" @click="bump(a, id, -0.5)">&minus;</button><input type="number" step="0.5" :value="a.hh[id]" :disabled="firmado" @change="setHH(a, id, $event.target.value)" /><small>HH</small><button :disabled="firmado" @click="bump(a, id, 0.5)">+</button></div>
            <button v-if="!firmado" class="pe-rm" @click="delete a.hh[id]">&#10005;</button>
          </div>
          <div v-if="!firmado && libres(a).length" class="pe-addp">
            <button v-for="p in libres(a)" :key="p.id_persona" @click="addP(a, p.id_persona)">+ {{ p.nombre }} <small style="color:#5d6b79;font-weight:600">({{ fmt(Math.max(0, S.jornada_hh - horasPersona(S, p.id_persona))) }} HH libres)</small></button>
          </div>
          <div v-if="!S.personas.length" class="pe-fx">Marca primero al personal presente en la pestaña Jornada.</div>
          <button v-if="!firmado" class="pe-link" style="margin-top:6px" @click="quitarActividad(i)">Eliminar actividad {{ a.orden }}</button>
        </div>
      </div>
      <button v-if="!firmado" class="pe-addb" @click="agregarActividad">+ Agregar actividad ({{ S.actividades.length }} de {{ tope }})</button>
    </div>

    <!-- MATRIZ -->
    <div v-show="tab === 'matriz'">
      <div v-for="e in erroresTab('matriz')" :key="e.mensaje" class="pe-alert b"><span>{{ e.mensaje }}</span></div>
      <div v-for="e in avisosTab('matriz')" :key="e.mensaje" class="pe-alert w"><span>{{ e.mensaje }}</span></div>
      <div v-if="!S.personas.length || !S.actividades.length" class="pe-alert i"><span>La matriz aparece cuando hay personal presente y al menos una actividad.</span></div>
      <div v-else class="pe-mx">
        <table class="pe-m">
          <thead><tr><th class="s">Trabajador</th><th v-for="a in S.actividades" :key="a.orden">{{ a.orden }}<small>{{ a.codigo || '---' }}</small></th><th>Total HH</th></tr></thead>
          <tbody>
            <tr v-for="id in S.personas" :key="id">
              <td class="s">{{ nombrePersona(id) }}<small>{{ cargoPersona(id) }}</small></td>
              <td v-for="(a, k) in S.actividades" :key="a.orden" class="c" :class="a.hh[id] ? 'v' : 'z'" @click="irActividad(k)">{{ a.hh[id] ? fmt(a.hh[id]) : '-' }}</td>
              <td class="c" :class="horasPersona(S, id) > S.jornada_hh ? 'hi' : (horasPersona(S, id) < S.jornada_hh ? 'lo' : 'ok')">{{ fmt(horasPersona(S, id)) }}</td>
            </tr>
          </tbody>
          <tfoot><tr><td class="s">TOTAL HH</td><td v-for="a in S.actividades" :key="a.orden">{{ fmt(horasActividad(S, a)) }}</td><td>{{ fmt(totalHH(S)) }}</td></tr></tfoot>
        </table>
      </div>
      <div class="pe-fx" style="margin:8px 2px">Verde: jornada completa. Ámbar: HH libres. Rojo: sobre la jornada. Toca una celda para ir a esa actividad.</div>
    </div>

    <!-- RECURSOS -->
    <div v-show="tab === 'recursos'">
      <div class="pe-alert i"><span>Equipos y materiales se registran para <b>todo el día</b>, sin separar por actividad.</span></div>
      <div class="pe-card"><h3>Equipos, herramientas y fletes</h3>
        <div v-for="k in Object.keys(S.equipos)" :key="k" class="pe-it"><span class="t">{{ k }}</span><div class="pe-step"><button :disabled="firmado" @click="resB(S.equipos, k, -1)">&minus;</button><input type="number" :value="S.equipos[k]" :disabled="firmado" @change="resS(S.equipos, k, $event.target.value)" /><small>cant.</small><button :disabled="firmado" @click="resB(S.equipos, k, 1)">+</button></div></div>
        <div v-if="!Object.keys(S.equipos).length" class="pe-fx">Nada registrado.</div>
        <div v-if="!firmado" class="pe-cat"><button v-for="c in equiposCat" :key="c" :class="{ used: c in S.equipos }" @click="resB(S.equipos, c, 1)">+ {{ c }}</button></div>
      </div>
      <div class="pe-card"><h3>Materiales e insumos de trabajo</h3>
        <div v-for="k in Object.keys(S.materiales)" :key="k" class="pe-it"><span class="t">{{ k }}</span><div class="pe-step"><button :disabled="firmado" @click="resB(S.materiales, k, -1)">&minus;</button><input type="number" :value="S.materiales[k]" :disabled="firmado" @change="resS(S.materiales, k, $event.target.value)" /><small>cant.</small><button :disabled="firmado" @click="resB(S.materiales, k, 1)">+</button></div></div>
        <div v-if="!Object.keys(S.materiales).length" class="pe-fx">Nada registrado.</div>
        <div v-if="!firmado" class="pe-cat"><button v-for="c in materialesCat" :key="c" :class="{ used: c in S.materiales }" @click="resB(S.materiales, c, 1)">+ {{ c }}</button></div>
      </div>
    </div>

    <!-- FOTOS -->
    <div v-show="tab === 'fotos'">
      <PpdEnapFotos :fotos="S.fotos" :actividades="S.actividades" :maestro="maestroMap" :id-user="idUser" :disabled="firmado" @cambio="$emit('cambio')" />
    </div>

    <!-- FIRMA -->
    <div v-show="tab === 'firma'">
      <div v-for="e in val.errores" :key="e.mensaje" class="pe-alert b" @click="tab = e.tab"><span>{{ e.mensaje }}</span></div>
      <div v-for="e in val.avisos" :key="e.mensaje" class="pe-alert w" @click="tab = e.tab"><span>{{ e.mensaje }}</span></div>
      <div v-if="!val.errores.length && !val.avisos.length" class="pe-alert ok"><span>Todo en orden. Listo para firmar.</span></div>
      <div class="pe-card"><h3>Resumen del parte</h3>
        <div class="pe-sumline"><span>Personas presentes</span><b>{{ S.personas.length }}</b></div>
        <div class="pe-sumline"><span>Horas hombre (HH) totales</span><b>{{ fmt(totalHH(S)) }}</b></div>
        <div class="pe-sumline"><span>Actividades del día</span><b>{{ S.actividades.length }}</b></div>
        <div class="pe-sumline"><span>Equipos / materiales</span><b>{{ Object.keys(S.equipos).length }} / {{ Object.keys(S.materiales).length }}</b></div>
        <div class="pe-sumline"><span>Fotografías</span><b>{{ S.fotos.length }}</b></div>
      </div>
      <div v-if="!firmado" class="pe-card"><h3>Firma del Supervisor (FES con PIN)</h3>
        <div class="pe-fx">Firma solo el Supervisor de Terreno. La cuadrilla no firma.</div>
        <div class="pe-pin"><input v-for="n in 4" :key="n" :ref="(el) => (pinRefs[n - 1] = el)" type="password" inputmode="numeric" maxlength="1" v-model="pin[n - 1]" @input="avanzarPin(n - 1)" /></div>
        <button class="pe-btn" :disabled="!val.firmable || firmando || pin.join('').length < 4" @click="firmar">{{ firmando ? 'Firmando...' : 'Firmar y enviar parte' }}</button>
        <div class="pe-fx" style="text-align:center;margin-top:8px">{{ val.firmable ? (val.avisos.length ? 'Hay avisos en ámbar: se puede firmar igual.' : '') : 'Corrige los errores en rojo para firmar.' }}</div>
      </div>
      <div v-else class="pe-card"><h3>Parte firmado</h3>
        <button class="pe-btn sec" @click="$emit('pdf')">Ver PDF del parte</button>
      </div>
    </div>

    <PpdEnapActividadSheet :abierto="sheet >= 0" :maestro="maestro" :usados="S.actividades.map((a) => a.codigo).filter(Boolean)" :actual="sheet >= 0 && S.actividades[sheet] ? S.actividades[sheet].codigo : ''" :titulo="'Elegir actividad ' + (sheet >= 0 && S.actividades[sheet] ? S.actividades[sheet].orden : '')" @cerrar="sheet = -1" @elegir="elegir" />
  </div>
</template>

<script setup>
/* eslint-disable */
import { computed, nextTick, ref } from 'vue'
import PpdEnapFotos from './PpdEnapFotos.vue'
import PpdEnapActividadSheet from './PpdEnapActividadSheet.vue'
import { EQUIPOS, MATERIALES, TOPE_ACTIVIDADES, diaLargo, fmt, horasActividad, horasPersona, personasActividad, totalHH, validar } from '@/utils/ppdEnap'
import { posicionActual } from '@/services/ppdEnapApi'

const props = defineProps({
  S: { type: Object, required: true },
  maestro: { type: Array, default: () => [] },
  personasCat: { type: Array, default: () => [] },
  idUser: { type: [Number, String], default: null },
  nombreUsuario: { type: String, default: '' },
  guardado: { type: Object, default: () => ({ tipo: 'ok', texto: '' }) },
  firmando: Boolean
})
const emit = defineEmits(['volver', 'cambio', 'reintentar', 'crear-persona', 'firmar', 'pdf'])

const tope = TOPE_ACTIVIDADES
const equiposCat = EQUIPOS
const materialesCat = MATERIALES
const tab = ref('jornada')
const abierta = ref(0)
const sheet = ref(-1)
const nuevaPersona = ref(null)
const buscandoGps = ref(false)
const pin = ref(['', '', '', ''])
const pinRefs = []

const tabs = [{ id: 'jornada', nombre: 'Jornada' }, { id: 'actividades', nombre: 'Actividades' }, { id: 'matriz', nombre: 'Matriz' }, { id: 'recursos', nombre: 'Recursos' }, { id: 'fotos', nombre: 'Fotos' }, { id: 'firma', nombre: 'Firma' }]
const firmado = computed(() => props.S.estado === 'FIRMADO')
const val = computed(() => validar(props.S, props.personasCat))
const maestroMap = computed(() => Object.fromEntries(props.maestro.map((m) => [m.codigo, m])))
const titulo = computed(() => (firmado.value ? 'Parte firmado' : 'Parte de producción diaria'))
const fechaCL = computed(() => props.S.fecha.split('-').reverse().join('-'))

const erroresTab = (t) => val.value.errores.filter((e) => e.tab === t)
const avisosTab = (t) => val.value.avisos.filter((e) => e.tab === t)
function punto(t) {
  const e = erroresTab(t).length; const w = avisosTab(t).length
  if (t === 'firma') return val.value.errores.length ? { n: val.value.errores.length, rojo: true } : null
  return e ? { n: e, rojo: true } : (w ? { n: w, rojo: false } : null)
}

const nombreAct = (c) => (maestroMap.value[c] || {}).actividad || c
const procesoAct = (c) => (maestroMap.value[c] || {}).proceso || ''
const contempla = (c) => { const k = (maestroMap.value[c] || {}).contempla || []; return k.length ? k.slice(0, 3).join(' / ') + (k.length > 3 ? '...' : '') : '' }
const nombrePersona = (id) => (props.personasCat.find((p) => p.id_persona === Number(id)) || {}).nombre || `Persona ${id}`
const cargoPersona = (id) => (props.personasCat.find((p) => p.id_persona === Number(id)) || {}).cargo || ''
const estadoAct = (a) => (!a.codigo ? 'bad' : (personasActividad(props.S, a) === 0 ? 'warn' : ''))
const idsEnAct = (a) => Object.keys(a.hh).map(Number).filter((id) => props.S.personas.includes(id))
const libres = (a) => props.personasCat.filter((p) => props.S.personas.includes(p.id_persona) && !(p.id_persona in a.hh))

// --- jornada ---
function setS(k, v) { props.S[k] = v }
function setJornada(d, v) {
  const S = props.S
  S.jornada_hh = Math.max(1, v !== undefined && v !== '' && d === 0 ? parseFloat(v) || S.jornada_hh : S.jornada_hh + d)
}
function togglePersona(id) {
  const S = props.S; const i = S.personas.indexOf(id)
  if (i >= 0) { S.personas.splice(i, 1); S.actividades.forEach((a) => delete a.hh[id]) } else S.personas.push(id)
}
async function usarUbicacion() {
  buscandoGps.value = true
  const p = await posicionActual(10000)
  buscandoGps.value = false
  if (p) { props.S.lat_ref = p.latitud; props.S.lon_ref = p.longitud } else alert('No se pudo obtener la ubicación. Revisa el permiso de GPS del navegador.')
}
function guardarPersona() { emit('crear-persona', { ...nuevaPersona.value }); nuevaPersona.value = null }

// --- actividades ---
function agregarActividad() {
  const S = props.S
  if (S.actividades.length >= TOPE_ACTIVIDADES) return alert(`Máximo ${TOPE_ACTIVIDADES} actividades por parte`)
  S.actividades.push({ orden: S.actividades.length + 1, codigo: '', avance_dia: '', unidad_avance: 'm', hh: {} })
  abierta.value = S.actividades.length - 1
  nextTick(() => document.getElementById('pe-act-' + abierta.value)?.scrollIntoView({ block: 'start' }))
}
function quitarActividad(i) {
  if (!confirm(`¿Eliminar la actividad ${props.S.actividades[i].orden} y sus HH asignadas?`)) return
  props.S.actividades.splice(i, 1); props.S.actividades.forEach((a, k) => (a.orden = k + 1)); abierta.value = -1
}
function abrirSheet(i) { sheet.value = i }
function elegir(codigo) { if (sheet.value >= 0) props.S.actividades[sheet.value].codigo = codigo; sheet.value = -1 }
const libreDe = (id) => Math.max(0, props.S.jornada_hh - horasPersona(props.S, id))
function addP(a, id) { a.hh[id] = libreDe(id) > 0 ? libreDe(id) : 0 }
function todaCuadrilla(i) {
  const a = props.S.actividades[i]
  props.S.personas.forEach((id) => { if (!(id in a.hh) && libreDe(id) > 0) a.hh[id] = libreDe(id) })
}
function bump(a, id, d) { a.hh[id] = Math.max(0, (a.hh[id] || 0) + d) }
function setHH(a, id, v) { a.hh[id] = Math.max(0, parseFloat(v) || 0) }
function irActividad(k) { abierta.value = k; tab.value = 'actividades'; nextTick(() => document.getElementById('pe-act-' + k)?.scrollIntoView({ block: 'start' })) }

// --- recursos ---
function resB(obj, k, d) { const n = (obj[k] || 0) + d; if (n <= 0) delete obj[k]; else obj[k] = n }
function resS(obj, k, v) { const n = parseFloat(v) || 0; if (n <= 0) delete obj[k]; else obj[k] = n }

// --- firma ---
function avanzarPin(i) { pin.value[i] = String(pin.value[i] || '').replace(/\D/g, '').slice(0, 1); if (pin.value[i] && pinRefs[i + 1]) pinRefs[i + 1].focus() }
function firmar() { emit('firmar', pin.value.join('')); pin.value = ['', '', '', ''] }
defineExpose({ irA: (t) => { tab.value = t } })
</script>
