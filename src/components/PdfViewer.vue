<template>
  <div class="pdf-wrapper">
    <!-- Loader -->
    <div v-if="loading" class="loader-container">
      <v-progress-circular indeterminate color="primary" size="48" />
      <div class="mt-2">Cargando documento…</div>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="error-msg">
      <v-icon color="red" icon="mdi-alert" class="mr-2" />
      {{ error }}
    </div>

    <!-- PDF -->
    <object
      v-else
      :data="pdfBlobUrl"
      type="application/pdf"
      class="pdf-object"
    >
      <p>No se pudo mostrar el PDF.</p>
    </object>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";

const props = defineProps({
  url: {
    type: String,
    required: true,
  },
  token: {
    type: String,
    default: null, // por si necesitas Authorization
  },
});

const loading = ref(true);
const error = ref(null);
const pdfBlobUrl = ref(null);

// 🔥 Descarga el PDF como BLOB para evitar X-Frame-Options
async function cargarPDF() {
  loading.value = true;
  error.value = null;
  pdfBlobUrl.value = null;

  try {
    const res = await fetch(props.url, {
      method: "GET",
      headers: {
        ...(props.token ? { Authorization: `Bearer ${props.token}` } : {}),
      },
    });

    if (!res.ok) throw new Error(`Error al cargar PDF (${res.status})`);

    const blob = await res.blob();
    pdfBlobUrl.value = URL.createObjectURL(blob);
  } catch (e) {
    error.value = "No se pudo cargar el documento.";
    console.error("Error cargando PDF:", e);
  } finally {
    loading.value = false;
  }
}

onMounted(cargarPDF);

// Si cambia la URL del PDF, lo recarga automáticamente
watch(() => props.url, cargarPDF);
</script>

<style scoped>
.pdf-wrapper {
  width: 100%;
  height: 100vh;
  position: relative;
  background: #f5f5f5;
}

.pdf-object {
  width: 100%;
  height: 100vh;
  border: none;
}

.loader-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.error-msg {
  padding: 20px;
  color: #d32f2f;
  display: flex;
  align-items: center;
}
</style>
