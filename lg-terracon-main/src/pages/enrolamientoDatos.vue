<template>
  <DashboardLayout>
    <v-container fluid>
      <MarcoNormativoBanner ambito="CONSENTIMIENTO_DT428" />

      <v-card class="mt-2 sombra-resaltada rounded-xl">
        <v-card-title class="bg-blue-darken-3 text-white py-3 enrol-title">
          <v-icon start icon="mdi-shield-check-outline" />
          Autoenrolamiento Legal y Consentimiento Electrónico (Ord. DT N° 428/2026)
        </v-card-title>

        <v-card-text class="pt-4">
          <v-row class="align-center" dense>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="rut"
                label="RUT"
                variant="outlined"
                density="compact"
                hide-details
                readonly
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-text-field
                v-model="correo"
                label="Correo Institucional (Solo Login)"
                variant="outlined"
                density="compact"
                hide-details
                readonly
              />
            </v-col>
            <v-col cols="12" sm="4">
              <v-btn
                color="primary"
                class="w-100 enrol-btn"
                :loading="enviando"
                @click="completarEnrolamiento"
              >
                {{ modalidadPapel ? 'Registrar Opción Papel' : 'Guardar y Firmar Consentimiento DT' }}
              </v-btn>
            </v-col>
          </v-row>

          <v-radio-group v-model="modalidadPapel" inline class="mt-4">
            <v-radio :value="false" label="Acepto documentación laboral electrónica con firma FES (Ley 19.799 / Ord. DT 428)" />
            <v-radio :value="true" label="Solicito modalidad en soporte papel físico" />
          </v-radio-group>

          <v-form ref="form" v-model="formValido" autocomplete="off" class="mt-2">
            <v-row dense>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="name_frst"
                  label="* Primer Nombre"
                  variant="outlined"
                  density="compact"
                  :rules="[reglas.requerido]"
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="name_sec"
                  label="Segundo Nombre"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="apellido_pat"
                  label="* Apellido Paterno"
                  variant="outlined"
                  density="compact"
                  :rules="[reglas.requerido]"
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="apellido_mat"
                  label="Apellido Materno"
                  variant="outlined"
                  density="compact"
                />
              </v-col>
            </v-row>

            <template v-if="!modalidadPapel">
              <v-row dense>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="email_particular"
                    label="* Correo Electrónico Particular (NO @terracon.cl)"
                    placeholder="tu.nombre@gmail.com"
                    variant="outlined"
                    density="compact"
                    :rules="[reglas.correoParticular]"
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="movil"
                    label="* Celular"
                    variant="outlined"
                    density="compact"
                    :rules="[reglas.celular]"
                    placeholder="+56912345678"
                  />
                </v-col>
                <v-col cols="12" sm="6">
                  <v-text-field
                    v-model="pass_hash_fes"
                    label="* Define tu Clave FES (4 dígitos)"
                    variant="outlined"
                    density="compact"
                    type="password"
                    :rules="[reglas.claveFES]"
                    autocomplete="new-password"
                  />
                </v-col>
              </v-row>
            </template>
            <template v-else>
              <v-textarea
                v-model="motivo_modalidad_papel"
                label="* Justificación / Constancia de Opción por Soporte Papel"
                variant="outlined"
                density="compact"
                rows="3"
                :rules="[v => (String(v || '').trim().length >= 10) || 'Ingresa al menos 10 caracteres']"
              />
            </template>
          </v-form>
        </v-card-text>
      </v-card>
    </v-container>

    <v-dialog v-model="dialogConfirmacion" max-width="420">
      <v-card>
        <v-card-text class="py-6 text-center">
          <v-progress-circular v-if="cargandoDialogo" indeterminate color="primary" size="42" class="mb-3" />
          <div>{{ mensajeDialogo }}</div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <FirmaDialog
      v-model="dialogFirmaConsentimiento"
      :pdf-url="pdfUrlConsentimiento"
      :detalle-flujo="detalleConsentimiento"
      :roles="roles"
      :motivos-rechazo="motivosRechazo"
      @firmado="onConsentimientoFirmado"
    />

    <v-snackbar v-model="snack.open" :color="snack.color" timeout="4500">
      {{ snack.text }}
    </v-snackbar>
  </DashboardLayout>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import DashboardLayout from '../layouts/dashboard.vue'
import { useUserDetailStore } from '@/stores/userDetail'
import apiAxios from '@/services/api'
import FirmaDialog from '@/components/FirmaDialog.vue'
import MarcoNormativoBanner from '@/components/dt428/MarcoNormativoBanner.vue'

const router = useRouter()
const userDetailStore = useUserDetailStore()

const form = ref(null)
const formValido = ref(false)
const enviando = ref(false)

const id_user = ref('')
const rut = ref('')
const correo = ref('')
const name_frst = ref('')
const name_sec = ref('')
const apellido_pat = ref('')
const apellido_mat = ref('')
const email_particular = ref('')
const movil = ref('')
const pass_hash_fes = ref('')
const modalidadPapel = ref(false)
const motivo_modalidad_papel = ref('')

const cargandoDialogo = ref(false)
const mensajeDialogo = ref('Enviando datos...')
const dialogConfirmacion = ref(false)

const dialogFirmaConsentimiento = ref(false)
const detalleConsentimiento = ref(null)
const pdfUrlConsentimiento = ref('')

const roles = ref([])
const motivosRechazo = ref([])

