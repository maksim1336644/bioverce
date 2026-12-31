import { generateQuestionsForNotes, countByTopic } from '../../core/questionGen'
import { ALL_NOTES } from '../notes'
import type { Question } from '../../core/types'

/** Банк вопросов: генерируется структурно из конспектов, >= 70 на тему. */
export const QUESTION_BANK: Question[] = generateQuestionsForNotes(ALL_NOTES, ALL_NOTES, 70)

/** Вопросы по теме. */
export const QUESTIONS_BY_TOPIC: Record<string, Question[]> = QUESTION_BANK.reduce(
  (acc, q) => {
    ;(acc[q.topicId] ||= []).push(q)
    return acc
  },
  {} as Record<string, Question[]>,
)

/** Количество вопросов по теме. */
export const QUESTION_COUNTS: Record<string, number> = countByTopic(QUESTION_BANK)

/** Общее количество вопросов. */
export const TOTAL_QUESTIONS = QUESTION_BANK.length

/** Количество уникальных вопросов (id унікальны по конструкции). */
export const UNIQUE_QUESTIONS = QUESTION_BANK.length
