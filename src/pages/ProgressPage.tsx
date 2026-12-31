import { useMemo, useState } from 'react'
import { Page, Card } from '../components/Layout'
import { useStore, ACHIEVEMENTS } from '../core/store'
import { generateStudyPlan, upcomingExamWindow } from '../core/planner'
import { sectionsWithTopics, TOTAL_TOPICS, TOPICS } from '../core/curriculum'
import { ALL_NOTES } from '../data/notes'
import { TOTAL_QUESTIONS } from '../data/questions/bank'
import { Trophy, Target, Clock, Download, Upload, RotateCcw, FlaskConical, Sparkles } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

export function ProgressPage() {
  const {
    profile, progress, mistakes, attempts, plan,
    setPlan, togglePlanItem, resetMistakes, resetAll,
    exportData, importData, labVisits, unlockedAchievements,
  } = useStore()
  const [flashcards, setFlashcards] = useState<{ front: string; back: string }[]>([])
  const [fcIdx, setFcIdx] = useState(0)
  const [fcShow, setFcShow] = useState(false)

  const totalTopics = ALL_NOTES.length
  const doneTopics = Object.values(progress).filter((p) => p.completed).length
  const pct = Math.round((doneTopics / totalTopics) * 100)
  const answered = Object.values(progress).reduce((acc, p) => acc + (p.questionsAnswered || 0), 0)
  const correctPct = Math.round(
    Object.values(progress).reduce((acc, p) => acc + (p.correct || 0), 0) /
      Math.max(1, answered) * 100,
  )

  const planData = useMemo(() => generateStudyPlan(profile, TOPICS, progress), [profile, progress])

  const window = upcomingExamWindow()
  const windowDaysLeft = Math.max(0, Math.ceil((window.end.getTime() - Date.now()) / 86400000))

  const sectionStats = sectionsWithTopics().map((s) => {
    const done = s.topics.filter((t) => progress[t.id]?.completed).length
    return { name: s.section.title, done, total: s.topics.length }
  })

  const regenPlan = () => {
    setPlan(generateStudyPlan(profile, TOPICS, progress))
  }

  const onImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const ok = importData(String(reader.result))
      if (!ok) alert('Не удалось импортировать данные: некорректный файл')
    }
    reader.readAsText(file)
  }

  const onExport = () => {
    const data = exportData()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'bioverce-progress.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const loadFlashcards = () => {
    const pool: { front: string; back: string }[] = []
    for (const n of ALL_NOTES) {
      for (const f of n.flashcards) pool.push(f)
    }
    setFlashcards(pool.slice(0, 40))
    setFcIdx(0)
    setFcShow(false)
  }

  return (
    <Page>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Прогресс обучения</h1>
          <p className="mt-1 text-sm text-ink-300">
            Гостевой профиль: {profile.name} · данные хранятся локально в IndexedDB
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={onExport} className="flex items-center gap-1.5 rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 hover:text-aqua">
            <Download size={14} /> Экспорт
          </button>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 hover:text-aqua">
            <Upload size={14} /> Импорт
            <input type="file" accept="application/json" onChange={onImport} className="hidden" />
          </label>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <StatCard label="Тем пройдено" value={`${doneTopics}/${totalTopics}`} pct={pct} icon={Target} />
        <StatCard label="Заданий решено" value={String(answered)} sub={`${correctPct}% верно`} icon={Sparkles} />
        <StatCard label="Ошибок в разборе" value={String(mistakes.length)} icon={FlaskConical} />
        <StatCard label="Экзаменов сдано" value={String(attempts.length)} icon={Trophy} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-bold">Охват по разделам</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sectionStats}>
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9fb3c8' }} interval={0} angle={-15} textAnchor="end" height={70} />
                <YAxis tick={{ fontSize: 10, fill: '#9fb3c8' }} max={10} />
                <Tooltip contentStyle={{ background: '#081321', border: '1px solid #1c3a52', borderRadius: 8 }} />
                <Bar dataKey="done" name="Пройдено" fill="#14E3C0" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total" name="Всего тем" fill="#2a4a68" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold">Достижения</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {ACHIEVEMENTS.map((a) => {
              const unlocked = Boolean(unlockedAchievements[a.id])
              return (
                <div key={a.id} className={`rounded-lg border p-3 ${unlocked ? 'border-aqua/40 bg-aqua/5' : 'border-ink-700/60 opacity-60'}`}>
                  <div className="flex items-center gap-2">
                    <Trophy size={15} className={unlocked ? 'text-aqua' : 'text-ink-500'} />
                    <span className="font-semibold text-sm">{a.title}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-400">{a.description}</p>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-bold">План подготовки</h3>
          <p className="mt-1 text-xs text-ink-400">
             До экзамена осталось: {windowDaysLeft} дней. Сгенерировано {planData.length} заданий.
          </p>
          <div className="mt-4 space-y-2">
            {planData.slice(0, 8).map((item) => {
              const topic = TOPICS.find((t) => t.id === item.topicId)
              return (
                <div key={item.id} className="flex items-center gap-3 rounded-lg border border-ink-700/60 px-3 py-2.5">
                  <button
                    onClick={() => togglePlanItem(item.id)}
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded border ${item.done ? 'border-aqua bg-aqua text-ink-950' : 'border-ink-500'}`}
                  >
                    {item.done ? '✓' : ''}
                  </button>
                  <div className="min-w-0">
                    <p className={`text-sm ${item.done ? 'text-ink-500 line-through' : 'text-ink-100'}`}>{topic?.title ?? item.topicId}</p>
                    <p className="text-xs text-ink-400">{item.date} · {item.kind}</p>
                  </div>
                </div>
              )
            })}
          </div>
          <button onClick={regenPlan} className="mt-4 w-full rounded-lg border border-ink-700 py-2 text-sm text-ink-300 hover:text-aqua">
            Перегенерировать план
          </button>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold">Карточки с интервальным повторением</h3>
          <p className="mt-1 text-xs text-ink-400">
            {flashcards.length > 0 ? `Карточка ${fcIdx + 1} из ${flashcards.length}` : 'Загрузите карточки из конспектов.'}
          </p>
          {flashcards.length === 0 ? (
            <button onClick={loadFlashcards} className="mt-4 w-full rounded-lg border border-aqua/70 bg-aqua/10 py-2.5 text-sm font-medium text-aqua">
              Загрузить карточки
            </button>
          ) : (
            <div className="mt-4">
              <div className="rounded-xl border border-ink-700/60 bg-ink-900/50 p-5">
                <p className="font-semibold text-aqua">{flashcards[fcIdx].front}</p>
                {fcShow && <p className="mt-3 text-sm text-ink-200">{flashcards[fcIdx].back}</p>}
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => setFcShow(true)} className="flex-1 rounded-lg border border-ink-700 py-2 text-sm text-ink-300 hover:text-aqua">
                  Показать ответ
                </button>
                <button
                  onClick={() => setFcIdx((i) => (i + 1) % flashcards.length)}
                  className="flex-1 rounded-lg border border-ink-700 py-2 text-sm text-ink-300 hover:text-aqua"
                >
                  Следующая
                </button>
              </div>
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-8 p-5">
        <h3 className="font-bold">Разбор ошибок</h3>
        {mistakes.length === 0 ? (
          <p className="mt-3 text-sm text-ink-400">Ошибок пока нет — решайте задания, и ошибки появятся здесь для разбора.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {mistakes.slice(0, 10).map((m) => (
              <div key={m.id} className="rounded-lg border border-err/30 p-4">
                <p className="text-sm font-medium text-ink-100">{m.userAnswer}</p>
                <div className="mt-2 grid gap-1 text-xs">
                  <p className="text-err">Ваш ответ: {m.userAnswer}</p>
                  <p className="text-aqua">Правильно: {m.correctAnswer}</p>
                </div>
                <p className="mt-2 text-xs text-ink-400">{m.explanation}</p>
              </div>
            ))}
          </div>
        )}
        {mistakes.length > 0 && (
          <button onClick={resetMistakes} className="mt-4 flex items-center gap-1.5 rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 hover:text-aqua">
            <RotateCcw size={14} /> Очистить ошибки
          </button>
        )}
      </Card>

      <Card className="mt-8 p-5">
        <h3 className="font-bold">Настройки и данные</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button onClick={resetAll} className="flex items-center gap-1.5 rounded-lg border border-err/40 px-3 py-2 text-sm text-err hover:bg-err/10">
            <RotateCcw size={14} /> Полный сброс данных
          </button>
          <p className="self-center text-xs text-ink-400">
            Разрешено {TOTAL_TOPICS} тем · {TOTAL_QUESTIONS} заданий · {labVisits} посещений лабораторий
          </p>
        </div>
      </Card>
    </Page>
  )
}

function StatCard({ label, value, pct, sub, icon: Icon }: { label: string; value: string; pct?: number; sub?: string; icon: typeof Target }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <Icon size={18} className="text-aqua" />
        <span className="text-xs text-ink-400">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-bold text-ink-50">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-400">{sub}</p>}
      {pct !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-700">
          <div className="h-full rounded-full bg-aqua" style={{ width: `${pct}%` }} />
        </div>
      )}
    </Card>
  )
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}
