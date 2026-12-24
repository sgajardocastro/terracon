<template>
  <div class="login-page">
    <v-img
      class="mx-auto my-6"
      max-width="150"
      src="/img/logo.png"
    ></v-img>

    <v-card
      class="mx-auto pa-8 pb-8 login-card"
      elevation="0"
      max-width="448"
      rounded="lg"
    >
      <h1 class="mb-4 login-title">Acceso</h1>

      <!-- Avisos según estado de conexión -->
      <v-alert
        v-if="!isOnline && !tieneSesionLocal"
        type="warning"
        variant="tonal"
        density="compact"
        class="mb-4"
      >
        Estás sin conexión a internet.
        Para iniciar sesión por primera vez necesitas estar conectado.
      </v-alert>

      <v-alert
        v-else-if="!isOnline && tieneSesionLocal"
        type="info"
        variant="tonal"
        density="compact"
        class="mb-4"
      >
        Estás sin conexión, pero ya tienes una sesión guardada.
        Puedes seguir usando la app con los datos locales.
      </v-alert>

      <!-- Bloque Login -->
      <div class="login-section">
      <v-form @submit.prevent="login">
        <div class="text-subtitle-1 text-medium-emphasis">
          Usuario / Email *
        </div>

        <v-text-field
          v-model="username"
          density="compact"
          placeholder="Ingresar Usuario"
          variant="outlined"
          autocomplete="username"
          hide-details="auto"
          :disabled="!isOnline && !tieneSesionLocal"
        ></v-text-field>

        <div
          class="text-subtitle-1 text-medium-emphasis d-flex align-center justify-space-between mt-4"
        >
          Contraseña *
        </div>

        <v-text-field
          v-model="password"
          :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'"
          :type="visible ? 'text' : 'password'"
          density="compact"
          placeholder="Ingresar Contraseña"
          variant="outlined"
          autocomplete="current-password"
          hide-details="auto"
          @click:append-inner="visible = !visible"
          :disabled="!isOnline && !tieneSesionLocal"
        ></v-text-field>

        <v-btn
          block
          color="#2A3C67"
          class="mt-4 mb-4 access-btn"
          size="large"
          type="submit"
          :disabled="(!isOnline && !tieneSesionLocal) || !username || !password"
        >
          Acceder
        </v-btn>
      </v-form>

      <div class="d-flex justify-center">
        <div ref="googleBtnRef"></div>
      </div>
      </div>

      <!-- Bloque Descarga -->
      <div class="download-section">
        <div class="text-center text-caption text-medium-emphasis">
          Continua con la web o descarga la App de Terracon
        </div>

        <div class="mt-3 d-flex justify-center">
          <v-btn
            :href="apkUrl"
            target="_blank"
            rel="noopener"
            variant="flat"
            color="#f59e0b"
            class="download-btn"
            prepend-icon="mdi-download"
          >
            Descagar App
          </v-btn>
        </div>
      </div>
    </v-card>
  </div>
  <v-dialog v-model="dialogSync" width="auto">
    <v-card>
      <v-card-text class="text-center py-6">
        <v-progress-circular indeterminate color="primary" />
        <div class="mt-4">
          Sincronizando datos para uso offline...
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useNetworkStatus } from '@/composables/useNetworkStatus'
import { useRouter } from 'vue-router'
import apiAxios from '@/services/api'
import { useUserDetailStore } from '@/store/userDetail'

/* eslint-disable */
const userDetailStore = useUserDetailStore()

const router = useRouter()
const username = ref('')
const password = ref('')
const visible = ref(false)
const JWT = ref('')
const usuariosRoles = ref(null)
const googleBtnRef = ref(null)
const dialogSync = ref(false) // 🔹 nuevo

const { isOnline } = useNetworkStatus()
const apkFile = process.env.VUE_APP_APK_FILE || 'app-release-signed.apk'
const apkUrl = `${process.env.BASE_URL}${apkFile}`

// 👉 Detectamos si ya hay sesión local (userDetailStore o localStorage)
const tieneSesionLocal = computed(() => {
  return !!userDetailStore.userDetail?.id_user
})

