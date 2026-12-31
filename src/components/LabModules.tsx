import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LabFrame, InfoCell } from '../pages/LabsPage'

/* ====================== ОРГАНЕЛЛЫ (реф. №2 — митохондрия) ====================== */

export function OrganelleLab() {
  const [selected, setSelected] = useState<'mitochondria' | 'nucleus' | 'chloroplast' | 'golgi' | 'ribosome' | 'membrane'>('mitochondria')

  const data: Record<string, { title: string; parts: { name: string; desc: string }[] }> = {
    mitochondria: {
      title: 'Митохондрия — энергетическая станция клетки',
      parts: [
        { name: 'Внешняя мембрана', desc: 'Оболочка из фосфолипидов, отделяет митохондриальный матрикс от цитоплазмы' },
        { name: 'Внутренняя мембрана', desc: 'Сложно изогнута, образует кристы; на ней находится АТФ-синтаза' },
        { name: 'Кристы', desc: 'Изогнутые участки внутренней мембраны, увеличивающие площадь для синтеза АТФ' },
        { name: 'Матрикс', desc: 'Внутреннее пространство — содержит ДНК митохондрии, рибосомы и ферменты Кребса' },
        { name: 'Межмембранное пространство', desc: 'Пространство между мембраноми, где накапливается протонный градиент' },
        { name: 'Митохондриальная ДНК', desc: 'Круглая ДНК, наследуется по материнской линии' },
        { name: 'АТФ-синтаза', desc: 'Фермент, синтезирующий АТФ из АДФ и фосфорной кислоты' },
      ],
    },
    nucleus: {
      title: 'Ядро — центр управления клеткой',
      parts: [
        { name: 'Ядерная оболочка', desc: 'Двойная мембрана с порами, отделяет ядро от цитоплазмы' },
        { name: 'Хроматин', desc: 'Комплекс ДНК с белками — носитель генетической информации' },
        { name: 'Хромосомы', desc: 'Уплотнённые хроматиновые волокна в период деления' },
        { name: 'Ядрышко', desc: 'Образует рибосомные субъединицы' },
        { name: 'Нуклеоплазма', desc: 'Желатеподобное содержимое ядра' },
        { name: 'Ядерные поры', desc: 'Каналы для транспорта веществ между ядром и цитоплазмой' },
      ],
    },
    chloroplast: {
      title: 'Хлоропласт — фабрика фотосинтеза',
      parts: [
        { name: 'Внешняя мембрана', desc: 'Оболочка хлоропласта' },
        { name: 'Внутренняя мембрана', desc: 'Вторая оболочка, отделяющая строму' },
        { name: 'Строма', desc: 'Пространство внутри хлоропласта, содержит ДНК и ферменты Калвина' },
        { name: 'Грана', desc: 'Стопки тилакоидов — место фотохимических реакций' },
        { name: 'Тилакоид', desc: 'Плёнка, содержащая хлорофилл и другие пигменты' },
        { name: 'Хлорофилл', desc: 'Зелёный пигмент, поглощающий свет' },
      ],
    },
    golgi: {
      title: 'Аппарат Гольджи — пост-транспортный центр',
      parts: [
        { name: 'Структуры (цистерны)', desc: 'Слоистые плоские мешочки, приماحة к ЭПР' },
        { name: 'Формирование везикул', desc: 'Образование пузырьков для транспорта веществ' },
        { name: 'Модификация веществ', desc: 'Гликопротеины и другие вещества доращиваются' },
        { name: 'Разделение', desc: 'Сортировка веществ по конечным пунктам доставки' },
      ],
    },
    ribosome: {
      title: 'Рибосома — «фабрика» белков',
      parts: [
        { name: 'Большая субъединица', desc: 'Синтез полипептидной цепи' },
        { name: 'Малая субъединица', desc: 'Связывание мРНК и тРНК' },
        { name: 'Где находится', desc: 'Свободные в цитоплазме и на шероховатом ЭПР' },
        { name: 'Функция', desc: 'Синтез белков из аминокислот по мРНК' },
      ],
    },
    membrane: {
      title: 'Плазматическая мембрана',
      parts: [
        { name: 'Фосфолипидный бислой', desc: 'Два слоя фосфолипидов с гидрофильной внешней частью' },
        { name: 'Белки', desc: 'Интегральные и периферические — транспорт, рецепция' },
        { name: 'Углеводы', desc: 'Гликокаликс —определение и защита' },
        { name: 'Избирательная проницаемость', desc: 'Пропускает одни вещества, задерживает другие' },
      ],
    },
  }

  return (
    <LabFrame title="Лаборатория органелл">
      <div className="grid gap-6 md:grid-cols-[340px_1fr]">
        <div>
          <p className="mb-3 text-sm text-ink-300">Выберите органеллу для изучения её строения и функция.</p>
          <div className="space-y-2">
            {(['mitochondria', 'nucleus', 'chloroplast', 'golgi', 'ribosome', 'membrane'] as const).map((id) => (
              <motion.button
                key={id}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelected(id)}
                className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ${selected === id ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
              >
                {data[id].title.split('—')[0].trim()}
              </motion.button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selected}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Визуализация органеллы */}
            <div className="relative mb-5 aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
              <OrganelleVisual id={selected} />
            </div>
            <h3 className="font-bold text-aqua">{data[selected].title}</h3>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {data[selected].parts.map((p, i) => (
                <motion.div
                  key={p.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="rounded-lg border border-ink-700/60 p-3"
                >
                  <p className="font-semibold text-ink-100">{p.name}</p>
                  <p className="mt-1 text-xs text-ink-300">{p.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </LabFrame>
  )
}

function OrganelleVisual({ id }: { id: string }) {
  if (id === 'mitochondria') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        <motion.rect x="60" y="50" width="280" height="100" rx="50" fill="#35BFFF" opacity="0.15" />
        <motion.rect x="60" y="50" width="280" height="100" rx="50" fill="none" stroke="#35BFFF" strokeWidth="3" animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 2, repeat: Infinity }} />
        {/* Кристы */}
        {[80, 130, 180, 230, 280, 320].map((x, i) => (
          <motion.path
            key={x}
            d={`M ${x} 60 C ${x + 10} 85, ${x + 10} 115, ${x} 140`}
            fill="none"
            stroke="#14E3C0"
            strokeWidth="3"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, delay: i * 0.25, repeat: Infinity }}
          />
        ))}
        <text x="200" y="190" textAnchor="middle" fill="#9fb3c8" fontSize="11">митохондрия</text>
      </svg>
    )
  }
  if (id === 'nucleus') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        <circle cx="200" cy="100" r="70" fill="none" stroke="#35BFFF" strokeWidth="4" />
        <circle cx="200" cy="100" r="70" fill="#35BFFF" opacity="0.08" />
        <circle cx="200" cy="100" r="24" fill="#14E3C0" opacity="0.8" />
        <text x="200" y="190" textAnchor="middle" fill="#9fb3c8" fontSize="11">ядро</text>
      </svg>
    )
  }
  if (id === 'chloroplast') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        <ellipse cx="200" cy="100" rx="130" ry="55" fill="#14E3C0" opacity="0.15" />
        <ellipse cx="200" cy="100" rx="130" ry="55" fill="none" stroke="#14E3C0" strokeWidth="3" />
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.ellipse
            key={i}
            cx={130 + i * 28}
            cy="100"
            rx="12"
            ry="38"
            fill="#35BFFF"
            opacity="0.6"
            animate={{ opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 2.4, delay: i * 0.3, repeat: Infinity }}
          />
        ))}
        <text x="200" y="190" textAnchor="middle" fill="#9fb3c8" fontSize="11">хлоропласт</text>
      </svg>
    )
  }
  if (id === 'golgi') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.path
            key={i}
            d={`M ${80 + i * 15} ${60 + i * 20} C 200 ${100 + i * 5}, 300 ${90 + i * 8}, ${340 - i * 15} ${140 - i * 15}`}
            fill="none"
            stroke="#FFB45A"
            strokeWidth="6"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.2, delay: i * 0.2, repeat: Infinity }}
          />
        ))}
        <text x="200" y="190" textAnchor="middle" fill="#9fb3c8" fontSize="11">аппарат Гольджи</text>
      </svg>
    )
  }
  if (id === 'ribosome') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        <motion.circle cx="180" cy="100" r="34" fill="#35BFFF" opacity="0.5" animate={{ r: [34, 38, 34] }} transition={{ duration: 2, repeat: Infinity }} />
        <motion.circle cx="230" cy="110" r="26" fill="#14E3C0" opacity="0.5" animate={{ r: [26, 30, 26] }} transition={{ duration: 2.4, repeat: Infinity }} />
        <text x="200" y="190" textAnchor="middle" fill="#9fb3c8" fontSize="11">рибосомы</text>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 400 200" className="h-full w-full">
      {Array.from({ length: 24 }).map((_, i) => (
        <circle
          key={i}
          cx={60 + (i % 8) * 40}
          cy={i < 8 ? 70 : 130}
          r="8"
          fill={i % 2 === 0 ? '#35BFFF' : '#14E3C0'}
          opacity="0.8"
        />
      ))}
      <text x="200" y="190" textAnchor="middle" fill="#9fb3c8" fontSize="11">плазматическая мембрана</text>
    </svg>
  )
}

