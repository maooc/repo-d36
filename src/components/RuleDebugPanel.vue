<template>
  <div class="card debug-panel">
    <h3>规则调试面板</h3>

    <div v-if="matchedRules.length === 0" class="field-hint">
      暂无命中的规则
    </div>

    <div v-else>
      <div
        v-for="result in matchedRules"
        :key="result.rule.id"
        class="rule-item"
        :class="getRuleItemClass(result)"
      >
        <div class="rule-name">{{ result.rule.name }}</div>
        <div class="rule-description">{{ result.rule.description }}</div>
        <div class="rule-actions" v-if="result.actions.length > 0">
          <div v-for="action in result.actions" :key="action.type" class="action-item">
            {{ getActionDescription(action) }}
          </div>
        </div>
      </div>
    </div>

    <div class="section-title" style="margin-top: 24px; padding-top: 16px;">
      规则配置
    </div>

    <div v-for="rule in allRules" :key="rule.id" class="rule-item" style="opacity: 0.6;">
      <div class="rule-name">{{ rule.name }}</div>
      <div class="rule-description">{{ rule.description }}</div>
      <div class="field-hint" style="margin-top: 8px;">
        优先级: {{ rule.priority }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useFormStore } from '@/stores/formStore'
import { RuleResult, RuleAction, RuleType } from '@/types'
import { storeToRefs } from 'pinia'

const formStore = useFormStore()
const { matchedRules, rules } = storeToRefs(formStore)

const allRules = rules

function getRuleItemClass(result: RuleResult): string {
  const classes: string[] = []

  result.actions.forEach(action => {
    if (action.type === RuleType.SKIP_STEP) {
      classes.push('rule-skipped')
    }
    if (action.type === RuleType.REQUIRED_FIELD) {
      classes.push('rule-required')
    }
  })

  return classes.join(' ')
}

function getActionDescription(action: RuleAction): string {
  switch (action.type) {
    case RuleType.SKIP_STEP:
      return `→ 跳过步骤: ${getStepName(action.target)}`
    case RuleType.REQUIRED_FIELD:
      return `→ 字段必填: ${getFieldName(action.target)}`
    case RuleType.VISIBLE_FIELD:
      return `→ 显示字段: ${getFieldName(action.target)}`
    case RuleType.SET_VALUE:
      return `→ 设置值: ${action.target} = ${action.value}`
    default:
      return `→ ${action.type}`
  }
}

function getStepName(stepId?: string): string {
  const stepNames: Record<string, string> = {
    identity: '身份信息',
    income: '收入信息',
    asset: '资产信息',
    confirm: '确认提交'
  }
  return stepNames[stepId || ''] || stepId || '未知'
}

function getFieldName(fieldId?: string): string {
  const fieldNames: Record<string, string> = {
    name: '姓名',
    idNumber: '身份证号',
    phone: '手机号码',
    email: '电子邮箱',
    hasCreditCard: '是否持有信用卡',
    monthlyIncome: '月收入',
    incomeSource: '收入来源',
    workYears: '工作年限',
    companyName: '工作单位',
    hasAsset: '是否拥有资产',
    assetType: '资产类型',
    assetValue: '资产估值',
    assetProof: '资产证明说明'
  }
  return fieldNames[fieldId || ''] || fieldId || '未知'
}
</script>
