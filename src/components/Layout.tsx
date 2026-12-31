import { NavLink, useNavigate } from 'react-router-dom'
import { BookOpen, Search } from 'lucide-react'

const NAV = [
  { to: '/', label: 'Главная', end: true },
  { to: '/textbook', label: 'Учебник' },
  { to: '/map', label: 'Карта знаний' },
  { to: '/practice', label: 'Тренировка' },
  { to: '/exam', label: 'ЕГЭ' },
  { to: '/labs', label: 'Лаборатории' },
  { to: '/flashcards', label: 'Карточки' },
  { to: '/assist', label: 'Ассистент' },
  { to: '/progress', label: 'Прогресс' },
  { to: '/search', label: 'Поиск' },
  { to: '/profile', label: 'Профиль' },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-ink-900 text-ink-50">
      <header className="sticky top-0 z-30 border-b border-ink-700/60 bg-ink-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <NavLink to="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-aqua text-ink-950">
              <BookOpen size={18} />
            </span>
            <span className="text-lg">BIOVERSE 2027</span>
            <span className="hidden text-xs text-ink-300 sm:inline">ЕГЭ по биологии</span>
          </NavLink>
          <button
            onClick={() => navigate('/search')}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-ink-700/60 text-ink-400 hover:text-aqua"
            title="Глобальный поиск"
          >
            <Search size={16} />
          </button>
          <nav className="ml-1 flex items-center gap-1 overflow-x-auto text-sm">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-2 ${isActive ? 'bg-ink-700 text-aqua' : 'text-ink-300 hover:text-ink-50'}`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      {children}
      <footer className="border-t border-ink-700/60 py-6 text-center text-xs text-ink-400">
        BIOVERSE 2027 · Неофициальная учебная платформа для подготовки к ЕГЭ по биологии 2027 · Структура КИМ по демоверси ФИПИ · 28 задач, 57 первичных баллов, 235 минут
      </footer>
    </div>
  )
}

export function Page({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <main className={`mx-auto max-w-6xl px-4 py-8 ${className}`}>{children}</main>
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-ink-700/60 bg-ink-800/50 ${className}`}>{children}</div>
}

export function SectionTitle({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-ink-50">{children}</h2>
      {sub && <p className="mt-1 text-sm text-ink-300">{sub}</p>}
    </div>
  )
}

export function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-ink-700 bg-ink-900 px-2.5 py-0.5 text-xs text-ink-200">{children}</span>
}
