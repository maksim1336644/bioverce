import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Page } from '../components/Layout'
import { ALL_NOTES } from '../data/notes'
import { QUESTION_BANK } from '../data/questions/bank'
import { sectionsWithTopics, TOPICS_BY_ID } from '../core/curriculum'
import { useStore } from '../core/store'
import { Search as SearchIcon, NotebookPen, Target, FlaskConical, BookOpen, X } from 'lucide-react'

const LABS = [
  { id: 'microscope', title: 'Виртуальный микроскоп', to: '/labs' },
  { id: 'cell3d', title: 'Интерактивная 3D-клетка', to: '/labs' },
  { id: 'division', title: 'Симулятор деления клетки', to: '/labs' },
  { id: 'genetics', title: 'Генетическая лаборатория', to: '/labs' },
  { id: 'botany', title: 'Ботаническая лаборатория', to: '/labs' },
  { id: 'cardiac', title: 'Физиология сердца', to: '/labs' },
  { id: 'ecology', title: 'Экологическая лаборатория', to: '/labs' },
  { id: 'organelle', title: 'Лаборатория органелл', to: '/labs' },
  { id: 'molecular', title: 'Молекулярная лаборатория', to: '/labs' },
  { id: 'photosynthesis', title: 'Фотосинтез', to: '/labs' },
  { id: 'evolution', title: 'Эволюция', to: '/labs' },
  { id: 'anatomy', title: 'Анатомический атлас', to: '/labs' },
  { id: 'respiratory', title: 'Дыхательная система', to: '/labs' },
  { id: 'digestive', title: 'Пищеварительная система', to: '/labs' },
  { id: 'nervous', title: 'Нервная система', to: '/labs' },
  { id: 'nephron', title: 'Нефрон', to: '/labs' },
  { id: 'zoology', title: 'Зоология', to: '/labs' },
  { id: 'plantcycles', title: 'Жизненные циклы растений', to: '/labs' },
  { id: 'energy', title: 'Энергетический обмен', to: '/labs' },
  { id: 'protein', title: 'Синтез белка', to: '/labs' },
]

