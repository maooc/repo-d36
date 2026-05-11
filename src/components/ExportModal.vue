<template>
  <div v-if="show" class="export-modal" @click.self="handleClose">
    <div class="export-modal-content">
      <div class="export-modal-header">
        <h3>导出 Payload</h3>
        <button class="btn btn-secondary" @click="handleClose">关闭</button>
      </div>
      <div class="export-modal-body">
        <pre><code>{{ formattedPayload }}</code></pre>
        <div style="margin-top: 16px; display: flex; gap: 10px;">
          <button class="btn btn-primary" @click="copyToClipboard">
            复制到剪贴板
          </button>
          <button class="btn btn-secondary" @click="downloadAsJson">
            下载 JSON 文件
          </button>
        </div>
        <div v-if="copySuccess" class="field-hint" style="margin-top: 8px; color: #52c41a;">
          已复制到剪贴板！
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFormStore } from '@/stores/formStore'
import { storeToRefs } from 'pinia'

interface Props {
  show: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const formStore = useFormStore()
const { ruleBasedFields, skippedSteps } = storeToRefs(formStore)
const { exportPayload, getFieldValue } = formStore

const copySuccess = ref(false)

const formattedPayload = computed(() => {
  const payload = exportPayload()
  
  return JSON.stringify(
    {
      fieldValues: payload.fieldValues,
      ruleBasedFields: payload.ruleBasedFields,
      skippedSteps: payload.skippedSteps,
      submittedAt: payload.submittedAt,
      _metadata: {
        ruleBasedFields: payload.ruleBasedFields.map(fieldId => ({
          id: fieldId,
          value: getFieldValue(fieldId),
          note: '此字段由规则引擎影响'
        })),
        skippedSteps: payload.skippedSteps.map(stepId => ({
          id: stepId,
          note: '此步骤被规则引擎跳过'
        }))
      }
    },
    null,
    2
  )
})

function handleClose(): void {
  emit('close')
}

async function copyToClipboard(): Promise<void> {
  try {
    await navigator.clipboard.writeText(formattedPayload.value)
    copySuccess.value = true
    setTimeout(() => {
      copySuccess.value = false
    }, 2000)
  } catch (error) {
    console.error('Failed to copy:', error)
  }
}

function downloadAsJson(): void {
  const blob = new Blob([formattedPayload.value], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `loan-application-payload-${Date.now()}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
</script>
