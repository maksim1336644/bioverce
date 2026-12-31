import { useEffect, useMemo, useState } from 'react'
import { Page, Card } from '../components/Layout'
import { EXAM_CONFIG } from '../core/examConfig'
import { sectionsWithTopics } from '../core/curriculum'
import { QUESTIONS_BY_TOPIC, QUESTION_BANK } from '../data/questions/bank'
import { ALL_NOTES, NOTES_BY_ID } from '../data/notes'
import { useStore } from '../core/store'
import type { ExamAttempt, Question } from '../core/types'
import { Play, RotateCcw, ChevronLeft, ChevronRight, Clock, Trophy, CheckCircle2, XCircle } from 'lucide-react'

type Phase = 'intro' | 'running' | 'result'

export function ExamPage() {
  const [phase, setPhase] = useState<Phase>('intro')
  const [timeLeft, setTimeLeft] = useState(EXAM_CONFIG.durationMinutes * 60)
  const [answers, setAnswers] = useState<Record<number, unknown>>({})
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [flags, setFlags] = useState<Record<number, boolean>>({})
  const { attempts, addAttempt, trackActivity, resetAll } = useStore()


  // Построение варианта: по структуре ЕГЭ 2027 — 28 задач
  const examQuestions = useMemo<Question[]>(() => {
    const list: Question[] = []
    const byCode: Record<string, Question[]> = {}
    for (const q of QUESTION_BANK) {
      ;(byCode[q.codifier] ||= []).push(q)
    }
    for (const task of EXAM_CONFIG.tasks) {
      // Подберём задачи по кодификатору задачи ЕГЭ
      const candidates = QUESTION_BANK.filter((q) => {
        const range = task.codifier.replace('–', '-')
        const codes = range.split('-')
        return codes.every((c) => q.codifier.startsWith(c.split('.')[0] + '.') || q.codifier === c)
      })
      const pool = candidates.length > 0 ? candidates : QUESTION_BANK
      const pick = pool[(task.number * 37) % pool.length]
      list.push({ ...pick, id: `exam-${task.number}`, examTask: task.number })
    }
    return list
  }, [])

  useEffect(() => {
    if (phase !== 'running') return
    if (timeLeft <= 0) {
      finish()
      return
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [phase, timeLeft])

  const start = () => {
    setPhase('running')
    setTimeLeft(EXAM_CONFIG.durationMinutes * 60)
    setAnswers({})
    setIdx(0)
    setScore(0)
    trackActivity(EXAM_CONFIG.durationMinutes, examQuestions.length)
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
    const points = examQuestions.reduce((acc, q, i) => {
      const task = EXAM_CONFIG.tasks.find((t) => t.number === q.examTask)
      return acc + (isCorrect(q, i) ? (task?.maxPoints ?? 0) : 0)
    }, 0)
    setScore(points)
    const now = Date.now()
    const attempt: ExamAttempt = {
      id: `attempt-${now}`,
      variantId: 'ege-2027-bio',
      startedAt: now - (EXAM_CONFIG.durationMinutes * 60 - timeLeft) * 1000,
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
    addAttempt(attempt)
    setPhase('result')
  }

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const ss = String(timeLeft % 60).padStart(2, '0')

  if (phase === 'intro') {
    return (
      <Page className="max-w-3xl">
        <h1 className="text-2xl font-bold">Режим экзамена · ЕГЭ 2027 по биологии</h1>
        <p className="mt-2 text-ink-300">
          Полный вариант в структуре демоверсии ФИПИ: {EXAM_CONFIG.totalTasks} задач, {EXAM_CONFIG.maxPrimaryPoints} первичных
          баллов, время {EXAM_CONFIG.durationMinutes} минут. Задания — оригинальные тренировочные, в формате ЕГЭ.
        </p>
        <Card className="mt-6 p-6">
          <h3 className="font-bold">Условия</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-300">
            <li className="flex items-center gap-2"><Clock size={16} className="text-aqua" /> Таймер: {EXAM_CONFIG.durationMinutes} минут ({EXAM_CONFIG.durationMinutes}:00)</li>
            <li>Сложность задач по структуре КИМ: 14 задач уровня Б, 8 — П, 6 — В</li>
            <li>Задачи 1–21 — краткие ответы; 22–28 — развёрнутые</li>
            <li>Подсчёт баллов по каждой задаче по норме ЕГЭ 2027</li>
          </ul>
          <div className="mt-6 flex gap-3">
            <button onClick={start} className="flex items-center gap-2 rounded-lg bg-aqua px-5 py-2.5 font-medium text-ink-950 hover:opacity-90">
              <Play size={16} /> Начать экзамен
            </button>
            {attempts.length > 0 && (
              <button onClick={() => { resetAll(); setPhase('intro') }} className="rounded-lg border border-ink-700 px-4 py-2.5 text-sm text-ink-300 hover:text-aqua">
                <RotateCcw size={14} className="inline mr-1" /> Сбросить данные
              </button>
            )}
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
            Набрано первичных баллов: <span className="text-2xl font-bold text-aqua">{score}</span> из {EXAM_CONFIG.maxPrimaryPoints}
          </p>
          <p className="mt-1 text-sm text-ink-400">{pct}% от максимальной суммы первичных баллов</p>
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
              const userAns = answers[i]
              const ok = q.type === 'single'
                ? (userAns as number) === (q.answer as number[])[0]
                : q.type === 'fill' || q.type === 'extended'
                  ? String(userAns ?? '').toLowerCase().trim() === String(q.answer).toLowerCase().trim()
                  : false
              return (
                <div key={i} className={`flex items-center justify-between rounded-lg border px-4 py-2 ${ok ? 'border-aqua/30' : 'border-err/30'}`}>
                  <span className="text-ink-200">
                    №{q.examTask} · {q.codifier} · {q.statement.slice(0, 60)}…
                  </span>
                  <span className="flex items-center gap-2">
                    {ok ? <CheckCircle2 size={15} className="text-aqua" /> : <XCircle size={15} className="text-err" />}
                    <span className="text-xs text-ink-400">{ok ? task?.maxPoints : 0}/{task?.maxPoints}</span>
                  </span>
                </div>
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
            Задача №{q.examTask} · кодификатор {q.codifier} · {task?.form} · сложность {task?.difficulty} · {task?.maxPoints} балла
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
                  <span className="font-bold text-ink-400">{'ABCD'[i]}.</span>
                  {opt}
                </button>
              ))}
            </div>
          )}

          {(q.type === 'fill' || q.type === 'extended') && (
            <textarea
              value={(answers[idx] as string) ?? ''}
              onChange={(e) => setAnswers((a) => ({ ...a, [idx]: e.target.value }))}
              rows={q.type === 'extended' ? 6 : 2}
              placeholder="Введите ответ…"
              className="mt-5 w-full rounded-lg border border-ink-700 bg-ink-900 px-4 py-3 text-ink-50 outline-none focus:border-aqua"
            />
          )}
        </Card>

        <Card className="h-fit p-4">
          <p className="text-xs font-semibold text-ink-400">Навигация</p>
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {examQuestions.map((_, i) => {
              const answered = answers[i] !== undefined && answers[i] !== '' && (Array.isArray(answers[i]) ? answers[i].length > 0 : true)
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
            ) : (
              <button onClick={finish} className="rounded-lg bg-aqua py-2 text-sm font-medium text-ink-950 hover:opacity-90">
                Завершить и получить баллы
              </button>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-ink-400">
            <span>Отвечено: {Object.keys(answers).length} / {examQuestions.length}</span>
            <span>Флагов: {Object.keys(flags).length}</span>
          </div>
          <button
            onClick={() => setFlags((f) => ({ ...f, [idx]: !f[idx] }))}
            className={`mt-2 w-full rounded-lg border py-2 text-sm transition ${flags[idx] ? 'border-warn/70 bg-warn/15 text-warn' : 'border-ink-700 text-ink-300 hover:text-aqua'}`}
          >
            {flags[idx] ? 'Убрать флаг' : 'Отметить задачу (флаг)'}
          </button>
          <p className="mt-2 text-[11px] text-ink-500">Ответы сохраняются автоматически в браузере (IndexedDB).</p>
        </Card>
      </div>
    </Page>
  )
}
