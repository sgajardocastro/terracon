<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-1">
      <span class="text-caption font-weight-bold text-grey-darken-2">
        {{ label }}
      </span>
      <v-btn
        size="x-small"
        variant="text"
        color="grey-darken-2"
        prepend-icon="mdi-eraser"
        @click="limpiar"
      >
        Limpiar trazo
      </v-btn>
    </div>
    <div class="canvas-wrapper">
      <canvas
        ref="canvasRef"
        class="firma-canvas"
        :width="width"
        :height="height"
        @pointerdown="startDraw"
        @pointermove="moveDraw"
        @pointerup="endDraw"
        @pointerleave="endDraw"
      />
      <div v-if="!tieneTrazo" class="canvas-hint">
        Dibuja tu firma manuscrita aquí
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
  label: { type: String, default: 'Firma Electrónica Manuscrita (Trazo Táctil)' },
  width: { type: Number, default: 460 },
  height: { type: Number, default: 160 }
})

const emit = defineEmits(['update:dataUrl', 'change'])

const canvasRef = ref(null)
const drawing = ref(false)
const tieneTrazo = ref(false)
let strokePoints = 0
let ctx = null

onMounted(() => {
  if (!canvasRef.value) return
  ctx = canvasRef.value.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, props.width, props.height)
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#0f172a'
})

function getPos(e) {
  const rect = canvasRef.value.getBoundingClientRect()
  const scaleX = props.width / rect.width
  const scaleY = props.height / rect.height
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  }
}

function startDraw(e) {
  if (!ctx) return
  drawing.value = true
  const p = getPos(e)
  ctx.beginPath()
  ctx.moveTo(p.x, p.y)
  canvasRef.value.setPointerCapture?.(e.pointerId)
}

function moveDraw(e) {
  if (!drawing.value || !ctx) return
  const p = getPos(e)
  ctx.lineTo(p.x, p.y)
  ctx.stroke()
  strokePoints += 1
  if (strokePoints >= 4 && !tieneTrazo.value) {
    tieneTrazo.value = true
  }
}

function endDraw() {
  if (!drawing.value) return
  drawing.value = false
  if (tieneTrazo.value && canvasRef.value) {
    const dataUrl = canvasRef.value.toDataURL('image/png')
    emit('update:dataUrl', dataUrl)
    emit('change', { valid: true, dataUrl })
  }
}

function limpiar() {
  if (!ctx) return
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, props.width, props.height)
  tieneTrazo.value = false
  strokePoints = 0
  emit('update:dataUrl', '')
  emit('change', { valid: false, dataUrl: '' })
}

defineExpose({ limpiar, tieneTrazo })
</script>

<style scoped>
.canvas-wrapper {
  position: relative;
  border: 1.5px dashed #64748b;
  border-radius: 10px;
  background: #ffffff;
  overflow: hidden;
  touch-action: none;
}
.firma-canvas {
  display: block;
  width: 100%;
  height: auto;
  cursor: crosshair;
  touch-action: none;
}
.canvas-hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 13px;
  pointer-events: none;
}
</style>