/* ====================== МОЛЕКУЛЬНАЯ ЛАБОРАТОРИЯ (реф. №6) ====================== */

export function MolecularLab() {
  const [molecule, setMolecule] = useState<'dna' | 'rna' | 'atp' | 'amino' | 'protein' | 'lipid'>('dna')

  return (
    <LabFrame title="Молекулярная лаборатория">
      <div className="grid gap-6 md:grid-cols-[300px_1fr]">
        <div>
          <p className="mb-3 text-sm text-ink-300">Изучайте молекулы биологически важных соединений.</p>
          <div className="space-y-2">
            {([
              ['dna', 'ДНК'],
              ['rna', 'РНК'],
              ['atp', 'АТФ'],
              ['amino', 'Аминокислоты'],
              ['protein', 'Белки'],
              ['lipid', 'Липиды'],
            ] as const).map(([id, name]) => (
              <motion.button
                key={id}
                whileTap={{ scale: 0.96 }}
                onClick={() => setMolecule(id)}
                className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ${molecule === id ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
              >
                {name}
              </motion.button>
            ))}
          </div>
        </div>

        <div>
          <div className="relative mb-5 aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
            <MoleculeVisual id={molecule} />
          </div>
          <MoleculeInfo id={molecule} />
        </div>
      </div>
    </LabFrame>
  )
}

function MoleculeVisual({ id }: { id: string }) {
  if (id === 'dna') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        <motion.g animate={{ rotate: 360 }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '200px 100px' }}>
          {Array.from({ length: 12 }).map((_, i) => {
            const y = 20 + i * 15
            const offset = Math.sin((i / 12) * Math.PI * 4) * 30
            const col = ['#14E3C0', '#35BFFF', '#FFB45A', '#FF647C'][i % 4]
            return (
              <g key={i}>
                <circle cx={160 + offset} cy={y} r="7" fill={col} />
                <circle cx={240 - offset} cy={y} r="7" fill={col} />
                <line x1={160 + offset} y1={y} x2={240 - offset} y2={y} stroke="#76F5DC" strokeWidth="2" opacity="0.7" />
              </g>
            )
          })}
        </motion.g>
      </svg>
    )
  }
  if (id === 'rna') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        <motion.path
          d="M 40 100 C 100 40, 160 160, 220 80 S 340 120, 380 60"
          fill="none"
          stroke="#14E3C0"
          strokeWidth="4"
          animate={{ opacity: 1 }}
          initial={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
        />
        {[0.1, 0.3, 0.5, 0.7, 0.9].map((t, i) => {
          const x = 40 + t * 340
          const y = 100 - Math.sin(t * Math.PI * 3) * 30
          return <circle key={i} cx={x} cy={y} r="6" fill="#35BFFF" />
        })}
      </svg>
    )
  }
  if (id === 'atp') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        <motion.g animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '200px 100px' }}>
          <circle cx="200" cy="100" r="50" fill="#FFB45A" opacity="0.3" />
          <circle cx="200" cy="100" r="30" fill="#FFB45A" opacity="0.5" />
          <circle cx="200" cy="100" r="12" fill="#FFB45A" />
          {[0, 120, 240].map((a) => (
            <g key={a}>
              <line x1="200" y1="100" x2={200 + Math.cos((a * Math.PI) / 180) * 60} y2={100 + Math.sin((a * Math.PI) / 180) * 60} stroke="#14E3C0" strokeWidth="4" />
              <circle cx={200 + Math.cos((a * Math.PI) / 180) * 60} cy={100 + Math.sin((a * Math.PI) / 180) * 60} r="8" fill="#14E3C0" />
            </g>
          ))}
        </motion.g>
      </svg>
    )
  }
  if (id === 'amino') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        <circle cx="200" cy="100" r="40" fill="#35BFFF" opacity="0.4" />
        <circle cx="200" cy="100" r="16" fill="#14E3C0" />
        <line x1="200" y1="100" x2="250" y2="70" stroke="#FFB45A" strokeWidth="4" />
        <circle cx="260" cy="62" r="10" fill="#FFB45A" />
        <line x1="200" y1="100" x2="150" y2="130" stroke="#FF647C" strokeWidth="4" />
        <circle cx="138" cy="140" r="10" fill="#FF647C" />
        <text x="200" y="190" textAnchor="middle" fill="#9fb3c8" fontSize="11">аминокислота (общая формула)</text>
      </svg>
    )
  }
  if (id === 'protein') {
    return (
      <svg viewBox="0 0 400 200" className="h-full w-full">
        <motion.path
          d="M 40 100 C 100 30, 150 170, 200 90 S 300 30, 360 120"
          fill="none"
          stroke="#14E3C0"
          strokeWidth="5"
          animate={{ opacity: 1 }}
          initial={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
        />
        {Array.from({ length: 8 }).map((_, i) => {
          const t = (i + 1) / 9
          const x = 40 + t * 320
          const y = 100 - Math.sin(t * Math.PI * 3) * 40
          return <circle key={i} cx={x} cy={y} r="8" fill="#35BFFF" />
        })}
        <text x="200" y="190" textAnchor="middle" fill="#9fb3c8" fontSize="11">пептидная цепь (полипептид)</text>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 400 200" className="h-full w-full">
      <motion.g animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: 'linear' }} style={{ transformOrigin: '200px 100px' }}>
        <circle cx="200" cy="100" r="50" fill="#FFB45A" opacity="0.25" />
        <circle cx="200" cy="100" r="26" fill="#FFB45A" opacity="0.4" />
        <circle cx="200" cy="100" r="8" fill="#FFB45A" />
        {[45, 135, 225, 315].map((a) => (
          <g key={a}>
            <line x1="200" y1="100" x2={200 + Math.cos((a * Math.PI) / 180) * 50} y2={100 + Math.sin((a * Math.PI) / 180) * 50} stroke="#14E3C0" strokeWidth="6" />
          </g>
        ))}
      </motion.g>
      <text x="200" y="190" textAnchor="middle" fill="#9fb3c8" fontSize="11">фосфолипид</text>
    </svg>
  )
}

