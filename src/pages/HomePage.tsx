import { NavLink } from 'react-router-dom'
import { BookOpen, FlaskConical, GraduationCap, Map as MapIcon, Target, Activity, Layers, Sparkles } from 'lucide-react'
import { Page, Card, SectionTitle } from '../components/Layout'
import { sectionsWithTopics, SECTIONS, TOTAL_TOPICS } from '../core/curriculum'
import { EXAM_CONFIG } from '../core/examConfig'
import { ALL_NOTES } from '../data/notes'
import { QUESTION_BANK, TOTAL_QUESTIONS } from '../data/questions/bank'
import { useStore } from '../core/store'

const MODULES = [
  { to: '/textbook', icon: BookOpen, title: 'Интерактивный учебник', desc: 'Конспекты по всем темам ЕГЭ 2027 с терминами, механизмами, таблицами и примерами' },
  { to: '/map', icon: MapIcon, title: 'Карта знаний', desc: 'Структура 7 разделов и 75 тем — выбирайте направление подготовки' },
  { to: '/practice', icon: Target, title: 'Тренировка заданий', desc: `${TOTAL_QUESTIONS} уникальных задач в формате ЕГЭ с решением и разбором ошибок` },
  { to: '/exam', icon: GraduationCap, title: 'Режим экзамена', desc: `Полный вариант ЕГЭ: 28 задач, ${EXAM_CONFIG.maxPrimaryPoints} первичных баллов, ${EXAM_CONFIG.durationMinutes} минут` },
  { to: '/labs', icon: FlaskConical, title: 'Виртуальные лаборатории', desc: 'Микроскоп, деление клетки, 3D-модели, генетика, экология и др.' },
  { to: '/progress', icon: Activity, title: 'Прогресс и статистика', desc: 'Карточки, разбор ошибок, план обучения, достижения, экспорт данных' },
]

export function HomePage() {
  const { profile } = useStore()
  const sections = sectionsWithTopics()
  const totalNotes = ALL_NOTES.length

  return (
    <Page>
      <section className="overflow-hidden rounded-2xl border border-ink-700/60 bg-gradient-to-br from-ink-800 via-ink-900 to-ink-950 p-8 sm:p-12">
        <p className="text-sm font-medium tracking-wide text-aqua">ЕГЭ 2027 · Биология · цель 90–100 баллов</p>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
          Полная подготовка к единому государственному экзамену
        </h1>
        <p className="mt-4 max-w-2xl text-ink-300">
          BIOVERSE 2027 — интерактивный учебник, карты знаний, тренировочные задания, виртуальные лаборатории и режим
          экзамена по структуре демоверсии ФИПИ 2027. 28 задач, 57 первичных баллов, 235 минут.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Разделов" value={String(SECTIONS.length)} />
          <Stat label="Тем" value={String(TOTAL_TOPICS)} />
          <Stat label="Конспектов" value={String(totalNotes)} />
          <Stat label="Заданий" value={String(TOTAL_QUESTIONS)} />
        </div>
        <p className="mt-6 text-sm text-ink-400">
          Все функции доступны без регистрации. Данные сохраняются локально в вашем браузере.
        </p>
      </section>

      <section className="mt-12">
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

      <section className="mt-12">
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

      <section className="mt-12">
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

      <section className="mt-12">
        <SectionTitle sub="Что можно делать уже сейчас">Возможности платформы</SectionTitle>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Sparkles, title: 'Конспекты', text: '75 тем с целями, терминами, механизмами, таблицами и примерами' },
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
