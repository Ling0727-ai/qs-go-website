<script setup lang="ts">
import { ref } from 'vue'
import { MoveHorizontal, Sparkles } from '@lucide/vue'

defineProps<{
  title: string
  caption: string
  beforeLabel: string
  afterLabel: string
  hint: string
}>()

const position = ref(52)
const visualRef = ref<HTMLElement | null>(null)
const isDragging = ref(false)

function updateFromPointer(event: PointerEvent) {
  const el = visualRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const next = ((event.clientX - rect.left) / rect.width) * 100
  position.value = Math.min(100, Math.max(0, next))
}

function startDrag(event: PointerEvent) {
  isDragging.value = true
  updateFromPointer(event)
  ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
}

function moveDrag(event: PointerEvent) {
  if (isDragging.value) updateFromPointer(event)
}

function stopDrag() {
  isDragging.value = false
}

function onKeyDown(event: KeyboardEvent) {
  const step = event.shiftKey ? 10 : 2
  if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
    position.value = Math.max(0, position.value - step)
    event.preventDefault()
  } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
    position.value = Math.min(100, position.value + step)
    event.preventDefault()
  } else if (event.key === 'Home') {
    position.value = 0
    event.preventDefault()
  } else if (event.key === 'End') {
    position.value = 100
    event.preventDefault()
  }
}
</script>

<template>
  <div class="studio-frame">
    <div class="studio-frame-bar">
      <div class="studio-frame-title">
        <Sparkles :size="14" class="studio-icon" aria-hidden="true" />
        <span>{{ title }}</span>
      </div>
      <span class="studio-frame-meta">{{ caption }}</span>
    </div>

    <div
      ref="visualRef"
      class="comparison-stage"
      role="slider"
      tabindex="0"
      :aria-label="hint"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(position)"
      @pointerdown="startDrag"
      @pointermove="moveDrag"
      @pointerup="stopDrag"
      @pointercancel="stopDrag"
      @keydown="onKeyDown"
    >
      <img
        class="comparison-img comparison-img-after"
        src="/pic/0801_RealESR_Gx4_InputR-50_OutputR-100.jpg"
        alt="Restored 4x output sample"
        draggable="false"
      />
      <div class="comparison-before-layer" :style="{ clipPath: `inset(0 ${100 - position}% 0 0)` }">
        <img
          class="comparison-img comparison-img-before"
          src="/pic/0801.jpg"
          alt="Original low-resolution input sample"
          draggable="false"
        />
      </div>

      <span class="stage-badge stage-badge-before">{{ beforeLabel }}</span>
      <span class="stage-badge stage-badge-after">{{ afterLabel }}</span>

      <div class="comparison-divider" :style="{ left: `${position}%` }" aria-hidden="true">
        <div class="comparison-handle">
          <MoveHorizontal :size="15" />
        </div>
      </div>
    </div>

    <div class="studio-frame-footer">
      <span class="studio-hint">{{ hint }}</span>
      <span class="studio-split-readout">{{ Math.round(position) }}% / {{ 100 - Math.round(position) }}%</span>
    </div>
  </div>
</template>
