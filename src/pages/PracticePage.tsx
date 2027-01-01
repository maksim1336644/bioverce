import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Page, Card } from '../components/Layout'
import { QuestionRunner, type PracticeProgress } from '../components/QuestionRunner'
import { sectionsWithTopics, TOPICS_BY_ID } from '../core/curriculum'
import { QUESTION_BANK, QUESTIONS_BY_TOPIC, TOTAL_QUESTIONS } from '../data/questions/bank'
import { useStore } from '../core/store'
import type { Question } from '../core/types'

type Scope = { kind: 'all' } | { kind: 'section'; sectionId: string } | { kind: 'topic'; topicId: string }

type Difficulty = 'all' | 'Б' | 'П' | 'В'
type Session = { scope: Scope; difficulty: Difficulty; signature: number; progress: PracticeProgress }
const KEY = 'bioverse.practice.v1'

function selectQuestions(scope: Scope, difficulty: Difficulty) {
    const sections = sectionsWithTopics()
    let list = QUESTION_BANK
    if (scope.kind === 'section') {
      const topicIds = sections.find((s) => s.section.id === scope.sectionId)?.topics.map((t) => t.id) ?? []
      list = list.filter((q) => topicIds.includes(q.topicId))
    } else if (scope.kind === 'topic') {
      list = (QUESTIONS_BY_TOPIC[scope.topicId] ?? []).slice()
    }
    if (difficulty !== 'all') list = list.filter((q) => q.difficulty === difficulty)
    return list
}

// Invalidate drafts if generated questions, options or answers have changed.
function signature(questions: Question[]) {
  let hash = 0
  for (const q of questions) {
    const row = JSON.stringify([q.id, q.statement, q.options, q.answer])
    for (let i = 0; i < row.length; i++) hash = Math.imul(hash, 31) + row.charCodeAt(i) | 0
  }
  return hash
}

function readSession(): Session | null {
  try {
    const data: Session = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!data || !['all','topic','section'].includes(data.scope.kind) ||
        !['all','Б','П','В'].includes(data.difficulty)) return null
    const questions = selectQuestions(data.scope, data.difficulty)
    const {idx, drafts} = data.progress
    if (!Number.isInteger(idx) || !questions[idx] || !drafts || typeof drafts !== 'object' ||
        Array.isArray(drafts) || data.signature !== signature(questions)) return null
    for (const [key, d] of Object.entries(drafts)) {
      const q = questions[Number(key)]
      if (!/^([0-9]|[1-9][0-9]+)$/.test(key) || !q || !d || typeof d.text !== 'string' ||
          !Array.isArray(d.order) || !d.order.every(v => q.options?.includes(v)) ||
          !d.matchMap || typeof d.matchMap !== 'object' || Array.isArray(d.matchMap) ||
          !Object.values(d.matchMap).every(v => typeof v === 'string') ||
          (d.selected !== null && (!Array.isArray(d.selected) ||
            !d.selected.every(i => Number.isInteger(i) && i >= 0 && i < (q.options?.length ?? 0)))) ||
          (d.result !== undefined && typeof d.result !== 'boolean') ||
          (d.result !== undefined && ['single','multiple'].includes(q.type) && !d.selected?.length)) return null
    }
    return data
  } catch { return null }
}

