<template>
  <v-app>
    <v-app-bar color="blue-darken-4" dark density="comfortable" elevation="2">
      <v-icon class="ml-4 mr-2">mdi-shield-check</v-icon>
      <v-toolbar-title class="text-subtitle-1 font-weight-bold">
        Portal Autónomo de Fiscalización — Dirección del Trabajo (Ord. N° 428/2026)
      </v-toolbar-title>
      <v-spacer />
      <v-btn
        v-if="sesion"
        variant="text"
        prepend-icon="mdi-logout"
        class="text-none mr-2"
        @click="cerrarSesionDt"
      >
        Cerrar Sesión DT
      </v-btn>
      <v-btn
        v-else
        variant="text"
        prepend-icon="mdi-arrow-left"
        class="text-none mr-2"
        to="/login"
      >
        Volver al Login
      </v-btn>
    </v-app-bar>

    <v-main class="bg-grey-lighten-4">
      <v-container fluid class="pa-4" style="max-width: 1400px;">
        <MarcoNormativoBanner ambito="FISCALIZACION_DT428" />

        <!-- PASO 1: ACREDITACIÓN INSPECTOR DT -->
        <v-card v-if="!sesion" class="mx-auto pa-6 rounded-xl" max-width="680" border elevation="2">
          <div class="text-h6 font-weight-bold text-blue-darken-4 mb-1">
            Acreditación Oficial de Fiscalizador DT
          </div>
          <div class="text-body-2 text-medium-emphasis mb-5">
            Acceso autónomo sin cuenta de empleador (Letras a y b del Ordinario DT N° 428/2026). Toda consulta y descarga queda auditada en cadena de custodia inmutable.
          </div>

          <v-alert v-if="errorLogin" type="error" variant="tonal" density="compact" class="mb-4">
            {{ errorLogin }}
          </v-alert>

          <v-form @submit.prevent="ingresarDt">
            <v-row dense>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="formAcceso.rut_empleador"
                  label="RUT Empleador *"
                  placeholder="76.921.766-5"
                  variant="outlined"
                  density="compact"
                  required
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="formAcceso.codigo_fiscalizacion"
                  label="Código de Seguridad Fiscalización *"
                  type="password"
                  variant="outlined"
                  density="compact"
                  required
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="formAcceso.rut_fiscalizador"
                  label="RUT Fiscalizador DT *"
                  placeholder="12.345.678-9"
                  variant="outlined"
                  density="compact"
                  required
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="formAcceso.nombre_fiscalizador"
                  label="Nombre Completo Fiscalizador *"
                  variant="outlined"
                  density="compact"
                  required
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="formAcceso.unidad_dt"
                  label="Inspección / Unidad DT *"
                  placeholder="IPT Santiago Norte"
                  variant="outlined"
                  density="compact"
                  required
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="formAcceso.numero_cometido"
                  label="N° Cometido / Orden Fiscalización *"
                  placeholder="COM-2026-0042"
                  variant="outlined"
                  density="compact"
                  required
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field
                  v-model="formAcceso.email_fiscalizador"
                  label="Correo Institucional DT (opcional)"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" md="6">
                <v-select
                  v-model="formAcceso.origen_acceso"
                  :items="origenesAcceso"
                  item-title="label"
                  item-value="value"
                  label="Origen de Acceso *"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
            </v-row>

            <div class="d-flex justify-end mt-3">
              <v-btn
                type="submit"
                color="blue-darken-4"
                size="large"
                prepend-icon="mdi-shield-key-outline"
                :loading="loadingLogin"
                class="text-none font-weight-bold"
              >
                Ingresar a Consola de Fiscalización DT
              </v-btn>
            </div>
          </v-form>
        </v-card>

        <!-- PASO 2: CONSOLA DE AUDITORÍA IRRESTRICTA -->
        <template v-else>
          <v-card class="pa-4 mb-4 rounded-xl" border elevation="1">
            <div class="d-flex align-center justify-space-between flex-wrap ga-2">
              <div>
                <div class="text-subtitle-1 font-weight-bold text-blue-darken-4">
                  Sesión Activa: {{ sesion.nombre_fiscalizador }} ({{ sesion.rut_fiscalizador }})
                </div>
                <div class="text-caption text-medium-emphasis">
                  {{ sesion.unidad_dt }} • Cometido {{ sesion.numero_cometido }} • Origen: {{ sesion.origen_acceso }}
                </div>
              </div>
              <div class="d-flex align-center ga-2 flex-wrap">
                <v-chip color="blue-darken-3" variant="tonal" size="small">
                  {{ expedientes.length }} expedientes
                </v-chip>
                <v-btn
                  color="success"
                  variant="elevated"
                  size="small"
                  prepend-icon="mdi-folder-zip-outline"
                  :loading="descargandoZip"
                  class="text-none font-weight-bold"
                  @click="descargarZip"
                >
                  Descargar Dossier (.ZIP) {{ seleccionados.length ? `(${seleccionados.length})` : '' }}
                </v-btn>
              </div>
            </div>
          </v-card>

          <!-- Filtros -->
          <v-card class="pa-4 mb-4 rounded-xl" border elevation="1">
            <v-row dense align="center">
              <v-col cols="12" md="3">
                <v-select
                  v-model="filtros.id_proyecto"
                  :items="proyectos"
                  item-title="nombre_proyecto"
                  item-value="id_proyecto"
                  label="Proyecto / Centro de Trabajo"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                />
              </v-col>
              <v-col cols="12" md="2">
                <v-select
                  v-model="filtros.categoria"
                  :items="categorias"
                  item-title="label"
                  item-value="value"
                  label="Tipo Documental"
                  variant="outlined"
                  density="compact"
                  hide-details
                />
              </v-col>
              <v-col cols="12" md="2">
                <v-text-field
                  v-model="filtros.rut_trabajador"
                  label="RUT Trabajador"
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                />
              </v-col>
              <v-col cols="12" md="3">
                <v-text-field
                  v-model="filtros.q"
                  label="Buscar texto..."
                  variant="outlined"
                  density="compact"
                  hide-details
                  clearable
                />
              </v-col>
              <v-col cols="12" md="2">
                <v-btn
                  block
                  color="blue-darken-3"
                  prepend-icon="mdi-magnify"
                  :loading="loadingLista"
                  @click="cargarExpedientes"
                >
                  Filtrar
                </v-btn>
              </v-col>
            </v-row>
          </v-card>

          <!-- Tabla -->
          <v-card class="pa-3 rounded-xl" border elevation="1">
            <v-table density="comfortable">
              <thead>
                <tr>
                  <th style="width: 40px;" />
                  <th>Documento</th>
                  <th>Categoría</th>
                  <th>Trabajador / RUT</th>
                  <th>Correo Particular</th>
                  <th>SHA-256</th>
                  <th>Ratificación DT</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!expedientes.length">
                  <td colspan="8" class="text-center py-8 text-medium-emphasis">
                    Sin expedientes para los filtros seleccionados.
                  </td>
                </tr>
                <tr v-for="item in expedientes" :key="`${item.id_survey}-${item.id_doc}`">
                  <td>
                    <v-checkbox-btn v-model="seleccionados" :value="item.id_doc" density="compact" />
                  </td>
                  <td>
                    <div class="font-weight-medium">{{ item.name_template_srv }}</div>
                    <div class="text-caption text-medium-emphasis">
                      Survey #{{ item.id_survey }} • {{ item.nombre_proyecto }}
                    </div>
                  </td>
                  <td>
                    <v-chip size="x-small" color="blue-grey" variant="tonal">
                      {{ item.categoria }}
                    </v-chip>
                  </td>
                  <td>
                    <div>{{ item.trabajador_nombre }}</div>
                    <div class="text-caption text-medium-emphasis">{{ item.trabajador_rut }}</div>
                  </td>
                  <td>
                    <div class="text-caption">{{ item.email_particular || '—' }}</div>
                    <v-chip
                      v-if="item.estado_envio_email"
                      size="x-small"
                      :color="item.estado_envio_email === 'ENVIADO' ? 'success' : 'warning'"
                      variant="tonal"
                    >
                      {{ item.estado_envio_email }}
                    </v-chip>
                  </td>
                  <td>
                    <span class="text-caption font-weight-medium">
                      {{ item.sha256_hash ? `${item.sha256_hash.slice(0, 10)}...` : 'Por calcular' }}
                    </span>
                  </td>
                  <td>
                    <v-btn
                      v-if="item.ratificado_dt"
                      size="x-small"
                      color="success"
                      variant="flat"
                      prepend-icon="mdi-check-decagram"
                      @click="abrirActaRatificacion(item)"
                    >
                      {{ item.codigo_ratificacion }}
                    </v-btn>
                    <span v-else class="text-caption text-medium-emphasis">Pendiente</span>
                  </td>
                  <td class="text-right">
                    <div class="d-inline-flex ga-1">
                      <v-btn
                        size="x-small"
                        color="blue-darken-3"
                        variant="tonal"
                        prepend-icon="mdi-eye-outline"
                        @click="auditarDoc(item)"
                      >
                        Auditar
                      </v-btn>
                      <v-btn
                        size="x-small"
                        color="amber-darken-3"
                        variant="flat"
                        prepend-icon="mdi-stamper"
                        @click="abrirRatificar(item)"
                      >
                        Ratificar
                      </v-btn>
                    </div>
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-card>
        </template>
      </v-container>
    </v-main>

    <!-- Visor PDF & Custodia -->
    <PdfCustodiaModal
      v-model="modalPdfOpen"
      :id-doc="docActivo?.id_doc"
      :titulo="docActivo?.titulo"
      :archivo-url="docActivo ? `/fiscalizacion-dt/archivo/${docActivo.id_doc}` : ''"
      :trazabilidad-url="docActivo ? `/fiscalizacion-dt/trazabilidad/${docActivo.id_doc}` : ''"
      :bearer-token="tokenDt"
    />

    <!-- Modal Ratificación Electrónica Letra e Ord. DT 428 -->
    <v-dialog v-model="modalRatOpen" max-width="640">
      <v-card class="rounded-xl">
        <v-toolbar color="blue-darken-4" density="compact" dark>
          <v-icon class="ml-3 mr-2">mdi-stamper</v-icon>
          <v-toolbar-title class="text-subtitle-1 font-weight-bold">
            Ratificación Electrónica DT (Ord. N° 428/2026 Letra e)
          </v-toolbar-title>
          <v-btn icon="mdi-close" @click="modalRatOpen = false" />
        </v-toolbar>

        <v-card-text class="pa-4">
          <v-alert type="info" variant="tonal" density="compact" class="mb-3">
            Documento #{{ docRat?.id_doc }} — <strong>{{ docRat?.name_template_srv }}</strong>
          </v-alert>

          <v-select
            v-model="formRat.resultado_fiscalizacion"
            :items="resultadosRat"
            item-title="label"
            item-value="value"
            label="Resultado de la Fiscalización"
            variant="outlined"
            density="compact"
            class="mb-3"
          />

          <v-textarea
            v-model="formRat.glosa_conformidad"
            label="Glosa Oficial de Ratificación *"
            rows="3"
            variant="outlined"
            density="compact"
            class="mb-3"
          />

          <v-text-field
            v-model="formRat.codigo_confirmacion"
            label="Código de Seguridad Fiscalización (Confirmación)"
            type="password"
            variant="outlined"
            density="compact"
            class="mb-3"
          />

          <CanvasFirmaPad
            ref="canvasRatRef"
            label="Firma Manuscrita del Fiscalizador DT *"
            @update:data-url="formRat.trazo_png_base64 = $event"
          />
        </v-card-text>

        <v-card-actions class="pa-4 pt-0 justify-end">
          <v-btn variant="text" @click="modalRatOpen = false">Cancelar</v-btn>
          <v-btn
            color="blue-darken-4"
            variant="elevated"
            prepend-icon="mdi-check-decagram"
            :loading="ratificando"
            @click="enviarRatificacion"
          >
            Emitir Acta Oficial PDF de Ratificación
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snack.open" :color="snack.color" timeout="4000">
      {{ snack.text }}
    </v-snackbar>
  </v-app>