const hasCnxRole = computed(() => {
  const u = userDetailStore.userDetail
  const idUser = u?.id_user
  const roles = u?.usuarioRoles
  if (!idUser || !Array.isArray(roles)) return false

  const rolesUsuario = roles.filter(r => String(r.id_user) === String(idUser))
  return rolesUsuario.some(rol => {
    const normalized = String(rol?.name_rol || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toUpperCase()
    return normalized.startsWith('CNX') || normalized.includes('CONEXION')
  })
})

const GOOGLE_CLIENT_ID = '900336188439-v2jr120b65dcvbi5j26kst05ldl73uou.apps.googleusercontent.com'

onMounted(async () => {
  // Si ya hay sesión guardada y estamos offline, entramos directo
  if (!isOnline.value && tieneSesionLocal.value) {
    console.log('[PWA] Offline con sesión válida, entrando directo...')
    if (hasCnxRole.value) {
      router.replace({ path: '/asignaciones' })
    } else {
      router.replace({ name: 'PPD2' })
    }
    return
  }

  await obtenerUsuariosRoles()
  initGoogleIdentity()
})

async function obtenerUsuariosRoles() {
  const url = '/servicio/leanglobal/obtenerUsuariosRoles'
  try {
    const response = await apiAxios.get(url)
    usuariosRoles.value = response.data
  } catch (error) {
    console.error('❌ Error al obtener usuariosRoles:', error?.response || error)
  }
}

function normalizeRut (input) {
  const r = String(input || '').trim()
  if (!r) return ''
  let out = r.replace(/\./g, '').replace(/\s+/g, '')
  out = out.replace(/k$/i, 'K')
  return out
}

function normalizeText (value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toUpperCase()
}

function getCargoFromUser (user) {
  let jsonData = user?.json_data
  if (typeof jsonData === 'string') {
    try {
      jsonData = JSON.parse(jsonData)
    } catch {
      jsonData = null
    }
  }

  return String(
    jsonData?.cargo ??
    user?.cargo_ext ??
    user?.cargo ??
    ''
  ).trim()
}

function isLikelyRut (input) {
  const rut = normalizeRut(input)
  return /^[0-9]+-?[0-9K]$/.test(rut)
}

async function getEmailByRut (rutRaw) {
  const rutNorm = normalizeRut(rutRaw)
  if (!rutNorm) return ''
  try {
    const resp = await apiAxios.get(`/usuarios/mail-rut/${encodeURIComponent(rutNorm)}`)
    return resp.data?.data?.email || resp.data?.email || ''
  } catch (error) {
    console.warn('[PWA] No se pudo resolver email por RUT:', error?.response?.status || error?.message)
    return ''
  }
}

function decodeEmailFromGoogleCredential (credential) {
  try {
    const base64Url = String(credential || '').split('.')[1]
    if (!base64Url) return ''
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)?.email || ''
  } catch (e) {
    console.error('[PWA] Error al decodificar credential de Google:', e)
    return ''
  }
}

async function loginGoogleBackend (idToken) {
  try {
    const res = await apiAxios.post('/auth/login-google', { token: idToken })
    if (res?.data?.token) return res
  } catch (e) {
    console.warn('[PWA] Fallback login Google endpoint 1:', e?.response?.status || e?.message)
  }

  return apiAxios.post('/auth/google/login', { id_token: idToken })
}

async function resolveAuthIdentifier (rawInput, loginData) {
  const fromBackend = loginData?.user?.email || loginData?.email || ''
  if (fromBackend) return fromBackend

  const value = String(rawInput || '').trim()
  if (!value) return ''
  if (value.includes('@')) return value

  if (isLikelyRut(value)) {
    const emailByRut = await getEmailByRut(value)
    if (emailByRut) return emailByRut
  }

  return value
}

// --- GOOGLE GIS ---

function initGoogleIdentity() {
  const initGIS = () => {
    // eslint-disable-next-line no-undef
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleGoogleCredential,
      auto_select: false,
      cancel_on_tap_outside: true
    })

    if (googleBtnRef.value) {
      // eslint-disable-next-line no-undef
      google.accounts.id.renderButton(googleBtnRef.value, {
        type: 'standard',
        shape: 'rectangular',
        theme: 'outline',
        text: 'continue_with',
        size: 'large',
        logo_alignment: 'left',
      })
    }
    // Si quisieras One Tap:
    // google.accounts.id.prompt()
  }

  const waitForGIS = () => {
    if (window.google?.accounts?.id) {
      initGIS()
    } else {
      setTimeout(waitForGIS, 100)
    }
  }

  waitForGIS()
}

