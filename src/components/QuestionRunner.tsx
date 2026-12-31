import { useMemo, useState } from 'react'
import { CheckCircle2, XCircle, RotateCcw, ChevronRight, Lightbulb, Trophy } from 'lucide-react'
import type { Question } from '../core/types'
import { checkAnswer } from '../core/questionGen'

function numArr(a: Question['answer']): number[] {
  return Array.isArray(a) && a.every((x) => typeof x === 'number') ? a : []
}
function strArr(a: Question['answer']): string[] {
  return Array.isArray(a) && a.every((x) => typeof x === 'string') ? a : []
}
function strAnswer(a: Question['answer']): string {
  return typeof a === 'string' ? a : ''
}
import { useStore } from '../core/store'

interface Props {
  questions: Question[]
  onComplete?: (correct: number) => void
}

const TYPE_LABEL: Record<string, string> = {
  single: 'Выбор одного варианта',
  multiple: 'Множественный выбор',
  matching: 'Соответствие',
  sequence: 'Последовательность',
  fill: 'Краткий ответ',
  extended: 'Развёрнутый ответ',
  table: 'Заполнение таблицы',
  calc: 'Расчётная задача',
  genetics: 'Задача по генетике',
  illustration: 'Работа с изображением',
  experiment: 'Анализ эксперимента',
}

