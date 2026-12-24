<template>
  <div v-if="abierto" class="pe-sheet" @click.self="$emit('cerrar')">
    <div class="in">
      <div class="sh">
        <h4><span>{{ titulo }}</span><button class="pe-link" style="color:#1b3f63" @click="$emit('cerrar')">Cerrar</button></h4>
        <input v-model="q" type="text" placeholder="Buscar por código o nombre (ej. CCFF001, zanja)" />
        <div class="pe-procs">
          <button v-for="p in procesos" :key="p" :class="{ on: p === proceso }" @click="proceso = p">{{ p }}</button>
        </div>
      </div>
      <div class="sb">
        <div v-if="!grupos.length" class="pe-fx">Sin resultados.</div>
        <template v-for="g in grupos" :key="g.proceso">
          <div class="pe-gp">{{ g.proceso }}</div>
          <button v-for="m in g.items" :key="m.codigo" class="pe-opt" :class="{ dis: usados.includes(m.codigo) && m.codigo !== actual }" :disabled="usados.includes(m.codigo) && m.codigo !== actual" @click="$emit('elegir', m.codigo)">
            <span class="pe-code">{{ m.codigo }}</span>
            <span><b>{{ m.actividad }}</b>
              <small v-if="usados.includes(m.codigo) && m.codigo !== actual">Ya está en este parte</small>
              <small v-else-if="m.contempla && m.contempla.length">Contempla: {{ m.contempla.slice(0, 3).join(' / ') }}{{ m.contempla.length > 3 ? '...' : '' }}</small>
            </span>
          </button>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
/* eslint-disable */
import { computed, ref, watch } from 'vue'

const props = defineProps({
  abierto: Boolean,
  maestro: { type: Array, default: () => [] },
  usados: { type: Array, default: () => [] },
  actual: { type: String, default: '' },
  titulo: { type: String, default: 'Elegir actividad' }
})
defineEmits(['cerrar', 'elegir'])

const q = ref('')
const proceso = ref('Todos')
watch(() => props.abierto, (v) => { if (v) { q.value = ''; proceso.value = 'Todos' } })

const procesos = computed(() => ['Todos', ...new Set(props.maestro.map((m) => m.proceso))])
const grupos = computed(() => {
  const t = q.value.trim().toLowerCase()
  const filtrados = props.maestro.filter((m) => (proceso.value === 'Todos' || m.proceso === proceso.value) && (!t || m.codigo.toLowerCase().includes(t) || m.actividad.toLowerCase().includes(t) || m.proceso.toLowerCase().includes(t)))
  const out = []
  filtrados.forEach((m) => {
    let g = out.find((x) => x.proceso === m.proceso)
    if (!g) { g = { proceso: m.proceso, items: [] }; out.push(g) }
    g.items.push(m)
  })
  return out
})
</script>
