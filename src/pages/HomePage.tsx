import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, FlaskConical, GraduationCap, Map as MapIcon, Target, Activity, Layers, Sparkles, Clock, Play, FlaskRound } from 'lucide-react'
import { Page, Card, SectionTitle } from '../components/Layout'
import { sectionsWithTopics, SECTIONS, TOTAL_TOPICS } from '../core/curriculum'
import { EXAM_CONFIG } from '../core/examConfig'
import { ALL_NOTES } from '../data/notes'
import { QUESTION_BANK, TOTAL_QUESTIONS } from '../data/questions/bank'
import { useStore } from '../core/store'
import { generateStudyPlan, upcomingExamWindow } from '../core/planner'
import {lazy, Suspense, useState as useDnaState} from 'react'
import Guard from '../lab/Guard'
const DNA=lazy(()=>import('../lab/Cells'))

const MODULES = [
  { to: '/textbook', icon: BookOpen, title: 'Интерактивный учебник', desc: 'Конспекты по всем темам ЕГЭ 2027 с терминами, механизмами, таблицами и примерами' },
  { to: '/map', icon: MapIcon, title: 'Карта знаний', desc: 'Структура 7 разделов и 65 тем — выбирайте направление подготовки' },
  { to: '/practice', icon: Target, title: 'Тренировка заданий', desc: `${TOTAL_QUESTIONS} уникальных задач в формате ЕГЭ с решением и разбором ошибок` },
  { to: '/exam', icon: GraduationCap, title: 'Режим экзамена', desc: `Полный вариант ЕГЭ: 28 задач, ${EXAM_CONFIG.maxPrimaryPoints} первичных баллов, ${EXAM_CONFIG.durationMinutes} минут` },
  { to: '/labs', icon: FlaskConical, title: 'Виртуальные лаборатории', desc: 'Микроскоп, деление клетки, 3D-модели, генетика, экология и др.' },
  { to: '/progress', icon: Activity, title: 'Прогресс и статистика', desc: 'Карточки, разбор ошибок, план обучения, достижения, экспорт данных' },
]

