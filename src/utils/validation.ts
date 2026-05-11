import { Field, ValidationRule, ValidationError } from '@/types'

export function validateFieldValue(
  field: Field,
  value: any,
  isRequiredByRule: boolean = false
): string | null {
  const isRequired = field.required || isRequiredByRule
  const isEmpty = value === undefined || value === null || value === ''

  if (isRequired && isEmpty) {
    const requiredRule = field.validationRules.find(r => r.type === 'required')
    return requiredRule?.message || '此字段为必填项'
  }

  if (isEmpty) {
    return null
  }

  for (const rule of field.validationRules) {
    const error = validateSingleRule(rule, value)
    if (error) {
      return error
    }
  }

  return null
}

export function validateSingleRule(rule: ValidationRule, value: any): string | null {
  switch (rule.type) {
    case 'required':
      if (value === undefined || value === null || value === '') {
        return rule.message
      }
      return null

    case 'min':
      if (typeof value === 'number' && value < rule.value) {
        return rule.message
      }
      if (typeof value === 'string' && value.length < rule.value) {
        return rule.message
      }
      return null

    case 'max':
      if (typeof value === 'number' && value > rule.value) {
        return rule.message
      }
      if (typeof value === 'string' && value.length > rule.value) {
        return rule.message
      }
      return null

    case 'pattern':
      const regex = rule.value instanceof RegExp ? rule.value : new RegExp(rule.value)
      if (!regex.test(String(value))) {
        return rule.message
      }
      return null

    case 'email':
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(String(value))) {
        return rule.message
      }
      return null

    case 'phone':
      const phoneRegex = /^1[3-9]\d{9}$/
      if (!phoneRegex.test(String(value))) {
        return rule.message
      }
      return null

    default:
      return null
  }
}

export function validateStepFields(
  stepFieldIds: string[],
  fields: Record<string, Field>,
  fieldValues: Record<string, any>,
  ruleRequiredFields: string[] = [],
  ruleVisibleFields: string[] = []
): ValidationError[] {
  const errors: ValidationError[] = []

  for (const fieldId of stepFieldIds) {
    const field = fields[fieldId]
    if (!field) continue

    const isRequiredByRule = ruleRequiredFields.includes(fieldId)
    const isVisibleByRule = field.visibleByRule !== undefined ? field.visibleByRule : true
    const isVisible = isVisibleByRule || ruleVisibleFields.includes(fieldId)

    if (!isVisible && !isRequiredByRule) {
      continue
    }

    const error = validateFieldValue(field, fieldValues[fieldId], isRequiredByRule)
    if (error) {
      errors.push({
        fieldId,
        stepId: field.stepId,
        message: error
      })
    }
  }

  return errors
}

export function getFieldErrors(
  fieldId: string,
  errors: ValidationError[]
): ValidationError[] {
  return errors.filter(e => e.fieldId === fieldId)
}

export function hasStepErrors(
  stepId: string,
  errors: ValidationError[]
): boolean {
  return errors.some(e => e.stepId === stepId)
}

export function getStepErrors(
  stepId: string,
  errors: ValidationError[]
): ValidationError[] {
  return errors.filter(e => e.stepId === stepId)
}