</template>

<script setup>
import { ref, reactive } from 'vue'
import apiAxios from '@/services/api'
import MarcoNormativoBanner from '@/components/dt428/MarcoNormativoBanner.vue'
import PdfCustodiaModal from '@/components/dt428/PdfCustodiaModal.vue'
import CanvasFirmaPad from '@/components/dt428/CanvasFirmaPad.vue'

const tokenDt = ref(sessionStorage.getItem('dt_token') || '')
const sesion = ref(null)
try {
  const saved = sessionStorage.getItem('dt_sesion')
  if (saved) sesion.value = JSON.parse(saved)
} catch {}

const loadingLogin = ref(false)
const errorLogin = ref('')
const loadingLista = ref(false)
const descargandoZip = ref(false)
const ratificando = ref(false)

const formAcceso = reactive({
  rut_empleador: '76.921.766-5',
  codigo_fiscalizacion: '',
  rut_fiscalizador: '',
  nombre_fiscalizador: '',
  email_fiscalizador: '',
  unidad_dt: '',
  numero_cometido: '',
  origen_acceso: 'REMOTO_INTERNET_DT',
})

const origenesAcceso = [
  { value: 'REMOTO_INTERNET_DT', label: 'Acceso Remoto Red DT (Internet)' },
  { value: 'LUGAR_DE_TRABAJO', label: 'En Lugar de Trabajo / Faena' },
]

