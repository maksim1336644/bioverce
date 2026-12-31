import { describe, expect, it } from 'vitest'
import { validateStudyNotes } from '../core/validation'
import { ALL_NOTES, NOTES_BY_ID } from '../data/notes'
import { QUESTION_BANK, QUESTION_COUNTS, TOTAL_QUESTIONS } from '../data/questions/bank'
import { EXAM_CONFIG } from '../core/examConfig'
import { TOPICS, TOTAL_TOPICS } from '../core/curriculum'

describe('Учебный контенты', () => {
  it('все 75 тем из кодификатора ФИПИ 2027 имеют конспект', () => {
    expect(ALL_NOTES.length).toBe(TOTAL_TOPICS)
    for (const topic of TOPICS) {
      expect(NOTES_BY_ID.get(topic.id), `нет конспекта для темы ${topic.code}`).toBeDefined()
    }
  })

  it('все конспекты проходят валидацию', () => {
    for (const note of ALL_NOTES) {
      const issues = validateStudyNotes(note)
      const errors = issues.filter((i) => i.level === 'error')
      expect(errors, `валидация темы ${note.topicId}: ${errors.map((e) => e.message).join('; ')}`).toEqual([])
    }
  })

  it('в каждом конспекте есть ключевые блоки', () => {
    for (const note of ALL_NOTES) {
      expect(note.title.length).toBeGreaterThan(2)
      expect(note.concepts.length, `концепты темы ${note.topicId}`).toBeGreaterThanOrEqual(3)
      expect(note.definitions.length, `определения темы ${note.topicId}`).toBeGreaterThanOrEqual(2)
      expect(note.summary.join(' ').length, `итог темы ${note.topicId}`).toBeGreaterThan(40)
      expect(note.sources.length, `источники темы ${note.topicId}`).toBeGreaterThan(0)
    }
  })
})

describe('Банк вопросов', () => {
  it('в каждой теме не менее 70 вопросов', () => {
    for (const topic of TOPICS) {
      const count = QUESTION_COUNTS[topic.id] ?? 0
      expect(count, `тема ${topic.code}: ${count} вопросов`).toBeGreaterThanOrEqual(70)
    }
  })

  it('общее число вопросов — 4550', () => {
    expect(TOTAL_QUESTIONS).toBe(4550)
    expect(QUESTION_BANK.length).toBe(TOTAL_QUESTIONS)
  })

  it('все вопросы уникальны по id', () => {
    const ids = new Set(QUESTION_BANK.map((q) => q.id))
    expect(ids.size).toBe(TOTAL_QUESTIONS)
  })

  it('каждый вопрос имеет корректный тип и сложность', () => {
    const validTypes = ['single', 'multiple', 'matching', 'sequence', 'fill', 'extended', 'table', 'calc', 'genetics', 'illustration', 'experiment']
    const validDiff = ['Б', 'П', 'В']
    for (const q of QUESTION_BANK) {
      expect(validTypes).toContain(q.type)
      expect(validDiff).toContain(q.difficulty)
      expect(q.statement.length).toBeGreaterThan(5)
      expect(q.solution.length).toBeGreaterThan(5)
      expect(q.codifier.length).toBeGreaterThan(0)
    }
  })

  it('в ответах одиночного выбора — индексы в диапазоне опций', () => {
    for (const q of QUESTION_BANK) {
      if (q.type === 'single' && q.options) {
        const ans = q.answer as number[]
        expect(Array.isArray(ans)).toBe(true)
        expect(ans[0]).toBeGreaterThanOrEqual(0)
        expect(ans[0]).toBeLessThan(q.options.length)
      }
    }
  })
})

describe('Конфигурация ЕГЭ 2027', () => {
  it('соответствует демоверсии ФИПИ: 28 задач, 57 первичных баллов, 235 минут', () => {
    expect(EXAM_CONFIG.totalTasks).toBe(28)
    expect(EXAM_CONFIG.maxPrimaryPoints).toBe(57)
    expect(EXAM_CONFIG.durationMinutes).toBe(235)
  })

  it('номера задач и баллы валидны', () => {
    for (const task of EXAM_CONFIG.tasks) {
      expect(task.number).toBeGreaterThanOrEqual(1)
      expect(task.number).toBeLessThanOrEqual(28)
      expect(task.maxPoints).toBeGreaterThan(0)
      expect(['Б', 'П', 'В']).toContain(task.difficulty)
    }
  })
})
