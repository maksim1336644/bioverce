import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  UserProfile,
  UserProgress,
  MistakeRecord,
  FlashcardProgress,
  SavedSession,
  PersonalNote,
  Bookmark,
  StudyPlanItem,
  Achievement,
  ExamAttempt,
} from './types'
import { TOPICS } from './curriculum'
import { generateStudyPlan } from './planner'

export type Settings = {
  reducedMotion: boolean
  graphicsQuality: 'low' | 'medium' | 'high' | 'max' | 'auto'
  theme: 'lab' | 'deep'
  fontScale: number
  autoplayAnimations: boolean
}

interface AppState {
  profile: UserProfile
  progress: Record<string, UserProgress>
  mistakes: MistakeRecord[]
  flashcards: Record<string, FlashcardProgress>
  sessions: SavedSession[]
  notes: PersonalNote[]
  bookmarks: Bookmark[]
  plan: StudyPlanItem[]
  attempts: ExamAttempt[]
  unlockedAchievements: Record<string, number>
  labVisits: number
  settings: Settings
  activity: { date: string; minutes: number; questions: number }[]

  setProfile: (patch: Partial<UserProfile>) => void
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void

  markTopic: (topicId: string, patch: Partial<UserProgress>) => void
  recordAnswer: (topicId: string, correct: boolean) => void

  addMistake: (m: Omit<MistakeRecord, 'id' | 'date' | 'repeatCount' | 'mastered'>) => void
  removeMistake: (id: string) => void
  resetMistakes: () => void

  setFlashcard: (id: string, p: FlashcardProgress) => void
  ensureFlashcards: (topicId: string, count: number) => void

  addSession: (s: SavedSession) => void
  updateSession: (id: string, patch: Partial<SavedSession>) => void
  removeSession: (id: string) => void

  addNote: (text: string, topicId?: string) => void
  removeNote: (id: string) => void

  toggleBookmark: (topicId: string) => void

  setPlan: (plan: StudyPlanItem[]) => void
  togglePlanItem: (id: string) => void

  addAttempt: (a: ExamAttempt) => void

  trackActivity: (minutes: number, questions: number) => void
  visitLab: () => void

  resetAll: () => void
  exportData: () => string
  importData: (json: string) => boolean
}

const defaultProfile: UserProfile = {
  name: 'Гость',
  targetScore: 90,
  level: 'новичок',
  minutesPerDay: 60,
  days: [1, 1, 1, 1, 1, 1, 0],
  examDate: '',
  createdAt: Date.now(),
}

