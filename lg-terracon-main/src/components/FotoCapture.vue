<template>
  <div class="photo-capture-card" :class="{ 'photo-capture-card--compact': props.compact }">
    <div class="photo-head-row">
      <div v-if="props.label" class="photo-capture-title">
        {{ props.label }}
      </div>
      <div class="photo-head-actions">
        <!-- Botón cámara foto -->
        <v-btn icon size="small" class="photo-action-btn" title="Tomar foto" @click="triggerInput('camera')"
          :disabled="(maxFotos && galeria.length >= maxFotos) || disabled || uploading">
          <v-icon>mdi-camera</v-icon>
        </v-btn>

        <!-- Botón cámara video -->
        <v-btn icon size="small" class="photo-action-btn" title="Grabar video" @click="triggerInput('video')"
          :disabled="(maxFotos && galeria.length >= maxFotos) || disabled || uploading">
          <v-icon>mdi-video</v-icon>
        </v-btn>

        <!-- Botón galería (fotos o videos) -->
        <v-btn icon size="small" class="photo-action-btn" title="Seleccionar foto o video desde galería" @click="triggerInput('gallery')"
          :disabled="(maxFotos && galeria.length >= maxFotos) || disabled || uploading">
          <v-icon>mdi-image</v-icon>
        </v-btn>
      </div>
    </div>

    <div class="d-flex align-center gap-4">
      <!-- INPUT SOLO CÁMARA FOTO -->
      <v-file-input ref="fileInputCamera" accept="image/*" label="Tomar foto" prepend-icon="mdi-camera"
        @change="onFileChange" capture="environment" show-size outlined multiple hide-details
        class="flex-grow-1 d-none" />

      <!-- INPUT SOLO CÁMARA VIDEO -->
      <v-file-input ref="fileInputVideo" accept="video/*" label="Grabar video" prepend-icon="mdi-video"
        @change="onFileChange" capture="environment" show-size outlined multiple hide-details
        class="flex-grow-1 d-none" />

      <!-- INPUT GALERÍA / ARCHIVOS (IMAGEN O VIDEO) -->
      <v-file-input ref="fileInputGallery" accept="image/*,video/*" label="Seleccionar desde galería" prepend-icon="mdi-image"
        @change="onFileChange" show-size outlined multiple hide-details class="flex-grow-1 d-none" />

      <div class="my-1 d-flex" style="gap: 6px;"></div>
    </div>

    <div v-if="uploading" class="mb-2">
      <v-progress-linear indeterminate color="primary" height="4" rounded />
      <div class="text-caption text-primary mt-1">Subiendo archivo...</div>
    </div>

    <v-alert
      v-if="uploadError"
      type="error"
      variant="tonal"
      density="compact"
      closable
      class="mb-2 text-caption"
      @click:close="uploadError = ''"
    >
      {{ uploadError }}
    </v-alert>

    <v-row>
      <v-col v-for="(image, index) in (props.galeria || [])" :key="index" class="d-flex child-flex" cols="3">
        <div
          v-if="isVideoItem(image)"
          class="bg-grey-darken-3 d-flex align-center justify-center photo-thumb"
          style="aspect-ratio: 1; width: 100%; position: relative; overflow: hidden;"
          @click="openPreview(image)"
        >
          <video
            :src="getImageSrc(image)"
            muted
            preload="metadata"
            style="width: 100%; height: 100%; object-fit: cover;"
          />
          <v-icon
            color="white"
            size="30"
            style="position: absolute; text-shadow: 0 0 6px rgba(0,0,0,0.6);"
          >
            mdi-play-circle
          </v-icon>
          <v-btn v-if="!disabled" icon size="x-small" color="red" class="ma-1 photo-remove-btn"
            style="position: absolute; top: 0; right: 0; z-index: 2;" @click.stop="removeImage(index)">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>
        <v-img v-else :src="getImageSrc(image)" aspect-ratio="1" class="bg-grey-lighten-2 photo-thumb" cover
          @click="openPreview(image)">
          <!-- Loader mientras carga -->
          <template #placeholder>
            <v-row class="fill-height ma-0" justify="center" align="center">
              <v-progress-circular color="grey-lighten-5" indeterminate />
            </v-row>
          </template>

          <!-- Botón de eliminar -->
          <template #default>
            <v-btn v-if="!disabled" icon size="x-small" color="red" class="ma-1 photo-remove-btn"
              style="position: absolute; top: 0; right: 0; z-index: 2;" @click.stop="removeImage(index)">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </template>
        </v-img>
      </v-col>
    </v-row>
    <!-- Seccion de comentario -->
    <v-textarea v-if="showObservacion" v-model="localObs" label="Comentario General" rows="2" max-rows="3" auto-grow
      density="compact" variant="outlined" class="mt-2 bg-white compact-comment" :disabled="disabled" />

    <v-dialog v-model="previewOpen" max-width="820">
      <v-card class="preview-card">
        <v-card-actions class="justify-end py-2">
          <v-btn icon="mdi-close" variant="text" @click="previewOpen = false" />
        </v-card-actions>
        <v-card-text class="pt-0 d-flex align-center justify-center">
          <video
            v-if="isVideoItem(previewItem)"
            :src="previewSrc"
            controls
            autoplay
            style="max-height: 70vh; max-width: 100%;"
            class="rounded"
          />
          <v-img v-else :src="previewSrc" max-height="70vh" contain class="rounded" />
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import apiAxios from '@/services/api'
import { useUserDetailStore } from '@/stores/userDetail'
import { isVideoItem } from '@/utils/mediaType'

