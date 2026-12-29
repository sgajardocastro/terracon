<template>
  <v-app>
    <v-app-bar color="blue-darken-4" dark density="comfortable">
      <v-icon class="ml-4 mr-2">mdi-qrcode-scan</v-icon>
      <v-toolbar-title class="text-subtitle-1 font-weight-bold">
        Verificador Público de Documentos FES — Terracon
      </v-toolbar-title>
      <v-spacer />
      <v-btn variant="text" to="/fiscalizacion-dt" class="text-none">
        Portal Fiscalización DT
      </v-btn>
    </v-app-bar>

    <v-main class="bg-grey-lighten-4">
      <v-container class="py-8" style="max-width: 920px;">
        <v-card class="pa-6 rounded-xl mb-5" border elevation="2">
          <div class="text-h6 font-weight-bold text-blue-darken-4 mb-1">
            Validación Criptográfica SHA-256 y Firmas Electrónicas (Ley N° 19.799 / Ord. DT 428)
          </div>
          <div class="text-body-2 text-medium-emphasis mb-4">
            Ingresa el código de 10 caracteres del pie de página, el UUID del documento, código de ratificación DT o sube directamente el archivo PDF recibido para comprobar su integridad al byte.
          </div>

          <div class="d-flex ga-2 mb-4 flex-wrap">
            <v-text-field
              v-model="codigoInput"
              label="Código de verificación o SHA-256"
              variant="outlined"
              density="compact"
              hide-details
              style="flex: 1; min-width: 260px;"
              @keyup.enter="verificar"
            />
            <v-btn
              color="blue-darken-4"
              :loading="loading"
              prepend-icon="mdi-shield-search"
              @click="verificar"
            >
              Verificar
            </v-btn>
          </div>

          <!-- Verificador de archivo PDF local (SHA-256 cliente) -->
          <v-sheet class="pa-3 rounded-lg mb-4" border style="background: #f8fafc;">
            <div class="text-caption font-weight-bold text-blue-darken-4 mb-2 d-flex align-center ga-1">
              <v-icon size="16" color="blue-darken-3">mdi-file-check-outline</v-icon>
              Comparar / Autenticar archivo PDF local (cálculo SHA-256 en tu navegador, sin subir datos)
            </div>
            <v-file-input
              v-model="archivoLocal"
              accept="application/pdf,.pdf"
              label="Selecciona o arrastra un archivo PDF para validar su integridad al byte"
              variant="outlined"
              density="compact"
              hide-details
              prepend-icon="mdi-file-pdf-box"
              clearable
              @update:model-value="calcularHashArchivoLocal"
            />
            <v-alert
              v-if="comparacionLocal"
              :type="comparacionLocal.coincide ? 'success' : 'error'"
              variant="tonal"
              density="compact"
              class="mt-3"
            >
              <div class="font-weight-bold">{{ comparacionLocal.titulo }}</div>
              <div class="text-caption" style="word-break: break-all;">
                SHA-256 del archivo local: {{ comparacionLocal.shaLocal }}
              </div>
            </v-alert>
          </v-sheet>

          <v-alert v-if="errorMsg" type="error" variant="tonal" density="compact">
            {{ errorMsg }}
          </v-alert>

          <template v-if="resultado?.documento">
            <v-alert
              :type="resultado.valido ? 'success' : 'warning'"
              variant="tonal"
              class="mb-4"
            >
              <div class="d-flex align-center justify-space-between flex-wrap ga-2">
                <div>
                  <div class="font-weight-bold text-subtitle-2">
                    {{ resultado.valido ? 'DOCUMENTO ÍNTEGRO VERIFICADO EN SERVIDOR' : 'DOCUMENTO CON DISCREPANCIA O SIN BINARIO' }}
                  </div>
                  <div class="text-caption">
                    {{ resultado.documento.titulo }} — {{ resultado.documento.proyecto }}
                  </div>
                </div>
                <v-btn
                  v-if="resultado.valido && resultado.documento.pdf_verificado_url"
                  color="blue-darken-4"
                  variant="elevated"
                  size="small"
                  prepend-icon="mdi-file-eye-outline"
                  class="text-none font-weight-bold"
                  :loading="loadingPdf"
                  @click="toggleVistaPdfOriginal"
                >
                  {{ mostrarPdf ? 'Ocultar PDF Original' : 'Ver PDF Original Custodiado' }}
                </v-btn>
              </div>
            </v-alert>

            <v-table density="compact" class="mb-4">
              <tbody>
                <tr>
                  <th style="width: 34%;">Código Verificación</th>
                  <td>{{ resultado.documento.codigo_validacion }}</td>
                </tr>
                <tr>
                  <th>SHA-256 Sellado</th>
                  <td style="word-break: break-all;" class="text-caption">{{ resultado.documento.sha256_registrado }}</td>
                </tr>
                <tr>
                  <th>SHA-256 En Vivo (Disco)</th>
                  <td style="word-break: break-all;" class="text-caption">{{ resultado.documento.sha256_disco }}</td>
                </tr>
                <tr>
                  <th>Integridad Binaria</th>
                  <td>
                    <v-chip size="x-small" :color="resultado.documento.integridad_binaria_ok ? 'success' : 'error'">
                      {{ resultado.documento.integridad_binaria_ok ? 'OK — Idéntico al byte' : 'ALERTA' }}
                    </v-chip>
                  </td>
                </tr>
                <tr v-if="resultado.documento.tsa_valido !== null">
                  <th>Sello de Tiempo TSA RFC 3161</th>
                  <td>{{ resultado.documento.tsa_valido ? 'Válido' : 'No verificable' }}</td>
                </tr>
              </tbody>
            </v-table>

            <!-- Vista previa del PDF original custodiado -->
            <div v-if="mostrarPdf && pdfBlobUrl" class="mb-5">
              <div class="text-subtitle-2 font-weight-bold mb-2 text-blue-darken-4">
                Cotejo Visual — PDF Original Custodiado en Terracon
              </div>
              <div style="border: 1px solid #cbd5e1; border-radius: 10px; overflow: hidden; background: #fff;">
                <iframe :src="pdfBlobUrl" style="width: 100%; height: 600px; border: none;" />
              </div>
            </div>

            <div class="text-subtitle-2 font-weight-bold mb-2">
              Intervinientes Registrados
            </div>
            <v-table density="compact">
              <thead>
                <tr>
                  <th>Evento</th>
                  <th>Nombre</th>
                  <th>RUT</th>
                  <th>Rol</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(f, idx) in resultado.firmantes || []" :key="idx">
                  <td>{{ f.evento }}</td>
                  <td>{{ f.nombre }}</td>
                  <td>{{ f.rut_enmascarado }}</td>
                  <td>{{ f.rol }}</td>
                  <td>{{ fmtFecha(f.fecha) }}</td>
                </tr>
              </tbody>
            </v-table>
          </template>
        </v-card>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import apiAxios from '@/services/api'

