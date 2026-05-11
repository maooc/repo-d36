<template>
  <div v-if="isVisible" class="form-group" :class="{ 'rule-based-field': isRuleBased }">
    <label class="form-label">
      {{ field.label }}
      <span v-if="isRequired" class="required">*</span>
    </label>

    <template v-if="field.type === 'text' || field.type === 'email' || field.type === 'phone'">
      <input
        :type="getInputType()"
        :class="['form-input', { error: hasError }]"
        :placeholder="field.placeholder"
        :value="fieldValue"
        @input="handleInput"
      />
    </template>

    <template v-else-if="field.type === 'number'">
      <input
        type="number"
        :class="['form-input', { error: hasError }]"
        :placeholder="field.placeholder"
        :value="fieldValue"
        @input="handleNumberInput"
      />
    </template>

    <template v-else-if="field.type === 'select'">
      <select
        :class="['form-select', { error: hasError }]"
        :value="fieldValue"
        @change="handleSelect"
      >
        <option value="">{{ field.placeholder || '请选择' }}</option>
        <option v-for="option in field.options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
    </template>

    <template v-else-if="field.type === 'textarea'">
      <textarea
        :class="['form-textarea', { error: hasError }]"
        :placeholder="field.placeholder"
        :value="fieldValue"
        @input="handleInput"
      ></textarea>
    </template>

    <p v-if="hasError" class="form-error">{{ firstError }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormStore } from '@/stores/formStore'
import { Field, FieldType } from '@/types'
import { storeToRefs } from 'pinia'

interface Props {
  field: Field
  fieldId: string
}

const props = defineProps<Props>()

const formStore = useFormStore()
const { ruleRequiredFields, ruleVisibleFields } = storeToRefs(formStore)
const { updateFieldValue, getFieldValue, isFieldRequired, isFieldVisible, getFieldErrors } = formStore

const fieldValue = computed(() => getFieldValue(props.fieldId))
const isRequired = computed(() => isFieldRequired(props.fieldId))
const isVisible = computed(() => isFieldVisible(props.fieldId))
const errors = computed(() => getFieldErrors(props.fieldId))
const hasError = computed(() => errors.value.length > 0)
const firstError = computed(() => errors.value[0]?.message || '')

const isRuleBased = computed(() => {
  return ruleRequiredFields.value.includes(props.fieldId) || ruleVisibleFields.value.includes(props.fieldId)
})

function getInputType(): string {
  if (props.field.type === FieldType.EMAIL) return 'email'
  if (props.field.type === FieldType.PHONE) return 'tel'
  return 'text'
}

function handleInput(event: Event): void {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement
  updateFieldValue(props.fieldId, target.value)
}

function handleNumberInput(event: Event): void {
  const target = event.target as HTMLInputElement
  const value = target.value === '' ? undefined : Number(target.value)
  updateFieldValue(props.fieldId, value)
}

function handleSelect(event: Event): void {
  const target = event.target as HTMLSelectElement
  updateFieldValue(props.fieldId, target.value || undefined)
}
</script>
