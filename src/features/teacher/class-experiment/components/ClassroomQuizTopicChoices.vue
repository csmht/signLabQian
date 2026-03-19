<template>
  <div :class="compact ? 'space-y-1 text-xs text-slate-600' : 'space-y-2 text-sm'">
    <div
      v-for="choice in choices"
      :key="choice.optionKey"
      :class="compact ? 'flex items-start gap-2 rounded bg-slate-50 px-2 py-1' : 'flex items-start gap-2 rounded-md bg-slate-50 px-3 py-2'"
    >
      <span class="font-medium text-slate-700">{{ choice.optionKey }}.</span>
      <span class="flex-1 text-slate-700" v-html="choice.optionContent"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TopicChoice } from '@/core/api/generated'

withDefaults(defineProps<{
  choices?: TopicChoice[]
  compact?: boolean
}>(), {
  choices: () => [],
  compact: false,
})
</script>
