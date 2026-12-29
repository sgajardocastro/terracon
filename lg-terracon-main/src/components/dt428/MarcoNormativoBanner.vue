<template>
  <v-sheet
    v-if="marco"
    class="marco-normativo-banner pa-3 mb-4 rounded-lg d-flex align-center justify-space-between flex-wrap ga-2"
    border
  >
    <div class="d-flex align-start ga-3" style="max-width: 900px;">
      <v-icon color="blue-darken-3" size="24" class="mt-1">
        mdi-scale-balance
      </v-icon>
      <div>
        <div class="d-flex align-center flex-wrap ga-2">
          <span class="text-subtitle-2 font-weight-bold text-blue-darken-4">
            {{ marco.titulo }}
          </span>
          <v-chip size="x-small" color="blue-darken-3" variant="tonal" class="font-weight-bold">
            {{ marco.norma_base }}
          </v-chip>
        </div>
        <div class="text-caption text-grey-darken-2 mt-1">
          {{ marco.descripcion }}
        </div>
      </div>
    </div>
    <v-btn
      v-if="marco.url_oficial"
      :href="marco.url_oficial"
      target="_blank"
      rel="noopener"
      size="small"
      variant="outlined"
      color="blue-darken-3"
      append-icon="mdi-open-in-new"
      class="text-none font-weight-bold"
    >
      Texto Legal Oficial
    </v-btn>
  </v-sheet>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import apiAxios from '@/services/api'

const props = defineProps({
  ambito: { type: String, required: true }
})

const marco = ref(null)

let cachePromise = null
function loadMarcos() {
  if (!cachePromise) {
    cachePromise = apiAxios.get('/public/marco-normativo')
      .then((r) => Array.isArray(r.data?.marcos) ? r.data.marcos : [])
      .catch(() => [])
  }
  return cachePromise
}

onMounted(async () => {
  const list = await loadMarcos()
  marco.value = list.find((m) => m.ambito === props.ambito) || null
})
</script>

<style scoped>
.marco-normativo-banner {
  background: #f4f7fb;
  border-color: #cbd5e1 !important;
  border-left: 4px solid #003b96 !important;
}
</style>