// Opcional: botón custom para lanzar One Tap (si luego lo agregas en el template)
function loginWithGoogle() {
  if (!window.google?.accounts?.id) return
  // eslint-disable-next-line no-undef
  google.accounts.id.prompt()
}

// Respuesta de Google (ID Token en response.credential)
async function handleGoogleCredential(response) {
  try {
    console.log('[GOOGLE PWA] Credential recibida:', response)

    if (!response || !response.credential) {
      console.warn('[GOOGLE PWA] No se recibió response.credential')
      return
    }

    // 1) Enviar SOLO el ID Token al backend
    const idToken = response.credential

    const loginResponse = await loginGoogleBackend(idToken)

    // Guardamos token y datos básicos
    localStorage.setItem('token', loginResponse.data.token)
    JWT.value = loginResponse.data.token

    const emailFromGoogle = await resolveAuthIdentifier(
      decodeEmailFromGoogleCredential(idToken),
      loginResponse.data
    )
    await authorization(emailFromGoogle || username.value)

    // 🔹 Igual que arriba, precalentar cache
    await sincronizarDatosIniciales()

    if (hasCnxRole.value) {
      router.push({ path: '/asignaciones' })
    } else {
      router.push({ name: 'PPD2' })
    }
  } catch (error) {
    console.error('❌ Error en login con Google (PWA):', error?.response || error)
  }
}

// --- LOGIN NORMAL (POP3 vía backend) ---
async function login() {
  // Si estoy offline y NO tengo sesión → no puedo validar
  if (!isOnline.value && !tieneSesionLocal.value) {
    console.warn('Intento de login sin conexión y sin sesión previa')
    return
  }

  // Si estoy offline pero tengo sesión → entro directo
  if (!isOnline.value && tieneSesionLocal.value) {
    console.log('[PWA] Offline con sesión válida, entrando sin validar...')
    if (hasCnxRole.value) {
      router.replace({ path: '/asignaciones' })
    } else {
      router.replace({ name: 'PPD2' })
    }
    return
  }

  // 👇 Aquí login normal online
  try {
    const response = await apiAxios.post(
      '/auth/login-email',
      {
        email: username.value,
        password: password.value
      }
    )

    localStorage.setItem('token', response.data.token)
    JWT.value = response.data.token

    const authIdentifier = await resolveAuthIdentifier(username.value, response.data)
    await authorization(authIdentifier || username.value)   // aquí se rellena userDetailStore.userDetail
    
    // 🔹 Precalentamos cache de APIs importantes
    await sincronizarDatosIniciales()

    if (hasCnxRole.value) {
      router.push({ path: '/asignaciones' })
    } else {
      router.push({ name: 'PPD2' })
    }
  } catch (error) {
    console.error('❌ Error en login:', error?.response || error)
  }
}

async function authorization(emailParam) {
  if (!JWT.value) {
    console.warn('⚠️ No hay token en PWA')
    return
  }
  try {
    const response = await apiAxios.post(
      '/auth/users/email',
      { email: emailParam || username.value }
    )

    const user = Array.isArray(response.data) ? response.data[0] : response.data

    const userData = {
      ...user,
      usuarioRoles: usuariosRoles.value || []
    }

    userDetailStore.userDetail = userData   // 👈 basta esto, el plugin lo persiste

    const cargo = getCargoFromUser(userData)
    if (normalizeText(cargo) === 'JEFE CUADRILLA') {
      console.log('[PWA][CargoDetect] Usuario con cargo JEFE CUADRILLA detectado', {
        id_user: userData?.id_user,
        email: userData?.email,
        cargo
      })
    }
  } catch (error) {
    console.error('❌ Error en autorización (PWA):', error?.response || error)
  }
}