function MoleculeInfo({ id }: { id: string }) {
  const data: Record<string, { title: string; points: string[] }> = {
    dna: {
      title: 'ДНК (дезоксирибонуклеиновая кислота)',
      points: ['Состоит из двух антипараллельных цепей', 'Форма — двойная спираль', 'Основания: аденин (А), тимин (Т), гуанин (Г), цитозин (Ц)', 'Комплементарное спаривание: А=Т, Г≡Ц', 'Хранит наследственную информацию'],
    },
    rna: {
      title: 'РНК (рибонуклеиновая кислота)',
      points: ['Одноцепочечная', 'Содержит рибозу вместо дезоксирибозы', 'Урицил (У) вместо тимина', 'Виды: мРНК, тРНК, рРНК', 'Синтез белков и передача информации'],
    },
    atp: {
      title: 'АТФ (аденозинтрифосфорная кислота)',
      points: ['Главный носитель энергии клетки', 'Состоит из аденина, рибозы и 3 фосфорильных групп', 'Разрыв фосфатной связи отдаёт энергию', 'Синтезируется в митохондриях и хлоропластах'],
    },
    amino: {
      title: 'Аминокислоты',
      points: ['Мономеры белков', 'Состоят из карбоксильной, аминогруппы, радикала и центрального атома углерода', 'Около 20 стандартных аминокислот', 'Соединяются в пептиды', 'Порядок определяет функцию белка'],
    },
    protein: {
      title: 'Белки',
      points: ['Состоят из аминокислот, соединённых пептидными связями', 'Структурные уровни: первичная, вторичная, третичная, четвертичная', 'Функции: структура, ферменты, транспорт, защита, регуляция', 'Синтезируется на рибосомах'],
    },
    lipid: {
      title: 'Липиды',
      points: ['Состоят из жирных кислот и глицерина', 'Не растворимы в воде', 'Функции: строительный материал мембран, запас энергии', 'Фосфолипиды образуют мембранный бислой'],
    },
  }

  return (
    <div>
      <h3 className="font-bold text-aqua">{data[id].title}</h3>
      <ul className="mt-3 space-y-2">
        {data[id].points.map((p, i) => (
          <motion.li
            key={p}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-start gap-2 text-sm text-ink-200"
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua" />
            {p}
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/* ====================== ФОТОСИНТЕЗ ====================== */

export function PhotosynthesisLab() {
  const [light, setLight] = useState(60)
  const [co2, setCO2] = useState(400)
  const [temp, setTemp] = useState(25)
  const production = Math.round(Math.min(100, (light / 100) * 60) * Math.min(1, co2 / 800) * Math.min(1.2, 1 - Math.abs(temp - 25) / 30))

  return (
    <LabFrame title="Лаборатория фотосинтеза">
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div>
          <div className="relative mb-5 aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
            <svg viewBox="0 0 400 200" className="h-full w-full">
              <ellipse cx="200" cy="100" rx="140" ry="60" fill="#14E3C0" opacity="0.12" />
              <ellipse cx="200" cy="100" rx="140" ry="60" fill="none" stroke="#14E3C0" strokeWidth="2" />
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.ellipse
                  key={i}
                  cx={140 + i * 28}
                  cy="100"
                  rx="12"
                  ry="36"
                  fill="#35BFFF"
                  opacity="0.6"
                  animate={{ opacity: [0.4, 0.9, 0.4] }}
                  transition={{ duration: 2.5, delay: i * 0.3, repeat: Infinity }}
                />
              ))}
              <motion.circle cx="200" cy="100" r="6" fill="#FFB45A" animate={{ r: [6, 9, 6], opacity: [0.8, 1, 0.8] }} transition={{ duration: 1.5, repeat: Infinity }} />
            </svg>
            <div className="absolute bottom-2 left-2 rounded bg-ink-950/80 px-2 py-1 text-xs text-ink-300">хлоропласт</div>
          </div>

          <div className="rounded-lg border border-ink-700/60 p-4">
            <h3 className="font-semibold text-ink-100">Световая фаза (на тилакоидах)</h3>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-ink-300">
              <li>Разложение воды на свету (фотолиз)</li>
              <li>Выделение кислорода</li>
              <li>Синтез АТФ и НАДФН</li>
            </ul>
          </div>
          <div className="mt-3 rounded-lg border border-ink-700/60 p-4">
            <h3 className="font-semibold text-ink-100">Тёмная фаза (в строме)</h3>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-ink-300">
              <li>Обратное соединение CO₂ и H₂O в органические вещества</li>
              <li>Использование АТФ и НАДФН из световой фазы</li>
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-ink-700/60 p-4">
            <p className="text-sm font-medium text-ink-200">Реакция фотосинтеза</p>
            <p className="mt-1 font-mono text-sm text-aqua">6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</p>
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-400">Световой поток: {light}%</label>
            <input type="range" min="0" max="100" value={light} onChange={(e) => setLight(Number(e.target.value))} className="w-full accent-aqua" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-400">CO₂: {co2} ppm</label>
            <input type="range" min="100" max="1000" value={co2} onChange={(e) => setCO2(Number(e.target.value))} className="w-full accent-aqua" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-ink-400">Температура: {temp}°C</label>
            <input type="range" min="5" max="45" value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="w-full accent-aqua" />
          </div>
          <div className="rounded-lg border border-aqua/40 bg-aqua/5 p-4">
            <p className="text-xs text-ink-400">Ориентировочная продукция</p>
            <p className="text-2xl font-bold text-aqua">{production}<span className="text-sm">%</span></p>
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

/* ====================== ЭВОЛЮЦИЯ ====================== */

export function EvolutionLab() {
  const [gen, setGen] = useState(0)
  const [alleleF, setAlleleF] = useState(0.5)
  const fitness = (alleleF: number) => 0.5 + alleleF * 1.2

  useEffect(() => {
    if (gen >= 8) return
    const t = setTimeout(() => {
      const next = alleleF * (1 + (Math.random() - 0.35) * 0.15)
      setAlleleF(Math.max(0.05, Math.min(0.98, next)))
      setGen((g) => g + 1)
    }, 1400)
    return () => clearTimeout(t)
  }, [gen, alleleF])

  const restart = () => { setGen(0); setAlleleF(0.5) }

  return (
    <LabFrame title="Лаборатория эволюции — естественный отбор">
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="relative aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
          <svg viewBox="0 0 400 200" className="h-full w-full">
            <rect x="0" y="160" width="400" height="40" fill="#14283B" />
            {Array.from({ length: 14 }).map((_, i) => {
              const x = 20 + i * 27
              const dominant = i < Math.round(alleleF * 14)
              return (
                <motion.rect
                  key={i}
                  x={x}
                  y={dominant ? 100 : 130}
                  width="18"
                  height={dominant ? 60 : 30}
                  rx="6"
                  fill={dominant ? '#14E3C0' : '#35BFFF'}
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 2, delay: i * 0.1, repeat: Infinity }}
                />
              )
            })}
          </svg>
          <div className="absolute bottom-2 left-2 rounded bg-ink-950/80 px-2 py-1 text-xs text-ink-300">
             поколение {gen} · доля аллеля {(alleleF * 100).toFixed(0)}%
          </div>
        </div>
        <div className="space-y-3">
          <div className="rounded-lg border border-ink-700/60 p-4">
            <p className="text-sm font-medium text-ink-200">Где доминантный аллель благоприятен</p>
            <p className="mt-1 text-xs text-ink-400">Фитнесс доминантных = {fitness(alleleF).toFixed(2)}</p>
          </div>
          <button onClick={restart} className="w-full rounded-lg border border-ink-700 py-2 text-sm text-ink-300 hover:text-aqua">
            Новое экспериментальное поколение
          </button>
          <div className="rounded-lg border border-ink-700/60 p-3 text-xs text-ink-400">
            При естественном отборе благоприятные признаки увеличивают долю в популяции. Наследуемость и изменчивость — необходимые условия эволюции.
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

/* ====================== ANATOMY ATLAS (реф. №11) ====================== */

export function AnatomyLab() {
  const [system, setSystem] = useState<'skeleton' | 'muscle' | 'cardio' | 'respiratory' | 'digestive' | 'nervous'>('skeleton')

  return (
    <LabFrame title="Анатомический атлас">
      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <div className="space-y-2">
          {([
            ['skeleton', 'Костная система'],
            ['muscle', 'Мышечная система'],
            ['cardio', 'Сердечно-сосудистая'],
            ['respiratory', 'Дыхательная'],
            ['digestive', 'Пищеварительная'],
            ['nervous', 'НЕРВНАЯ'],
          ] as const).map(([id, name]) => (
            <motion.button
              key={id}
              whileTap={{ scale: 0.96 }}
              onClick={() => setSystem(id)}
              className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ${system === id ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
            >
              {name}
            </motion.button>
          ))}
        </div>
        <div className="relative aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
          <AnatomyVisual id={system} />
        </div>
      </div>
    </LabFrame>
  )
}

function AnatomyVisual({ id }: { id: string }) {
  const body = (
    <g>
      <ellipse cx="200" cy="40" rx="26" ry="30" fill="#0c1a2a" />
      <rect x="190" y="70" width="20" height="80" rx="8" fill="#0c1a2a" />
      <rect x="168" y="78" width="18" height="50" rx="7" fill="#0c1a2a" />
      <rect x="214" y="78" width="18" height="50" rx="7" fill="#0c1a2a" />
      <rect x="186" y="150" width="28" height="50" rx="8" fill="#0c1a2a" />
    </g>
  )
  if (id === 'skeleton') {
    return (
      <svg viewBox="0 0 400 240" className="h-full w-full">
        {body}
        <g stroke="#FFB45A" strokeWidth="4" fill="none">
          <line x1="200" y1="30" x2="200" y2="110" />
          <line x1="178" y1="60" x2="155" y2="80" />
          <line x1="222" y1="60" x2="245" y2="80" />
          <line x1="190" y1="110" x2="180" y2="150" />
          <line x1="210" y1="110" x2="220" y2="150" />
          <line x1="200" y1="150" x2="190" y2="200" />
          <line x1="200" y1="150" x2="210" y2="200" />
        </g>
      </svg>
    )
  }
  if (id === 'muscle') {
    return (
      <svg viewBox="0 0 400 240" className="h-full w-full">
        {body}
        <g fill="#FF647C" opacity="0.8">
          <ellipse cx="200" cy="60" rx="26" ry="26" />
          <ellipse cx="175" cy="90" rx="14" ry="20" />
          <ellipse cx="225" cy="90" rx="14" ry="20" />
          <rect x="194" y="120" width="12" height="40" rx="6" />
        </g>
      </svg>
    )
  }
  if (id === 'cardio') {
    return (
      <svg viewBox="0 0 400 240" className="h-full w-full">
        {body}
        <motion.path
          d="M200 100 C170 80, 150 95, 160 120 C168 140, 180 150, 200 155 C220 150, 232 140, 240 120 C250 95, 230 80, 200 100 Z"
          fill="#FF647C"
          opacity="0.8"
          animate={{ scale: [1, 1.08, 1] }}
          style={{ transformOrigin: '200px 125px' }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      </svg>
    )
  }
  if (id === 'respiratory') {
    return (
      <svg viewBox="0 0 400 240" className="h-full w-full">
        {body}
        <g stroke="#14E3C0" strokeWidth="3" fill="none">
          <line x1="200" y1="40" x2="200" y2="90" />
          <line x1="200" y1="90" x2="180" y2="120" />
          <line x1="200" y1="90" x2="220" y2="120" />
        </g>
        <motion.ellipse cx="170" cy="130" rx="12" ry="30" fill="#35BFFF" opacity="0.5" animate={{ ry: [30, 34, 30] }} transition={{ duration: 2, repeat: Infinity }} />
        <motion.ellipse cx="230" cy="130" rx="12" ry="30" fill="#35BFFF" opacity="0.5" animate={{ ry: [30, 34, 30] }} transition={{ duration: 2, delay: 0.3, repeat: Infinity }} />
      </svg>
    )
  }
  if (id === 'digestive') {
    return (
      <svg viewBox="0 0 400 240" className="h-full w-full">
        {body}
        <g stroke="#FFB45A" strokeWidth="8" fill="none" strokeLinecap="round">
          <path d="M150 100 C 200 100, 240 110, 250 130 C 260 150, 240 170, 200 170 C 160 170, 130 160, 120 140" />
        </g>
        <motion.circle cx="150" cy="100" r="6" fill="#14E3C0" animate={{ x: [0, 130, 0] }} transition={{ duration: 4, repeat: Infinity }} />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 400 240" className="h-full w-full">
      {body}
      <g stroke="#76F5DC" strokeWidth="2" fill="none" opacity="0.8">
        <line x1="200" y1="30" x2="200" y2="200" />
        <line x1="180" y1="80" x2="160" y2="100" />
        <line x1="220" y1="80" x2="240" y2="100" />
        <line x1="200" y1="100" x2="185" y2="130" />
        <line x1="200" y1="100" x2="215" y2="130" />
      </g>
    </svg>
  )
}

/* ====================== ДЫХАТЕЛЬНАЯ ====================== */

export function RespiratoryLab() {
  const [breath, setBreath] = useState<'in' | 'out'>('in')
  const [rate, setRate] = useState(12)
  useEffect(() => {
    const t = setInterval(() => setBreath((b) => (b === 'in' ? 'out' : 'in')), 60000 / rate)
    return () => clearInterval(t)
  }, [rate])

  const lungY = breath === 'in' ? 95 : 115
  return (
    <LabFrame title="Лаборатория дыхания">
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="relative aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
          <svg viewBox="0 0 400 240" className="h-full w-full">
            <line x1="200" y1="30" x2="200" y2="70" stroke="#A3B9CA" strokeWidth="6" />
            <motion.line x1="150" y1="150" x2="250" y2="150" stroke="#FFB45A" strokeWidth="8" animate={{ y: breath === 'in' ? 135 : 165 }} transition={{ duration: 0.6 }} />
            <motion.ellipse cx="170" cy={lungY} rx="18" ry={breath === 'in' ? 38 : 30} fill="#35BFFF" opacity="0.6" animate={{ ry: breath === 'in' ? 38 : 30 }} transition={{ duration: 0.6 }} />
            <motion.ellipse cx="230" cy={lungY} rx="18" ry={breath === 'in' ? 38 : 30} fill="#35BFFF" opacity="0.6" animate={{ ry: breath === 'in' ? 38 : 30 }} transition={{ duration: 0.6 }} />
            <line x1="200" y1="70" x2="170" y2={lungY - 20} stroke="#A3B9CA" strokeWidth="4" />
            <line x1="200" y1="70" x2="230" y2={lungY - 20} stroke="#A3B9CA" strokeWidth="4" />
          </svg>
          <div className="absolute bottom-2 left-2 rounded bg-ink-950/80 px-2 py-1 text-xs text-aqua">
            {breath === 'in' ? 'Вдох — объём грудной клетки растёт, давление падает' : 'Выдох — объём уменьшается, давление растёт'}
          </div>
        </div>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-ink-400">Частота дыхания: {rate}/мин</label>
            <input type="range" min="6" max="30" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-aqua" />
          </div>
          <div className="rounded-lg border border-ink-700/60 p-3 text-xs text-ink-400">
            <p className="font-semibold text-ink-200">Gas exchange</p>
            <p className="mt-1">В альвеолах O₂ поступает в кровь, CO₂ удаляется. Перенос кислорода — гемоглобином эритроцитов.</p>
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

/* ====================== ПИЩЕВАРИТЕЛЬНАЯ ====================== */

export function DigestiveLab() {
  const steps = [
    { name: 'Ротовая полость', enzyme: 'амилаза', substrate: 'сахар', product: 'мальтоза' },
    { name: 'Желудок', enzyme: 'пепсин', substrate: 'белки', product: 'пептиды' },
    { name: 'Тонкая кишка', enzyme: 'панкреатические ферменты', substrate: 'жиры/белки/Углеводы', product: 'жирные кислоты/аминокислоты/глюкоза' },
    { name: 'Толстая кишка', enzyme: 'микрофлора', substrate: 'непереваренные остатки', product: 'витамины' },
  ]
  const [step, setStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    setProgress(0)
    const t = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { clearInterval(t); return 100 }
        return p + 5
      })
    }, 120)
    return () => clearInterval(t)
  }, [step])

  return (
    <LabFrame title="Лаборатория пищеварения">
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div>
          <div className="mb-4 flex flex-wrap gap-2">
            {steps.map((s, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                className={`rounded-lg px-3 py-2 text-sm transition ${i === step ? 'bg-aqua text-ink-950 font-bold' : 'border border-ink-700/60 text-ink-300'}`}
              >
                {s.name}
              </button>
            ))}
          </div>
          <div className="relative h-40 overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
            <svg viewBox="0 0 400 100" className="h-full w-full">
              <path d="M 30 50 C 120 20, 220 30, 370 50" fill="none" stroke="#35BFFF" strokeWidth="6" />
              <motion.circle cx={30 + (progress / 100) * 340} cy="50" r="10" fill="#14E3C0" />
            </svg>
          </div>
        </div>
        <div className="space-y-3">
          <div className="rounded-lg border border-ink-700/60 p-4">
            <h3 className="font-semibold text-aqua">{steps[step].name}</h3>
            <table className="mt-3 w-full text-xs">
              <tbody className="divide-y divide-ink-700/40">
                <tr><td className="py-2 text-ink-400">Фермент</td><td className="py-2 text-ink-100">{steps[step].enzyme}</td></tr>
                <tr><td className="py-2 text-ink-400">Подыход</td><td className="py-2 text-ink-100">{steps[step].substrate}</td></tr>
                <tr><td className="py-2 text-ink-400">Продукт</td><td className="py-2 text-ink-100">{steps[step].product}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

/* ====================== НЕВРНАЯ СИСТЕМА ====================== */

export function NervousLab() {
  const [active, setActive] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!active) return
    setStep(0)
    const t = setInterval(() => setStep((s) => (s + 1) % 4), 900)
    return () => clearInterval(t)
  }, [active])

  return (
    <LabFrame title="Лаборатория нервной системы">
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="relative aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
          <svg viewBox="0 0 400 200" className="h-full w-full">
            <g stroke="#A3B9CA" strokeWidth="2" fill="none">
              <path d="M 80 100 C 130 40, 200 40, 260 80 C 300 100, 330 90, 360 70" />
            </g>
            {/* Возбуждение */}
            {active && (
              <motion.circle
                cx={80 + (step / 4) * 280}
                cy={100 - Math.sin((step / 4) * Math.PI * 2) * 30}
                r="10"
                fill="#14E3C0"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 0.4, repeat: Infinity }}
              />
            )}
            {/* Синапс */}
            <circle cx="290" cy="85" r="8" fill="#35BFFF" />
            {active && <motion.circle cx="310" cy="75" r="5" fill="#FFB45A" animate={{ x: [0, 20, 0] }} transition={{ duration: 0.8, repeat: Infinity }} />}
          </svg>
          <div className="absolute bottom-2 left-2 rounded bg-ink-950/80 px-2 py-1 text-xs text-ink-300">
            {active ? `Импульс: этап ${step + 1}` : 'Нажмите, чтобы пустить нервный импульс'}
          </div>
        </div>
        <div className="space-y-3">
          <button onClick={() => setActive((a) => !a)} className="w-full rounded-lg bg-aqua py-2.5 font-medium text-ink-950 hover:opacity-90">
            {active ? 'Стоп импульса' : 'Пустить импульс'}
          </button>
          <div className="rounded-lg border border-ink-700/60 p-3 text-xs text-ink-400">
            <p className="font-semibold text-ink-200">Рефлекторный круг</p>
            <p className="mt-1">Раздражитель → приёмник → аферентный нейрон → ЦНС → эфферентный нейрон → эффектор</p>
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

/* ====================== НЕФРОН ====================== */

export function NephronLab() {
  const [flow, setFlow] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setFlow((f) => (f + 1) % 100), 150)
    return () => clearInterval(t)
  }, [])

  return (
    <LabFrame title="Лаборатория нефрона">
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="relative aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
          <svg viewBox="0 0 400 200" className="h-full w-full">
            <circle cx="200" cy="60" r="28" fill="none" stroke="#35BFFF" strokeWidth="4" />
            <path d="M 200 90 C 180 120, 220 140, 200 180" fill="none" stroke="#35BFFF" strokeWidth="4" />
            <motion.circle cx="200" cy="60" r="6" fill="#14E3C0" />
            <motion.circle cx={180 + (flow / 100) * 40} cy={120 - Math.sin((flow / 100) * Math.PI * 2) * 20} r="6" fill="#14E3C0" />
          </svg>
        </div>
        <div className="space-y-3">
          <div className="rounded-lg border border-ink-700/60 p-4">
            <p className="text-sm font-medium text-ink-200">Формирование мочи</p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-ink-300">
              <li>Фильтрация в клубочке</li>
              <li>Реабсорбция в каналецках</li>
              <li>Секреция</li>
            </ul>
          </div>
          <div className="rounded-lg border border-ink-700/60 p-3 text-xs text-ink-400">
            Нефрон — структурная и функциональная единица почки. 1 почка содержит около 1 млн нефронов.
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

/* ====================== ЗООЛОГИЯ ====================== */

export function ZoologyLab() {
  const groups = [
    { name: 'Книдарии', features: ['Симметрия радиальная', 'Нет стержня', 'Щупальцы', 'Пример: медуза'] },
    { name: 'плоские', features: ['Симметрия билатеральная', 'Тело плоское', 'Пример: плоский червь'] },
    { name: 'кольчатые черви', features: ['Симметрия билатеральная', 'Разделение на сегменты', 'Пример: дождевой червь'] },
    { name: 'Молюски', features: ['Мягкое тело', 'Радужная оболочка', 'Пример: улитка'] },
    { name: 'Челюстные', features: ['Челюсти', 'Позвоночный столб', 'Пример: акула'] },
    { name: 'Изотомные', features: ['Ствол', 'Четыре ноги', 'Пример: лягушка'] },
  ]
  const [active, setActive] = useState(0)
  return (
    <LabFrame title="Зоологическая лаборатория">
      <div className="grid gap-6 md:grid-cols-[260px_1fr]">
        <div className="space-y-2">
          {groups.map((g, i) => (
            <motion.button
              key={i}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActive(i)}
              className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ${active === i ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
            >
              {g.name}
            </motion.button>
          ))}
        </div>
        <div>
          <div className="relative mb-5 aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
            <ZoologyVisual id={active} />
          </div>
          <h3 className="font-bold text-aqua">{groups[active].name}</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {groups[active].features.map((f) => (
              <div key={f} className="rounded-lg border border-ink-700/60 px-3 py-2 text-sm text-ink-200">{f}</div>
            ))}
          </ul>
        </div>
      </div>
    </LabFrame>
  )
}

function ZoologyVisual({ id }: { id: number }) {
  const render = [
    // медуза
    () => <ellipse cx="200" cy="100" rx="70" ry="40" fill="#35BFFF" opacity="0.4" />,
    // червь
    () => <path d="M 100 100 C 150 70, 200 130, 250 100 C 300 80, 330 110, 350 100" fill="none" stroke="#14E3C0" strokeWidth="6" />,
    // кольчатый
    () => <g>{Array.from({ length: 8 }).map((_, i) => <ellipse key={i} cx={100 + i * 30} cy="100" rx="14" ry="20" fill="#14E3C0" opacity="0.6" />)}</g>,
    // улитка
    () => <><path d="M 120 120 C 160 60, 250 60, 280 120" fill="none" stroke="#FFB45A" strokeWidth="6" /><circle cx="280" cy="120" r="10" fill="#FFB45A" /></>,
    // акула
    () => <><path d="M 100 100 C 180 60, 300 80, 350 100 C 320 130, 180 140, 100 100 Z" fill="#35BFFF" opacity="0.6" /><path d="M 180 60 L 210 50" stroke="#35BFFF" strokeWidth="4" /></>,
    // лягушка
    () => <><ellipse cx="200" cy="100" rx="60" ry="30" fill="#14E3C0" opacity="0.6" /><circle cx="160" cy="80" r="10" fill="#14E3C0" /><circle cx="240" cy="80" r="10" fill="#14E3C0" /><path d="M 150 130 L 140 150 M 250 130 L 260 150" stroke="#14E3C0" strokeWidth="6" /></>,
  ]
  return <svg viewBox="0 0 400 200" className="h-full w-full">{render[id]()}</svg>
}

/* ====================== ЦИКЛЫ РАСТЕНИЙ (реф. №14) ====================== */

export function PlantCyclesLab() {
  const plants = ['Водоросли', 'Мхи', 'Папоротники', 'Гнездосеменные', 'Покрытосеменные']
  const [active, setActive] = useState(4)
  return (
    <LabFrame title="Жизненные циклы растений">
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div className="space-y-2">
          {plants.map((p, i) => (
            <motion.button
              key={p}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActive(i)}
              className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ${active === i ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
            >
              {p}
            </motion.button>
          ))}
        </div>
        <div>
          <div className="relative mb-5 aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
            <PlantCycleVisual id={active} />
          </div>
          <p className="text-sm text-ink-300">
            {active < 2
              ? 'У низших растений гаметофит доминирует, спорофит зависит от него.'
              : active < 4
                ? 'Споровозиная стадия доминирует, гаметофиты reducir-size.'
                : 'У покрытосеменных — двойное оплодотворение: одно даёт зиготу, второе — эндосперм.'}
          </p>
        </div>
      </div>
    </LabFrame>
  )
}

function PlantCycleVisual({ id }: { id: number }) {
  return (
    <svg viewBox="0 0 400 200" className="h-full w-full">
      <defs>
        <marker id="pc-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#35BFFF" />
        </marker>
      </defs>
      <circle cx="100" cy="100" r="26" fill="#FFB45A" opacity="0.8" />
      <motion.line x1="126" y1="100" x2="200" y2="100" stroke="#35BFFF" strokeWidth="2" markerEnd="url(#pc-arrow)" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }} />
      <rect x="200" y="85" width="40" height="30" rx="6" fill="#14E3C0" opacity="0.7" />
      <motion.line x1="240" y1="100" x2="320" y2="100" stroke="#35BFFF" strokeWidth="2" markerEnd="url(#pc-arrow)" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, delay: 0.4, repeat: Infinity }} />
      <circle cx="320" cy="100" r="26" fill="#FF647C" opacity="0.8" />
      <text x="200" y="40" textAnchor="middle" fill="#A3B9CA" fontSize="12">спора</text>
      <text x="220" y="160" textAnchor="middle" fill="#A3B9CA" fontSize="12">спорофит (2n)</text>
      <text x="320" y="160" textAnchor="middle" fill="#A3B9CA" fontSize="12">гаметофит (n)</text>
    </svg>
  )
}

