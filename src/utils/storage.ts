import { DraftData } from '@/types'

const STORAGE_KEY = 'loan_application_draft'

export function saveDraft(draft: DraftData): void {
  try {
    const serialized = JSON.stringify({
      ...draft,
      savedAt: new Date().toISOString()
    })
    localStorage.setItem(STORAGE_KEY, serialized)
  } catch (error) {
    console.error('Failed to save draft to localStorage:', error)
  }
}

export function loadDraft(): DraftData | null {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY)
    if (!serialized) return null

    const draft = JSON.parse(serialized)
    return draft
  } catch (error) {
    console.error('Failed to load draft from localStorage:', error)
    return null
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Failed to clear draft from localStorage:', error)
  }
}

export function hasDraft(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null
  } catch (error) {
    return false
  }
}

export function getDraftTimestamp(): string | null {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY)
    if (!serialized) return null

    const draft = JSON.parse(serialized)
    return draft.savedAt || null
  } catch (error) {
    return null
  }
}
