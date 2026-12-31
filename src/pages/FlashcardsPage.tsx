import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Page } from '../components/Layout'
import { useStore } from '../core/store'
import { ALL_NOTES } from '../data/notes'
import { sectionsWithTopics } from '../core/curriculum'
import { RotateCcw, Check, ArrowRight, ArrowLeft, Layers } from 'lucide-react'

type Rating = 1 | 3 | 4 | 5

const RATING_LABEL: Record<Rating, { label: string; cls: string }> = {
  1: { label: 'Не знаю', cls: 'border-err/70 bg-err/15 text-err' },
  3: { label: 'Сложно', cls: 'border-warn/70 bg-warn/15 text-warn' },
  4: { label: 'Хорошо', cls: 'border-sky/70 bg-sky/15 text-sky-300' },
  5: { label: 'Легко', cls: 'border-aqua/70 bg-aqua/15 text-aqua' },
}

export function FlashcardsPage() {
  const { flashcards, setFlashcard } = useStore()
  const [section, setSection] = useState<string>('all')
  const [cards, setCards] = useState<{ topicId: string; index: number; front: string; back: string }[]>([])
  const [idx, setIdx] = useState(0)
  const [showBack, setShowBack] = useState(false)

  const loadCards = (sectionId: string) => {
    const pool: { topicId: string; index: number; front: string; back: string }[] = []
    let i = 0
    for (const n of ALL_NOTES) {
      if (sectionId !== 'all' && !sectionId.split('-')[1] && n.topicId.split('-')[1] !== sectionId.replace('sec', '') && !sectionId.endsWith(n.topicId.split('-')[1])) continue
      n.flashcards.forEach((f) => pool.push({ topicId: n.topicId, index: i++, front: f.front, back: f.back }))
    }
    setCards(pool.slice(0, 60))
    setIdx(0)
    setShowBack(false)
  }

  const current = cards[idx]

  const rate = (r: Rating) => {
    if (!current) return
    const id = `${current.topicId}:${current.index}`
    const prev = flashcards[id]
    const intervalDays = r === 1 ? 1 : r === 3 ? 2 : r === 4 ? 4 : 7
    const nextReview = Date.now() + intervalDays * 86400000
    setFlashcard(id, {
      id,
      topicId: current.topicId,
      index: current.index,
      stage: r,
      ease: prev?.ease ?? 2.5,
      intervalDays,
      nextReview,
      history: [...(prev?.history ?? []), { date: Date.now(), rating: r }].slice(-20),
    })
    setIdx((i) => (i + 1) % cards.length)
    setShowBack(false)
  }

  const dueCards = useMemo(() => {
    return Object.entries(flashcards)
      .filter(([, p]) => p.nextReview <= Date.now())
      .map(([, p]) => p)
      .length
  }, [flashcards])

  const todayReview = dueCards

  return (
    <Page className="max-w-3xl">
      <h1 className="text-2xl font-bold">Карточки с интервальным повторением</h1>
      <p className="mt-1 text-sm text-ink-300">
        Запоминайте термины и определения. Выбирайте оценку, и система рассчитает следующий срок повторения.
        {todayReview > 0 && <span className="ml-1 text-aqua">К повторению сегодня: {todayReview}</span>}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button onClick={() => loadCards('all')} className={`rounded-lg px-3 py-2 text-sm transition ${section === 'all' ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}>
          Все темы
        </button>
        {sectionsWithTopics().map((s) => (
          <button
            key={s.section.id}
            onClick={() => { setSection(s.section.id); loadCards(s.section.id) }}
            className={`rounded-lg px-3 py-2 text-sm transition ${section === s.section.id ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
          >
            {s.section.title}
          </button>
        ))}
      </div>

      {cards.length === 0 ? (
        <div className="mt-10 rounded-xl border border-ink-700/60 bg-ink-800/40 p-8 text-center text-ink-400">
          Выберите раздел, чтобы загрузить карточки.
        </div>
      ) : (
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between text-sm text-ink-400">
            <span>Карточка {idx + 1} из {cards.length}</span>
            <button onClick={() => { loadCards(section); }} className="flex items-center gap-1 text-ink-300 hover:text-aqua">
              <RotateCcw size={14} /> Изменить набор
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20, rotateX: -20 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="relative min-h-[220px] cursor-pointer select-none overflow-hidden rounded-2xl border border-ink-700/60 bg-gradient-to-br from-ink-800 to-ink-950 p-8"
              onClick={() => setShowBack((s) => !s)}
            >
              <div className="flex min-h-[200px] flex-col items-center justify-center text-center">
                <p className="text-xl font-semibold text-ink-50">{showBack ? current.back : current.front}</p>
                {showBack && (
                  <p className="mt-4 text-sm text-ink-400">Нажмите, чтобы свернуть</p>
                )}
              </div>
              <span className="absolute top-4 right-4 rounded-full border border-ink-700 bg-ink-900/70 px-2.5 py-0.5 text-[11px] text-ink-400">
                {current.topicId}
              </span>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              className="flex items-center gap-1 rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 disabled:opacity-40"
            >
              <ArrowLeft size={14} /> Назад
            </button>
            <div className="flex flex-wrap gap-2">
              {([1, 3, 4, 5] as Rating[]).map((r) => (
                <button
                  key={r}
                  onClick={() => rate(r)}
                  className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${RATING_LABEL[r].cls}`}
                >
                  {RATING_LABEL[r].label}
                </button>
              ))}
            </div>
            <button
              onClick={() => setIdx((i) => (i + 1) % cards.length)}
              className="flex items-center gap-1 rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300"
            >
              Далее <ArrowRight size={14} />
            </button>
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-lg border border-ink-700/60 p-3 text-xs text-ink-400">
            <Layers size={14} className="text-aqua" />
            Алгоритм: оценка определяет интервал повторения (1–7 дней), история ответов сохраняется в IndexedDB.
          </div>
        </div>
      )}
    </Page>
  )
}