export function PracticePage() {
  const sections = sectionsWithTopics()
  const [params] = useSearchParams()
  const topicId = params.get('topic')
  const [scope, setScope] = useState<Scope>(() => topicId && TOPICS_BY_ID[topicId]?.id === topicId
    ? {kind: 'topic', topicId} : {kind: 'all'})
  const [difficulty, setDifficulty] = useState<'all' | 'Б' | 'П' | 'В'>('all')
  const [started, setStarted] = useState(false)
  const [correct, setCorrect] = useState<number | null>(null)
  const { trackActivity } = useStore()

  const questions = useMemo(() => selectQuestions(scope, difficulty), [scope, difficulty])
  const [session, setSession] = useState(readSession)
  const [failed, setFailed] = useState(false)
  const save = (next: Session | null) => {
    setSession(next)
    try {
      if (next) localStorage.setItem(KEY, JSON.stringify(next))
      else localStorage.removeItem(KEY)
      setFailed(false)
    } catch { setFailed(true) }
  }
  const resume = (saved: Session) => {
    setScope(saved.scope)
    setDifficulty(saved.difficulty)
    setStarted(true)
  }

  const start = () => {
    if (session && !window.confirm('Заменить незавершённую тренировку новой?')) return
    save({ scope, difficulty, signature: signature(questions), progress: { idx: 0, drafts: {} } })
    setCorrect(null)
    setStarted(true)
    trackActivity(0, 0)
  }

  const activeSection = sections.find(s => scope.kind === 'section' ? s.section.id === scope.sectionId
    : scope.kind === 'topic' && s.topics.some(t => t.id === scope.topicId))
  const sectionTopics = activeSection?.topics ?? []
  const activeTopicId = scope.kind === 'topic' ? scope.topicId : null

  return (
    <Page>
      <h1 className="text-2xl font-bold">Тренировка заданий</h1>
      <p className="mt-1 text-sm text-ink-300">
        В банке {TOTAL_QUESTIONS} тренировочных заданий по конспектам BIOVERSE. Это не официальный банк ФИПИ. Выберите область и сложность.
      </p>

      {!started && correct !== null && <p role="status" className="mt-4 text-aqua">Тренировка завершена. Верных ответов — {correct}.</p>}
      {failed && <p role="alert">Не удалось обновить сохранение на устройстве. После перезагрузки изменения могут потеряться.</p>}
      {!started && session && (
        <Card className="mt-5 p-5">
          <h2 className="font-bold">Незавершённая тренировка · вопрос {session.progress.idx + 1}</h2>
          <div className="mt-3 flex flex-wrap gap-4">
            <button className="rounded-lg bg-aqua px-4 py-2 text-ink-950" onClick={() => resume(session)}>Продолжить тренировку</button>
            <button onClick={() => { if (window.confirm('Удалить черновик тренировки? Статистика сохранится.')) save(null) }}>Удалить черновик</button>
          </div>
        </Card>
      )}
      {!started || !session ? (
        <div className="mt-8 space-y-8">
          <Card className="p-5">
            {activeTopicId && <p className="mb-3 text-aqua">Выбрана тема «{TOPICS_BY_ID[activeTopicId]?.title}»</p>}
            <h3 className="font-bold">1. Выберите область вопросов</h3>
            <div className="mt-4 space-y-3">
              <button
                onClick={() => setScope({ kind: 'all' })}
                className={`w-full rounded-lg border px-4 py-3 text-left transition ${scope.kind === 'all' ? 'border-aqua/70 bg-ink-700/50' : 'border-ink-700/60 hover:text-ink-50'}`}
              >
                <span className="font-medium">Все темы</span>
                <span className="ml-3 text-xs text-ink-400">{TOTAL_QUESTIONS} заданий</span>
              </button>
              {sections.map((s) => {
                const count = s.topics.reduce((acc, t) => acc + (QUESTIONS_BY_TOPIC[t.id]?.length || 0), 0)
                return (
                  <button
                    key={s.section.id}
                    onClick={() => setScope({ kind: 'section', sectionId: s.section.id })}
                    className={`w-full rounded-lg border px-4 py-3 text-left transition ${activeSection?.section.id === s.section.id ? 'border-aqua/70 bg-ink-700/50' : 'border-ink-700/60 hover:text-ink-50'}`}
                  >
                    <span className="font-medium">{s.section.title}</span>
                    <span className="ml-3 text-xs text-ink-400">{count} заданий</span>
                  </button>
                )
              })}
            </div>
          </Card>

          {activeSection && (
            <Card className="p-5">
              <h3 className="font-bold">2. Выберите тему</h3>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {sectionTopics.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setScope({ kind: 'topic', topicId: t.id })}
                      className={`rounded-lg border px-4 py-2.5 text-left text-sm transition ${activeTopicId === t.id ? 'border-aqua/70 bg-ink-700/50' : 'border-ink-700/60 hover:text-ink-50'}`}
                    >
                      {t.title} <span className="text-xs text-ink-400">{t.code}</span>
                    </button>
                  ))}
              </div>
            </Card>
          )}

          <Card className="p-5">
            <h3 className="font-bold">3. Сложность</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {(['all', 'Б', 'П', 'В'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`rounded-lg border px-4 py-2 text-sm transition ${difficulty === d ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300 hover:text-ink-50'}`}
                >
                  {d === 'all' ? 'Любая' : `Сложность ${d}`}
                </button>
              ))}
            </div>
          </Card>

          <div className="flex items-center justify-between rounded-xl border border-ink-700/60 bg-ink-800/40 p-5">
            <div>
              <p className="font-bold">Будет предложено заданий: {questions.length}</p>
              <p className="text-sm text-ink-400">После каждой задачи — проверка, решение и разбор ошибок.</p>
            </div>
            <button
              onClick={start}
              disabled={questions.length === 0}
              className="rounded-lg bg-aqua px-5 py-2.5 font-medium text-ink-950 hover:opacity-90 disabled:opacity-40"
            >
              Начать тренировку
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-bold">Тренировка · {questions.length} заданий</h2>
            <button
              onClick={() => setStarted(false)}
              className="rounded-lg border border-ink-700 px-3 py-1.5 text-sm text-ink-300 hover:text-aqua"
            >
              Сделать паузу
            </button>
          </div>
          <QuestionRunner questions={questions} progress={session.progress}
            onChange={progress => save({ ...session, progress })}
            onComplete={(c) => { save(null); setCorrect(c); setStarted(false) }} />
        </>
      )}
    </Page>
  )
}
