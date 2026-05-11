export enum StepStatus {
  DEFAULT = 'default',
  CURRENT = 'current',
  COMPLETED = 'completed',
  SKIPPED = 'skipped',
  ERROR = 'error'
}

export interface Step {
  id: string;
  title: string;
  order: number;
  fields: string[];
}

export enum FieldType {
  TEXT = 'text',
  NUMBER = 'number',
  SELECT = 'select',
  TEXTAREA = 'textarea',
  EMAIL = 'email',
  PHONE = 'phone',
  DATE = 'date'
}

export interface FieldOption {
  value: string | number;
  label: string;
}

export interface ValidationRule {
  type: 'required' | 'min' | 'max' | 'pattern' | 'email' | 'phone' | 'custom';
  value?: any;
  message: string;
}

export interface Field {
  id: string;
  stepId: string;
  type: FieldType;
  label: string;
  placeholder?: string;
  options?: FieldOption[];
  defaultValue?: any;
  required: boolean;
  validationRules: ValidationRule[];
  visibleByRule?: boolean;
  requiredByRule?: boolean;
}

export enum RuleType {
  SKIP_STEP = 'skip_step',
  REQUIRED_FIELD = 'required_field',
  VISIBLE_FIELD = 'visible_field',
  SET_VALUE = 'set_value'
}

export interface RuleCondition {
  fieldId: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'contains' | 'exists';
  value: any;
}

export interface RuleAction {
  type: RuleType;
  target?: string;
  value?: any;
}

export interface Rule {
  id: string;
  name: string;
  description: string;
  conditions: RuleCondition[];
  actions: RuleAction[];
  priority: number;
}

export interface RuleResult {
  rule: Rule;
  matched: boolean;
  actions: RuleAction[];
  matchedAt?: Date;
}

export interface ValidationError {
  fieldId: string;
  stepId: string;
  message: string;
}

export interface StepState {
  stepId: string;
  status: StepStatus;
  visited: boolean;
  isValid: boolean;
}

export interface FormState {
  steps: Step[];
  fields: Record<string, Field>;
  currentStepId: string;
  stepStates: Record<string, StepState>;
  fieldValues: Record<string, any>;
  validationErrors: ValidationError[];
  rules: Rule[];
  matchedRules: RuleResult[];
  isPreviewMode: boolean;
  isSubmitted: boolean;
}

export interface FormPayload {
  fieldValues: Record<string, any>;
  ruleBasedFields: string[];
  skippedSteps: string[];
  submittedAt: string;
}

export interface DraftData {
  fieldValues: Record<string, any>;
  currentStepId: string;
  matchedRules: RuleResult[];
  stepStates: Record<string, StepState>;
  savedAt: string;
}

export const STEP_IDENTITY = 'identity'
export const STEP_INCOME = 'income'
export const STEP_ASSET = 'asset'
export const STEP_CONFIRM = 'confirm'

export const FIELD_NAME = 'name'
export const FIELD_ID_NUMBER = 'idNumber'
export const FIELD_PHONE = 'phone'
export const FIELD_EMAIL = 'email'
export const FIELD_HAS_CREDIT_CARD = 'hasCreditCard'

export const FIELD_MONTHLY_INCOME = 'monthlyIncome'
export const FIELD_INCOME_SOURCE = 'incomeSource'
export const FIELD_WORK_YEARS = 'workYears'
export const FIELD_COMPANY_NAME = 'companyName'

export const FIELD_HAS_ASSET = 'hasAsset'
export const FIELD_ASSET_TYPE = 'assetType'
export const FIELD_ASSET_VALUE = 'assetValue'
export const FIELD_ASSET_PROOF = 'assetProof'
