<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, Copy, Terminal } from '@lucide/vue'
import type { TerminalMode } from '../data/siteCopy'

const props = defineProps<{
  title: string
  modes: TerminalMode[]
  copyLabel: string
  copiedLabel: string
}>()

const activeTab = ref(0)
const step = ref(0)
const copied = ref(false)
let timer: number | null = null

const currentMode = computed(() => props.modes[activeTab.value] ?? props.modes[0])

function selectTab(index: number) {
  activeTab.value = index
  step.value = 0
}

async function copyCommand() {
  try {
    await navigator.clipboard.writeText(currentMode.value.cmd)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    // Ignore clipboard failure in restricted contexts
  }
}

onMounted(() => {
  timer = window.setInterval(() => {
    const len = currentMode.value.lines.length
    if (len > 0) step.value = (step.value + 1) % len
  }, 1600)
})

onBeforeUnmount(() => {
  if (timer !== null) clearInterval(timer)
})
</script>

<template>
  <div class="terminal-card">
    <div class="terminal-header">
      <div class="terminal-title-group">
        <Terminal :size="14" class="studio-icon" aria-hidden="true" />
        <span class="terminal-title">{{ title }}</span>
      </div>

      <div class="terminal-tabs" role="tablist">
        <button
          v-for="(mode, idx) in modes"
          :key="mode.id"
          type="button"
          role="tab"
          :aria-selected="activeTab === idx"
          :class="['terminal-tab', { active: activeTab === idx }]"
          @click="selectTab(idx)"
        >
          {{ mode.label }}
        </button>
      </div>

      <button
        type="button"
        class="terminal-copy"
        :aria-label="copied ? copiedLabel : copyLabel"
        @click="copyCommand"
      >
        <Check v-if="copied" :size="13" aria-hidden="true" />
        <Copy v-else :size="13" aria-hidden="true" />
        <span>{{ copied ? copiedLabel : copyLabel }}</span>
      </button>
    </div>

    <div class="terminal-body" aria-live="off">
      <div
        v-for="(line, idx) in currentMode.lines"
        :key="`${currentMode.id}-${idx}`"
        :class="['terminal-line', { 'is-cmd': idx === 0 || line.startsWith('$'), 'is-active': idx === step }]"
      >
        <code>{{ line }}</code>
      </div>
    </div>
  </div>
</template>
