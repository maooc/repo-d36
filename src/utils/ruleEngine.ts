import {
  Rule,
  RuleCondition,
  RuleAction,
  RuleResult,
  RuleType,
  Field,
  ValidationError,
  STEP_ASSET
} from '@/types'

export function evaluateCondition(
  condition: RuleCondition,
  fieldValues: Record<string, any>
): boolean {
  const value = fieldValues[condition.fieldId]
  const compareValue = condition.value

  switch (condition.operator) {
    case 'eq':
      return value === compareValue
    case 'ne':
      return value !== compareValue
    case 'gt':
      return Number(value) > Number(compareValue)
    case 'gte':
      return Number(value) >= Number(compareValue)
    case 'lt':
      return Number(value) < Number(compareValue)
    case 'lte':
      return Number(value) <= Number(compareValue)
    case 'in':
      if (Array.isArray(compareValue)) {
        return compareValue.includes(value)
      }
      return false
    case 'contains':
      if (typeof value === 'string') {
        return value.includes(compareValue)
      }
      return false
    case 'exists':
      return value !== undefined && value !== null && value !== ''
    default:
      return false
  }
}

export function evaluateRule(
  rule: Rule,
  fieldValues: Record<string, any>
): RuleResult {
  const allConditionsMet = rule.conditions.every(condition =>
    evaluateCondition(condition, fieldValues)
  )

  return {
    rule,
    matched: allConditionsMet,
    actions: allConditionsMet ? rule.actions : [],
    matchedAt: allConditionsMet ? new Date() : undefined
  }
}

export function evaluateAllRules(
  rules: Rule[],
  fieldValues: Record<string, any>
): RuleResult[] {
  return rules
    .sort((a, b) => b.priority - a.priority)
    .map(rule => evaluateRule(rule, fieldValues))
}

export function getSkippedSteps(ruleResults: RuleResult[]): string[] {
  const skippedSteps: string[] = []

  ruleResults.forEach(result => {
    if (result.matched) {
      result.actions.forEach(action => {
        if (action.type === RuleType.SKIP_STEP && action.target) {
          if (!skippedSteps.includes(action.target)) {
            skippedSteps.push(action.target)
          }
        }
      })
    }
  })

  return skippedSteps
}

export function getRuleBasedRequiredFields(ruleResults: RuleResult[]): string[] {
  const requiredFields: string[] = []

  ruleResults.forEach(result => {
    if (result.matched) {
      result.actions.forEach(action => {
        if (action.type === RuleType.REQUIRED_FIELD && action.target) {
          if (!requiredFields.includes(action.target)) {
            requiredFields.push(action.target)
          }
        }
      })
    }
  })

  return requiredFields
}

export function getRuleBasedVisibleFields(ruleResults: RuleResult[]): string[] {
  const visibleFields: string[] = []

  ruleResults.forEach(result => {
    if (result.matched) {
      result.actions.forEach(action => {
        if (action.type === RuleType.VISIBLE_FIELD && action.target) {
          if (!visibleFields.includes(action.target)) {
            visibleFields.push(action.target)
          }
        }
      })
    }
  })

  return visibleFields
}

export function getRuleSetValues(ruleResults: RuleResult[]): Record<string, any> {
  const setValues: Record<string, any> = {}

  ruleResults.forEach(result => {
    if (result.matched) {
      result.actions.forEach(action => {
        if (action.type === RuleType.SET_VALUE && action.target) {
          setValues[action.target] = action.value
        }
      })
    }
  })

  return setValues
}

export function getMatchedRules(ruleResults: RuleResult[]): RuleResult[] {
  return ruleResults.filter(result => result.matched)
}

export function isStepSkipped(stepId: string, skippedSteps: string[]): boolean {
  return skippedSteps.includes(stepId)
}

export function getNextStepId(
  currentStepId: string,
  steps: { id: string; order: number }[],
  skippedSteps: string[]
): string | null {
  const currentStep = steps.find(s => s.id === currentStepId)
  if (!currentStep) return null

  const sortedSteps = [...steps].sort((a, b) => a.order - b.order)
  const currentIndex = sortedSteps.findIndex(s => s.id === currentStepId)

  for (let i = currentIndex + 1; i < sortedSteps.length; i++) {
    if (!skippedSteps.includes(sortedSteps[i].id)) {
      return sortedSteps[i].id
    }
  }

  return null
}

export function getPreviousStepId(
  currentStepId: string,
  steps: { id: string; order: number }[],
  skippedSteps: string[]
): string | null {
  const sortedSteps = [...steps].sort((a, b) => a.order - b.order)
  const currentIndex = sortedSteps.findIndex(s => s.id === currentStepId)

  for (let i = currentIndex - 1; i >= 0; i--) {
    if (!skippedSteps.includes(sortedSteps[i].id)) {
      return sortedSteps[i].id
    }
  }

  return null
}