export function HomePage() {
  const [dna,showDNA]=useDnaState(false)
  const { profile, progress, mistakes, attempts, activity, labVisits } = useStore()
  const navigate = useNavigate()
  const sections = sectionsWithTopics()
  const totalNotes = ALL_NOTES.length

  const doneTopics = Object.values(progress).filter((p) => p.completed).length
  const answered = Object.values(progress).reduce((acc, p) => acc + (p.questionsAnswered || 0), 0)
  const correct = Object.values(progress).reduce((acc, p) => acc + (p.correct || 0), 0)
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0
  const totalMinutes = activity.reduce((acc, a) => acc + (a.minutes || 0), 0)

  // Слабые темы — с наибольшим процентом ошибок
  const weakTopics = Object.entries(progress)
    .filter(([, p]) => p.questionsAnswered > 0)
    .map(([id, p]) => {
      const acc = p.questionsAnswered > 0 ? p.correct / p.questionsAnswered : 1
      const note = ALL_NOTES.find((n) => n.topicId === id)
      return { id, title: note?.title ?? id, acc }
    })
    .sort((a, b) => a.acc - b.acc)
    .slice(0, 4)

  const window = upcomingExamWindow()
  const daysLeft = Math.max(0, Math.ceil((window.end.getTime() - Date.now()) / 86400000))
  const plan = generateStudyPlan(profile, ALL_NOTES.map((n) => ({ ...n })) as never, progress)
  const todayItems = plan.filter((p) => p.date === new Date().toISOString().slice(0, 10)).slice(0, 3)

  return (
    <Page>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Основная часть: заголовок + 3D ДНК */}
        <div className="space-y-6">
          <motion.section
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="overflow-hidden rounded-2xl border border-ink-700/60 bg-gradient-to-br from-ink-800 via-ink-900 to-ink-950 p-6 sm:p-8"
          >
            <p className="text-sm font-medium tracking-wide text-aqua">ЕГЭ 2027 · Биология · цель 90–100 баллов</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
              Полная подготовка к единому государственному экзамену
            </h1>
            <p className="mt-4 max-w-2xl text-ink-300">
              BIOVERSE 2027 — интерактивный учебник, карты знаний, тренировочные задания, виртуальные лаборатории и режим
              экзамена по структуре демоверсии ФИПИ 2027. {EXAM_CONFIG.totalTasks} задач, {EXAM_CONFIG.maxPrimaryPoints} первичных баллов, {EXAM_CONFIG.durationMinutes} минут.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Stat label="Разделов" value={String(SECTIONS.length)} />
              <Stat label="Тем" value={String(TOTAL_TOPICS)} />
              <Stat label="Конспектов" value={String(totalNotes)} />
              <Stat label="Заданий" value={String(TOTAL_QUESTIONS)} />
            </div>
          </motion.section>

          {/* 3D ДНК-спираль */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="relative overflow-hidden rounded-2xl border border-ink-700/60 bg-gradient-to-b from-ink-800/80 to-ink-950"
          >
            <svg viewBox="0 0 800 174" className="w-full" aria-label="Схема ДНК, две цепи соединены парами оснований">
              {Array.from({length:55},(_,i)=>{
                const x=22+i*14, h=Math.sin(i*Math.PI/14)*56
                return <g key={i}><path d={`M${x} ${87-h}V${87+h}`} stroke={i%2?'#58d3ec':'#eca267'} strokeWidth="3" opacity=".65"/>
                  {[-1,1].map(sign=><circle key={sign} cx={x} cy={87+sign*h} r={5+sign*1.8*Math.cos(i*Math.PI/14)} fill={sign===1?'#21dbbe':'#469beb'}/>)}</g>
              })}
            </svg>
            <details className="p-4" onToggle={e=>showDNA(e.currentTarget.open)}>
              <summary className="cursor-pointer text-aqua">Исследовать ДНК · интерактивная модель</summary>
              {dna&&<Guard hint="Две антипараллельные цепи соединены парами А–Т и Г–Ц."><Suspense fallback="Открываем модель…"><DNA id="molecular"/></Suspense></Guard>}
            </details>
          </motion.section>

          <section className="mt-2">
            <SectionTitle sub="Выберите модуль подготовки">Модули подготовки</SectionTitle>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {MODULES.map((m) => (
                <NavLink
                  key={m.to}
                  to={m.to}
                  className="group flex gap-4 rounded-xl border border-ink-700/60 bg-ink-800/60 p-5 transition hover:border-aqua/70 hover:bg-ink-700/40"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink-700/70 text-aqua">
                    <m.icon size={20} />
                  </span>
                  <div>
                    <h3 className="font-semibold group-hover:text-aqua">{m.title}</h3>
                    <p className="mt-1 text-sm text-ink-300">{m.desc}</p>
                  </div>
                </NavLink>
              ))}
            </div>
          </section>

          <section className="mt-2">
            <SectionTitle sub="Полная программа ЕГЭ 2027 по кодификатору ФИПИ">Разделы программы</SectionTitle>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {sections.map((item) => (
                <NavLink
                  key={item.section.id}
                  to={`/textbook?section=${item.section.id}`}
                  className="group rounded-xl border border-ink-700/60 bg-ink-800/60 p-5 transition hover:border-aqua/70 hover:bg-ink-700/40"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold group-hover:text-aqua">{item.section.title}</h3>
                    <span className="text-xs text-ink-400">{item.topics.length} тем</span>
                  </div>
                  <p className="mt-2 text-sm text-ink-300">{item.section.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.topics.slice(0, 6).map((t) => (
                      <span key={t.id} className="rounded bg-ink-700/60 px-2 py-0.5 text-[11px] text-ink-200">{t.title}</span>
                    ))}
                    {item.topics.length > 6 && <span className="text-[11px] text-ink-400">+{item.topics.length - 6}</span>}
                  </div>
                </NavLink>
              ))}
            </div>
          </section>

          <section className="mt-2">
            <SectionTitle sub="Структура КИМ ЕГЭ 2027 по биологии (демоверсия ФИПИ)">Формат экзамена</SectionTitle>
            <Card className="mt-6 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-ink-800 text-left text-ink-200">
                  <tr>
                    <th className="px-4 py-3">Задача</th>
                    <th className="px-4 py-3">Кодификатор</th>
                    <th className="px-4 py-3">Форма</th>
                    <th className="px-4 py-3">Сложность</th>
                    <th className="px-4 py-3">Баллы</th>
                  </tr>
                </thead>
                <tbody>
                  {EXAM_CONFIG.tasks.map((t) => (
                    <tr key={t.number} className="border-t border-ink-700/40">
                      <td className="px-4 py-2.5 font-medium">№ {t.number}</td>
                      <td className="px-4 py-2.5 text-ink-300">{t.codifier}</td>
                      <td className="px-4 py-2.5 text-ink-300">{t.form}</td>
                      <td className="px-4 py-2.5 text-ink-300">{t.difficulty}</td>
                      <td className="px-4 py-2.5 text-aqua">{t.maxPoints}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            <p className="mt-3 text-xs text-ink-400">
              Итого: {EXAM_CONFIG.totalTasks} задач · максимум {EXAM_CONFIG.maxPrimaryPoints} первичных баллов · время {EXAM_CONFIG.durationMinutes} минут.
              Тексты заданий в приложении — оригинальные тренировочные задания в формате ЕГЭ (не тексты официальных КИМ ФИПИ).
            </p>
          </section>
        </div>

        {/* Правая панель по референсу №1 */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="space-y-4"
          >
            {/* Обратный отсчёт до экзамена */}
            <Card className="p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-ink-200">
                <Clock size={16} className="text-aqua" /> До экзамена
              </div>
              <div className="mt-2 flex items-end gap-2">
                <span className="text-4xl font-bold text-aqua">{daysLeft}</span>
                <span className="mb-1 text-sm text-ink-400">дней</span>
              </div>
              <p className="mt-1 text-xs text-ink-400">{window.note}</p>
            </Card>

            {/* Цель */}
            <Card className="p-5">
              <div className="flex items-center justify-between text-sm text-ink-200">
                <span>Цель подготовки</span>
                <span className="font-semibold text-aqua">{profile.targetScore} баллов</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink-700">
                <div className="h-full rounded-full bg-gradient-to-r from-aqua to-sky" style={{ width: `${Math.min(100, (doneTopics / TOTAL_TOPICS) * 100)}%` }} />
              </div>
              <p className="mt-2 text-xs text-ink-400">Пройдено тем: {doneTopics}/{TOTAL_TOPICS} ({Math.round((doneTopics / TOTAL_TOPICS) * 100)}%)</p>
            </Card>

            {/* Статистика */}
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-ink-200">Статистика</h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <MiniStat label="Отвечено" value={String(answered)} />
                <MiniStat label="Верно" value={`${accuracy}%`} />
                <MiniStat label="Ошибки" value={String(mistakes.length)} />
                <MiniStat label="Экзаменов" value={String(attempts.length)} />
                <MiniStat label="Времени" value={`${Math.round(totalMinutes / 60)} ч`} />
                <MiniStat label="Лаб." value={String(labVisits)} />
              </div>
            </Card>

            {/* Слабые темы */}
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-ink-200">Слабые темы</h3>
              {weakTopics.length === 0 ? (
                <p className="mt-2 text-xs text-ink-400">Решайте задачи — слабые темы появятся здесь.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {weakTopics.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => navigate(`/textbook?topic=${w.id}`)}
                      className="w-full rounded-lg border border-ink-700/60 px-3 py-2 text-left text-xs text-ink-200 transition hover:border-aqua/70"
                    >
                      <span className="block truncate">{w.title}</span>
                      <span className="text-ink-400">{Math.round(w.acc * 100)}% правильных</span>
                    </button>
                  ))}
                </div>
              )}
            </Card>

            {/* План на сегодня */}
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-ink-200">План на сегодня</h3>
              {todayItems.length === 0 ? (
                <p className="mt-2 text-xs text-ink-400">На сегодня нет запланированных заданий.</p>
              ) : (
                <div className="mt-3 space-y-2">
                  {todayItems.map((item) => (
                    <div key={item.id} className="rounded-lg border border-ink-700/60 px-3 py-2">
                      <p className="text-xs text-ink-200">{item.note ?? 'Задание по теме'}</p>
                      <p className="text-[11px] text-ink-400">{item.kind} · {item.date}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Кнопки */}
            <div className="space-y-2">
              <button
                onClick={() => navigate('/practice')}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-aqua to-sky py-3 font-semibold text-ink-950 hover:opacity-90"
              >
                <Play size={18} /> Продолжить обучение
              </button>
              <button
                onClick={() => navigate('/labs')}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-aqua/50 bg-aqua/10 py-3 font-semibold text-aqua hover:bg-aqua/20"
              >
                <FlaskRound size={18} /> Войти в лабораторию
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <section className="mt-12">
        <SectionTitle sub="Что можно делать уже сейчас">Возможности платформы</SectionTitle>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Sparkles, title: 'Конспекты', text: '65 тем с целями, терминами, механизмами, таблицами и примерами' },
            { icon: Target, title: 'Тренировка', text: 'Выбор по разделу, теме или сложности с мгновенной проверкой' },
            { icon: GraduationCap, title: 'ЕГЭ', text: 'Полный таймер, баллы по задачам, разбор ответов и история попыток' },
            { icon: FlaskConical, title: 'Лаборации', text: 'Интерактивные модели и симуляторы для закрепления знаний' },
            { icon: Layers, title: 'План', text: 'Генерация плана подготовки с учётом остатков времени до экзамена' },
            { icon: Activity, title: 'Прогресс', text: 'Карточки с интервальным повторением, разбор ошибок, достижения' },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border border-ink-700/60 bg-ink-800/40 p-4">
              <div className="flex items-center gap-2 font-semibold">
                <f.icon size={16} className="text-aqua" />
                {f.title}
              </div>
              <p className="mt-1.5 text-sm text-ink-300">{f.text}</p>
            </div>
          ))}
        </div>
      </section>
    </Page>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-ink-700/60 bg-ink-900/70 p-4">
      <div className="text-2xl font-bold text-aqua">{value}</div>
      <div className="mt-1 text-xs text-ink-400">{label}</div>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-ink-700/60 bg-ink-900/70 p-3">
      <div className="text-lg font-bold text-ink-50">{value}</div>
      <div className="text-[11px] text-ink-400">{label}</div>
    </div>
  )
}