async function sincronizarDatosIniciales () {
  // Sólo tiene sentido si estamos online
  if (!isOnline.value) return

  dialogSync.value = true

  try {
    const idUser = userDetailStore.userDetail?.id_user

    // 1) Primero disparamos en paralelo las APIs "grandes"
    const procesosReq = apiAxios.get(
      '/servicio/leanglobal/procesosSurveyV3'
    )

    const flujosReq = apiAxios.get(
      '/servicio/leanglobal/flujosAprobacion',
      {
        params: {
          fecha_desde: '',
          fecha_hasta: '',
          'ts.id_empresa_cliente': '',
          'ts.id_proyecto': ''
        }
      }
    )

    const flujosStepsReq = apiAxios.get(
      '/servicio/leanglobal/flujosAprobacionSteps'
    )

    const usuariosRolesReq = apiAxios.get(
      '/servicio/leanglobal/obtenerUsuariosRoles'
    )

    const rolesReq = apiAxios.get(
      '/servicio/leanglobal/obtenerRoles'
    )

    const notifsReq = idUser
      ? apiAxios.get(
          '/servicio/leanglobal/obtenerNortificaciones',
          { params: { id_user_target: idUser } }
        )
      : Promise.resolve()

    // Esperamos todas esas
    const [
      procesosResp,
      flujosResp,
      flujosStepsResp,
      usuariosRolesResp,
      rolesResp,
      notifsResp
    ] = await Promise.all([
      procesosReq,
      flujosReq,
      flujosStepsReq,
      usuariosRolesReq,
      rolesReq,
      notifsReq
    ])

    console.log('[Login] Sincronización base OK (listas principales cacheadas)')

    // 2) A partir de procesosSurveyV3, armamos la lista de censos del usuario
    let data = Array.isArray(procesosResp.data?.datos)
      ? procesosResp.data.datos
      : []

    // Misma lógica de CensoBHP.vue
    const propios = (data ?? []).filter(it =>
      it.estado_srv !== 'APROBADO' &&
      it.estado_srv !== 'Pre Creado' &&
      it.estado_srv !== 'VERIFICACION' &&
      it.id_user == idUser &&
      it.desc_template_srv !== 'PPD'
    )

    // Ordenar por id_survey desc igual que en Censo
    const toNum = v => (typeof v === 'number' ? v : parseInt(String(v), 10) || 0)
    propios.sort((a, b) => toNum(b.id_survey) - toNum(a.id_survey))

    // ⚠️ Opcional: limitar a N más recientes para no matar al usuario
    const limite = 50
    const aPrefetchear = propios.slice(0, limite)

    console.log(`[Login] Prefetch de detalles para ${aPrefetchear.length} censos`)

    // 3) Prefetch de detalles de inspección por cada id_survey
    const detallePromises = aPrefetchear.map(s =>
      apiAxios.get(
        // 🔴 CAMBIA ESTA URL POR LA QUE OCUPAS EN LA VISTA DE INSPECCIÓN
        // Ejemplo: /servicio/leanglobal/inspeccionDetalle?id_survey=...
        '/servicio/leanglobal/procesosSurveyDetail',
        {
          params: { id_survey: s.id_survey }
        }
      )
    )
    
    console.log("aPrefetchear", aPrefetchear);
    // Usamos allSettled para que si un detalle falla, no caiga toda la sync
    await Promise.allSettled(detallePromises)

    console.log('[Login] Prefetch de detalles de inspección completado')

    // El SW ya tiene en cache:
    // - procesosSurveyV3
    // - flujosAprobacion / Steps
    // - usuariosRoles / roles
    // - notificaciones
    // - detalleInspección por id_survey (para los N primeros)
  } catch (e) {
    console.error('[Login] Error en sincronización inicial:', e)
  } finally {
    dialogSync.value = false
  }
}


</script>

<style scoped>
.login-page {
  min-height: 100%;
  background: #f6f8fc;
  padding-bottom: 16px;
}

.login-card {
  border: 1px solid #dbe5f1;
  box-shadow: 0 12px 28px rgba(7, 34, 77, 0.08);
}

.login-title {
  color: #0b87c0;
  font-weight: 800;
  letter-spacing: 0.2px;
}

.login-section {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 14px;
  background: #ffffff;
}

.download-section {
  border: 1px dashed #f2c36b;
  border-radius: 12px;
  padding: 12px;
  background: #fff8ea;
  margin-top: 12px;
}

.download-btn {
  color: #1f2937 !important;
  font-weight: 700;
}

.access-btn {
  font-weight: 700;
  background: linear-gradient(90deg, #1d4ed8 0%, #2563eb 42%, #3b82f6 100%) !important;
  color: #ffffff !important;
}

.access-btn:deep(.v-btn__overlay) {
  opacity: 0 !important;
}

.access-btn.v-btn--disabled {
  background: linear-gradient(90deg, #1d4ed8 0%, #2563eb 42%, #3b82f6 100%) !important;
  color: #ffffff !important;
  opacity: 1 !important;
}
</style>
