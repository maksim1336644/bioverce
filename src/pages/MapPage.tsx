import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Page, Card } from '../components/Layout'
import { sectionsWithTopics, SECTIONS, TOTAL_TOPICS } from '../core/curriculum'
import { ALL_NOTES, NOTES_BY_ID } from '../data/notes'
import { QUESTION_COUNTS } from '../data/questions/bank'
import { useStore } from '../core/store'
import { Layers, CheckCircle2, Circle, FlaskConical } from 'lucide-react'

export function MapPage() {
  const sections = sectionsWithTopics()
  const navigate = useNavigate()
  const { progress } = useStore()
  const [active, setActive] = useState<string | null>(null)

  const doneCount = useMemo(() => Object.values(progress).filter((p) => p.completed).length, [progress])

  return (
    <Page>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Карта знаний</h1>
          <p className="mt-1 text-sm text-ink-300">
            Структура 7 разделов и {TOTAL_TOPICS} тем по кодификатору ФИПИ 2027. Кликните по теме, чтобы открыть конспект.
          </p>
        </div>
        <Card className="px-5 py-3 text-center">
          <div className="text-2xl font-bold text-aqua">{doneCount}/{ALL_NOTES.length}</div>
          <div className="text-xs text-ink-400">пройдено тем</div>
        </Card>
      </div>

      <div className="mt-8 space-y-6">
        {sections.map((item) => {
          const section = item.section
          const sectionDone = item.topics.filter((t) => progress[t.id]?.completed).length
          const isExpanded = active === section.id
          return (
            <Card key={section.id} className="overflow-hidden">
              <button
                onClick={() => setActive(isExpanded ? null : section.id)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink-700/70 text-aqua">
                    <Layers size={18} />
                  </span>
                  <div>
                    <h2 className="font-bold">{section.title}</h2>
                    <p className="text-xs text-ink-400">{section.summary}</p>
                  </div>
                </div>
                <span className="text-sm text-ink-300">
                  {sectionDone}/{item.topics.length} · {Math.round((sectionDone / item.topics.length) * 100)}%
                </span>
              </button>

              {isExpanded && (
                <div className="grid gap-2 border-t border-ink-700/40 p-4 sm:grid-cols-2">
                  {item.topics.map((t) => {
                    const note = NOTES_BY_ID.get(t.id)
                    const done = Boolean(progress[t.id]?.completed)
                    const qCount = QUESTION_COUNTS[t.id] || 0
                    return (
                      <button
                        key={t.id}
                        onClick={() => { setActive(null); navigate(`/textbook?section=${section.id}`) }}
                        className="flex items-start gap-3 rounded-lg border border-ink-700/60 bg-ink-900/40 px-3 py-2.5 text-left transition hover:border-aqua/70"
                      >
                        {done ? (
                          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-aqua" />
                        ) : (
                          <Circle size={16} className="mt-0.5 shrink-0 text-ink-500" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium leading-snug">{t.title}</p>
                          <p className="mt-0.5 flex flex-wrap gap-2 text-[11px] text-ink-400">
                            <span>{t.code}</span>
                            {note && <span>{qCount} заданий</span>}
                            {t.lab && <span className="inline-flex items-center gap-1"><FlaskConical size={10} /> лаб.</span>}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </Card>
          )
        })}
      </div>

      <Card className="mt-8 p-5">
        <h3 className="font-bold">О программе</h3>
        <p className="mt-2 text-sm text-ink-300">
          Все {SECTIONS.length} разделов охватывают кодификаторы ЕГЭ 2027: от 1.1 (биология как наука) до 7.5 (экосистемы и охрана природы).
          Темы соответствуют темам КИМ и подготовлены для достижения 90–100 баллов.
        </p>
      </Card>
    </Page>
  )
}
