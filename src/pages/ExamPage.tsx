import { useEffect, useMemo, useRef, useState } from 'react'
import { Page, Card } from '../components/Layout'
import { EXAM_CONFIG } from '../core/examConfig'
import { QUESTION_BANK } from '../data/questions/bank'
import { useStore } from '../core/store'
import type { ExamAttempt, Question } from '../core/types'
import { Play, RotateCcw, ChevronLeft, ChevronRight, Clock, Trophy, CheckCircle2, XCircle } from 'lucide-react'

type Phase = 'intro' | 'running' | 'result'

const KEY = 'bioverce.exam.v3'
const duration = EXAM_CONFIG.durationMinutes * 60
type Draft = {
  started: number
  idx: number
  answers: Record<number, unknown>
  flags: Record<number, boolean>
  notes: Record<number, string>
}
function restore(): Draft | null {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!d || !Number.isSafeInteger(d.started) || d.started <= 0 || d.started > Date.now() ||
      !Number.isInteger(d.idx) || d.idx < 0 || d.idx >= EXAM_CONFIG.tasks.length ||
      !d.flags || !d.answers || !d.notes) return null
    return d
  } catch { return null }
}
const remaining = (started: number) => Math.max(0, Math.ceil((started + duration * 1000 - Date.now()) / 1000))
const filled = (v: unknown) => String(v ?? '').trim().length > 0

