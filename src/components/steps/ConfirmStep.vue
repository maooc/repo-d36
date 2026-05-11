<template>
  <div class="card">
    <h3 class="section-title">确认提交</h3>

    <div class="confirm-section">
      <h4>身份信息</h4>
      <div class="confirm-item">
        <span class="confirm-label">姓名</span>
        <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_NAME) }">
          {{ getDisplayValue(FIELD_NAME) }}
        </span>
      </div>
      <div class="confirm-item">
        <span class="confirm-label">身份证号</span>
        <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_ID_NUMBER) }">
          {{ getDisplayValue(FIELD_ID_NUMBER) }}
        </span>
      </div>
      <div class="confirm-item">
        <span class="confirm-label">手机号码</span>
        <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_PHONE) }">
          {{ getDisplayValue(FIELD_PHONE) }}
        </span>
      </div>
      <div class="confirm-item">
        <span class="confirm-label">电子邮箱</span>
        <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_EMAIL) }">
          {{ getDisplayValue(FIELD_EMAIL, '未填写') }}
        </span>
      </div>
      <div class="confirm-item">
        <span class="confirm-label">是否持有信用卡</span>
        <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_HAS_CREDIT_CARD) }">
          {{ getSelectLabel(FIELD_HAS_CREDIT_CARD) }}
        </span>
      </div>
    </div>

    <div class="confirm-section">
      <h4>收入信息</h4>
      <div class="confirm-item">
        <span class="confirm-label">月收入</span>
        <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_MONTHLY_INCOME) }">
          {{ getDisplayValue(FIELD_MONTHLY_INCOME) ? getDisplayValue(FIELD_MONTHLY_INCOME) + ' 元' : '未填写' }}
        </span>
      </div>
      <div class="confirm-item">
        <span class="confirm-label">收入来源</span>
        <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_INCOME_SOURCE) }">
          {{ getSelectLabel(FIELD_INCOME_SOURCE) }}
        </span>
      </div>
      <div class="confirm-item">
        <span class="confirm-label">工作年限</span>
        <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_WORK_YEARS) }">
          {{ getSelectLabel(FIELD_WORK_YEARS) }}
        </span>
      </div>
      <div class="confirm-item">
        <span class="confirm-label">工作单位</span>
        <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_COMPANY_NAME) }">
          {{ getDisplayValue(FIELD_COMPANY_NAME, '未填写') }}
        </span>
      </div>
    </div>

    <div class="confirm-section">
      <h4>资产信息</h4>
      <template v-if="isAssetStepSkipped">
        <div class="confirm-item-skipped">
          <div class="skipped-badge">
            <span class="skipped-icon">⏭</span>
            <span>已跳过</span>
          </div>
          <p class="skipped-reason">根据您的收入情况，此步骤已自动跳过</p>
        </div>
      </template>
      <template v-else>
        <div class="confirm-item">
          <span class="confirm-label">是否拥有资产</span>
          <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_HAS_ASSET) }">
            {{ getSelectLabel(FIELD_HAS_ASSET) }}
          </span>
        </div>
        <div v-if="showAssetDetails" class="confirm-item">
          <span class="confirm-label">资产类型</span>
          <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_ASSET_TYPE) }">
            {{ getSelectLabel(FIELD_ASSET_TYPE) }}
          </span>
        </div>
        <div v-if="showAssetDetails" class="confirm-item">
          <span class="confirm-label">资产估值</span>
          <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_ASSET_VALUE) }">
            {{ getDisplayValue(FIELD_ASSET_VALUE) ? getDisplayValue(FIELD_ASSET_VALUE) + ' 万元' : '未填写' }}
          </span>
        </div>
        <div class="confirm-item">
          <span class="confirm-label">资产证明说明</span>
          <span class="confirm-value" :class="{ 'rule-based': isRuleBased(FIELD_ASSET_PROOF) }">
            {{ getDisplayValue(FIELD_ASSET_PROOF, '未填写') }}
          </span>
        </div>
      </template>
    </div>

    <div v-if="Object.keys(ruleSetValues).length > 0" class="confirm-section">
      <h4>规则生成字段</h4>
      <div class="confirm-item">
        <span class="confirm-label">客户等级</span>
        <span class="confirm-value rule-based">
          {{ ruleSetValues.customerLevel === 'premium' ? '优质客户' : '普通客户' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useFormStore } from '@/stores/formStore'
import {
  STEP_ASSET,
  FIELD_NAME,
  FIELD_ID_NUMBER,
  FIELD_PHONE,
  FIELD_EMAIL,
  FIELD_HAS_CREDIT_CARD,
  FIELD_MONTHLY_INCOME,
  FIELD_INCOME_SOURCE,
  FIELD_WORK_YEARS,
  FIELD_COMPANY_NAME,
  FIELD_HAS_ASSET,
  FIELD_ASSET_TYPE,
  FIELD_ASSET_VALUE,
  FIELD_ASSET_PROOF
} from '@/types'
import { storeToRefs } from 'pinia'

const formStore = useFormStore()
const {
  fields,
  fieldValues,
  skippedSteps,
  ruleRequiredFields,
  ruleVisibleFields,
  ruleSetValues
} = storeToRefs(formStore)
const { getFieldValue, isFieldVisible } = formStore

function getDisplayValue(fieldId: string, defaultValue: string = '-'): string {
  const value = getFieldValue(fieldId)
  return value !== undefined && value !== null && value !== '' ? String(value) : defaultValue
}

function getSelectLabel(fieldId: string): string {
  const value = getFieldValue(fieldId)
  const field = fields.value[fieldId]
  if (!field?.options) return getDisplayValue(fieldId)
  const option = field.options.find(o => o.value === value)
  return option?.label || getDisplayValue(fieldId)
}

function isRuleBased(fieldId: string): boolean {
  return ruleRequiredFields.value.includes(fieldId) || ruleVisibleFields.value.includes(fieldId)
}

const isAssetStepSkipped = computed(() => {
  return skippedSteps.value.includes(STEP_ASSET)
})

const showAssetDetails = computed(() => {
  return getFieldValue(FIELD_HAS_ASSET) === 'yes' && isFieldVisible(FIELD_ASSET_TYPE)
})
</script>
