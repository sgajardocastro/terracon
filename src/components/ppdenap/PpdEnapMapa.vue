<template>
  <div>
    <div ref="el" class="pe-map"></div>
    <div v-if="!conPuntos" class="pe-fx">Las fotos con coordenadas aparecerán en el mapa.</div>
  </div>
</template>

<script setup>
/* eslint-disable */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const props = defineProps({ fotos: { type: Array, default: () => [] } })
const el = ref(null)
let map = null
let capa = null

const puntos = computed(() => props.fotos.map((f, i) => ({ f, i })).filter(({ f }) => f.latitud != null && f.longitud != null))
const conPuntos = computed(() => puntos.value.length > 0)

function dibujar() {
  if (!map) return
  if (capa) capa.clearLayers(); else capa = L.layerGroup().addTo(map)
  const ll = []
  puntos.value.forEach(({ f, i }) => {
    const p = [f.latitud, f.longitud]; ll.push(p)
    const hora = f.tomada_en ? new Date(f.tomada_en).toLocaleTimeString('es-CL', { hour12: false }) : ''
    L.marker(p, { icon: L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15],
      html: `<div style="width:30px;height:30px;border-radius:50%;background:#f28c28;border:3px solid #fff;color:#fff;font:700 13px Arial;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.35)">${i + 1}</div>` }) })
      .bindTooltip(`Foto ${i + 1} · ${hora}`).addTo(capa)
  })
  if (ll.length > 1) { L.polyline([...ll].sort(), { color: '#1b3f63', weight: 3, dashArray: '7 6', opacity: 0.7 }).addTo(capa) }
  if (ll.length) map.fitBounds(L.latLngBounds(ll).pad(0.4), { maxZoom: 18 }); else map.setView([-34.8, -71.0], 8)
}

onMounted(() => {
  map = L.map(el.value, { zoomControl: true, attributionControl: true })
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map)
  dibujar()
  setTimeout(() => map && map.invalidateSize(), 250)
})
watch(() => props.fotos.map((f) => `${f.latitud},${f.longitud}`).join('|'), dibujar)
onBeforeUnmount(() => { if (map) { map.remove(); map = null } })
</script>