export function QuestionRunner({ questions, onComplete }: Props) {
  const [idx, setIdx] = useState(0)
  const [selected, setSelected] = useState<number[] | null>(null)
  const [text, setText] = useState('')
  const [matchMap, setMatchMap] = useState<Record<string, string>>({})
  const [order, setOrder] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)
  const { recordAnswer, addMistake, trackActivity } = useStore()

  const q = questions[idx]

  const reset = () => {
    setSelected(null)
    setText('')
    setMatchMap({})
    setOrder([])
    setChecked(false)
  }

  const goNext = () => {
    if (idx + 1 >= questions.length) {
      trackActivity(0, 1)
      onComplete?.(correctCount)
      return
    }
    setIdx(idx + 1)
    reset()
  }

  const goPrev = () => {
    if (idx > 0) {
      setIdx(idx - 1)
      reset()
    }
  }

  const doCheck = () => {
    if (q.type === 'single' || q.type === 'multiple') {
      if (!selected || selected.length === 0) return
    }
    if (q.type === 'fill' || q.type === 'extended') {
      if (!text.trim()) return
    }
    const ans = q.answer
    if (q.type === 'matching') {
      if (Object.keys(matchMap).length < strArr(ans).length) return
    }
    if (q.type === 'sequence') {
      if (order.length !== strArr(ans).length) return
    }

    let userAnswer: unknown
    if (q.type === 'single') userAnswer = selected![0]
    else if (q.type === 'multiple') userAnswer = selected
    else if (q.type === 'fill' || q.type === 'extended') userAnswer = text
    else if (q.type === 'matching') {
      const terms = q.options!.slice(0, strArr(ans).length).map((o) => o.split('.').slice(1).join('.'))
      userAnswer = terms.map((t) => `${t}↔${(matchMap[t] ?? '').split('.').slice(1).join('.')}`)
    } else userAnswer = order

    const ok = checkAnswer(q, userAnswer)
    setChecked(true)
    if (ok) {
      setCorrectCount((c) => c + 1)
      recordAnswer(q.topicId, true)
    } else {
      recordAnswer(q.topicId, false)
      addMistake({
        questionId: q.id,
        topicId: q.topicId,
        userAnswer: String(userAnswer),
        correctAnswer: String(ans),
        explanation: q.solution,
      })
    }
  }

  const answerPreview = useMemo(() => {
    if (!q) return null
    if (q.type === 'single') return numArr(q.answer)[0]
    if (q.type === 'multiple') return numArr(q.answer)
    return q.answer
  }, [q])

  if (!q) return null

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-ink-300">
          Вопрос {idx + 1} из {questions.length} · тема {q.codifier}
        </span>
        <span className="rounded-full border border-ink-700 bg-ink-900 px-2.5 py-0.5 text-xs text-ink-200">
          {TYPE_LABEL[q.type]}
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-ink-700/60 bg-ink-800/40 p-5">
        <p className="text-lg leading-relaxed text-ink-100">{q.statement}</p>

        {q.type === 'single' && q.options && (
          <div className="mt-5 space-y-2.5">
            {q.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => setSelected([i])}
                disabled={checked}
                className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition ${
                  checked
                    ? i === numArr(q.answer)[0]
                      ? 'border-aqua/70 bg-aqua/10 text-ink-50'
                      : selected![0] === i
                        ? 'border-err/70 bg-err/10 text-ink-200'
                        : 'border-ink-700/60 text-ink-300'
                    : selected?.[0] === i
                      ? 'border-aqua/70 bg-ink-700/50 text-ink-50'
                      : 'border-ink-700/60 text-ink-200 hover:border-aqua/50'
                }`}
              >
                <span className="font-bold text-ink-400">{'ABCD'[i]}.</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
        )}

        {q.type === 'multiple' && q.options && (
          <div className="mt-5 space-y-2.5">
            {q.options.map((opt, i) => {
              const isSelected = selected?.includes(i)
              const isCorrect = numArr(q.answer).includes(i)
              return (
                <button
                  key={i}
                  onClick={() =>
                    setSelected((s) =>
                      isSelected ? (s ?? []).filter((x) => x !== i) : [...(s ?? []), i].sort((a, b) => a - b),
                    )
                  }
                  disabled={checked}
                  className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition ${
                    checked
                      ? isCorrect
                        ? 'border-aqua/70 bg-aqua/10 text-ink-50'
                        : isSelected
                          ? 'border-err/70 bg-err/10 text-ink-200'
                          : 'border-ink-700/60 text-ink-300'
                    : isSelected
                      ? 'border-aqua/70 bg-ink-700/50 text-ink-50'
                      : 'border-ink-700/60 text-ink-200 hover:border-aqua/50'
                  }`}
                >
                  <span className="font-bold text-ink-400">{'ABCD'[i]}.</span>
                  <span>{opt}</span>
                </button>
              )
            })}
          </div>
        )}

        {q.type === 'fill' && (
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={checked}
            placeholder="Введите ваш ответ…"
            className="mt-5 w-full rounded-lg border border-ink-700 bg-ink-900 px-4 py-3 text-ink-50 outline-none focus:border-aqua"
          />
        )}

        {q.type === 'extended' && (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={checked}
            rows={5}
            placeholder="Напишите развёрнутый ответ…"
            className="mt-5 w-full rounded-lg border border-ink-700 bg-ink-900 px-4 py-3 text-ink-50 outline-none focus:border-aqua"
          />
        )}

        {q.type === 'matching' && q.options && (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-semibold text-ink-400">Термины</p>
              <div className="space-y-2">
                {q.options.slice(0, strArr(q.answer).length).map((opt) => {
                  const term = opt.split('.').slice(1).join('.')
                  return (
                    <select
                      key={opt}
                      value={matchMap[term] ?? ''}
                      onChange={(e) => setMatchMap((m) => ({ ...m, [term]: e.target.value }))}
                      disabled={checked}
                      className="w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-sm text-ink-50 outline-none focus:border-aqua"
                    >
                      <option value="">— выберите определение —</option>
                      {(q.options ?? []).slice(strArr(q.answer).length).map((o) => (
                        <option key={o} value={o}>{o.split('.').slice(1).join('.')}</option>
                      ))}
                    </select>
                  )
                })}
              </div>
            </div>
            <div className="rounded-lg border border-ink-700/60 bg-ink-900/40 p-3 text-xs text-ink-300">
              <p className="font-semibold text-ink-100">Определения</p>
              <ul className="mt-2 space-y-1">
                {(q.options ?? []).slice(strArr(q.answer).length).map((o) => (
                  <li key={o}>{o.split('.').slice(1).join('.')}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {q.type === 'sequence' && q.options && (
          <div className="mt-5">
            <p className="mb-2 text-xs text-ink-400">Соберите правильную последовательность (кликните по этапам).</p>
            <div className="space-y-2">
              {order.length === 0 && (
                <p className="text-sm text-ink-400">Нажмите на этапы, чтобы добавить их в последовательность.</p>
              )}
              {order.map((step, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg border border-ink-700/60 bg-ink-900/40 px-3 py-2">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-aqua text-xs font-bold text-ink-950">{i + 1}</span>
                  <span className="text-sm text-ink-200">{step}</span>
                  <button onClick={() => setOrder((o) => o.filter((_, j) => j !== i))} disabled={checked} className="ml-auto text-ink-500 hover:text-err">✕</button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {q.options.filter((o) => !order.includes(o)).map((o) => (
                <button
                  key={o}
                  onClick={() => setOrder((s) => [...s, o])}
                  disabled={checked}
                  className="rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 hover:border-aqua/60 hover:text-ink-50"
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        )}

        {checked && (
          <div className="mt-5 rounded-lg border p-4">
            {(q.type === 'single' || q.type === 'multiple') && (
              <div className="space-y-2 text-sm">
                {q.options?.map((opt, i) => {
                  const isCorrect = numArr(q.answer).includes(i)
                  return (
                    <div key={i} className={`flex items-center gap-2 ${isCorrect ? 'text-aqua' : selected?.includes(i) ? 'text-err' : 'text-ink-300'}`}>
                      {isCorrect ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                      {opt}
                    </div>
                  )
                })}
              </div>
            )}
            {(q.type === 'fill' || q.type === 'extended') && (
              <div className="text-sm">
                <p className="text-aqua">
                  {checkAnswer(q, text) ? 'Верно' : 'Неверно'}
                </p>
                <p className="mt-1 text-ink-300"><span className="font-semibold">Правильный ответ:</span> {strAnswer(q.answer)}</p>
              </div>
            )}
            {q.type === 'matching' && (
              <div className="text-sm">
                <p className="text-ink-300">Соответствия: {(q.answer as string[]).join('; ')}</p>
              </div>
            )}
            {q.type === 'sequence' && (
              <div className="text-sm">
                <p className="text-ink-300">Правильная последовательность: {(q.answer as string[]).join(' → ')}</p>
              </div>
            )}
            <p className="mt-3 flex items-start gap-2 text-sm text-ink-200">
              <Lightbulb size={15} className="mt-0.5 shrink-0 text-aqua" />
              {q.solution}
            </p>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={goPrev}
          disabled={idx === 0}
          className="rounded-lg border border-ink-700 px-4 py-2.5 text-sm text-ink-300 disabled:opacity-40 hover:text-ink-50"
        >
          ← Предыдущий
        </button>
        <span className="text-sm text-ink-400">Очислено: {correctCount}</span>
        {!checked ? (
          <button
            onClick={doCheck}
            className="rounded-lg border border-aqua/70 bg-aqua/10 px-4 py-2.5 text-sm font-medium text-aqua hover:bg-aqua/20"
          >
            Проверить
          </button>
        ) : (
          <button
            onClick={goNext}
            className="flex items-center gap-1.5 rounded-lg border border-ink-700 bg-ink-700/50 px-4 py-2.5 text-sm font-medium text-ink-50 hover:border-aqua/70"
          >
            {idx + 1 >= questions.length ? 'Завершить' : 'Следующий'} <ChevronRight size={15} />
          </button>
        )}
      </div>

      {idx + 1 >= questions.length && checked && (
        <div className="mt-5 rounded-xl border border-aqua/40 bg-aqua/5 p-5 text-center">
          <Trophy size={28} className="mx-auto text-aqua" />
          <p className="mt-2 text-lg font-bold">Тренировка завершена</p>
          <p className="text-sm text-ink-300">
            Из {questions.length} заданий верно решено: {correctCount} ({Math.round((correctCount / questions.length) * 100)}%)
          </p>
        </div>
      )}

      {answerPreview !== null && (
        <div className="mt-4 text-xs text-ink-500">{String(answerPreview).slice(0, 120)}</div>
      )}
    </div>
  )
}
