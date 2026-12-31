import type { Question, StudyNotes, Topic } from './types'
import { TOPICS_BY_ID } from './curriculum'

/** Проверка структурных данных образовательного контента */

export interface ValidationIssue {
  level: 'error' | 'warning'
  entity: string
  message: string
}

export interface ValidationResult {
  issues: ValidationIssue[]
  stats: {
    topics: number
    notes: number
    questions: number
    questionsPerTopic: Record<string, number>
  }
}

export function validateStudyNotes(notes: StudyNotes, topic?: Topic): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const id = notes.topicId
  if (!TOPICS_BY_ID[id] && topic) {
    issues.push({ level: 'error', entity: `notes:${id}`, message: 'Тема не найдена в учебном плане' })
  }
  if (!notes.title.trim()) issues.push({ level: 'error', entity: `notes:${id}`, message: 'Отсутствует название темы' })
  if (!notes.codifier.trim()) issues.push({ level: 'warning', entity: `notes:${id}`, message: 'Отсутствует код кодификатора' })
  if (!notes.objectives.length) issues.push({ level: 'error', entity: `notes:${id}`, message: 'Отсутствуют целевые задания' })
  if (!notes.concepts.length) issues.push({ level: 'error', entity: `notes:${id}`, message: 'Отсутствует основной материал (пустой конспект)' })
  if (!notes.definitions.length) issues.push({ level: 'warning', entity: `notes:${id}`, message: 'Отсутствуют определения терминов' })
  if (!notes.mechanisms.length) issues.push({ level: 'warning', entity: `notes:${id}`, message: 'Отсутствуют механизмы процессов' })
  if (!notes.tables.length) issues.push({ level: 'warning', entity: `notes:${id}`, message: 'Отсутствуют сравнительные таблицы' })
  if (!notes.examExamples.length) issues.push({ level: 'warning', entity: `notes:${id}`, message: 'Отсутствуют примеры экзаменационных заданий' })
  if (!notes.summary.length) issues.push({ level: 'warning', entity: `notes:${id}`, message: 'Отсутствует краткое резюме для повторения' })
  if (!notes.flashcards.length) issues.push({ level: 'warning', entity: `notes:${id}`, message: 'Отсутствуют карточки для запоминания' })
  if (!notes.sources.length) issues.push({ level: 'warning', entity: `notes:${id}`, message: 'Отсутствуют источники' })
  if (!notes.relatedTopics.length) issues.push({ level: 'warning', entity: `notes:${id}`, message: 'Отсутствуют смежные темы' })
  return issues
}

export function validateQuestion(q: Question): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const id = q.id
  if (!TOPICS_BY_ID[q.topicId]) {
    issues.push({ level: 'error', entity: `question:${id}`, message: 'Тема вопроса не существует' })
  }
  if (!q.statement.trim()) issues.push({ level: 'error', entity: `question:${id}`, message: 'Отсутствует текст задания' })
  const isEmptyAnswer = q.answer == null || q.answer === '' || (Array.isArray(q.answer) && q.answer.length === 0) || (typeof q.answer === 'object' && Object.keys(q.answer).length === 0)
  if (isEmptyAnswer) {
    issues.push({ level: 'error', entity: `question:${id}`, message: 'Отсутствует ответ' })
  }
  if (!q.solution.trim()) issues.push({ level: 'error', entity: `question:${id}`, message: 'Отсутствует подробное решение' })
  if ((q.type === 'single' || q.type === 'multiple') && (!q.options || q.options.length < 2)) {
    issues.push({ level: 'error', entity: `question:${id}`, message: 'Недостаточно вариантов ответа' })
  }
  if (q.type === 'matching' && (!q.options || q.options.length < 2)) {
    issues.push({ level: 'error', entity: `question:${id}`, message: 'Недостаточно вариантов для соответствия' })
  }
  if (!q.difficulty) issues.push({ level: 'warning', entity: `question:${id}`, message: 'Не указана степень сложности' })
  if (q.provenance === 'official' && !q.source.includes('ФИПИ')) {
    issues.push({ level: 'warning', entity: `question:${id}`, message: 'Официальные задания должны указывать ФИПИ в источнике' })
  }
  return issues
}

export function validateBank(
  topics: Topic[],
  notes: Record<string, StudyNotes>,
  questions: Question[],
): ValidationResult {
  const issues: ValidationIssue[] = []
  for (const t of topics) {
    issues.push(...validateStudyNotes(notes[t.id], t).map((i) => ({ ...i, entity: `notes:${t.id}` })))
  }
  const seen = new Set<string>()
  for (const q of questions) {
    issues.push(...validateQuestion(q))
    const sig = q.statement.replace(/\s+/g, ' ').trim().toLowerCase()
    if (seen.has(sig)) {
      issues.push({ level: 'error', entity: `question:${q.id}`, message: 'Повторяющееся задание (дубликат)' })
    }
    seen.add(sig)
  }
  // проверка разрывов ссылок
  for (const t of topics) {
    if (!notes[t.id]) {
      issues.push({ level: 'error', entity: `topic:${t.id}`, message: 'Тема без конспекта' })
    }
    if (!questions.some((q) => q.topicId === t.id)) {
      issues.push({ level: 'error', entity: `topic:${t.id}`, message: 'Тема без вопросов' })
    }
  }
  const perTopic: Record<string, number> = {}
  for (const q of questions) perTopic[q.topicId] = (perTopic[q.topicId] ?? 0) + 1
  return {
    issues,
    stats: {
      topics: topics.length,
      notes: Object.keys(notes).length,
      questions: questions.length,
      questionsPerTopic: perTopic,
    },
  }
}

/** Валидатор конфига экзамена */
export function validateExamConfig(cfg: {
  totalTasks: number
  maxPrimaryPoints: number
  durationMinutes: number
  tasks: { number: number; maxPoints: number }[]
}): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const sum = cfg.tasks.reduce((a, t) => a + t.maxPoints, 0)
  if (cfg.tasks.length !== cfg.totalTasks) {
    issues.push({ level: 'error', entity: 'exam-config', message: 'Некорректное число заданий' })
  }
  if (sum !== cfg.maxPrimaryPoints) {
    issues.push({ level: 'error', entity: 'exam-config', message: `Сумма баллов ${sum} не равна заявленным ${cfg.maxPrimaryPoints}` })
  }
  const nums = cfg.tasks.map((t) => t.number).sort((a, b) => a - b)
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] !== i + 1) {
      issues.push({ level: 'error', entity: 'exam-config', message: 'Нарушена последовательность номеров заданий' })
      break
    }
  }
  return issues
}