/* ====================== АТП / ЭНЕРГЕТИЧЕСКИЙ ОБМЕН ====================== */

export function EnergyLab() {
  const [stage, setStage] = useState<'glycolysis' | 'krebs' | 'etc'>('glycolysis')
  const stages = {
    glycolysis: { title: 'Гликолиз', place: 'Цитоплазма', substrates: 'Глюкоза', products: '2 пирувата, 2 АТФ, 2 НАДН', yield: '2 АТФ' },
    krebs: { title: 'Крёссов цикл', place: 'Матрикс митохондрий', substrates: 'Ацетил-КоА', products: 'CO₂, НАДН, ФАДН₂, 1 АТФ', yield: '2 АТФ (по глюкозе)' },
    etc: { title: 'Электрон-транспортная цепь', place: 'Внутренняя мембрана митохондрий', substrates: 'НАДН, ФАДН₂, O₂', products: 'H₂O, ~28 АТФ', yield: '~28 АТФ' },
  }
  return (
    <LabFrame title="Энергетический обмен">
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div className="space-y-2">
          {([['glycolysis', 'Гликолиз'], ['krebs', 'Крёссов цикл'], ['etc', 'Цепь переноса электронов']] as const).map(([id, name]) => (
            <motion.button
              key={id}
              whileTap={{ scale: 0.96 }}
              onClick={() => setStage(id)}
              className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ${stage === id ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
            >
              {name}
            </motion.button>
          ))}
        </div>
        <div className="space-y-3">
          <h3 className="font-bold text-aqua">{stages[stage].title}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoCell title="Место" text={stages[stage].place} color="bg-aqua/20 text-aqua" delay={0} />
            <InfoCell title="Исходные вещества" text={stages[stage].substrates} color="bg-sky-400/20 text-sky-300" delay={0.1} />
            <InfoCell title="Продукты" text={stages[stage].products} color="bg-warn/20 text-warn" delay={0.2} />
            <InfoCell title="Выработка" text={stages[stage].yield} color="bg-err/20 text-err" delay={0.3} />
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

/* ====================== СИНТЕЗ БЕЛКА ====================== */

export function ProteinSynthesisLab() {
  const [phase, setPhase] = useState<'dna' | 'transcription' | 'translation'>('dna')
  const dna = 'ATGCGT'
  const mrna = 'AUGCGU'
  const codons = ['AUG', 'GCU', 'UCA', 'UAA']
  return (
    <LabFrame title="Синтез белка">
      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div className="space-y-2">
          {([['dna', 'Репликация ДНК'], ['transcription', 'Транскрипция'], ['translation', 'Трансляция']] as const).map(([id, name]) => (
            <motion.button
              key={id}
              whileTap={{ scale: 0.96 }}
              onClick={() => setPhase(id)}
              className={`w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ${phase === id ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
            >
              {name}
            </motion.button>
          ))}
        </div>
        <div>
          <div className="relative mb-5 aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
            <svg viewBox="0 0 400 200" className="h-full w-full">
              {phase === 'dna' && (
                <g>
                  <motion.line x1="60" y1="100" x2="340" y2="100" stroke="#14E3C0" strokeWidth="4" />
                  <motion.line x1="60" y1="100" x2="340" y2="100" stroke="#35BFFF" strokeWidth="4" animate={{ x: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }} />
                </g>
              )}
              {phase === 'transcription' && (
                <g>
                  <line x1="60" y1="100" x2="340" y2="100" stroke="#14E3C0" strokeWidth="4" />
                  <motion.line x1="60" y1="130" x2="340" y2="130" stroke="#35BFFF" strokeWidth="3" animate={{ x: [0, 20, 0] }} transition={{ duration: 2, repeat: Infinity }} />
                </g>
              )}
              {phase === 'translation' && (
                <g>
                  <line x1="60" y1="110" x2="340" y2="110" stroke="#35BFFF" strokeWidth="3" />
                  <rect x="180" y="130" width="40" height="20" rx="4" fill="#FFB45A" />
                  <motion.circle cx={80 + (phase === 'translation' ? 120 : 0)} cy="130" r="8" fill="#14E3C0" animate={{ x: [0, 160, 0] }} transition={{ duration: 3, repeat: Infinity }} />
                </g>
              )}
              <text x="200" y="190" textAnchor="middle" fill="#A3B9CA" fontSize="12">
                {phase === 'dna' ? 'ДНК → 2 новые молекулы ДНК' : phase === 'transcription' ? 'ДНК → мРНК' : 'мРНК → полипептид на рибосомах'}
              </text>
            </svg>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <InfoCell title="Кодировка" text={`ДНК: ${dna}`} color="bg-aqua/20 text-aqua" delay={0} />
            <InfoCell title="мРНК" text={`${mrna}`} color="bg-sky-400/20 text-sky-300" delay={0.1} />
            <InfoCell title="Кодоны" text={codons.join(', ')} color="bg-warn/20 text-warn" delay={0.2} />
            <InfoCell title="Направление" text="5′ → 3′" color="bg-err/20 text-err" delay={0.3} />
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

export { InfoCell }
