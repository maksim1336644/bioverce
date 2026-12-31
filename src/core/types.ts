/**
 * BIOVERSE 2027 — единые типы данных (разделение образовательного контента и UI).
 * Все сущности имеют уникальные идентификаторы.
 */

export type ID = string

/** Разделы кодификатора (7 основных разделов) */
export interface Section {
  id: ID
  code: string // напр. "1"
  title: string
  summary: string
}

/** Подраздел */
export interface Subsection {
  id: ID
  sectionId: ID
  code: string // напр. "1.1" — код из кодификатора
  title: string
}

/** Тема обучения */
export interface Topic {
  id: ID
  sectionId: ID
  subsectionId: ID
  code: string // кодификатор: "2.3"
  title: string
  difficulty: 1 | 2 | 3 // 1 = базовый, 2 = средний, 3 = повышенный (для планирования)
  minutes: number // набранное вручную значение трудозатрат (для плана)
  lab?: LabId // связанная лаборатория, если применима
}

/** Comprehensive study notes */
export interface StudyNotes {
  topicId: ID
  title: string
  codifier: string
  objectives: string[]
  concepts: string[]
  definitions: { term: string; text: string }[]
  classification: string[]
  structures: { name: string; characteristic: string; function: string }[]
  mechanisms: { title: string; steps: string[] }[]
  tables: { title: string; headers: string[]; rows: string[][] }[]
  diagrams: { id: string; title: string; kind: DiagramKind }[]
  interactions: { id: string; title: string; kind: 'model' | 'lab' | 'simulator'; target: string }[]
  examExamples: { question: string; solution: string; answer: string }[]
  commonMistakes: string[]
  examTraps: string[]
  summary: string[]
  flashcards: { front: string; back: string }[]
  relatedTopics: ID[]
  sources: SourceRef[]
}

export type DiagramKind =
  | 'cell'
  | 'flow'
  | 'cycle'
  | 'comparison'
  | 'anatomy'
  | 'graph'

export interface SourceRef {
  name: string
  url?: string
  note?: string
}

/** Типы вопросов */
export type QuestionType =
  | 'single' // выбор одного варианта (А/Б/В/Г)
  | 'multiple' // множественный выбор
  | 'matching' // установление соответствия
  | 'sequence' // установление последовательности
  | 'fill' // ввод краткого ответа
  | 'table' // заполнение таблицы
  | 'calc' // расчётная задача
  | 'genetics' // задача по генетике
  | 'extended' // развёрнутый ответ
  | 'illustration' // работа с изображением
  | 'experiment' // анализ эксперимента

export type Difficulty = 'Б' | 'П' | 'В'

export type Provenance =
  | 'official' // официальное задание ФИПИ (при соблюдении условий использования)
  | 'demo' // задание демонстрационного варианта
  | 'original' // оригинальное задание в формате ЕГЭ

export interface Question {
  id: ID
  topicId: ID
  codifier: string
  type: QuestionType
  examTask: number | null // номер задания в варианте ЕГЭ (1-28), null для тренировки
  statement: string
  image?: string // идентификатор иллюстрации
  options?: string[]
  answer: string | number[] | Record<string, string> | string[] // в зависимости от типа
  solution: string
  wrongExplanations?: { option: string; why: string }[]
  difficulty: Difficulty
  criteria: string[]
  source: string
  provenance: Provenance
}

/** Конфигурация экзамена ЕГЭ (загружается из конфига, без изменения кода) */
export interface ExamTaskConfig {
  number: number
  codifier: string
  theme: string
  form: string
  difficulty: Difficulty
  maxPoints: number
  part: 1 | 2
  kind: 'short' | 'extended'
}

export interface ExamConfig {
  year: number
  source: string
  sourceUrl: string
  status: string
  totalTasks: number
  maxPrimaryPoints: number
  durationMinutes: number
  tasks: ExamTaskConfig[]
}

export interface ExamVariant {
  id: ID
  year: number
  title: string
  configId: string
  createdAt: number
  questions: Question[]
}

export interface ExamAnswer {
  questionId: ID
  type: QuestionType
  value: string
}

export interface ExamAttempt {
  id: ID
  variantId: ID
  startedAt: number
  endedAt: number
  answers: Record<ID, ExamAnswer>
  points: number
  maxPoints: number
  report: {
    byTask: { number: number; correct: boolean; points: number; max: number }[]
    accuracy: number
  }
}

export interface UserProgress {
  topicId: ID
  completed: boolean
  learnedAt?: number
  questionsAnswered: number
  correct: number
  mastery: number // 0..100
  lastTouched: number
  reviewStage: number // уровень в системе повторения
}

export interface MistakeRecord {
  id: ID
  questionId: ID
  topicId: string
  userAnswer: string
  correctAnswer: string
  date: number
  explanation: string
  repeatCount: number
  mastered: boolean
}

export interface FlashcardProgress {
  id: ID // id карточки: topicId + ':' + index
  topicId: ID
  index: number
  stage: number
  ease: number
  intervalDays: number
  nextReview: number
  history: { date: number; rating: 1 | 3 | 4 | 5 }[]
}

export interface SavedSession {
  id: ID
  kind: 'practice' | 'exam'
  topicIds: ID[]
  questionIds: ID[]
  answers: Record<ID, ExamAnswer>
  index: number
  createdAt: number
  updatedAt: number
}

export interface PersonalNote {
  id: ID
  topicId?: ID
  text: string
  createdAt: number
}

export interface Bookmark {
  id: ID
  topicId: ID
  createdAt: number
}

export interface StudyPlanItem {
  id: ID
  date: string // ISO date
  topicId: ID
  kind: 'study' | 'practice' | 'revision' | 'exam' | 'rest'
  done: boolean
  note?: string
}

export interface UserProfile {
  name: string
  targetScore: number
  level: 'новичок' | 'базовый' | 'уверенный' | 'продвинутый'
  minutesPerDay: number
  days: number[] // 0..6 (Пн=0)
  examDate: string // ISO date или ""
  createdAt: number
}

export interface Achievement {
  id: ID
  title: string
  description: string
  icon: string
  unlockedAt?: number
}

export interface LabInfo {
  id: LabId
  title: string
  description: string
  icon: string
  topics: ID[]
}

export type LabId =
  | 'microscope'
  | 'cell3d'
  | 'organelles'
  | 'mitosis'
  | 'molecules'
  | 'biosynthesis'
  | 'energy'
  | 'photosynthesis'
  | 'genetics'
  | 'genetics-practice'
  | 'atlas'
  | 'heart'
  | 'respiratory'
  | 'digestive'
  | 'nervous'
  | 'physiology'
  | 'botany'
  | 'lifecycles'
  | 'zoology'
  | 'evolution'
  | 'ecology'
  | 'experiments'
  | 'illustration'