const API_BASE = (
  import.meta?.env?.VITE_API_BASE_URL ||
  apiAxios?.defaults?.baseURL ||
  ''
).replace(/\/$/, '')
const userDetailStore = useUserDetailStore()

const props = defineProps({
  label: String,
  maxFotos: Number,
  obligatorioFotos: {
    type: Number,
    default: 0,   // 🔹 mínimo 0 por defecto
  },
  compression: Number,
  observacion: String,
  showObservacion: {
    type: Boolean,
    default: true,
  },
  galeria: {
    type: Array,
    default: () => []
  },
  disabled: Boolean,
  compact: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:galeria', 'update:observacion'])

// 👉 Refs para cámara foto, cámara video y galería
const fileInputCamera = ref(null)
const fileInputVideo = ref(null)
const fileInputGallery = ref(null)

const localObs = ref(props.observacion || '') // Ref local para comentario
const previewOpen = ref(false)
const previewSrc = ref('')
const previewItem = ref(null)
const uploading = ref(false)
const uploadError = ref('')

// 👉 Si cambia la prop desde el padre, reflejar en el campo local
watch(() => props.observacion, (val) => {
  if (val !== localObs.value) localObs.value = val ?? ''
})

// 👉 Cuando el usuario escribe, emite al padre
watch(localObs, (val) => {
  emit('update:observacion', val ?? '')
})

function isVideoFile(file) {
  if (!file) return false
  const mime = String(file.type || '').toLowerCase()
  if (mime.startsWith('video/')) return true
  const name = String(file.name || '').toLowerCase()
  return /\.(mp4|mov|webm|ogg|m4v|3gp|avi|mkv)$/i.test(name)
}

function appendToGaleria(nuevoObjeto) {
  const currentList = Array.isArray(props.galeria) ? props.galeria : []
  if (!props.maxFotos || currentList.length < props.maxFotos) {
    emit('update:galeria', [...currentList, nuevoObjeto])
  }
}

function processAndUploadImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onerror = () => resolve()
    reader.onload = (e) => {
      const img = new Image()
      img.onerror = () => resolve()
      img.onload = async () => {
        try {
          const canvas = document.createElement('canvas')
          const maxWidth = 800
          const scale = Math.min(1, maxWidth / img.width)

          canvas.width = img.width * scale
          canvas.height = img.height * scale

          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

          const compressedDataUrl = canvas.toDataURL('image/jpeg', props.compression || 0.1)

          const dataArchivo = await uploadFileFromBase64(compressedDataUrl, file.name, 'image/jpeg')
          const nuevoObjeto = {
            id_doc: dataArchivo?.archivo?.id_doc,
            base64: compressedDataUrl,
            url: dataArchivo?.archivo?.name_doc_interno
              ? `${API_BASE}/archivo/terracon/${dataArchivo.archivo.name_doc_interno}`
              : compressedDataUrl,
            nombre: dataArchivo?.archivo?.name_doc_interno || file.name,
            mimetype: 'image/jpeg',
            tipo_doc: 'EQUIPO_FOTO',
          }
          appendToGaleria(nuevoObjeto)
        } finally {
          resolve()
        }
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}

async function uploadVideo(file) {
  const dataArchivo = await enviarArchivo(file, 'EQUIPO_VIDEO')
  if (dataArchivo && dataArchivo.archivo && dataArchivo.archivo.name_doc_interno) {
    const nuevoObjeto = {
      id_doc: dataArchivo.archivo.id_doc,
      url: `${API_BASE}/archivo/terracon/${dataArchivo.archivo.name_doc_interno}`,
      nombre: dataArchivo.archivo.name_doc_interno || file.name,
      mimetype: file.type || 'video/mp4',
      tipo_doc: 'EQUIPO_VIDEO',
    }
    appendToGaleria(nuevoObjeto)
  } else {
    uploadError.value = `No se pudo subir el video "${file?.name || ''}". Verifica tu conexión o el tamaño del archivo.`
  }
}

async function onFileChange(event) {
  const files = event?.target?.files ? Array.from(event.target.files) : []
  if (!files.length) return

  uploading.value = true
  uploadError.value = ''

  try {
    for (const file of files) {
      const currentList = Array.isArray(props.galeria) ? props.galeria : []
      if (props.maxFotos && currentList.length >= props.maxFotos) break

      if (isVideoFile(file)) {
        await uploadVideo(file)
      } else if (String(file.type || '').startsWith('image/')) {
        await processAndUploadImage(file)
      }
    }
  } finally {
    uploading.value = false
    if (event?.target) event.target.value = ''
  }
}

function triggerInput(tipo) {
  // tipo: 'camera', 'video' o 'gallery'
  const wrapper =
    tipo === 'camera'
      ? fileInputCamera.value
      : (tipo === 'video' ? fileInputVideo.value : fileInputGallery.value)

  wrapper?.$el?.querySelector('input')?.click()
}

function removeImage(index) {
  const nuevaGaleria = [...props.galeria]
  nuevaGaleria.splice(index, 1)
  emit('update:galeria', nuevaGaleria)
}

function openPreview(itemOrSrc) {
  const src = typeof itemOrSrc === 'object' ? getImageSrc(itemOrSrc) : itemOrSrc
  if (!src) return
  previewItem.value = typeof itemOrSrc === 'object' ? itemOrSrc : { url: src }
  previewSrc.value = src
  previewOpen.value = true
}

function getImageSrc(image) {
  if (!image) return ''
  if (typeof image === 'string') return image
  return image.url || image.base64 || image.src || ''
}

function base64ToFile(base64, filename, mime) {
  const arr = base64.split(',')
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return new File([u8arr], filename, { type: mime })
}

async function uploadFileFromBase64(base64Data, originalName, mimeType) {
  const file = base64ToFile(base64Data, originalName, mimeType)
  return enviarArchivo(file, 'DOCUMENTO')
}

async function enviarArchivo(file, tipoDoc = 'DOCUMENTO') {
  const formData = new FormData()
  formData.append('archivo', file)
  formData.append('tipo_doc', tipoDoc)
  formData.append('mimetype', file.type || (tipoDoc === 'EQUIPO_VIDEO' ? 'video/mp4' : 'application/octet-stream'))
  formData.append('name_doc_orig', file.name)
  formData.append('name_doc_interno', '')
  formData.append('path_doc', '/u05/LeanDocs/terracon')
  formData.append('id_user', userDetailStore.userDetail?.id_user || 1)
  formData.append('estado', '1')

  try {
    const response = await apiAxios.post('/archivo/imagen', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    console.log('Archivo subido correctamente:', response.data)
    return response.data;
  } catch (error) {
    console.error('Error al subir archivo:', error)
    return null;
  }
}
</script>

<style scoped>
.photo-capture-title {
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.25;
  margin-bottom: 0;
  color: #2f3a45;
}

.photo-capture-card {
  border: 1px solid #c5d0dc;
  border-radius: 10px;
  background: #fff;
  padding: 8px;
  box-shadow: inset 0 0 0 1px #edf2f7;
}

.photo-action-btn {
  width: 30px;
  height: 30px;
}

.photo-head-row {
  display: grid;
  grid-template-columns: 3fr 1fr;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.photo-head-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.photo-thumb {
  border-radius: 8px;
  cursor: zoom-in;
}

.compact-comment :deep(textarea) {
  min-height: 70px !important;
}

.preview-card {
  border-radius: 12px;
}

.photo-remove-btn :deep(.v-icon) {
  font-size: 14px;
}

.photo-capture-card--compact {
  padding: 6px;
}

.photo-capture-card--compact .photo-head-row {
  margin-bottom: 4px;
}

.photo-capture-card--compact .photo-capture-title {
  font-size: 0.88rem;
}

.photo-capture-card--compact :deep(.v-row) {
  margin-top: 2px;
  margin-bottom: 2px;
}

input[type="file"] {
  display: block;
}
</style>