const snack = reactive({ open: false, text: '', color: 'error' })
function notify(text, color = 'error') {
  snack.text = text
  snack.color = color
  snack.open = true
}

const ARCHIVO_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://servidor.leanglobal.cl/lean-services-dev/api'

const reglas = {
  requerido: v => !!String(v || '').trim() || 'Este campo es obligatorio',
  correoParticular: v => {
    const clean = String(v || '').trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) return 'Correo particular inválido'
    if (clean.endsWith('@terracon.cl') || clean.endsWith('.terracon.cl')) {
      return 'Ord. DT 428/2026: prohibido usar correo corporativo @terracon.cl'
    }
    return true
  },
  celular: v => /^\+56\d{9}$/.test(String(v ?? '').trim()) || 'Celular inválido (ej: +56912345678)',
  claveFES: v => {
    if (!/^\d{4}$/.test(v)) return 'Debe ser de 4 dígitos'
    if (/^(.)\1+$/.test(v)) return 'No puede tener todos los dígitos iguales'
    return true
  }
}

watch(movil, (val) => {
  let v = String(val ?? '').replace(/[^\d+]/g, '')
  if (!v) return
  if (!v.startsWith('+')) {
    movil.value = `+56${v.replace(/\D/g, '').slice(0, 9)}`
  }
})

async function hashSHA256(texto) {
  const encoder = new TextEncoder()
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(texto))
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('')
}

onMounted(async () => {
  const u = userDetailStore.userDetail || {}
  id_user.value = u.id_user || ''
  rut.value = u.rut || ''
  correo.value = u.email || ''
  name_frst.value = u.name_frst || ''
  apellido_pat.value = u.apellido_pat || ''
  const [r1, r2] = await Promise.all([
    apiAxios.get('/servicio/leanglobal/obtenerRoles').catch(() => ({ data: [] })),
    apiAxios.get('/servicio/leanglobal/obtnerMotivosRechazo').catch(() => ({ data: [] })),
  ])
  roles.value = Array.isArray(r1.data) ? r1.data : []
  motivosRechazo.value = Array.isArray(r2.data) ? r2.data : []
})

async function completarEnrolamiento() {
  if (form.value) {
    const ok = await form.value.validate()
    if (!ok.valid) {
      notify('Revisa los campos obligatorios antes de continuar.')
      return
    }
  }

  enviando.value = true
  cargandoDialogo.value = true
  mensajeDialogo.value = modalidadPapel.value
    ? 'Registrando opción de soporte papel...'
    : 'Validando datos y preparando Acuerdo DT 428...'
  dialogConfirmacion.value = true

  try {
    if (modalidadPapel.value) {
      await apiAxios.put('/usuarios/enrolamiento', {
        id_user: id_user.value,
        rut: rut.value,
        name_frst: name_frst.value,
        name_sec: name_sec.value,
        apellido_pat: apellido_pat.value,
        apellido_mat: apellido_mat.value,
        movil: movil.value,
        modalidad_papel: true,
        motivo_modalidad_papel: motivo_modalidad_papel.value,
      })
      localStorage.setItem('flag_proc_enrol', 'false')
      dialogConfirmacion.value = false
      notify('Opción de soporte papel registrada correctamente.', 'success')
      router.push('/mis-documentos')
      return
    }

    const hash = await hashSHA256(pass_hash_fes.value)
    await apiAxios.put('/usuarios/enrolamiento', {
      id_user: id_user.value,
      rut: rut.value,
      correo: correo.value,
      name_frst: name_frst.value,
      name_sec: name_sec.value,
      apellido_pat: apellido_pat.value,
      apellido_mat: apellido_mat.value,
      email_particular: email_particular.value.trim().toLowerCase(),
      email_alternativo: email_particular.value.trim().toLowerCase(),
      movil: movil.value,
      pass_hash_fes: hash,
      modalidad_papel: false,
    })

    const { data } = await apiAxios.post('/survey/consentimiento-enrolamiento', {
      id_user: id_user.value,
      rut: rut.value,
    })
    detalleConsentimiento.value = data
    const step = data?.detalles?.[0] || null
    const docName = step?.name_doc_interno_in || step?.name_doc_interno_out || null
    pdfUrlConsentimiento.value = docName ? `${ARCHIVO_BASE_URL}/archivo/terracon/${docName}` : ''
    dialogConfirmacion.value = false
    dialogFirmaConsentimiento.value = true
  } catch (err) {
    dialogConfirmacion.value = false
    notify(err?.response?.data?.error || 'Error al procesar el enrolamiento.')
  } finally {
    cargandoDialogo.value = false
    enviando.value = false
  }
}

async function onConsentimientoFirmado() {
  dialogFirmaConsentimiento.value = false
  cargandoDialogo.value = true
  mensajeDialogo.value = 'Sellando consentimiento y enviando copia a tu correo particular...'
  dialogConfirmacion.value = true
  try {
    await apiAxios.post('/usuarios/enrolamiento/finalizar-consentimiento', {
      id_user: id_user.value,
      id_survey: detalleConsentimiento.value?.id_survey,
    })
    localStorage.setItem('flag_proc_enrol', 'false')
    dialogConfirmacion.value = false
    notify('Enrolamiento DT 428 completado. Copia enviada a tu correo particular.', 'success')
    router.push('/mis-documentos')
  } catch (err) {
    dialogConfirmacion.value = false
    notify(err?.response?.data?.error || 'Error finalizando consentimiento DT.')
  } finally {
    cargandoDialogo.value = false
  }
}
</script>
