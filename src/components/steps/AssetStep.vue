<template>
  <div class="card">
    <h3 class="section-title">资产信息</h3>
    <div v-if="isSkipped" class="skipped-step">
      <div class="skipped-icon">⏭</div>
      <p>本步骤已根据规则自动跳过</p>
      <p class="field-hint">由于您的月收入高于50000元且无信用卡，资产信息步骤已跳过</p>
    </div>
    <template v-else>
      <FormField
        v-for="fieldId in stepFields"
        :key="fieldId"
        :field="fields[fieldId]"
        :fieldId="fieldId"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormStore } from '@/stores/formStore'
import { STEP_ASSET } from '@/types'
import { storeToRefs } from 'pinia'
import FormField from '@/components/FormField.vue'

const formStore = useFormStore()
const { steps, fields, skippedSteps } = storeToRefs(formStore)

const stepFields = computed(() => {
  const step = steps.value.find(s => s.id === STEP_ASSET)
  return step?.fields || []
})

const isSkipped = computed(() => {
  return skippedSteps.value.includes(STEP_ASSET)
})
</script>