const categorias = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'CONSENTIMIENTO', label: 'Consentimientos DT' },
  { value: 'IRL_DS44', label: 'IRL D.S. 44' },
  { value: 'EPP', label: 'Entrega EPP' },
  { value: 'CHARLA_AST_COLECTIVA', label: 'Charlas y AST' },
  { value: 'INSPECCION_SST', label: 'Inspecciones SST' },
]

const resultadosRat = [
  { value: 'RATIFICADO_CONFORME', label: 'Ratificado Conforme' },
  { value: 'RATIFICADO_CON_ALCANCE', label: 'Ratificado con Alcance / Observación' },
]

const filtros = reactive({
  id_proyecto: null,
  categoria: 'TODOS',
  rut_trabajador: '',
  q: '',
})

const proyectos = ref([])
const expedientes = ref([])
const seleccionados = ref([])

const modalPdfOpen = ref(false)
const docActivo = ref(null)

const modalRatOpen = ref(false)
const docRat = ref(null)
const canvasRatRef = ref(null)
const formRat = reactive({
  resultado_fiscalizacion: 'RATIFICADO_CONFORME',
  glosa_conformidad: 'Se verifica integridad criptográfica SHA-256, trazabilidad de firmas FES y disponibilidad documental conforme al Ord. DT N° 428/2026.',
  codigo_confirmacion: '',
  trazo_png_base64: '',
})

