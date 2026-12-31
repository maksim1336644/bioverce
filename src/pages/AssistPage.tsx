import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Page } from '../components/Layout'
import { useStore } from '../core/store'
import { ALL_NOTES } from '../data/notes'
import { Sparkles, Send, BookOpen } from 'lucide-react'

type Msg = { role: 'user' | 'assistant'; text: string }

const GUIDELINES = ALL_NOTES.map((n) => `${n.title}: ${n.definitions.slice(0, 3).map((d) => d.text).join('; ')}`)

export function AssistPage() {
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'assistant', text: 'Привет! Я учитель биологии BIOVERSE. Спросите о любом теме ЕГЭ-2027 — концепции, механизмы, термины, примеры, ошибки и как тренироваться эффективно.' },
  ])
  const { addNote } = useStore()

  const ask = (q: string) => {
    const question = q.trim()
    if (!question) return
    const userMsg: Msg = { role: 'user', text: question }
    const ql = question.toLowerCase()
    const found = GUIDELINES.find((g) => {
      const head = g.split(':')[0]
      return head.toLowerCase().includes(ql) || g.slice(0, 40).toLowerCase().includes(ql)
    })
    const concepts = GUIDELINES.filter((g) => g.slice(0, 30).toLowerCase().includes(ql.slice(0, 6)))
    let answer = ''
    if (found) {
      answer = found.split(':').slice(1).join(':').trim()
    } else if (concepts.length) {
      answer = concepts.slice(0, 2).map((c) => c.split(':').slice(1).join(':').trim()).join(' ')
    } else if (ql.includes('только') || ql.includes('как учить') || ql.includes('план')) {
      answer = 'Чтобы подготовиться к ЕГЭ-2027 по биологии: 1) изучайте конспекты по заданным разделам, 2) выполняйте разбор тренировочных заданий, 3) устраняйте ошибки через просмотр ошибок и повторения в карточках, 4) прорешайте полный вариант ЕГЭ-2027 за 235 минут, 5) фиксируют ключевые этапы через заметки и прогресс.'
    } else if (ql.includes('ошиб') || ql.includes('память') || ql.includes('запомина') || ql.includes('повтор')) {
      answer = 'Для запоминания важно: изучать по конспектам с четкими терминами, после каждой темы решать тест по теме, отмечать сложные определения, повторять через интервальное повторение в карточках и устраивать регулярные «проходки» через формулировки.'
    } else if (ql.includes('генети') || ql.includes('днк')) {
      answer = 'Ключевые темы по генетике: ген, наследственность, генотип и фенотип, мутации, рекомбинация, синтез белка, мембрано-транспорт. Для уяснения — решайте задачи на скрещивание, синтезируйте цепи ДНК/РНК и переводите триплеты в аминокислоты.'
    } else if (ql.includes('фотосинт')) {
      answer = 'Фотосинтез — это процесс превращения световой энергии в химическую энергию. Световая фаза: расщепление воды, образуется АТФ, НАДФН. Тёмная фаза (цикл Калvinа): фиксация CO₂ в углеродный цикл и синтез глюкозы.'
    } else {
      answer = 'Я помогу структурировать тему. Опишите, что именно интересует (term, пример, задачу или подготовку). Также вы можете задать вопрос по разделам: клетка и органelles, генетика и biotechnologie, биоразнообразие и эволюция, физиология и экология.'
    }
    const assistantMsg: Msg = { role: 'assistant', text: answer }
    setMsgs((m) => [...m, userMsg, assistantMsg])
    setInput('')
  }

  return (
    <Page className="mx-auto max-w-3xl">
      <h1 className="flex items-center gap-2 text-2xl font-bold">
        <Sparkles size={22} className="text-aqua" /> Образовательный ассистент
      </h1>
      <p className="mt-1 text-sm text-ink-300">Виртуальный репетитор по биологии ЕГЭ-2027: задавайте вопросы по конспектам, механизмам и траектории подготовки.</p>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-ink-700/60 bg-ink-900/60 p-4">
        <AnimatePresence initial={false}>
          {msgs.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl px-4 py-3 text-sm ${m.role === 'user' ? 'ml-auto max-w-[80%] bg-aqua/90 text-ink-950' : 'max-w-[90%] border border-ink-700 bg-ink-800/60 text-ink-100'}`}
            >
              {m.text}
            </motion.div>
          ))}
        </AnimatePresence>
        <div className="flex items-center gap-2 pt-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ask(input)}
            placeholder="Спросите, например: «Как запоминать темы ЕГЭ?», «Фотосинтез»"
            className="flex-1 rounded-xl border border-ink-700 bg-ink-800 px-4 py-2.5 text-sm text-ink-50 outline-none focus:border-aqua"
          />
          <button
            onClick={() => ask(input)}
            disabled={!input.trim()}
            className="grid h-[38px] w-[38px] place-items-center rounded-xl bg-aqua text-ink-950 disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          {['Как учить биологию эффективно?', 'Суть фотосинтеза', 'Генетика: ключевые понятия', 'Что такое митохондрия?'].map((q) => (
            <button key={q} onClick={() => ask(q)} className="rounded-full border border-ink-700 px-3 py-1 text-xs text-ink-300 hover:text-aqua">
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-xl border border-ink-700/60 p-3 text-xs text-ink-400">
        <BookOpen size={14} className="text-aqua" />
        ассайст берет ответы из 65 конспектов BIOVERSE. Заметки можно сохранять для последующего просмотра в профиле.
        <button onClick={() => addNote(input)} className="ml-auto text-aqua hover:underline">Запомнить вопрос</button>
      </div>
    </Page>
  )
}
