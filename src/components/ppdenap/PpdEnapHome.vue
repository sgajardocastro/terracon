<template>
  <div>
    <div class="pe-top" style="padding-bottom:14px">
      <div class="pe-row"><div style="font-weight:800;letter-spacing:.5px;font-size:15px">TERRA<span style="color:#f28c28">CON</span></div><span class="pe-badge">{{ cargando ? 'Cargando...' : 'Sincronizado' }}</span></div>
      <h2>Hola, {{ nombre || 'Supervisor' }}</h2><small>Supervisor de Terreno &middot; Faena Santa Margarita</small>
    </div>

    <div v-if="error" class="pe-alert b"><span>{{ error }} <button class="pe-link" style="padding:0" @click="$emit('recargar')">Reintentar</button></span></div>

    <!-- HOY -->
    <div v-if="nav === 0">
      <div style="margin:2px 2px 10px"><div style="font-size:11.5px;color:#5d6b79;font-weight:700;text-transform:uppercase;letter-spacing:.4px">Hoy</div><div style="font-size:20px;font-weight:800;color:#0f2a43">{{ diaLargo(dias[0].fecha) }}</div></div>
      <div class="pe-strip"><button v-for="d in [...dias].slice(0, 7).reverse()" :key="d.fecha" :class="clase(d)" @click="$emit('abrir', d.fecha)">{{ letraDia(d.fecha) }}<b>{{ Number(d.fecha.slice(8)) }}</b></button></div>
      <div v-for="d in pendientes" :key="'a' + d.fecha" class="pe-alert w"><span><b>Aviso de las 10:00 (no bloquea):</b> el parte del {{ diaLargo(d.fecha) }} sigue sin firmar.</span></div>

      <div class="pe-card"><h3>Parte de hoy <span class="pe-chip" :class="dias[0].estado === 'signed' ? 'pe-c-ok' : 'pe-c-n'">{{ dias[0].estado === 'signed' ? 'Firmado' : (dias[0].parte ? 'En curso' : 'Sin iniciar') }}</span></h3>
        <div class="pe-kpi" style="margin-bottom:10px"><div><b>{{ fmt(num(dias[0], 'total_hh')) }}</b><small>HH</small></div><div><b>{{ num(dias[0], 'total_actividades') }}</b><small>Actividades</small></div><div><b>{{ num(dias[0], 'total_fotos') }}</b><small>Fotos</small></div></div>
        <button v-if="dias[0].estado === 'signed'" class="pe-btn sec" @click="$emit('pdf', dias[0].parte)">Ver PDF del parte</button>
        <button v-else class="pe-btn" @click="$emit('abrir', dias[0].fecha)">{{ dias[0].parte ? 'Continuar parte de hoy' : 'Iniciar parte de hoy' }}</button>
      </div>

      <div v-for="d in pendientes" :key="'p' + d.fecha" class="pe-card" style="border:2px solid #f1d98a"><h3>{{ diaCorto(d.fecha) }} <span class="pe-chip pe-c-w">{{ d.parte ? 'Falta firmar' : 'Sin parte' }}</span></h3>
        <div class="pe-fx" style="margin:0 0 10px">{{ d.parte ? 'Parte atrasado: ' + fmt(d.parte.total_hh) + ' HH · ' + d.parte.total_fotos + ' fotos. Complétalo y fírmalo.' : 'No hay parte registrado para este día laboral.' }}</div>
        <button class="pe-btn" @click="$emit('abrir', d.fecha)">{{ d.parte ? 'Completar y firmar' : 'Crear parte atrasado' }}</button>
      </div>

      <div v-if="ultimos.length" class="pe-card"><h3>Últimos firmados</h3>
        <div v-for="d in ultimos" :key="d.fecha" class="pe-it"><span class="t">{{ diaCorto(d.fecha) }}<small style="display:block;color:#5d6b79;font-weight:600;font-size:11px">{{ d.parte.folio }}</small></span><button class="pdf" style="border:1px solid #b9c7d6;background:#fff;border-radius:10px;padding:8px 12px;font-weight:800;font-size:12px;color:#1b3f63;cursor:pointer;min-height:40px" @click="$emit('pdf', d.parte)">PDF</button></div>
      </div>
    </div>

    <!-- HISTORIAL -->
    <div v-if="nav === 1">
      <div class="pe-fx" style="margin:0 2px 10px">Los partes firmados quedan sellados: solo se abre su PDF. Los pendientes se pueden completar y firmar.</div>
      <div v-for="(d, i) in dias" :key="d.fecha" class="pe-hrow" :class="claseFila(d)" @click="$emit(d.estado === 'signed' ? 'pdf' : 'abrir', d.estado === 'signed' ? d.parte : d.fecha)">
        <div class="d">{{ i === 0 ? 'Hoy · ' : '' }}{{ diaLargo(d.fecha) }}<small>{{ subtitulo(d) }}</small></div>
        <button v-if="d.estado === 'signed'" class="pdf" @click.stop="$emit('pdf', d.parte)">PDF</button>
        <button v-else class="pdf" style="background:#f28c28;color:#fff;border-color:#f28c28">{{ d.parte ? 'Editar' : 'Crear' }}</button>
      </div>
    </div>

    <!-- AVANCE -->
    <div v-if="nav === 2">
      <div class="pe-card"><h3>Semana en curso</h3>
        <div class="pe-kpi" style="margin-bottom:6px"><div><b>{{ fmt(semana.hh) }}</b><small>HH totales</small></div><div><b>{{ semana.dias }}</b><small>Días con parte</small></div><div><b>{{ semana.firmados }}</b><small>Firmados</small></div></div>
        <div class="pe-bars"><div v-for="d in semana.lista" :key="d.fecha"><i :style="{ height: Math.round(num(d, 'total_hh') / semana.max * 100) + '%' }"></i>{{ letraDia(d.fecha) }}{{ Number(d.fecha.slice(8)) }}</div></div>
        <div class="pe-fx">HH registradas por día.</div>
      </div>
      <div class="pe-alert i"><span><b>Próximamente:</b> comparación contra la carta Gantt de Santa Margarita. La fórmula de medición de avance está pendiente de definir.</span></div>
    </div>

    <div class="pe-nav">
      <button :class="{ on: nav === 0 }" @click="nav = 0">Hoy</button>
      <button :class="{ on: nav === 1 }" @click="nav = 1">Historial</button>
      <button :class="{ on: nav === 2 }" @click="nav = 2">Avance</button>
    </div>
  </div>