const snack = reactive({ open: false, text: '', color: 'success' })
function notify(text, color = 'success') {
  snack.text = text
  snack.color = color
  snack.open = true
}

function dtHeaders() {
  return { Authorization: `Bearer ${tokenDt.value}` }
}

async function ingresarDt() {
  errorLogin.value = ''
  loadingLogin.value = true
  try {
    const { data } = await apiAxios.post('/fiscalizacion-dt/acceso', { ...formAcceso })
    tokenDt.value = data.token
    sesion.value = data.sesion
    sessionStorage.setItem('dt_token', data.token)
    sessionStorage.setItem('dt_sesion', JSON.stringify(data.sesion))
    await cargarExpedientes()
  } catch (err) {
    errorLogin.value = err?.response?.data?.error || 'Error acreditando sesión DT.'
  } finally {
    loadingLogin.value = false
  }
}

function cerrarSesionDt() {
  tokenDt.value = ''
  sesion.value = null
  expedientes.value = []
  sessionStorage.removeItem('dt_token')
  sessionStorage.removeItem('dt_sesion')
}

async function cargarExpedientes() {
  if (!tokenDt.value) return
  loadingLista.value = true
  try {
    const { data } = await apiAxios.get('/fiscalizacion-dt/expedientes', {
      params: { ...filtros },
      headers: dtHeaders(),
    })
    proyectos.value = Array.isArray(data?.proyectos) ? data.proyectos : []
    expedientes.value = Array.isArray(data?.expedientes) ? data.expedientes : []
  } catch (err) {
    notify(err?.response?.data?.error || 'Error consultando expedientes DT', 'error')
  } finally {
    loadingLista.value = false
  }
}

