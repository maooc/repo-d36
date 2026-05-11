<template>
  <div class="step-indicator">
    <div
      v-for="step in allStepsStatus"
      :key="step.stepId"
      :class="[
        'step-item',
        step.status,
        { clickable: canClickStep(step) }
      ]"
      @click="handleStepClick(step.stepId)"
    >
      <div class="step-circle">
        <template v-if="step.status === 'completed'">
          ✓
        </template>
        <template v-else-if="step.status === 'skipped'">
          ⏭
        </template>
        <template v-else-if="step.status === 'error'">
          !
        </template>
        <template v-else>
          {{ step.order }}
        </template>
      </div>
      <div class="step-title">{{ step.title }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useFormStore } from '@/stores/formStore'
import { StepStatus } from '@/types'
import { storeToRefs } from 'pinia'

const formStore = useFormStore()
const { allStepsStatus, stepStates, skippedSteps } = storeToRefs(formStore)
const { goToStep } = formStore

function canClickStep(step: { stepId: string; status: string }): boolean {
  if (step.status === StepStatus.SKIPPED) return false
  const state = stepStates.value[step.stepId]
  return state?.visited || step.status === StepStatus.CURRENT
}

function handleStepClick(stepId: string): void {
  goToStep(stepId)
}
</script>

<style scoped>
.clickable {
  cursor: pointer;
}

.clickable:hover .step-circle {
  transform: scale(1.1);
}
</style>