const route = useRoute()
const codigoInput = ref(String(route.params.codigo || ''))
const loading = ref(false)
const errorMsg = ref('')
const resultado = ref(null)

const archivoLocal = ref(null)
const comparacionLocal = ref(null)

const mostrarPdf = ref(false)
const loadingPdf = ref(false)
const pdfBlobUrl = ref('')

function clearPdfBlob() {
  if (pdfBlobUrl.value) {
    URL.revokeObjectURL(pdfBlobUrl.value)
    pdfBlobUrl.value = ''
  }
}

function fmtFecha(val) {
  if (!val) return '—'
  try { return new Date(val).toLocaleString('es-CL') } catch { return String(val) }
}

async function verificar() {
  const c = String(codigoInput.value || '').trim()
  if (!c) return
  loading.value = true
  errorMsg.value = ''
  resultado.value = null
  mostrarPdf.value = false
  clearPdfBlob()
  try {
    const { data } = await apiAxios.get(`/public/verificar/${encodeURIComponent(c)}`)
    resultado.value = data
    if (comparacionLocal.value?.shaLocal && data?.documento?.sha256_disco) {
      evaluarCoincidencia(comparacionLocal.value.shaLocal, data.documento.sha256_disco)
    }
  } catch (err) {
    errorMsg.value = err?.response?.data?.error || 'Código no encontrado en la plataforma.'
  } finally {
    loading.value = false
  }
}

function evaluarCoincidencia(shaLocal, shaServidor) {
  const coincide = String(shaLocal).toLowerCase() === String(shaServidor).toLowerCase()
  comparacionLocal.value = {
    shaLocal,
    coincide,
    titulo: coincide
      ? 'ARCHIVO IDÉNTICO AL BYTE CON EL ORIGINAL CUSTODIADO EN TERRACON'
      : 'ALERTA: EL ARCHIVO LOCAL NO COINCIDE CON EL DOCUMENTO CUSTODIADO (FUE MODIFICADO O ES OTRO PDF)',
  }
}

async function calcularHashArchivoLocal(files) {
  comparacionLocal.value = null
  const file = Array.isArray(files) ? files[0] : files
  if (!file) return
  const buf = await file.arrayBuffer()
  const digest = await crypto.subtle.digest('SHA-256', buf)
  const shaLocal = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('')

  if (resultado.value?.documento?.sha256_disco) {
    evaluarCoincidencia(shaLocal, resultado.value.documento.sha256_disco)
  } else {
    codigoInput.value = shaLocal
    comparacionLocal.value = { shaLocal, coincide: true, titulo: 'Buscando documento por SHA-256...' }
    await verificar()
  }
}

async function toggleVistaPdfOriginal() {
  if (mostrarPdf.value) {
    mostrarPdf.value = false
    return
  }
  if (pdfBlobUrl.value) {
    mostrarPdf.value = true
    return
  }
  const url = resultado.value?.documento?.pdf_verificado_url
  if (!url) return
  loadingPdf.value = true
  try {
    const res = await apiAxios.get(url, { responseType: 'blob' })
    pdfBlobUrl.value = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
    mostrarPdf.value = true
  } catch (err) {
    errorMsg.value = err?.response?.data?.error || 'No se pudo cargar el PDF original custodiado.'
  } finally {
    loadingPdf.value = false
  }
}

onMounted(() => {
  if (codigoInput.value) verificar()
})

onBeforeUnmount(clearPdfBlob)
</script>
