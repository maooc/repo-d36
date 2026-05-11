import { Rule, RuleType } from '@/types'
import {
  STEP_ASSET,
  FIELD_MONTHLY_INCOME,
  FIELD_HAS_ASSET,
  FIELD_ASSET_TYPE,
  FIELD_ASSET_VALUE,
  FIELD_ASSET_PROOF,
  FIELD_HAS_CREDIT_CARD
} from '@/types'

export const rules: Rule[] = [
  {
    id: 'rule_skip_asset',
    name: '跳过资产信息步骤',
    description: '当月收入大于50000且无信用卡时，跳过资产信息步骤',
    conditions: [
      {
        fieldId: FIELD_MONTHLY_INCOME,
        operator: 'gt',
        value: 50000
      },
      {
        fieldId: FIELD_HAS_CREDIT_CARD,
        operator: 'eq',
        value: 'no'
      }
    ],
    actions: [
      {
        type: RuleType.SKIP_STEP,
        target: STEP_ASSET
      }
    ],
    priority: 10
  },
  {
    id: 'rule_asset_proof_required',
    name: '低收入要求资产证明',
    description: '当月收入低于10000时，资产证明字段为必填',
    conditions: [
      {
        fieldId: FIELD_MONTHLY_INCOME,
        operator: 'lt',
        value: 10000
      }
    ],
    actions: [
      {
        type: RuleType.REQUIRED_FIELD,
        target: FIELD_ASSET_PROOF
      }
    ],
    priority: 5
  },
  {
    id: 'rule_show_asset_fields',
    name: '显示资产详情字段',
    description: '当选择有资产时，显示资产类型和资产价值字段',
    conditions: [
      {
        fieldId: FIELD_HAS_ASSET,
        operator: 'eq',
        value: 'yes'
      }
    ],
    actions: [
      {
        type: RuleType.VISIBLE_FIELD,
        target: FIELD_ASSET_TYPE
      },
      {
        type: RuleType.VISIBLE_FIELD,
        target: FIELD_ASSET_VALUE
      },
      {
        type: RuleType.REQUIRED_FIELD,
        target: FIELD_ASSET_TYPE
      },
      {
        type: RuleType.REQUIRED_FIELD,
        target: FIELD_ASSET_VALUE
      }
    ],
    priority: 3
  },
  {
    id: 'rule_income_over_100k',
    name: '高收入标记',
    description: '当月收入超过100000时，标记为优质客户',
    conditions: [
      {
        fieldId: FIELD_MONTHLY_INCOME,
        operator: 'gt',
        value: 100000
      }
    ],
    actions: [
      {
        type: RuleType.SET_VALUE,
        target: 'customerLevel',
        value: 'premium'
      }
    ],
    priority: 1
  }
]
