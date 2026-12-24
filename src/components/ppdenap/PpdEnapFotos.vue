<template>
  <div>
    <div v-if="faltan" class="pe-alert b"><span>{{ faltan }} foto{{ faltan > 1 ? 's' : '' }} sin comentario. No se puede firmar hasta completarlo.</span></div>
    <div v-if="!disabled" class="pe-row2" style="margin-bottom:10px">
      <button class="pe-btn" :disabled="subiendo" @click="$refs.cam.click()">Tomar foto</button>
      <button class="pe-btn sec" :disabled="subiendo" @click="$refs.gal.click()">Galería</button>
    </div>
    <input ref="cam" type="file" accept="image/*" capture="environment" style="display:none" @change="onFiles($event, 'cam')" />
    <input ref="gal" type="file" accept="image/*" multiple style="display:none" @change="onFiles($event, 'gal')" />
    <div v-if="subiendo" class="pe-alert i"><span>{{ estadoSubida }}</span></div>
    <div v-if="error" class="pe-alert b"><span>{{ error }}</span></div>
    <div class="pe-fx" style="margin:-2px 2px 10px">Cada foto guarda fecha, hora con segundos y coordenadas GPS, y se estampa en la imagen. El comentario es obligatorio.</div>

    <div class="pe-card" style="padding-bottom:4px">
      <h3>Fotos del día <span class="pe-chip pe-c-n">{{ fotos.length }} foto{{ fotos.length === 1 ? '' : 's' }}</span></h3>
      <div v-if="!fotos.length" class="pe-fx" style="padding-bottom:10px">Aún no hay fotos. Usa Tomar foto.</div>
      <div v-for="(f, i) in fotos" :key="f.uuid_cliente" class="pe-pcard" :class="{ bad: !f.comentario.trim() }" :id="'pe-foto-' + i">
        <img :src="f.url || urlArchivo(f.id_archivo)" :alt="'Foto ' + (i + 1)" />
        <div class="pb">
          <div class="phh"><span>Foto {{ i + 1 }}</span><button v-if="!disabled" class="pe-link" @click="quitar(i)">Eliminar</button></div>
          <div class="pe-pmeta">
            <div>Fecha<b>{{ fechaDe(f) }}</b></div><div>Hora (h:m:s)<b>{{ horaDe(f) }}</b></div>
            <div>Latitud<b>{{ f.latitud != null ? Number(f.latitud).toFixed(5) : 'sin GPS' }}</b></div>
            <div>Longitud<b>{{ f.longitud != null ? Number(f.longitud).toFixed(5) : 'sin GPS' }}</b></div>
          </div>
          <label class="pe-lbl">Actividad asociada (opcional)</label>
          <select :disabled="disabled" :value="f.codigo_actividad" @change="f.codigo_actividad = $event.target.value; emit('cambio')">
            <option value="">Sin actividad asociada</option>
            <option v-for="c in codigos" :key="c" :value="c">{{ etiqueta(c) }}</option>
          </select>
          <label class="pe-lbl" style="margin-top:8px">Comentario de la foto (obligatorio)</label>
          <textarea :disabled="disabled" :value="f.comentario" :id="'pe-com-' + i" placeholder="Qué se ve en la foto y dónde" @input="f.comentario = $event.target.value; emit('cambio')"></textarea>
        </div>
      </div>
    </div>

    <div class="pe-card"><h3>Dónde se tomó cada foto</h3><PpdEnapMapa :fotos="fotos" /></div>
  </div>
</template>

<script setup>
/* eslint-disable */
import { computed, nextTick, ref } from 'vue'
import PpdEnapMapa from './PpdEnapMapa.vue'
import { fDate, fTime, pad, uuid } from '@/utils/ppdEnap'
import { posicionActual, procesarImagen, subirFoto, urlArchivo } from '@/services/ppdEnapApi'

const props = defineProps({
  fotos: { type: Array, required: true },
  actividades: { type: Array, default: () => [] },
  maestro: { type: Object, default: () => ({}) },
  idUser: { type: [Number, String], default: null },
  disabled: { type: Boolean, default: false }
})
const emit = defineEmits(['cambio'])

const subiendo = ref(false)
const estadoSubida = ref('')
const error = ref('')

const codigos = computed(() => [...new Set(props.actividades.map((a) => a.codigo).filter(Boolean))])
const faltan = computed(() => props.fotos.filter((f) => !String(f.comentario || '').trim()).length)
const etiqueta = (c) => (props.maestro[c] ? `${c} - ${props.maestro[c].actividad}` : c)
const fechaDe = (f) => fDate(new Date(f.tomada_en))
const horaDe = (f) => fTime(new Date(f.tomada_en))

async function onFiles(ev, origen) {
  const files = Array.from(ev.target.files || [])
  ev.target.value = ''
  if (!files.length) return
  subiendo.value = true; error.value = ''
  try {
    for (const file of files) {
      estadoSubida.value = 'Obteniendo ubicación GPS...'
      const gps = await posicionActual()
      const t = origen === 'gal' && file.lastModified ? new Date(file.lastModified) : new Date()
      const lineas = [`${fDate(t)}  ${fTime(t)}  TERRACON PPD`, gps ? `${gps.latitud.toFixed(5)} , ${gps.longitud.toFixed(5)}  ±${gps.precision_m} m` : 'SIN GPS']
      estadoSubida.value = 'Procesando y subiendo la foto...'
      const { blob } = await procesarImagen(file, lineas)
      const nombre = `ppd_${t.getFullYear()}${pad(t.getMonth() + 1)}${pad(t.getDate())}_${fTime(t).replace(/:/g, '')}.jpg`
      const sub = await subirFoto(blob, nombre, props.idUser)
      props.fotos.push({
        uuid_cliente: uuid(), id_archivo: sub.nombre_interno, url: sub.url, tomada_en: t.toISOString(),
        latitud: gps ? gps.latitud : null, longitud: gps ? gps.longitud : null, precision_m: gps ? gps.precision_m : null, comentario: '', codigo_actividad: ''
      })
      emit('cambio')
    }
    await nextTick()
    const i = props.fotos.length - 1
    const ta = document.getElementById('pe-com-' + i)
    if (ta) { ta.scrollIntoView({ block: 'center' }); ta.focus({ preventScroll: true }) }
  } catch (e) {
    error.value = 'No se pudo subir la foto: ' + (e?.response?.data?.error || e?.message || 'error desconocido') + '. Revisa la conexión e intenta de nuevo.'
  } finally { subiendo.value = false; estadoSubida.value = '' }
}

function quitar(i) { if (confirm(`¿Eliminar la foto ${i + 1}?`)) { props.fotos.splice(i, 1); emit('cambio') } }
</script>
