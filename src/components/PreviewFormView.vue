<template>
  <div class="preview-container">
    <div class="preview-header">
      <div class="preview-logo">
        <span class="logo-icon">🏦</span>
        <h1>贷款申请</h1>
      </div>
      <p class="preview-subtitle">请填写以下信息完成您的贷款申请</p>
    </div>

    <div class="preview-progress">
      <div 
        v-for="(step, index) in allSteps" 
        :key="step.stepId"
        class="preview-progress-item"
        :class="getProgressItemClass(step)"
      >
        <div class="preview-progress-circle">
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
        <div 
          class="preview-progress-line" 
          v-if="index < allSteps.length - 1"
          :class="getLineClass(step, allSteps[index + 1])"
        ></div>
      </div>
    </div>

    <div class="preview-step-titles">
      <span 
        v-for="step in allSteps" 
        :key="step.stepId"
        class="preview-step-title"
        :class="getStepTitleClass(step)"
      >
        {{ step.title }}
      </span>
    </div>

    <div class="preview-card">
      <div class="preview-step-header">
        <span class="step-number">第 {{ currentStepOrder }} 步</span>
        <span class="step-title-text">{{ currentStepTitle }}</span>
      </div>

      <template v-if="isSubmitted">
        <div class="preview-success">
          <div class="success-animation">
            <div class="success-circle">
              <span class="success-check">✓</span>
            </div>
          </div>
          <h2>申请提交成功！</h2>
          <p>感谢您的申请，我们将在 1-3 个工作日内与您联系。</p>
          <div class="success-info">
            <p>申请编号：{{ applicationId }}</p>
            <p>提交时间：{{ submittedTime }}</p>
          </div>
          <button class="btn btn-primary btn-lg" @click="handleReset">
            重新申请
          </button>
        </div>
      </template>

      <template v-else-if="isCurrentStepSkipped">
        <div class="preview-skipped">
          <div class="skipped-icon">⏭</div>
          <h3>本步骤已跳过</h3>
          <p>根据您的情况，此步骤已自动跳过，您可以直接继续。</p>
        </div>
      </template>

      <template v-else>
        <div class="preview-fields">
          <slot></slot>
        </div>
      </template>
    </div>

    <div class="preview-actions" v-if="!isSubmitted">
      <button
        class="btn btn-secondary btn-lg"
        :disabled="!canGoPrev"
        @click="goToPrevStep"
      >
        <span class="btn-icon">←</span>
        上一步
      </button>
      <div class="preview-actions-right">
        <template v-if="isLastStep">
          <button
            class="btn btn-primary btn-lg btn-submit"
            :disabled="!canGoNext"
            @click="handleSubmit"
          >
            <span class="btn-icon">✓</span>
            提交申请
          </button>
        </template>
        <template v-else>
          <button
            class="btn btn-primary btn-lg"
            :disabled="!canGoNext"
            @click="goToNextStep"
          >
            下一步
            <span class="btn-icon">→</span>
          </button>
        </template>
      </div>
    </div>

    <div class="preview-footer" v-if="!isSubmitted">
      <p>如有疑问，请联系客服：400-888-8888</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormStore } from '@/stores/formStore'
import { storeToRefs } from 'pinia'
import { StepStatus } from '@/types'

const formStore = useFormStore()

const {
  allStepsStatus,
  currentStepId,
  isSubmitted,
  isCurrentStepSkipped,
  canGoNext,
  canGoPrev,
  isLastStep
} = storeToRefs(formStore)

const {
  goToNextStep,
  goToPrevStep,
  submitForm,
  resetForm
} = formStore

const allSteps = computed(() => {
  return allStepsStatus.value
})

const currentStepOrder = computed(() => {
  const step = allStepsStatus.value.find(s => s.stepId === currentStepId.value)
  return step?.order || 1
})

const currentStepTitle = computed(() => {
  const step = allStepsStatus.value.find(s => s.stepId === currentStepId.value)
  return step?.title || ''
})

const applicationId = computed(() => {
  return 'LA' + Date.now().toString().slice(-10)
})

const submittedTime = computed(() => {
  return new Date().toLocaleString('zh-CN')
})

function getProgressItemClass(step: { stepId: string; status: string }): string {
  const classes: string[] = []
  if (step.status === StepStatus.CURRENT) {
    classes.push('active')
  } else if (step.status === StepStatus.COMPLETED) {
    classes.push('done')
  } else if (step.status === StepStatus.SKIPPED) {
    classes.push('skipped')
  } else if (step.status === StepStatus.ERROR) {
    classes.push('error')
  }
  return classes.join(' ')
}

function getLineClass(
  currentStep: { stepId: string; status: string },
  nextStep: { stepId: string; status: string }
): string {
  const classes: string[] = []
  
  if (currentStep.status === StepStatus.COMPLETED) {
    classes.push('done')
  }
  if (currentStep.status === StepStatus.SKIPPED) {
    classes.push('skipped')
  }
  if (currentStep.status === StepStatus.CURRENT) {
    classes.push('active')
  }
  
  return classes.join(' ')
}

function getStepTitleClass(step: { stepId: string; status: string }): string {
  const classes: string[] = []
  if (step.status === StepStatus.CURRENT) {
    classes.push('active')
  } else if (step.status === StepStatus.COMPLETED) {
    classes.push('done')
  } else if (step.status === StepStatus.SKIPPED) {
    classes.push('skipped')
  }
  return classes.join(' ')
}

function handleSubmit(): void {
  submitForm()
}

function handleReset(): void {
  resetForm()
}
</script>

