import { Step, Field, FieldType, ValidationRule } from '@/types'
import {
  STEP_IDENTITY,
  STEP_INCOME,
  STEP_ASSET,
  STEP_CONFIRM,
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

export const steps: Step[] = [
  {
    id: STEP_IDENTITY,
    title: '身份信息',
    order: 1,
    fields: [FIELD_NAME, FIELD_ID_NUMBER, FIELD_PHONE, FIELD_EMAIL, FIELD_HAS_CREDIT_CARD]
  },
  {
    id: STEP_INCOME,
    title: '收入信息',
    order: 2,
    fields: [FIELD_MONTHLY_INCOME, FIELD_INCOME_SOURCE, FIELD_WORK_YEARS, FIELD_COMPANY_NAME]
  },
  {
    id: STEP_ASSET,
    title: '资产信息',
    order: 3,
    fields: [FIELD_HAS_ASSET, FIELD_ASSET_TYPE, FIELD_ASSET_VALUE, FIELD_ASSET_PROOF]
  },
  {
    id: STEP_CONFIRM,
    title: '确认提交',
    order: 4,
    fields: []
  }
]

export const fields: Record<string, Field> = {
  [FIELD_NAME]: {
    id: FIELD_NAME,
    stepId: STEP_IDENTITY,
    type: FieldType.TEXT,
    label: '姓名',
    placeholder: '请输入您的真实姓名',
    required: true,
    validationRules: [
      {
        type: 'required',
        message: '请输入姓名'
      },
      {
        type: 'pattern',
        value: /^[\u4e00-\u9fa5]{2,10}$/,
        message: '请输入2-10个汉字'
      }
    ]
  },
  [FIELD_ID_NUMBER]: {
    id: FIELD_ID_NUMBER,
    stepId: STEP_IDENTITY,
    type: FieldType.TEXT,
    label: '身份证号',
    placeholder: '请输入18位身份证号码',
    required: true,
    validationRules: [
      {
        type: 'required',
        message: '请输入身份证号'
      },
      {
        type: 'pattern',
        value: /^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/,
        message: '请输入有效的18位身份证号码'
      }
    ]
  },
  [FIELD_PHONE]: {
    id: FIELD_PHONE,
    stepId: STEP_IDENTITY,
    type: FieldType.PHONE,
    label: '手机号码',
    placeholder: '请输入11位手机号码',
    required: true,
    validationRules: [
      {
        type: 'required',
        message: '请输入手机号码'
      },
      {
        type: 'phone',
        message: '请输入有效的11位手机号码'
      }
    ]
  },
  [FIELD_EMAIL]: {
    id: FIELD_EMAIL,
    stepId: STEP_IDENTITY,
    type: FieldType.EMAIL,
    label: '电子邮箱',
    placeholder: '请输入电子邮箱',
    required: false,
    validationRules: [
      {
        type: 'email',
        message: '请输入有效的邮箱地址'
      }
    ]
  },
  [FIELD_HAS_CREDIT_CARD]: {
    id: FIELD_HAS_CREDIT_CARD,
    stepId: STEP_IDENTITY,
    type: FieldType.SELECT,
    label: '是否持有信用卡',
    placeholder: '请选择',
    required: true,
    options: [
      { value: 'yes', label: '是' },
      { value: 'no', label: '否' }
    ],
    validationRules: [
      {
        type: 'required',
        message: '请选择是否持有信用卡'
      }
    ]
  },
  [FIELD_MONTHLY_INCOME]: {
    id: FIELD_MONTHLY_INCOME,
    stepId: STEP_INCOME,
    type: FieldType.NUMBER,
    label: '月收入（元）',
    placeholder: '请输入月收入金额',
    required: true,
    validationRules: [
      {
        type: 'required',
        message: '请输入月收入'
      },
      {
        type: 'min',
        value: 0,
        message: '月收入不能为负数'
      }
    ]
  },
  [FIELD_INCOME_SOURCE]: {
    id: FIELD_INCOME_SOURCE,
    stepId: STEP_INCOME,
    type: FieldType.SELECT,
    label: '收入来源',
    placeholder: '请选择收入来源',
    required: true,
    options: [
      { value: 'salary', label: '工资薪金' },
      { value: 'business', label: '经营收入' },
      { value: 'investment', label: '投资收益' },
      { value: 'rent', label: '租金收入' },
      { value: 'other', label: '其他' }
    ],
    validationRules: [
      {
        type: 'required',
        message: '请选择收入来源'
      }
    ]
  },
  [FIELD_WORK_YEARS]: {
    id: FIELD_WORK_YEARS,
    stepId: STEP_INCOME,
    type: FieldType.SELECT,
    label: '工作年限',
    placeholder: '请选择工作年限',
    required: true,
    options: [
      { value: 'less_than_1', label: '1年以下' },
      { value: '1_to_3', label: '1-3年' },
      { value: '3_to_5', label: '3-5年' },
      { value: '5_to_10', label: '5-10年' },
      { value: 'more_than_10', label: '10年以上' }
    ],
    validationRules: [
      {
        type: 'required',
        message: '请选择工作年限'
      }
    ]
  },
  [FIELD_COMPANY_NAME]: {
    id: FIELD_COMPANY_NAME,
    stepId: STEP_INCOME,
    type: FieldType.TEXT,
    label: '工作单位名称',
    placeholder: '请输入工作单位名称',
    required: false,
    validationRules: []
  },
  [FIELD_HAS_ASSET]: {
    id: FIELD_HAS_ASSET,
    stepId: STEP_ASSET,
    type: FieldType.SELECT,
    label: '是否拥有资产',
    placeholder: '请选择',
    required: true,
    options: [
      { value: 'yes', label: '是' },
      { value: 'no', label: '否' }
    ],
    validationRules: [
      {
        type: 'required',
        message: '请选择是否拥有资产'
      }
    ]
  },
  [FIELD_ASSET_TYPE]: {
    id: FIELD_ASSET_TYPE,
    stepId: STEP_ASSET,
    type: FieldType.SELECT,
    label: '资产类型',
    placeholder: '请选择资产类型',
    required: false,
    visibleByRule: false,
    options: [
      { value: 'house', label: '房产' },
      { value: 'car', label: '车辆' },
      { value: 'stock', label: '股票/基金' },
      { value: 'deposit', label: '定期存款' },
      { value: 'other', label: '其他' }
    ],
    validationRules: []
  },
  [FIELD_ASSET_VALUE]: {
    id: FIELD_ASSET_VALUE,
    stepId: STEP_ASSET,
    type: FieldType.NUMBER,
    label: '资产估值（万元）',
    placeholder: '请输入资产估值',
    required: false,
    visibleByRule: false,
    validationRules: [
      {
        type: 'min',
        value: 0,
        message: '资产估值不能为负数'
      }
    ]
  },
  [FIELD_ASSET_PROOF]: {
    id: FIELD_ASSET_PROOF,
    stepId: STEP_ASSET,
    type: FieldType.TEXTAREA,
    label: '资产证明说明',
    placeholder: '请提供资产证明的相关说明',
    required: false,
    validationRules: []
  }
}