function emptyProgress(topicId: string): UserProgress {
  return {
    topicId,
    completed: false,
    questionsAnswered: 0,
    correct: 0,
    mastery: 0,
    lastTouched: Date.now(),
    reviewStage: 0,
  }
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      progress: {},
      mistakes: [],
      flashcards: {},
      sessions: [],
      notes: [],
      bookmarks: [],
      plan: [],
      attempts: [],
      unlockedAchievements: {},
      labVisits: 0,
      settings: {
        reducedMotion:
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
        graphicsQuality: 'auto',
        theme: 'lab',
        fontScale: 1,
        autoplayAnimations: true,
      },
      activity: [],

      setProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),

      markTopic: (topicId, patch) =>
        set((s) => {
          const cur = s.progress[topicId] ?? emptyProgress(topicId)
          const next: UserProgress = { ...cur, ...patch, topicId, lastTouched: Date.now() }
          next.mastery = Math.min(100, Math.max(next.mastery, patch.completed ? 100 : next.mastery))
          return { progress: { ...s.progress, [topicId]: next } }
        }),

      recordAnswer: (topicId, correct) => {
        const state = get()
        const cur = state.progress[topicId] ?? emptyProgress(topicId)
        const answered = cur.questionsAnswered + 1
        const correctCount = cur.correct + (correct ? 1 : 0)
        const acc = answered > 0 ? correctCount / answered : 0
        const mastery = Math.round(Math.min(100, acc * 100 + (cur.completed ? 10 : 0)))
        const completed = acc >= 0.7 && answered >= 10
        get().trackActivity(0, 1)
        get().markTopic(topicId, {
          questionsAnswered: answered,
          correct: correctCount,
          mastery,
          completed,
          learnedAt: completed && !cur.learnedAt ? Date.now() : cur.learnedAt,
        })
      },

      addMistake: (m) =>
        set((s) => {
          const id = `mis-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
          const same = s.mistakes.find(
            (x) => x.questionId === m.questionId && x.userAnswer === m.userAnswer,
          )
          if (same) {
            return {
              mistakes: s.mistakes.map((x) =>
                x.id === same.id ? { ...x, repeatCount: x.repeatCount + 1 } : x,
              ),
            }
          }
          return {
            mistakes: [
              { ...m, id, date: Date.now(), repeatCount: 1, mastered: false },
              ...s.mistakes,
            ].slice(0, 2000),
          }
        }),

      removeMistake: (id) => set((s) => ({ mistakes: s.mistakes.filter((m) => m.id !== id) })),
      resetMistakes: () => set({ mistakes: [] }),

      setFlashcard: (id, p) => set((s) => ({ flashcards: { ...s.flashcards, [id]: p } })),
      ensureFlashcards: (topicId, count) =>
        set((s) => {
          const next = { ...s.flashcards }
          for (let i = 0; i < count; i++) {
            const fid = `${topicId}:${i}`
            if (!next[fid]) {
              next[fid] = {
                id: fid,
                topicId,
                index: i,
                stage: 0,
                ease: 2.5,
                intervalDays: 1,
                nextReview: Date.now(),
                history: [],
              }
            }
          }
          return { flashcards: next }
        }),

      addSession: (sess) =>
        set((s) => ({
          sessions: [sess, ...s.sessions.filter((x) => x.id !== sess.id)].slice(0, 100),
        })),
      updateSession: (id, patch) =>
        set((s) => ({
          sessions: s.sessions.map((x) =>
            x.id === id ? { ...x, ...patch, updatedAt: Date.now() } : x,
          ),
        })),
      removeSession: (id) => set((s) => ({ sessions: s.sessions.filter((x) => x.id !== id) })),

      addNote: (text, topicId) =>
        set((s) => ({
          notes: [
            { id: `note-${Date.now()}`, topicId, text, createdAt: Date.now() },
            ...s.notes,
          ].slice(0, 2000),
        })),
      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      toggleBookmark: (topicId) =>
        set((s) => ({
          bookmarks: s.bookmarks.some((b) => b.topicId === topicId)
            ? s.bookmarks.filter((b) => b.topicId !== topicId)
            : [{ id: `bm-${Date.now()}`, topicId, createdAt: Date.now() }, ...s.bookmarks],
        })),

      setPlan: (plan) => set({ plan }),
      togglePlanItem: (id) =>
        set((s) => ({ plan: s.plan.map((p) => (p.id === id ? { ...p, done: !p.done } : p)) })),

      addAttempt: (a) => set((s) => ({ attempts: [a, ...s.attempts].slice(0, 100) })),

      trackActivity: (minutes, questions) =>
        set((s) => {
          const today = new Date().toISOString().slice(0, 10)
          const day = s.activity.find((a) => a.date === today)
          const activity = day
            ? s.activity.map((a) =>
                a.date === today
                  ? { ...a, minutes: a.minutes + minutes, questions: a.questions + questions }
                  : a,
              )
            : [{ date: today, minutes, questions }, ...s.activity].slice(0, 60)
          return { activity }
        }),

      visitLab: () => set((s) => ({ labVisits: s.labVisits + 1 })),

      unlockAchievement: (a: Achievement) =>
        set((s) =>
          s.unlockedAchievements[a.id]
            ? s
            : { unlockedAchievements: { ...s.unlockedAchievements, [a.id]: Date.now() } },
        ),

      resetAll: () =>
        set({
          profile: defaultProfile,
          progress: {},
          mistakes: [],
          flashcards: {},
          sessions: [],
          notes: [],
          bookmarks: [],
          attempts: [],
          activity: [],
          plan: generateStudyPlan(get().profile, TOPICS),
        }),

      exportData: () =>
        JSON.stringify(
          {
            profile: get().profile,
            progress: get().progress,
            mistakes: get().mistakes,
            flashcards: get().flashcards,
            sessions: get().sessions,
            notes: get().notes,
            bookmarks: get().bookmarks,
            plan: get().plan,
            attempts: get().attempts,
            activity: get().activity,
            exportedAt: new Date().toISOString(),
          },
          null,
          2,
        ),

      importData: (json) => {
        try {
          const data = JSON.parse(json)
          set((s) => ({
            profile: { ...s.profile, ...(data.profile ?? {}) },
            progress: data.progress ?? s.progress,
            mistakes: data.mistakes ?? s.mistakes,
            flashcards: data.flashcards ?? s.flashcards,
            sessions: data.sessions ?? s.sessions,
            notes: data.notes ?? s.notes,
            bookmarks: data.bookmarks ?? s.bookmarks,
            plan: data.plan ?? s.plan,
            attempts: data.attempts ?? s.attempts,
            activity: data.activity ?? s.activity,
          }))
          return true
        } catch {
          return false
        }
      },
    }),
    {
      name: 'bioverce-store',
      version: 1,
    },
  ),
)

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-step', title: 'Первый шаг', description: 'Открыть конспект и начать учиться', icon: 'Sparkles' },
  { id: 'ten-questions', title: 'Первые тесты', description: 'Ответить на 10 вопросов', icon: 'ListChecks' },
  { id: 'hundred-questions', title: 'Опытный практик', description: 'Ответить на 100 вопросов', icon: 'Target' },
  { id: 'first-topic', title: 'Первый конспект', description: 'Сдать проверку по теме', icon: 'BookOpenCheck' },
  { id: 'lab-master', title: 'Лаборатория', description: 'Посетить 3 виртуальные лаборатории', icon: 'FlaskConical' },
  { id: 'exam-attempt', title: 'Экзаменатор', description: 'Сдать тренировочный ЕГЭ', icon: 'ClipboardCheck' },
  { id: 'mistake-free', title: 'Аналитик', description: 'Разобрать 20 ошибок', icon: 'Bug' },
  { id: 'marathon', title: 'Марафонец', description: '7 дней подготовки подряд', icon: 'Flame' },
]

/** Проверка достижений по текущемy состоянию и их разблокировка */
export function checkAchievements(get: () => AppState, unlock: (a: Achievement) => void) {
  const state = get()
  const answers = Object.values(state.progress).reduce((a, p) => a + p.questionsAnswered, 0)
  const completed = Object.values(state.progress).filter((p) => p.completed).length
  const activeDays = new Set(state.activity.map((a) => a.date)).size
  const byId = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]))
  const checks: [string, boolean][] = [
    ['first-step', completed > 0 || answers > 0],
    ['ten-questions', answers >= 10],
    ['hundred-questions', answers >= 100],
    ['first-topic', completed >= 1],
    ['lab-master', state.labVisits >= 3],
    ['exam-attempt', state.attempts.length >= 1],
    ['mistake-free', state.mistakes.length >= 20],
    ['marathon', activeDays >= 7],
  ]
  for (const [id, ok] of checks) {
    if (ok && !state.unlockedAchievements[id] && byId[id]) unlock(byId[id])
  }
}
