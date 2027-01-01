import { useMemo, useState } from 'react'
import { Page, Card } from '../components/Layout'
import { QuestionRunner } from '../components/QuestionRunner'
import { sectionsWithTopics, TOPICS_BY_ID } from '../core/curriculum'
import { QUESTION_BANK, QUESTIONS_BY_TOPIC, TOTAL_QUESTIONS } from '../data/questions/bank'
import { useStore } from '../core/store'
import type { Question } from '../core/types'

type Scope = { kind: 'all' } | { kind: 'section'; sectionId: string } | { kind: 'topic'; topicId: string }

export function PracticePage() {
  const sections = sectionsWithTopics()
  const [scope, setScope] = useState<Scope>({ kind: 'all' })
  const [difficulty, setDifficulty] = useState<'all' | 'Б' | 'П' | 'В'>('all')
  const [started, setStarted] = useState(false)
  const [correct, setCorrect] = useState<number | null>(null)
  const { trackActivity } = useStore()

  const questions = useMemo<Question[]>(() => {
    let list = QUESTION_BANK
    if (scope.kind === 'section') {
      const topicIds = sections.find((s) => s.section.id === scope.sectionId)?.topics.map((t) => t.id) ?? []
      list = list.filter((q) => topicIds.includes(q.topicId))
    } else if (scope.kind === 'topic') {
      list = (QUESTIONS_BY_TOPIC[scope.topicId] ?? []).slice()
    }
    if (difficulty !== 'all') list = list.filter((q) => q.difficulty === difficulty)
    return list
  }, [scope, difficulty, sections])

  const start = () => {
    setCorrect(null)
    setStarted(true)
    trackActivity(0, 0)
  }

  const sectionTopics = scope.kind === 'section' ? sections.find((s) => s.section.id === scope.sectionId)?.topics ?? [] : []
  const activeTopicId = scope.kind === 'topic' ? scope.topicId : null

  return (
    <Page>
      <h1 className="text-2xl font-bold">Тренировка заданий</h1>
      <p className="mt-1 text-sm text-ink-300">
        В банке {TOTAL_QUESTIONS} тренировочных заданий по конспектам BIOVERSE. Это не официальный банк ФИПИ. Выберите область и сложность.
      </p>

      {!started && correct !== null && <p role="status" className="mt-4 text-aqua">Тренировка завершена. Верных ответов — {correct}.</p>}
      {!started ? (
        <div className="mt-8 space-y-8">
          <Card className="p-5">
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
                    className={`w-full rounded-lg border px-4 py-3 text-left transition ${scope.kind === 'section' && scope.sectionId === s.section.id ? 'border-aqua/70 bg-ink-700/50' : 'border-ink-700/60 hover:text-ink-50'}`}
                  >
                    <span className="font-medium">{s.section.title}</span>
                    <span className="ml-3 text-xs text-ink-400">{count} заданий</span>
                  </button>
                )
              })}
            </div>
          </Card>

          {scope.kind === 'section' && (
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
              Выбрать область снова
            </button>
          </div>
          <QuestionRunner questions={questions} onComplete={(c) => { setCorrect(c); setStarted(false) }} />
        </>
      )}
    </Page>
  )
}