<style scoped>
.preview-container {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.preview-header {
  text-align: center;
  padding: 20px 0 30px;
  color: white;
}

.preview-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 10px;
}

.logo-icon {
  font-size: 32px;
}

.preview-logo h1 {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.preview-subtitle {
  font-size: 14px;
  opacity: 0.9;
  margin: 0;
}

.preview-progress {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 10px;
}

.preview-progress-item {
  display: flex;
  align-items: center;
}

.preview-progress-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.3);
  color: rgba(255, 255, 255, 0.7);
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
}

.preview-progress-item.active .preview-progress-circle {
  background: white;
  color: #667eea;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: scale(1.1);
}

.preview-progress-item.done .preview-progress-circle {
  background: #4ade80;
  color: white;
}

.preview-progress-item.skipped .preview-progress-circle {
  background: #fbbf24;
  color: white;
  animation: pulse 2s infinite;
}

.preview-progress-item.error .preview-progress-circle {
  background: #f87171;
  color: white;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.preview-progress-line {
  width: 40px;
  height: 3px;
  background: rgba(255, 255, 255, 0.3);
  margin: 0 5px;
  transition: background 0.3s ease;
}

.preview-progress-line.done {
  background: #4ade80;
}

.preview-progress-line.skipped {
  background: #fbbf24;
}

.preview-progress-line.active {
  background: linear-gradient(to right, white 50%, rgba(255, 255, 255, 0.3) 50%);
}

.preview-step-titles {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 20px;
}

.preview-step-title {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  transition: color 0.3s ease;
  position: relative;
}

.preview-step-title.active {
  color: white;
  font-weight: 600;
}

.preview-step-title.done {
  color: #4ade80;
}

.preview-step-title.skipped {
  color: #fbbf24;
}

.preview-step-title.skipped::after {
  content: '已跳过';
  position: absolute;
  top: -16px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  background: #fbbf24;
  color: #78350f;
  padding: 2px 8px;
  border-radius: 4px;
  white-space: nowrap;
}

.preview-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.preview-step-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.step-number {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.step-title-text {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.preview-fields {
  margin-bottom: 20px;
}

.preview-fields :deep(.form-group) {
  margin-bottom: 20px;
}

.preview-fields :deep(.form-label) {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

.preview-fields :deep(.form-input),
.preview-fields :deep(.form-select),
.preview-fields :deep(.form-textarea) {
  width: 100%;
  padding: 12px 16px;
  font-size: 14px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  background: #fafafa;
}

.preview-fields :deep(.form-input:focus),
.preview-fields :deep(.form-select:focus),
.preview-fields :deep(.form-textarea:focus) {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.preview-fields :deep(.form-input.error),
.preview-fields :deep(.form-select.error),
.preview-fields :deep(.form-textarea.error) {
  border-color: #f87171;
}

.preview-fields :deep(.form-error) {
  font-size: 12px;
  color: #f87171;
  margin-top: 4px;
}

.preview-skipped {
  text-align: center;
  padding: 40px 20px;
  color: #6b7280;
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  border-radius: 12px;
  border: 2px dashed #fbbf24;
}

.skipped-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.preview-skipped h3 {
  font-size: 18px;
  font-weight: 600;
  color: #78350f;
  margin-bottom: 8px;
}

.preview-skipped p {
  color: #92400e;
}

.preview-success {
  text-align: center;
  padding: 20px 0;
}

.success-animation {
  margin-bottom: 24px;
}

.success-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  animation: scaleIn 0.5s ease;
}

.success-check {
  font-size: 40px;
  color: white;
  font-weight: bold;
}

@keyframes scaleIn {
  0% {
    transform: scale(0);
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
}

.preview-success h2 {
  font-size: 22px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.preview-success p {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 16px;
}

.success-info {
  background: #f8fafc;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
}

.success-info p {
  font-size: 13px;
  color: #6b7280;
  margin: 4px 0;
}

.preview-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24px;
  padding-top: 20px;
}

.preview-actions-right {
  display: flex;
  gap: 10px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 24px;
  font-size: 15px;
  font-weight: 500;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-lg {
  padding: 14px 28px;
  min-width: 120px;
}

.btn-icon {
  font-size: 16px;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  background: #d1d5db;
  box-shadow: none;
  cursor: not-allowed;
}

.btn-secondary {
  background: white;
  color: #6b7280;
  border: 2px solid #e5e7eb;
}

.btn-secondary:hover:not(:disabled) {
  border-color: #667eea;
  color: #667eea;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-submit {
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  box-shadow: 0 4px 15px rgba(34, 197, 94, 0.3);
}

.btn-submit:hover:not(:disabled) {
  box-shadow: 0 6px 20px rgba(34, 197, 94, 0.4);
}

.preview-footer {
  text-align: center;
  margin-top: 30px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
}

@media (max-width: 480px) {
  .preview-container {
    padding: 15px;
  }

  .preview-progress-circle {
    width: 30px;
    height: 30px;
    font-size: 12px;
  }

  .preview-progress-line {
    width: 24px;
  }

  .preview-step-titles {
    gap: 8px;
  }

  .preview-step-title {
    font-size: 10px;
  }

  .preview-step-title.skipped::after {
    font-size: 8px;
    padding: 1px 6px;
    top: -14px;
  }

  .preview-card {
    padding: 16px;
  }

  .btn-lg {
    padding: 12px 16px;
    min-width: 100px;
    font-size: 14px;
  }
}

@media (max-width: 360px) {
  .preview-progress-line {
    width: 16px;
  }

  .preview-step-titles {
    gap: 4px;
  }

  .preview-step-title {
    font-size: 9px;
  }
}
</style>
