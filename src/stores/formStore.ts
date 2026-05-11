import { defineStore } from 'pinia'
import { computed, ref, watch, nextTick } from 'vue'
import {
  Step,
  Field,
  StepStatus,
  StepState,
  RuleResult,
  ValidationError,
  FormPayload,
  DraftData,
  STEP_IDENTITY,
  STEP_INCOME,
  STEP_ASSET,
  STEP_CONFIRM
} from '@/types'
import { steps as configSteps, fields as configFields } from '@/config/form'
import { rules as configRules } from '@/config/rules'
import {
  evaluateAllRules,
  getSkippedSteps,
  getRuleBasedRequiredFields,
  getRuleBasedVisibleFields,
  getRuleSetValues,
  getNextStepId,
  getPreviousStepId,
  isStepSkipped
} from '@/utils/ruleEngine'
import { validateStepFields, hasStepErrors } from '@/utils/validation'
import { saveDraft, loadDraft, clearDraft } from '@/utils/storage'

export const useFormStore = defineStore('form', () => {
  const steps = ref<Step[]>(configSteps)
  const fields = ref<Record<string, Field>>(configFields)
  const rules = ref(configRules)

  const currentStepId = ref<string>(STEP_IDENTITY)
  const stepStates = ref<Record<string, StepState>>({})
  const fieldValues = ref<Record<string, any>>({})
  const validationErrors = ref<ValidationError[]>([])
  const ruleResults = ref<RuleResult[]>([])
  const isPreviewMode = ref(false)
  const isSubmitted = ref(false)
  const showExportModal = ref(false)

  const skippedSteps = computed(() => getSkippedSteps(ruleResults.value))
  const ruleRequiredFields = computed(() => getRuleBasedRequiredFields(ruleResults.value))
  const ruleVisibleFields = computed(() => getRuleBasedVisibleFields(ruleResults.value))
  const ruleSetValues = computed(() => getRuleSetValues(ruleResults.value))
  const matchedRules = computed(() => ruleResults.value.filter(r => r.matched))

  const currentStep = computed(() => {
    return steps.value.find(s => s.id === currentStepId.value)
  })

  const currentStepFields = computed(() => {
    const step = currentStep.value
    if (!step) return []
    return step.fields.map(fieldId => fields.value[fieldId]).filter(Boolean)
  })

  const isCurrentStepSkipped = computed(() => {
    return skippedSteps.value.includes(currentStepId.value)
  })

  const isCurrentStepValid = computed(() => {
    return !hasStepErrors(currentStepId.value, validationErrors.value)
  })

  const canGoNext = computed(() => {
    if (isCurrentStepSkipped.value) return true
    return isCurrentStepValid.value
  })

  const canGoPrev = computed(() => {
    const prevStepId = getPreviousStepId(
      currentStepId.value,
      steps.value,
      skippedSteps.value
    )
    return prevStepId !== null
  })

  const isLastStep = computed(() => {
    return currentStepId.value === STEP_CONFIRM
  })

  const allStepsStatus = computed(() => {
    return steps.value.map(step => {
      const state = stepStates.value[step.id]
      const isSkipped = skippedSteps.value.includes(step.id)
      const hasErrors = hasStepErrors(step.id, validationErrors.value)

      let status: StepStatus = StepStatus.DEFAULT

      if (step.id === currentStepId.value) {
        status = hasErrors ? StepStatus.ERROR : StepStatus.CURRENT
      } else if (isSkipped) {
        status = StepStatus.SKIPPED
      } else if (state?.visited) {
        status = hasErrors ? StepStatus.ERROR : StepStatus.COMPLETED
      }

      return {
        stepId: step.id,
        status,
        title: step.title,
        order: step.order
      }
    })
  })

  function initializeStepStates(): void {
    const states: Record<string, StepState> = {}
    steps.value.forEach(step => {
      states[step.id] = {
        stepId: step.id,
        status: StepStatus.DEFAULT,
        visited: step.id === currentStepId.value,
        isValid: true
      }
    })
    stepStates.value = states
  }

  function evaluateRules(): void {
    ruleResults.value = evaluateAllRules(rules.value, fieldValues.value)
  }

  function validateCurrentStep(): void {
    if (!currentStep.value) return

    const stepErrors = validateStepFields(
      currentStep.value.fields,
      fields.value,
      fieldValues.value,
      ruleRequiredFields.value,
      ruleVisibleFields.value
    )

    validationErrors.value = [
      ...validationErrors.value.filter(e => e.stepId !== currentStepId.value),
      ...stepErrors
    ]
  }

  function updateFieldValue(fieldId: string, value: any): void {
    fieldValues.value = {
      ...fieldValues.value,
      [fieldId]: value
    }

    evaluateRules()
    validateCurrentStep()
    saveToDraft()
  }

  function getFieldValue(fieldId: string): any {
    return fieldValues.value[fieldId]
  }

  function isFieldRequired(fieldId: string): boolean {
    const field = fields.value[fieldId]
    if (!field) return false
    return field.required || ruleRequiredFields.value.includes(fieldId)
  }

  function isFieldVisible(fieldId: string): boolean {
    const field = fields.value[fieldId]
    if (!field) return false
    const isVisibleByConfig = field.visibleByRule !== undefined ? field.visibleByRule : true
    return isVisibleByConfig || ruleVisibleFields.value.includes(fieldId)
  }

  function getFieldErrors(fieldId: string): ValidationError[] {
    return validationErrors.value.filter(e => e.fieldId === fieldId)
  }

  function goToNextStep(): void {
    if (!canGoNext.value) return

    if (stepStates.value[currentStepId.value]) {
      stepStates.value[currentStepId.value].visited = true
      stepStates.value[currentStepId.value].isValid = isCurrentStepValid.value
    }

    const nextStepId = getNextStepId(
      currentStepId.value,
      steps.value,
      skippedSteps.value
    )

    if (nextStepId) {
      currentStepId.value = nextStepId
      if (stepStates.value[nextStepId]) {
        stepStates.value[nextStepId].visited = true
      }
      nextTick(() => {
        validateCurrentStep()
      })
      saveToDraft()
    }
  }

  function goToPrevStep(): void {
    const prevStepId = getPreviousStepId(
      currentStepId.value,
      steps.value,
      skippedSteps.value
    )

    if (prevStepId) {
      currentStepId.value = prevStepId
      nextTick(() => {
        validateCurrentStep()
      })
      saveToDraft()
    }
  }

  function goToStep(stepId: string): void {
    if (skippedSteps.value.includes(stepId)) return
    if (!stepStates.value[stepId]?.visited && stepId !== currentStepId.value) return

    currentStepId.value = stepId
    nextTick(() => {
      validateCurrentStep()
    })
    saveToDraft()
  }

  function submitForm(): void {
    isSubmitted.value = true
    clearDraft()
  }

  function resetForm(): void {
    fieldValues.value = {}
    validationErrors.value = []
    ruleResults.value = []
    currentStepId.value = STEP_IDENTITY
    isSubmitted.value = false
    initializeStepStates()
    clearDraft()
  }

  function togglePreviewMode(): void {
    isPreviewMode.value = !isPreviewMode.value
  }

  function saveToDraft(): void {
    const draft: DraftData = {
      fieldValues: fieldValues.value,
      currentStepId: currentStepId.value,
      matchedRules: ruleResults.value,
      stepStates: stepStates.value,
      savedAt: new Date().toISOString()
    }
    saveDraft(draft)
  }

  function loadFromDraft(): boolean {
    const draft = loadDraft()
    if (!draft) return false

    fieldValues.value = draft.fieldValues || {}
    currentStepId.value = draft.currentStepId || STEP_IDENTITY
    stepStates.value = draft.stepStates || {}

    evaluateRules()
    validateCurrentStep()

    return true
  }

  function exportPayload(): FormPayload {
    const ruleBasedFields: string[] = [
      ...ruleRequiredFields.value,
      ...ruleVisibleFields.value,
      ...Object.keys(ruleSetValues.value)
    ]

    return {
      fieldValues: {
        ...fieldValues.value,
        ...ruleSetValues.value
      },
      ruleBasedFields: [...new Set(ruleBasedFields)],
      skippedSteps: [...skippedSteps.value],
      submittedAt: new Date().toISOString()
    }
  }

  function toggleExportModal(): void {
    showExportModal.value = !showExportModal.value
  }

  watch(
    [fieldValues, currentStepId],
    () => {
      evaluateRules()
      nextTick(() => {
        validateCurrentStep()
      })
    },
    { deep: true }
  )

  initializeStepStates()
  evaluateRules()
  validateCurrentStep()

  return {
    steps,
    fields,
    rules,
    currentStepId,
    stepStates,
    fieldValues,
    validationErrors,
    ruleResults,
    isPreviewMode,
    isSubmitted,
    showExportModal,
    skippedSteps,
    ruleRequiredFields,
    ruleVisibleFields,
    ruleSetValues,
    matchedRules,
    currentStep,
    currentStepFields,
    isCurrentStepSkipped,
    isCurrentStepValid,
    canGoNext,
    canGoPrev,
    isLastStep,
    allStepsStatus,
    initializeStepStates,
    evaluateRules,
    validateCurrentStep,
    updateFieldValue,
    getFieldValue,
    isFieldRequired,
    isFieldVisible,
    getFieldErrors,
    goToNextStep,
    goToPrevStep,
    goToStep,
    submitForm,
    resetForm,
    togglePreviewMode,
    saveToDraft,
    loadFromDraft,
    exportPayload,
    toggleExportModal
  }
})
