import { describe, expect, it } from 'vitest'
import { QUESTION_BANK, QUESTION_COUNTS } from './data/questions/bank'
import { ALL_NOTES } from './data/notes'

describe('Банк заданий', () => {
  it('содержит не менее 70 заданий на тему', () => {
    expect(ALL_NOTES.length).toBeGreaterThan(0)
    for (const note of ALL_NOTES) {
      expect(QUESTION_COUNTS[note.topicId] ?? 0, note.topicId).toBeGreaterThanOrEqual(70)
    }
  })
  it('использует разные идентификаторы для сохранения ответов', () => {
    expect(new Set(QUESTION_BANK.map(q => q.id)).size).toBe(QUESTION_BANK.length)
  })
})
