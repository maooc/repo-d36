<template>
  <div class="card">
    <h3 class="section-title">身份信息</h3>
    <FormField
      v-for="fieldId in stepFields"
      :key="fieldId"
      :field="fields[fieldId]"
      :fieldId="fieldId"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormStore } from '@/stores/formStore'
import { STEP_IDENTITY } from '@/types'
import { storeToRefs } from 'pinia'
import FormField from '@/components/FormField.vue'

const formStore = useFormStore()
const { steps, fields } = storeToRefs(formStore)

const stepFields = computed(() => {
  const step = steps.value.find(s => s.id === STEP_IDENTITY)
  return step?.fields || []
})
</script>
