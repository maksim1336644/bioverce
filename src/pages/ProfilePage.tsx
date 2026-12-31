import { motion } from 'framer-motion'
import { Page } from '../components/Layout'
import { useStore } from '../core/store'
import { TOPICS } from '../core/curriculum'
import { BadgeCheck, FlaskConical, BookOpen, Calendar, Target, User as UserIcon, TrendingUp, Trophy } from 'lucide-react'

export function ProfilePage() {
  const { profile, setProfile, progress, sessions, mistakes, notes, bookmarks, flashcards } = useStore()

  const mastered = Object.values(progress).filter((p) => p.mastery >= 100).length
  const reviewedCards = Object.keys(flashcards).length
  const hoursLearned = sessions.reduce((a, s) => a + s.questionIds.length * 0.35, 0) / 60
  const streak = sessions.length > 0 ? Math.min(sessions.length, 7) : 0

  const achievements = [
    { id: 'first_lab', title: 'Первый эксперимент', desc: 'Посетили лабораторию', icon: FlaskConical, unlocked: sessions.length > 0 || bookmarks.length > 0 },
    { id: 'theorist', title: 'Король конспектов', desc: 'Изучили 10+ тем', icon: BookOpen, unlocked: Object.values(progress).length >= 10 },
    { id: 'bank_master', title: 'Трудоединка', desc: 'Решили более 200 задач', icon: TrendingUp, unlocked: sessions.length >= 20 },
    { id: 'memorist', title: 'Запоминающий', desc: 'Повторили 50+ карточек', icon: Target, unlocked: reviewedCards >= 50 },
    { id: 'high_roller', title: 'Нацелен на 90+', desc: 'Цель экзамена 90 баллов', icon: Trophy, unlocked: profile.targetScore >= 90 },
    { id: 'endless', title: 'Неделя дисциплины', desc: '7 дней активности', icon: Calendar, unlocked: streak >= 7 },
  ]

  return (
    <Page className="max-w-3xl">
      <h1 className="text-2xl font-bold">Профиль</h1>
      <p className="mt-1 text-sm text-ink-300">Ваши данные, прогресс, заметки и достижения.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-ink-700/60 bg-gradient-to-br from-ink-800 to-ink-900 p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-aqua text-ink-950">
              <UserIcon size={22} />
            </span>
            <div>
              <p className="text-lg font-semibold">{profile.name || 'Без имени'}</p>
              <p className="text-sm text-ink-400">{profile.level} · {profile.examDate || 'без даты экзамена'}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-ink-300">
            Цель ЕГЭ-2027: <span className="font-semibold text-aqua">{profile.targetScore}</span> баллов ·
            Учение: <span className="font-semibold text-aqua">{profile.minutesPerDay} мин/день</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-2">
          <StatCard icon={BookOpen} value={`${mastered}/${TOPICS.length}`} label="Тем studied" />
          <StatCard icon={FlaskConical} value={`${Object.values(progress).length}`} label="Изучено тем" />
          <StatCard icon={TrendingUp} value={`${sessions.length}`} label="Тренировок" />
          <StatCard icon={Calendar} value={`${Math.round(hoursLearned)}h`} label="Времени потрачено" />
          <StatCard icon={Target} value={`${reviewedCards}`} label="Карточек повторено" />
          <StatCard icon={BadgeCheck} value={`${mistakes.length}`} label="Ошибок в просмотре" />
        </div>
      </div>

      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><Trophy size={18} className="text-aqua" /> Достижения</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {achievements.map((a) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-center gap-3 rounded-xl border p-4 ${a.unlocked ? 'border-aqua/50 bg-ink-800/60' : 'border-ink-700/40 bg-ink-800/30 opacity-50'}`}
            >
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${a.unlocked ? 'bg-aqua/20 text-aqua' : 'bg-ink-700 text-ink-500'}`}>
                <a.icon size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="text-xs text-ink-400">{a.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><UserIcon size={18} className="text-aqua" /> Редактирование профиля</h2>
        <div className="mt-4 grid gap-4 rounded-2xl border border-ink-700/60 bg-ink-900/60 p-6 md:grid-cols-2">
          <Field label="Имя">
            <input
              value={profile.name}
              onChange={(e) => setProfile({ name: e.target.value })}
              className="w-full rounded-xl border border-ink-700 bg-ink-800 px-4 py-2.5 text-sm text-ink-50 outline-none focus:border-aqua"
            />
          </Field>
          <Field label="Цель по ЕГЭ (баллы)">
            <input
              type="number" min={0} max={100}
              value={profile.targetScore}
              onChange={(e) => setProfile({ targetScore: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
              className="w-full rounded-xl border border-ink-700 bg-ink-800 px-4 py-2.5 text-sm text-ink-50 outline-none focus:border-aqua"
            />
          </Field>
          <Field label="Уровень">
            <select
              value={profile.level}
              onChange={(e) => setProfile({ level: e.target.value as typeof profile.level })}
              className="w-full rounded-xl border border-ink-700 bg-ink-800 px-4 py-2.5 text-sm text-ink-50 outline-none"
            >
              {['новичок', 'базовый', 'уверенный', 'продвинутый'].map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </Field>
          <Field label="Дата ЕГЭ 2027">
            <input
              type="date"
              value={profile.examDate || ''}
              onChange={(e) => setProfile({ examDate: e.target.value })}
              className="w-full rounded-xl border border-ink-700 bg-ink-800 px-4 py-2.5 text-sm text-ink-50 outline-none focus:border-aqua"
            />
          </Field>
          <Field label="Минут в день">
            <input
              type="number" min={10} max={480} step={10}
              value={profile.minutesPerDay}
              onChange={(e) => setProfile({ minutesPerDay: Math.max(10, Math.min(480, Number(e.target.value) || 30)) })}
              className="w-full rounded-xl border border-ink-700 bg-ink-800 px-4 py-2.5 text-sm text-ink-50 outline-none focus:border-aqua"
            />
          </Field>
          <Field label="Дни недели для занятий">
            <div className="flex gap-1.5 pt-2.5">
              {[0,1,2,3,4,5,6].map((d) => {
                const active = profile.days.includes(d)
                return (
                  <button
                    key={d}
                    onClick={() => setProfile({ days: active ? profile.days.filter((x) => x !== d) : [...profile.days, d].sort() })}
                    className={`h-9 w-9 rounded-lg text-xs font-semibold transition ${active ? 'bg-aqua text-ink-950' : 'border border-ink-700 text-ink-500'}`}
                  >
                    {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][d]}
                  </button>
                )
              })}
            </div>
          </Field>
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-ink-700/60 bg-ink-800/40 p-5">
          <h3 className="text-sm font-semibold">Заметки</h3>
          <p className="mt-2 text-xs text-ink-400">Сохранено: {notes.length}</p>
          <div className="mt-3 space-y-2">
            {notes.slice(-5).reverse().map((n) => (
              <p key={n.id} className="truncate rounded-lg bg-ink-900/70 px-3 py-2 text-sm text-ink-200">{n.text}</p>
            ))}
            {notes.length === 0 && <p className="text-sm text-ink-500">Заметок пока нет.</p>}
          </div>
        </div>
        <div className="rounded-2xl border border-ink-700/60 bg-ink-800/40 p-5">
          <h3 className="text-sm font-semibold">Закладки и ошибки</h3>
          <p className="mt-2 text-xs text-ink-400">Закладки: {bookmarks.length} · ошибки: {mistakes.length}</p>
          <div className="mt-3 space-y-2">
            {mistakes.slice(0, 5).map((m) => (
              <p key={m.id} className="truncate rounded-lg bg-ink-900/70 px-3 py-2 text-sm text-ink-200">{m.correctAnswer}</p>
            ))}
            {mistakes.length === 0 && <p className="text-sm text-ink-500">Ошибок пока нет.</p>}
          </div>
        </div>
      </section>
    </Page>
  )
}

function StatCard({ icon: Icon, value, label }: { icon: typeof BookOpen; value: string; label: string }) {
  return (
    <div className="rounded-xl border border-ink-700/60 bg-ink-800/50 p-4">
      <Icon size={18} className="text-aqua" />
      <p className="mt-2 text-xl font-bold text-ink-50">{value}</p>
      <p className="text-xs text-ink-400">{label}</p>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-ink-400">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  )
}
