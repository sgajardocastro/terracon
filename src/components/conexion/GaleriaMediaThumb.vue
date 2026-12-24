<template>
  <div
    v-if="isVideoItem(item)"
    class="d-flex align-center justify-center bg-grey-darken-3"
    :style="{ width: widthPx, height: heightPx, position: 'relative', flex: '0 0 auto' }"
    :class="thumbClass"
  >
    <video
      :src="mediaUrl"
      muted
      preload="metadata"
      style="width: 100%; height: 100%; object-fit: cover;"
    />
    <v-icon
      color="white"
      :size="playIconSize"
      style="position: absolute; text-shadow: 0 0 6px rgba(0,0,0,0.6);"
    >
      mdi-play-circle
    </v-icon>
  </div>
  <v-img
    v-else
    :src="mediaUrl"
    :width="width"
    :height="height"
    cover
    :class="thumbClass"
  />
</template>

<script setup>
import { computed } from 'vue'
import { isVideoItem } from '@/utils/mediaType'

const props = defineProps({
    item: {
        type: Object,
        default: () => ({})
    },
    url: {
        type: String,
        default: ''
    },
    width: {
        type: [Number, String],
        default: 70
    },
    height: {
        type: [Number, String],
        default: 70
    },
    thumbClass: {
        type: String,
        default: 'rounded bg-grey-lighten-3 border'
    }
})

const mediaUrl = computed(() => props.url || props.item?.url || props.item?.base64 || props.item?.src || '')
const widthPx = computed(() => (typeof props.width === 'number' ? `${props.width}px` : props.width))
const heightPx = computed(() => (typeof props.height === 'number' ? `${props.height}px` : props.height))
const playIconSize = computed(() => Math.max(18, Math.round(Number(props.height || 70) * 0.4)))
</script>
