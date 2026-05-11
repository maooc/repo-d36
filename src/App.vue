<template>
  <template v-if="isPreviewMode">
    <PreviewFormView>
      <IdentityStep v-if="currentStepId === STEP_IDENTITY" />
      <IncomeStep v-else-if="currentStepId === STEP_INCOME" />
      <AssetStep v-else-if="currentStepId === STEP_ASSET" />
      <ConfirmStep v-else-if="currentStepId === STEP_CONFIRM" />
    </PreviewFormView>
  </template>

  <template v-else>
    <div :class="['container', { 'preview-mode': isPreviewMode }]">
      <div class="header-bar">
        <h1>贷款申请规则引擎</h1>
        <div class="header-actions">
          <button class="btn btn-secondary btn-preview-toggle" @click="togglePreviewMode">
            <span class="btn-preview-icon">👁</span>
            预览模式
          </button>
          <button class="btn btn-secondary" @click="toggleExportModal">
            导出 Payload
          </button>
          <button class="btn btn-secondary" @click="handleReset">
            重置表单
          </button>
        </div>
      </div>

      <div class="dev-mode-banner">
        <span class="banner-icon">🔧</span>
        <span class="banner-text">开发模式 - 点击"预览模式"查看用户视角</span>
      </div>

      <StepIndicator />

      <div class="main-layout">
        <div class="form-area">
          <template v-if="isSubmitted">
            <div class="card success-message">
              <div class="success-icon">✓</div>
              <h2>申请提交成功！</h2>
              <p>您的贷款申请已成功提交，我们将尽快处理。</p>
              <div class="success-actions">
                <button class="btn btn-secondary" @click="toggleExportModal">
                  查看提交数据
                </button>
                <button class="btn btn-primary" @click="handleReset">
                  重新申请
                </button>
              </div>
            </div>
          </template>

          <template v-else>
            <IdentityStep v-if="currentStepId === STEP_IDENTITY" />
            <IncomeStep v-else-if="currentStepId === STEP_INCOME" />
            <AssetStep v-else-if="currentStepId === STEP_ASSET" />
            <ConfirmStep v-else-if="currentStepId === STEP_CONFIRM" />

            <div class="form-actions">
              <button
                class="btn btn-secondary"
                :disabled="!canGoPrev"
                @click="goToPrevStep"
              >
                上一步
              </button>
              <div class="right">
                <template v-if="isLastStep">
                  <button
                    class="btn btn-primary"
                    :disabled="!canGoNext"
                    @click="handleSubmit"
                  >
                    提交申请
                  </button>
                </template>
                <template v-else>
                  <button
                    class="btn btn-primary"
                    :disabled="!canGoNext"
                    @click="goToNextStep"
                  >
                    下一步
                  </button>
                </template>
              </div>
            </div>
          </template>
        </div>

        <RuleDebugPanel />
      </div>

      <ExportModal :show="showExportModal" @close="toggleExportModal" />
    </div>
  </template>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useFormStore } from '@/stores/formStore'
import {
  STEP_IDENTITY,
  STEP_INCOME,
  STEP_ASSET,
  STEP_CONFIRM
} from '@/types'
import { storeToRefs } from 'pinia'

import StepIndicator from '@/components/StepIndicator.vue'
import RuleDebugPanel from '@/components/RuleDebugPanel.vue'
import ExportModal from '@/components/ExportModal.vue'
import PreviewFormView from '@/components/PreviewFormView.vue'

import IdentityStep from '@/components/steps/IdentityStep.vue'
import IncomeStep from '@/components/steps/IncomeStep.vue'
import AssetStep from '@/components/steps/AssetStep.vue'
import ConfirmStep from '@/components/steps/ConfirmStep.vue'

const formStore = useFormStore()

const {
  currentStepId,
  isPreviewMode,
  isSubmitted,
  showExportModal,
  canGoNext,
  canGoPrev,
  isLastStep
} = storeToRefs(formStore)

const {
  togglePreviewMode,
  toggleExportModal,
  goToNextStep,
  goToPrevStep,
  submitForm,
  resetForm,
  loadFromDraft
} = formStore

function handleSubmit(): void {
  submitForm()
}

function handleReset(): void {
  if (confirm('确定要重置表单吗？所有已填写的数据将被清除。')) {
    resetForm()
  }
}

onMounted(() => {
  loadFromDraft()
})
</script>

<style scoped>
.dev-mode-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 16px;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
  color: #92400e;
}

.banner-icon {
  font-size: 16px;
}

.banner-text {
  font-weight: 500;
}

.btn-preview-toggle {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  font-weight: 500;
}

.btn-preview-toggle:hover {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
}

.btn-preview-icon {
  margin-right: 4px;
}
</style>