export function ExamPage() {
  const [draft] = useState(restore)
  const [phase, setPhase] = useState<Phase>(draft ? 'running' : 'intro')
  const [started, setStarted] = useState(draft?.started ?? 0)
  const [timeLeft, setTimeLeft] = useState(() => started ? remaining(started) : duration)
  const [answers, setAnswers] = useState<Draft['answers']>(draft?.answers ?? {})
  const [notes, setNotes] = useState<Draft['notes']>(draft?.notes ?? {})
  const [idx, setIdx] = useState(draft?.idx ?? 0)
  const [score, setScore] = useState(0)
  const [flags, setFlags] = useState<Draft['flags']>(draft?.flags ?? {})
  const [saveFailed, setSaveFailed] = useState(false)
  const finished = useRef(false)
  const { attempts, addAttempt, trackActivity } = useStore()
  const answeredCount = Object.values(answers).filter(filled).length

  const examQuestions = useMemo<Question[]>(() => {
    const used = new Set<string>()
    const code = (v: string) => v.split('.').reduce((n, x) => n * 100 + Number(x), 0)
    return EXAM_CONFIG.tasks.map(task => {
      const [lo, hi = lo] = task.codifier.split(/[–-]/).map(code)
      const pool = QUESTION_BANK.filter(q => !used.has(q.statement) &&
        (task.kind === 'extended' ? q.type === 'extended' : ['single', 'multiple', 'fill'].includes(q.type)))
      const candidates = pool.filter(q => code(q.codifier) >= lo && code(q.codifier) <= hi)
      const available = candidates.length ? candidates : pool
      const pick = available[(started + task.number * 37) % available.length]
      used.add(pick.statement)
      return { ...pick, examTask: task.number }
    })
  }, [started])

  useEffect(() => {
    if (phase !== 'running' || finished.current) return
    try {
      localStorage.setItem(KEY, JSON.stringify({ started, answers, flags, notes, idx }))
      setSaveFailed(false)
    } catch { setSaveFailed(true) }
  }, [phase, started, answers, flags, notes, idx])

  useEffect(() => {
    if (phase !== 'running') return
    const tick = () => setTimeLeft(remaining(started))
    const timer = window.setInterval(tick, 500)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [phase, started])

  useEffect(() => {
    if (phase === 'running' && timeLeft === 0) finish()
  }, [phase, timeLeft])

  const start = () => {
    finished.current = false
    setStarted(Date.now())
    setPhase('running')
    setTimeLeft(duration)
    setAnswers({})
    setFlags({})
    setNotes({})
    setIdx(0)
    setScore(0)
  }

  const isCorrect = (q: Question, i: number) => {
    const ans = answers[i]
    if (q.type === 'single') return (ans as number) === ((q.answer as unknown as number[])[0] ?? -1)
    if (q.type === 'multiple') {
      const a = q.answer as unknown as number[]
      const u = ans as number[] | undefined
      return Boolean(u) && u !== undefined && a.length === u.length && a.every((v) => u.includes(v))
    }
    if (q.type === 'fill' || q.type === 'extended') {
      return String(ans ?? '').toLowerCase().trim() === String(q.answer).toLowerCase().trim()
    }
    return false
  }

  const finish = () => {
    if (finished.current) return
    finished.current = true
    const points = examQuestions.reduce((acc, q, i) => {
      const task = EXAM_CONFIG.tasks.find((t) => t.number === q.examTask)
      return acc + (isCorrect(q, i) ? (task?.maxPoints ?? 0) : 0)
    }, 0)
    setScore(points)
    const now = Math.min(Date.now(), started + duration * 1000)
    const attempt: ExamAttempt = {
      id: `attempt-${started}`,
      variantId: 'ege-2027-bio',
      startedAt: started,
      endedAt: now,
      answers: Object.fromEntries(
        examQuestions.map((q, i) => [
          `exam-${q.examTask}`,
          { questionId: q.id, type: q.type, value: String(answers[i] ?? '') },
        ]),
      ),
      points,
      maxPoints: EXAM_CONFIG.maxPrimaryPoints,
      report: {
        byTask: examQuestions.map((q, i) => {
          const task = EXAM_CONFIG.tasks.find((t) => t.number === (q.examTask ?? 0))
          const ok = isCorrect(q, i)
          return { number: q.examTask ?? 0, correct: ok, points: ok ? (task?.maxPoints ?? 0) : 0, max: task?.maxPoints ?? 0 }
        }),
        accuracy: examQuestions.length > 0 ? points / EXAM_CONFIG.maxPrimaryPoints : 0,
      },
    }
    if (!attempts.some(a => a.id === attempt.id)) {
      addAttempt(attempt)
      trackActivity(Math.round((now - started) / 60000), answeredCount)
    }
    try { localStorage.removeItem(KEY) } catch { /* storage unavailable */ }
    setPhase('result')
  }

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const ss = String(timeLeft % 60).padStart(2, '0')

  if (phase === 'intro') {
    return (
      <Page className="max-w-3xl">
        <h1 className="text-2xl font-bold">Режим экзамена · ЕГЭ 2027 по биологии</h1>
        <p className="mt-2 text-ink-300">
          Учебный вариант из банка BIOVERSE на {EXAM_CONFIG.totalTasks} задач, {EXAM_CONFIG.maxPrimaryPoints} первичных
          баллов, время {EXAM_CONFIG.durationMinutes} минут. Задания — оригинальные тренировочные, в формате ЕГЭ.
        </p>
        <Card className="mt-6 p-6">
          <h3 className="font-bold">Условия</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-300">
            <li className="flex items-center gap-2"><Clock size={16} className="text-aqua" /> Таймер: {EXAM_CONFIG.durationMinutes} минут ({EXAM_CONFIG.durationMinutes}:00)</li>
            <li>Таймер продолжит отсчёт после закрытия страницы.</li>
            <li>Задачи 1–21 — краткие ответы; 22–28 — развёрнутые</li>
            <li>Автооценка ориентировочная. Развёрнутые ответы сверяются дословно.</li>
          </ul>
          <div className="mt-6 flex gap-3">
            <button onClick={start} className="flex items-center gap-2 rounded-lg bg-aqua px-5 py-2.5 font-medium text-ink-950 hover:opacity-90">
              <Play size={16} /> Начать экзамен
            </button>
          </div>
        </Card>

        {attempts.length > 0 && (
          <Card className="mt-6 p-5">
            <h3 className="font-bold">История попыток</h3>
            <div className="mt-3 space-y-2">
              {attempts.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg border border-ink-700/60 px-4 py-2.5">
                  <span className="text-sm text-ink-300">{new Date(a.endedAt).toLocaleString('ru-RU')}</span>
                  <span className="font-bold text-aqua">{a.points} / {a.maxPoints} баллов</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </Page>
    )
  }

  if (phase === 'result') {
    const pct = Math.round((score / EXAM_CONFIG.maxPrimaryPoints) * 100)
    return (
      <Page className="max-w-3xl">
        <Card className="p-8 text-center">
          <Trophy size={40} className="mx-auto text-aqua" />
          <h2 className="mt-3 text-2xl font-bold">Экзамен окончен</h2>
          <p className="mt-2 text-ink-300">
            Предварительный результат — <span className="text-2xl font-bold text-aqua">{score}</span> из {EXAM_CONFIG.maxPrimaryPoints}
          </p>
          <p className="mt-1 text-sm text-ink-400">{pct}% от максимума. Сравни развёрнутые ответы с эталоном вручную, автоматическая проверка учитывает только точное совпадение.</p>
          <div className="mx-auto mt-6 h-3 w-full max-w-md overflow-hidden rounded-full bg-ink-700">
            <div className="h-full rounded-full bg-aqua" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-8 flex justify-center gap-3">
            <button onClick={start} className="flex items-center gap-2 rounded-lg bg-aqua px-5 py-2.5 font-medium text-ink-950 hover:opacity-90">
              <RotateCcw size={15} /> Сдать снова
            </button>
          </div>
        </Card>
        <Card className="mt-6 p-5">
          <h3 className="font-bold">Разбор по задачам</h3>
          <div className="mt-3 space-y-1.5 text-sm">
            {examQuestions.map((q, i) => {
              const task = EXAM_CONFIG.tasks.find((t) => t.number === q.examTask)
              const ok = isCorrect(q, i)
              const describe = (v: unknown) => (q.options && v != null
                ? [v].flat().map(x => q.options?.[Number(x)]).join(', ')
                : String(v ?? '')) || 'Нет ответа'
              return (
                <details key={i} className={`rounded-lg border px-4 py-2 ${ok ? 'border-aqua/30' : 'border-err/30'}`}>
                  <summary className="cursor-pointer"><span className="text-ink-200">
                    №{q.examTask} · {q.codifier} · {q.statement.slice(0, 60)}…
                  </span>
                  <span className="flex items-center gap-2">
                    {ok ? <CheckCircle2 size={15} className="text-aqua" /> : <XCircle size={15} className="text-err" />}
                    <span className="text-xs text-ink-400">{ok ? task?.maxPoints : 0}/{task?.maxPoints}</span>
                  </span></summary>
                  <p className="mt-3">{q.statement}</p>
                  <p className="mt-2">Твой ответ — {describe(answers[i])}</p>
                  <p className="mt-2 text-aqua">Эталон — {describe(q.answer)}</p>
                  <p className="mt-2">{q.solution}</p>
                  {q.criteria.map((c,j) => <p key={j}>• {c}</p>)}
                  {notes[i] && <p className="mt-2 whitespace-pre-wrap">Черновик — {notes[i]}</p>}
                </details>
              )
            })}
          </div>
        </Card>
      </Page>
    )
  }

  const q = examQuestions[idx]
  const task = EXAM_CONFIG.tasks.find((t) => t.number === q.examTask)

  return (
    <Page>
      <div className="flex items-center justify-between">
        <h1 className="font-bold">ЕГЭ 2027 · Задача {idx + 1} из {examQuestions.length}</h1>
        <div className={`rounded-lg border px-4 py-2 font-mono text-lg ${timeLeft < 600 ? 'border-err/70 text-err' : 'border-ink-700 text-aqua'}`}>
          <Clock size={15} className="inline mr-1" /> {mm}:{ss}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px]">
        <Card className="p-5">
          <p className="text-xs text-ink-400">
            Задача №{q.examTask} · кодификатор {q.codifier} · {q.type === 'extended' ? 'Развёрнутый ответ' : q.type === 'multiple' ? 'Несколько вариантов' : q.type === 'single' ? 'Один вариант' : 'Краткий ответ'} · сложность {task?.difficulty} · {task?.maxPoints} балла
          </p>
          <p className="mt-3 text-lg leading-relaxed text-ink-100">{q.statement}</p>

          {q.options && (q.type === 'single' || q.type === 'multiple') && (
            <div className="mt-5 space-y-2.5">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() =>
                    q.type === 'single'
                      ? setAnswers((a) => ({ ...a, [idx]: i }))
                      : setAnswers((a) => {
                          const cur = (a[idx] as number[]) ?? []
                          return { ...a, [idx]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i].sort((x, y) => x - y) }
                        })
                  }
                  className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-ink-200 transition ${
                    (q.type === 'single' ? (answers[idx] as number) === i : (answers[idx] as number[])?.includes(i))
                      ? 'border-aqua/70 bg-ink-700/50'
                      : 'border-ink-700/60 hover:border-aqua/40'
                  }`}
                >
                  <span className="font-bold text-ink-400">{i + 1}.</span>
                  {opt}
                </button>
              ))}
            </div>
          )}

          {(q.type === 'fill' || q.type === 'extended') && (
            <textarea
              value={(answers[idx] as string) ?? ''}
              onChange={e => setAnswers({ ...answers, [idx]: e.target.value })}
              rows={q.type === 'extended' ? 6 : 2}
              placeholder="Введите ответ…"
              className="mt-5 w-full rounded-lg border border-ink-700 bg-ink-900 px-4 py-3 text-ink-50 outline-none focus:border-aqua"
            />
          )}
          <details key={idx} open={!!notes[idx]} className="mt-5 text-sm text-ink-300">
            <summary className="cursor-pointer">Черновик · не влияет на баллы</summary>
            <textarea aria-label="Черновик" rows={4} className="mt-2 w-full rounded-lg bg-ink-900 p-3" value={notes[idx] ?? ''} onChange={e => setNotes({ ...notes, [idx]: e.target.value })}/>
          </details>
        </Card>

        <Card className="h-fit p-4">
          <p className="text-xs font-semibold text-ink-400">Навигация</p>
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {examQuestions.map((_, i) => {
              const answered = filled(answers[i])
              return (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  className={`grid h-8 place-items-center rounded-md text-xs transition ${
                    i === idx ? 'bg-aqua text-ink-950 font-bold' : answered ? 'bg-ink-700/60 text-ink-200' : 'bg-ink-900 text-ink-500'
                  } ${flags[i] ? 'ring-1 ring-warn' : ''}`}
                >
                  {i + 1}{flags[i] && <span className="ml-0.5 text-[9px] text-warn">●</span>}
                </button>
              )
            })}
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <button onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0} className="flex items-center justify-center gap-1 rounded-lg border border-ink-700 py-2 text-sm text-ink-300 disabled:opacity-40">
              <ChevronLeft size={14} /> Назад
            </button>
            {idx + 1 < examQuestions.length ? (
              <button onClick={() => setIdx((i) => Math.min(examQuestions.length - 1, i + 1))} className="flex items-center justify-center gap-1 rounded-lg border border-ink-700 py-2 text-sm text-ink-300 hover:text-aqua">
                Далее <ChevronRight size={14} />
              </button>
            ) : null}
              <button onClick={() => { if (window.confirm(`Завершить экзамен? Без ответа осталось ${examQuestions.length - answeredCount}.`)) finish() }} className="rounded-lg bg-aqua py-2 text-sm font-medium text-ink-950 hover:opacity-90">
                Завершить и получить баллы
              </button>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-ink-400">
            <span>Отвечено: {answeredCount} / {examQuestions.length}</span>
            <span>Флагов: {Object.values(flags).filter(Boolean).length}</span>
          </div>
          <button
            onClick={() => setFlags((f) => ({ ...f, [idx]: !f[idx] }))}
            className={`mt-2 w-full rounded-lg border py-2 text-sm transition ${flags[idx] ? 'border-warn/70 bg-warn/15 text-warn' : 'border-ink-700 text-ink-300 hover:text-aqua'}`}
          >
            {flags[idx] ? 'Убрать флаг' : 'Отметить задачу (флаг)'}
          </button>
          <p className="mt-2 text-[11px] text-ink-500">{saveFailed ? 'Браузер не смог сохранить попытку. Не закрывай страницу.' : 'Ответы и черновик сохранены на этом устройстве. Таймер не останавливается.'}</p>
        </Card>
      </div>
    </Page>
  )
}