</template>

<script setup>
/* eslint-disable */
import { computed, ref } from 'vue'
import { diaCorto, diaLargo, fmt, letraDia } from '@/utils/ppdEnap'

const props = defineProps({ dias: { type: Array, required: true }, nombre: { type: String, default: '' }, cargando: Boolean, error: { type: String, default: '' } })
defineEmits(['abrir', 'pdf', 'recargar'])
const nav = ref(0)

const pendientes = computed(() => props.dias.filter((d) => d.estado === 'pending' || d.estado === 'missing').slice(0, 3))
const ultimos = computed(() => props.dias.filter((d) => d.estado === 'signed').slice(0, 2))
const num = (d, k) => Number((d.parte && d.parte[k]) || 0)
const clase = (d) => ({ signed: 'sg', pending: 'pd', missing: 'pd', today: 'td', none: 'nn' }[d.estado])
const claseFila = (d) => ({ signed: 'signed', pending: 'pending', missing: 'pending', today: 'today', none: 'none' }[d.estado])
function subtitulo(d) {
  if (d.estado === 'signed') return `Firmado · ${fmt(d.parte.total_hh)} HH · ${d.parte.folio}`
  if (d.estado === 'pending') return `Falta firmar · ${fmt(d.parte.total_hh)} HH registradas`
  if (d.estado === 'today') return d.parte ? `En curso · ${fmt(d.parte.total_hh)} HH registradas` : 'Sin iniciar'
  if (d.estado === 'missing') return 'Día laboral sin parte'
  return 'Fin de semana sin parte (toca para crear uno)'
}
const semana = computed(() => {
  const lista = props.dias.slice(0, 7).filter((d) => d.estado !== 'none').reverse()
  const hh = lista.reduce((t, d) => t + num(d, 'total_hh'), 0)
  return { lista, hh, dias: lista.filter((d) => d.parte).length, firmados: lista.filter((d) => d.estado === 'signed').length, max: Math.max(8, ...lista.map((d) => num(d, 'total_hh'))) }
})
</script>