export function SearchPage() {
  const [query, setQuery] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const navigate = useNavigate()
  const { notes } = useStore()

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { notes: [], questions: [], labs: [], personal: [] }

    const notesR = ALL_NOTES.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.codifier.includes(q) ||
        n.concepts.some((c) => c.toLowerCase().includes(q)) ||
        n.definitions.some((d) => d.term.toLowerCase().includes(q) || d.text.toLowerCase().includes(q)),
    ).map((n) => ({ type: 'notes' as const, id: n.topicId, title: n.title, sub: n.codifier }))

    const questionsR = QUESTION_BANK.filter((qu) => qu.statement.toLowerCase().includes(q)).slice(0, 20).map((qu) => ({
      type: 'question' as const,
      id: qu.id, topicId: qu.topicId,
      title: qu.statement.slice(0, 100),
      sub: qu.codifier,
    }))

    const labsR = LABS.filter((l) => l.title.toLowerCase().includes(q)).map((l) => ({ type: 'lab' as const, id: l.id, title: l.title, sub: 'Лаборатория', to: '/labs?lab='+l.id }))

    const personalR = notes.filter((n) => n.text.toLowerCase().includes(q)).map((n) => ({
      type: 'personal' as const,
      id: n.id, topicId: n.topicId,
      title: n.text.slice(0, 80),
      sub: 'Заметка',
    }))

    return { notes: notesR, questions: questionsR, labs: labsR, personal: personalR }
  }, [query, notes])

  const submit = (q: string) => {
    if (!q.trim()) return
    setQuery(q)
    setHistory((h) => [q, ...h.filter((x) => x !== q)].slice(0, 10))
  }

  const total = results.notes.length + results.questions.length + results.labs.length + results.personal.length

  return (
    <Page className="max-w-4xl">
      <h1 className="text-2xl font-bold">Поиск по платформе</h1>
      <p className="mt-1 text-sm text-ink-300">Конспекты, термины, вопросы, лаборатории и ваши заметки.</p>

      <div className="relative mt-6">
        <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit(query)}
          placeholder="Что хотите найти? Например: митохондрия, фотосинтез, генетика…"
          className="w-full rounded-xl border border-ink-700 bg-ink-900 py-3 pl-10 pr-28 text-sm text-ink-50 outline-none focus:border-aqua"
          autoFocus
        />
        <button
          onClick={() => submit(query)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-aqua px-4 py-1.5 text-sm font-medium text-ink-950"
        >
          Найти
        </button>
      </div>

      {history.length > 0 && !query && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-ink-400">История запросов</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {history.map((h) => (
              <button key={h} onClick={() => submit(h)} className="rounded-full border border-ink-700 px-3 py-1 text-sm text-ink-300 hover:text-aqua">
                {h}
              </button>
            ))}
          </div>
        </div>
      )}

      {query && (
        <div className="mt-6 space-y-8">
          {total === 0 ? (
            <div className="rounded-xl border border-ink-700/60 bg-ink-800/40 p-8 text-center">
              <p className="text-ink-300">По запросу «{query}» ничего не найдено.</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-ink-400">Найдено результатов: {total}</p>

              {results.notes.length > 0 && (
                <ResultGroup icon={BookOpen} title="Конспекты" count={results.notes.length}>
                  {results.notes.map((r) => (
                    <ResultRow
                      key={r.id}
                      icon={NotebookPen}
                      title={r.title}
                      sub={r.sub}
                      onClick={() => navigate(`/textbook?topic=${r.id}`)}
                    />
                  ))}
                </ResultGroup>
              )}

              {results.questions.length > 0 && (
                <ResultGroup icon={Target} title="Вопросы" count={results.questions.length}>
                  {results.questions.map((r) => (
                    <ResultRow key={r.id} icon={Target} title={r.title} sub={r.sub} onClick={() => navigate(`/practice?topic=${r.topicId}`)} />
                  ))}
                </ResultGroup>
              )}

              {results.labs.length > 0 && (
                <ResultGroup icon={FlaskConical} title="Лаборатории" count={results.labs.length}>
                  {results.labs.map((r) => (
                    <ResultRow key={r.id} icon={FlaskConical} title={r.title} sub={r.sub} onClick={() => navigate(r.to ?? '/labs')} />
                  ))}
                </ResultGroup>
              )}

              {results.personal.length > 0 && (
                <ResultGroup icon={NotebookPen} title="Ваши заметки" count={results.personal.length}>
                  {results.personal.map((r) => (
                    <ResultRow key={r.id} icon={NotebookPen} title={r.title} sub={r.sub} onClick={() => navigate(r.topicId ? `/textbook?topic=${r.topicId}` : '/progress')} />
                  ))}
                </ResultGroup>
              )}
            </>
          )}
        </div>
      )}

      <div className="mt-8">
        <h3 className="text-sm font-semibold text-ink-400">Быстрые разделы</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {sectionsWithTopics().map((s) => (
            <button
              key={s.section.id}
              onClick={() => navigate(`/textbook?section=${s.section.id}`)}
              className="rounded-lg border border-ink-700/60 px-4 py-2.5 text-left text-sm text-ink-200 hover:text-aqua"
            >
              {s.section.title} · {s.topics.length} тем
            </button>
          ))}
        </div>
      </div>
    </Page>
  )
}

function ResultGroup({ icon: Icon, title, count, children }: { icon: typeof BookOpen; title: string; count: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-2"
    >
      <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-100">
        <Icon size={15} className="text-aqua" /> {title} <span className="text-ink-500">({count})</span>
      </h3>
      <div className="space-y-2">{children}</div>
    </motion.div>
  )
}

function ResultRow({ icon: Icon, title, sub, onClick }: { icon: typeof BookOpen; title: string; sub: string; onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ x: 4 }}
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-lg border border-ink-700/60 bg-ink-800/40 px-4 py-3 text-left transition hover:border-aqua/70"
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink-700/70 text-aqua">
        <Icon size={15} />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-ink-100">{title}</p>
        <p className="text-xs text-ink-400">{sub}</p>
      </div>
    </motion.button>
  )
}