function auditarDoc(item) {
  docActivo.value = { id_doc: item.id_doc, titulo: `${item.name_template_srv} (#${item.id_survey})` }
  modalPdfOpen.value = true
}

function abrirActaRatificacion(item) {
  docActivo.value = { id_doc: item.id_doc_acta_ratificacion, titulo: `Acta Ratificación ${item.codigo_ratificacion}` }
  modalPdfOpen.value = true
}

function abrirRatificar(item) {
  docRat.value = item
  formRat.trazo_png_base64 = ''
  formRat.codigo_confirmacion = formAcceso.codigo_fiscalizacion || ''
  modalRatOpen.value = true
  setTimeout(() => canvasRatRef.value?.limpiar?.(), 100)
}

async function enviarRatificacion() {
  if (!formRat.trazo_png_base64) {
    notify('Dibuja tu firma manuscrita en el recuadro para ratificar.', 'error')
    return
  }
  ratificando.value = true
  try {
    const { data } = await apiAxios.post(
      '/fiscalizacion-dt/ratificar',
      {
        id_doc_auditado: docRat.value.id_doc,
        id_survey: docRat.value.id_survey,
        resultado_fiscalizacion: formRat.resultado_fiscalizacion,
        glosa_conformidad: formRat.glosa_conformidad,
        codigo_confirmacion: formRat.codigo_confirmacion,
        trazo_png_base64: formRat.trazo_png_base64,
      },
      { headers: dtHeaders() }
    )
    modalRatOpen.value = false
    notify(`Acta oficial ${data.codigo_ratificacion} emitida y sellada.`)
    await cargarExpedientes()
  } catch (err) {
    notify(err?.response?.data?.error || 'Error emitiendo ratificación DT', 'error')
  } finally {
    ratificando.value = false
  }
}

async function descargarZip() {
  descargandoZip.value = true
  try {
    const res = await apiAxios.post(
      '/fiscalizacion-dt/dossier-zip',
      { ids_doc: seleccionados.value, filtros: { ...filtros } },
      { headers: dtHeaders(), responseType: 'blob' }
    )
    const url = URL.createObjectURL(new Blob([res.data], { type: 'application/zip' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `Dossier_DT_Terracon_${sesion.value?.numero_cometido || 'FISCALIZACION'}.zip`
    a.click()
    URL.revokeObjectURL(url)
    notify('Dossier ZIP DT descargado correctamente.')
  } catch (err) {
    notify(err?.response?.data?.error || 'Error generando Dossier ZIP', 'error')
  } finally {
    descargandoZip.value = false
  }
}

if (tokenDt.value && sesion.value) {
  cargarExpedientes()
}
</script>
