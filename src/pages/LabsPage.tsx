const Nature=lazy(()=>import('../lab/Nature'))
const Scope=lazy(()=>import('../lab/Scope'))
const Processes=lazy(()=>import('../lab/Processes'))
const Anatomy=lazy(()=>import('../lab/Anatomy'))
import {lazy,Suspense} from 'react'
import Guard from '../lab/Guard'
const Cells=lazy(()=>import('../lab/Cells'))
import { Link, useSearchParams } from 'react-router-dom'
import {registry} from '../lab/registry'
import '../lab/lab.css'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Page, Card } from '../components/Layout'
import { useStore } from '../core/store'
import { FlaskConical, Microscope, Dna, Leaf, HeartPulse, Globe2, Layers, Sparkles, Atom, Activity, FlaskRound, Brain, Droplets, Waves, TreePine, PawPrint } from 'lucide-react'

type LabId = 'hall' | 'microscope' | 'cell3d' | 'division' | 'genetics' | 'botany' | 'cardiac' | 'ecology'
  | 'organelle' | 'molecular' | 'photosynthesis' | 'evolution' | 'anatomy'
  | 'respiratory' | 'digestive' | 'nervous' | 'nephron' | 'zoology' | 'plantcycles' | 'energy' | 'protein'

const LABS: Record<Exclude<LabId, 'hall'>, { title: string; desc: string; icon: typeof FlaskConical }> = {
  microscope: { title: 'Виртуальный микроскоп', desc: 'Исследуйте препараты клетки растения и животного под увеличением', icon: Microscope },
  cell3d: { title: 'Интерактивная 3D-клетка', desc: 'Разучите строение эукариотической клетки в объёмной модели', icon: Layers },
  division: { title: 'Симулятор деления клетки', desc: 'Проследите за этапами митоза и мейоза', icon: Dna },
  genetics: { title: 'Генетическая лаборатория', desc: 'Постройте скрещивание и проследите наследование признаков', icon: Dna },
  botany: { title: 'Ботаническая лаборатория', desc: 'Изучите жизненный цикл растения и его структуру', icon: Leaf },
  cardiac: { title: 'Лаборатория физиологии сердца', desc: 'Освойте цикл сердечного сокращения и кровоток', icon: HeartPulse },
  ecology: { title: 'Экологическая лаборатория', desc: 'Соберите трофическую цепь и изучите круговорот веществ', icon: Globe2 },
  organelle: { title: 'Лаборатория органелл', desc: 'Изучите строение митохондрий, ядра, хлоропластов и др.', icon: Atom },
  molecular: { title: 'Молекулярная лаборатория', desc: 'ДНК, РНК, АТФ, белки и липиды — строение и функции', icon: Atom },
  photosynthesis: { title: 'Лаборатория фотосинтеза', desc: 'Световая и тёмная фаза с симуляцией факторов', icon: Leaf },
  evolution: { title: 'Лаборатория эволюции', desc: 'Симулятор естественного отбора и частот аллелей', icon: Activity },
  anatomy: { title: 'Анатомический атлас', desc: 'Системы органов человека в интерактивной 3D-визуализации', icon: Brain },
  respiratory: { title: 'Лаборатория дыхания', desc: 'Вдох/выдох, альвеолы и газообмен', icon: Waves },
  digestive: { title: 'Лаборатория пищеварения', desc: 'Путь пищи и ферменты желудочно-кишечного тракта', icon: Droplets },
  nervous: { title: 'Лаборатория нервной системы', desc: 'Нервный импульс, синапс и рефлекторная дуга', icon: Brain },
  nephron: { title: 'Лаборатория нефрона', desc: 'Формирование мочи в структурной единице почки', icon: Droplets },
  zoology: { title: 'Зоологическая лаборатория', desc: 'Классификация животных: строение и признаки', icon: PawPrint },
  plantcycles: { title: 'Жизненные циклы растений', desc: 'Чередование поколений у водорослей, мхов, папоротников', icon: TreePine },
  energy: { title: 'Энергетический обмен', desc: 'Гликолиз, цикл Кребса и цепь переноса электронов', icon: FlaskRound },
  protein: { title: 'Синтез белка', desc: 'Репликация, транскрипция и трансляция', icon: Atom },
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.012, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
}

export function LabsPage() {
  const [params, change] = useSearchParams()
  const raw = params.get('lab') || ''
  const lab:LabId = Object.prototype.hasOwnProperty.call(LABS,raw) ? raw as LabId : 'hall'
  const [passed, pass] = useState<string[]>(()=>{try{const a=JSON.parse(localStorage.getItem('bioverse:passed')||'[]');return Array.isArray(a)?a:[]}catch{return []}})
  const setLab = (id:LabId) => change(id==='hall'?{}:{lab:id})
  useEffect(()=>{ window.scrollTo(0,0) },[lab])
  const { labVisits, visitLab } = useStore()

  const open = (id: Exclude<LabId, 'hall'>) => {
    visitLab()
    setLab(id)
  }

  return (
    <Page>
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold">
            <motion.span
              animate={{ rotate: [0, 14, -8, 0], boxShadow: ['0 0 0 rgba(20,227,192,0)', '0 0 24px rgba(20,227,192,0.5)', '0 0 0 rgba(20,227,192,0)'] }}
              transition={{ duration: 3.5, repeat: 0, ease: 'easeInOut' }}
              className="inline-block text-aqua"
            >
              <FlaskConical size={26} />
            </motion.span>
            Виртуальные лаборатории
          </h1>
          <p className="mt-1 text-sm text-ink-300">
            {labVisits > 0 && `Посещено лабораторий: ${labVisits}. `}
            Пройдено {passed.length} из 20. Отметка появится после самопроверки.
          </p>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {lab === 'hall' ? (
          <motion.div
            key="hall"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="mt-8 grid gap-4 md:grid-cols-2"
          >
            {(Object.entries(LABS) as [Exclude<LabId, 'hall'>, typeof LABS.microscope][]).map(([id, l], i) => (
              <motion.a
                href={`#/labs?lab=${id}`} data-lab={id}
                key={id}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                animate="show"
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                onClick={e => { if(!e.ctrlKey && !e.metaKey){e.preventDefault();open(id)} }}
                className="group relative overflow-hidden rounded-xl border border-ink-700/60 bg-ink-800/60 p-5 text-left transition hover:border-aqua/70"
              >
                <span className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-aqua/5 blur-2xl transition group-hover:bg-aqua/10" />
                <motion.span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink-700/70 text-aqua"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 2.8, repeat: 0, delay: i * 0.3, ease: 'easeInOut' }}
                >
                  <l.icon size={20} />
                </motion.span>
                <div className="relative">
                  <h3 className="font-semibold group-hover:text-aqua">{l.title}</h3>
                  <p className="mt-1 text-sm text-ink-300">{registry[id].goal}</p><small className="text-aqua">{passed.includes(id)?"✓ Пройдено":"Открыть опыт"}</small>
                </div>
                <motion.span
                  className="absolute right-5 top-5 text-ink-500 transition group-hover:text-aqua"
                  animate={{ x: [0, 6, 0] }}
                  transition={{ duration: 1.6, repeat: 0, delay: i * 0.2 }}
                >
                  →
                </motion.span>
              </motion.a>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key={lab}
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -24, filter: 'blur(4px)' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6"
          >
            <button
              onClick={() => setLab('hall')}
              className="mb-6 inline-flex items-center gap-2 rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 hover:text-aqua"
            >
              ← Назад к лабораториям
            </button>
            <h2 className="text-2xl font-bold">{LABS[lab].title}</h2>
            <p className="my-3 text-ink-300">{registry[lab].goal}</p>
            <div className="lab-head"><Link to={`/textbook?topic=${registry[lab].topic}`}>Открыть конспект ↗</Link>
            <a href={registry[lab].ref} target="_blank" rel="noreferrer">Учебный источник ↗</a></div>
            <div className="lab-space mt-6" data-scene={lab}>
             <Guard key={lab} hint={explanations[registry[lab].i]}>
             <Suspense fallback={<p role="status">Открываем опыт…</p>}>
              {['cell3d','molecular','organelle','division'].includes(lab)&&<Cells key={lab+params.get('object')} id={lab} initial={Number(params.get('object'))||0}/>}
              {['anatomy','nervous','nephron','respiratory','digestive','cardiac'].includes(lab)&&<Anatomy key={lab} id={lab}/>}
              {lab === 'microscope' && <><Scope/><details className="mt-4"><summary className="cursor-pointer p-3 text-aqua">Учебные реконструкции · лист элодеи и эпителий щеки</summary><MicroscopeLab/></details></>}
              {lab === 'division' && <DivisionLab />}
              {['energy','photosynthesis','protein'].includes(lab)&&<Processes id={lab} key={lab}/>}
              {['genetics','botany','ecology','evolution','zoology','plantcycles'].includes(lab)&&<Nature id={lab} key={lab}/>}
             </Suspense></Guard>
            </div>
            <CheckLab id={lab} done={()=>{const next=Array.from(new Set([...passed,lab]));pass(next);try{localStorage.setItem('bioverse:passed',JSON.stringify(next))}catch{}}}/>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
        className="mt-8"
      >
        <Card className="p-5">
          <h3 className="flex items-center gap-2 font-bold">
            <Sparkles size={16} className="text-aqua" /> О лабораториях
          </h3>
          <p className="mt-2 text-sm text-ink-300">
            Все модели взаимодействуют в браузере — без внешнего API и без регистрации. Данные сохраняются локально.
          </p>
        </Card>
      </motion.div>
    </Page>
  )
}

export function LabFrame({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden rounded-xl border border-ink-700/60 bg-ink-800/50 p-6 shadow-[0_0_30px_rgba(20,227,192,0.05)]"
    >
      <h3 className="mb-5 flex items-center gap-2 font-bold">
        <motion.span
          animate={{ rotate: [0, 10, -6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <FlaskConical size={18} className="text-aqua" />
        </motion.span>
        {title}
      </h3>
      {children}
    </motion.div>
  )
}

function MicroscopeLab() {
  const [objective, setObjective] = useState(10)
  const [object, setObject] = useState<'plant' | 'animal'>('plant')
  const [focus, setFocus] = useState(0)
  const [light, setLight] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [x, setX] = useState(0)
  const [y, setY] = useState(0)
  const plant = object === 'plant'
  const reset = () => {
    setX(0); setY(0); setFocus(0); setLight(100); setContrast(100); setObjective(10)
  }
  const scale = objective / 10
  const slider = (label: string, value: number, set: (n: number) => void, min: number, max: number) => (
    <label className="block text-sm text-ink-200">
      {label} · {value}
      <input className="block w-full accent-aqua" type="range" min={min} max={max}
        value={value} onChange={e => set(Number(e.target.value))} />
    </label>
  )
  return (
    <div className="space-y-6">
      <LabFrame title="Управление микроскопом">
        <div className="grid gap-6 md:grid-cols-[1fr_280px]">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap gap-2">
              {(['plant', 'animal'] as const).map(kind => (
                <button key={kind} aria-pressed={kind === object} onClick={() => { setObject(kind); reset() }}
                  className={`rounded-lg border px-3 py-2 text-sm ${kind === object ? 'border-aqua text-aqua' : 'border-ink-700 text-ink-300'}`}>
                  {kind === 'plant' ? 'Лист элодеи' : 'Эпителий щеки'}
                </button>
              ))}
            </div>
            <div className="overflow-hidden rounded-xl bg-ink-950">
              <svg role="img" aria-label={plant ? 'Ряды клеток листа с зелёными хлоропластами' : 'Отдельные клетки эпителия с окрашенными ядрами'}
                className="block w-full" viewBox={`${x - 180 / scale} ${y - 120 / scale} ${360 / scale} ${240 / scale}`}
                style={{ filter: `brightness(${light}%) contrast(${contrast}%) blur(${Math.abs(focus) / 8}px)` }}>
                <defs>
                  <pattern id="bio-leaf" patternUnits="userSpaceOnUse" x="-39" y="-19" width="160" height="80">
                    {[0, 1].map(row => [-1, 0, 1].map(col => (
                      <g key={row + ':' + col} transform={`translate(${80 * col + 24 * row} ${40 * row})`}>
                        <rect width="80" height="40" rx="3" fill="#a9d4a1" stroke="#427547" strokeWidth="1.5" />
                        <rect x="6" y="6" width="68" height="28" rx="8" fill="#ddedbf" />
                        {Array.from({ length: 22 }, (_, i) => {
                          const cx = i < 18 ? 7 + (i % 9) * 8 : i < 20 ? 4 : 76
                          const cy = i < 18 ? i < 9 ? 4 : 36 : i % 2 ? 26 : 14
                          return <ellipse key={i} cx={cx} cy={cy} rx="3.2" ry="1.9" fill={i % 3 ? '#458a30' : '#619932'}
                            transform={`rotate(${i < 18 ? 21 * Math.sin(i + row + col) : 80} ${cx} ${cy})`} />
                        })}
                      </g>
                    )))}
                  </pattern>
                  <pattern id="bio-cheek" patternUnits="userSpaceOnUse" x="-35" y="-35" width="150" height="135">
                    {[[35,35,4],[109,33,54],[60,99,-38],[121,100,20]].map(([cx,cy,angle]) => (
                      <g key={cx} transform={`translate(${cx} ${cy}) rotate(${angle})`}>
                        <path d="M-29 2 Q-28 -21 -13 -24 L12 -21 Q30 -15 28 4 L20 21 Q2 28 -18 21Z"
                          fill="#80a1d6" fillOpacity=".47" stroke="#677aba" strokeWidth=".8" />
                        <ellipse rx="7" ry="5" fill="#504689" />
                        <circle cx="2" cy="-1" r="1.6" fill="#302855" />
                      </g>
                    ))}
                  </pattern>
                </defs>
                <rect x="-700" y="-500" width="1400" height="1000" fill="#e1edf4" />
                <rect x="-700" y="-500" width="1400" height="1000" fill={plant ? 'url(#bio-leaf)' : 'url(#bio-cheek)'} />
              </svg>
            </div>
            <p className="text-sm text-ink-300">Учебная реконструкция · масштаб условный</p>
            <p className="text-sm text-ink-200">{plant
              ? 'Найди границу между клетками. При большем увеличении рассмотри зелёные хлоропласты у стенки. Центральную часть занимает вакуоль.'
              : 'На окрашенном препарате найди тёмное ядро и светлую цитоплазму. Сравни контуры клеток с клетками листа.'}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {slider('По горизонтали', x, setX, -120, 120)}
              {slider('По вертикали', y, setY, -90, 90)}
            </div>
          </div>
          <div className="space-y-4">
            <p aria-live="polite" className="text-sm text-ink-200">Окуляр 10× · объектив {objective}×<br/><strong className="text-xl text-aqua">Увеличение {objective * 10}×</strong></p>
            <div className="grid grid-cols-4 gap-1">
              {[4, 10, 40, 100].map(n => (
                <button key={n} aria-pressed={objective === n} onClick={() => setObjective(n)}
                  className={`rounded-lg border py-2 text-sm ${objective === n ? 'border-aqua text-aqua' : 'border-ink-700 text-ink-300'}`}>{n}×</button>
              ))}
            </div>
            {slider('Фокус', focus, setFocus, -40, 40)}
            {slider('Освещение, %', light, setLight, 30, 160)}
            {slider('Контраст, %', contrast, setContrast, 40, 180)}
            <button className="rounded-lg border border-ink-700 px-3 py-2 text-sm text-aqua" onClick={reset}>Сбросить настройки</button>
          </div>
        </div>
      </LabFrame>
      <LabFrame title="Что видно под микроскопом">
        <div className="grid gap-3 sm:grid-cols-3">
          {object === 'plant' ? (
            <>
              <InfoCell title="Клеточная стенка" text="Оболочка, содержащая целлюлозу, придаёт клетке форму" color="bg-aqua/20 text-aqua" delay={0} />
              <InfoCell title="Хлоропласт" text="Органелла фотосинтеза, содержит зелёный хлорофилл" color="bg-sky-400/20 text-sky-300" delay={0.1} />
              <InfoCell title="Центральная вакуоль" text="Содержит клеточный сок и поддерживает тургор" color="bg-warn/20 text-warn" delay={0.2} />
            </>
          ) : (
            <>
              <InfoCell title="Ядро" text="Центр управления клеткой, содержит ДНК" color="bg-aqua/20 text-aqua" delay={0} />
              <InfoCell title="Цитоплазма" text="Светлая область между ядром и клеточной мембраной" color="bg-sky-400/20 text-sky-300" delay={0.1} />
              <InfoCell title="Контур клетки" text="Клетка ограничена мембраной, клеточной стенки нет" color="bg-warn/20 text-warn" delay={0.2} />
            </>
          )}
        </div>
      </LabFrame>
    </div>
  )
}

export function InfoCell({ title, text, color, delay }: { title: string; text: string; color: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.4 }}
      className={`rounded-lg border border-ink-700/60 p-3 ${color}`}
    >
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-xs text-ink-300">{text}</p>
    </motion.div>
  )
}

function DivisionLab() {
  const [meiosis, setMeiosis] = useState(false)
  const [phase, setPhase] = useState(0)
  const [play, setPlay] = useState(false)
  const stages = [
    ['Интерфаза · G₁', '2n2c', 'До репликации каждая хромосома содержит одну молекулу ДНК.'],
    ['Интерфаза · G₂', '2n4c', 'В прошедшей S-фазе ДНК удвоилась. Число хромосом осталось прежним.'],
    ...(meiosis ? [
      ['Профаза I', '2n4c', 'Гомологи сближаются и образуют бивалент. Возможен кроссинговер, который на схеме опущен.'],
      ['Метафаза I', '2n4c', 'Бивалент располагается на экваторе. Каждый гомолог связан со своим полюсом.'],
      ['Анафаза I', '2n4c', 'Расходятся гомологи. Сестринские хроматиды остаются вместе. У каждого полюса n2c.'],
      ['Телофаза I и цитокинез', 'n2c', 'Получились две гаплоидные клетки. Перед вторым делением ДНК не удваивается.'],
      ['Профаза II', 'n2c', 'В каждой клетке формируется новое веретено деления.'],
      ['Метафаза II', 'n2c', 'Хромосомы располагаются поодиночке на экваторе каждой клетки.'],
      ['Анафаза II', '2n2c', 'Сестринские хроматиды становятся самостоятельными хромосомами. У каждого полюса nc.'],
      ['Телофаза II и цитокинез', 'nc', 'После двух делений образовались четыре гаплоидные клетки.']
    ] : [
      ['Профаза', '2n4c', 'Хромосомы уплотняются. Каждый гомолог состоит из двух сестринских хроматид.'],
      ['Метафаза', '2n4c', 'Хромосомы выстраиваются поодиночке на экваторе клетки.'],
      ['Анафаза', '4n4c', 'Сестринские хроматиды становятся самостоятельными хромосомами. У каждого полюса 2n2c.'],
      ['Телофаза и цитокинез', '2n2c', 'После разделения цитоплазмы у каждой дочерней клетки исходный набор хромосом.']
    ])
  ]
  const last = stages.length - 1
  const [name, formula, explanation] = stages[phase]
  const count = phase === 9 ? 4 : phase >= 5 ? 2 : 1
  const separating = phase === 4 || phase === 8
  const aligned = phase === 3 || phase === 7
  const paired = meiosis && phase >= 2 && phase <= 4
  const duplicated = phase > 0 && (phase < 4 || (meiosis && phase < 8))
  const jump = (index: number) => { setPlay(false); setPhase(index) }
  useEffect(() => {
    if (!play) return
    if (phase === last) { setPlay(false); return }
    const timer = setTimeout(() => setPhase(phase + 1), 4000)
    return () => clearTimeout(timer)
  }, [phase, play, last])

  const button = 'rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-200 disabled:opacity-40'
  return (
    <LabFrame title="Деление клетки">
      <div className="mb-4 flex gap-2">
        {['Митоз', 'Мейоз'].map((label, i) =>
          <button key={label} aria-pressed={meiosis === Boolean(i)} className={button + (meiosis === Boolean(i) ? ' bg-aqua/20' : '')}
            onClick={() => { jump(0); setMeiosis(Boolean(i)) }}>{label}</button>)}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <svg viewBox="0 0 320 280" className="w-full rounded-xl bg-ink-950" role="img" aria-label={name + ', клеток на схеме ' + count}>
            {Array.from({length: count}, (_, cell) => {
              const colors = ['#14e3c0', '#ffb45a']
              const ids = meiosis && phase >= 5 ? [cell % 2] : [0, 1]
              const cx = count === 1 ? 160 : cell % 2 ? 237 : 83
              const cy = count < 4 ? 140 : cell < 2 ? 73 : 207
              return <g key={cell} transform={`translate(${cx} ${cy}) scale(${count === 1 ? 1 : 0.55})`}>
                <circle r="113" fill="#10283b" stroke="#35bfff" strokeWidth="2" />
                {(phase < 2 || phase === 5 || phase === last) && <circle r="76" fill="#061724" stroke="#386581" />}
                {aligned && <path d="M0 -96V96" stroke="#8faec8" strokeDasharray="4 6" />}
                {(aligned || separating) && [-95,95].map(x => <circle key={x} cx={x} r="5" fill="#abdaff" />)}
                {ids.flatMap(id => (separating && !paired ? [-1,1] : [0]).map(side => {
                  const dir = id ? 1 : -1
                  const x = paired ? dir * (separating ? 59 : 16) : separating ? 59 * side : aligned ? 0 : ids.length === 1 ? 0 : dir * 31
                  const y = paired || ids.length === 1 ? 0 : dir * 27
                  return <g key={id + ':' + side}>
                    {(aligned || separating) && (paired ? [dir] : separating ? [side] : [-1,1]).map(p =>
                      <line key={p} x1={95*p} y1="0" x2={x} y2={y} stroke="#7cadce" strokeWidth="2" />)}
                    <motion.g initial={false} animate={{ x, y }} transition={{duration:0.45}}>
                      <path d={phase < 2 ? 'M-5 -21Q9 -13 -3 0T3 21' : 'M-10 -19L10 19'} stroke={colors[id]} strokeWidth="8" strokeLinecap="round" fill="none" />
                      {duplicated && <path d={phase === 1 ? 'M8 -21Q22 -13 10 0T16 21' : 'M10 -19L-10 19'} stroke={colors[id]} strokeWidth="8" strokeLinecap="round" fill="none" />}
                      {phase >= 2 && <circle r="3" fill="white" />}
                    </motion.g>
                  </g>
                }))}
              </g>
            })}
          </svg>
          <p className="mt-2 text-xs text-ink-300">Условная схема · 2n = 2. Цвета обозначают два гомолога. Белая точка обозначает центромеру.</p>
        </div>
        <div className="space-y-4">
          <select className="w-full rounded-lg bg-ink-950 p-3 text-ink-200" aria-label="Стадия деления" value={phase} onChange={e => jump(Number(e.target.value))}>
            {stages.map(([label], i) => <option key={label} value={i}>{i+1}. {label}</option>)}
          </select>
          <div aria-live="polite">
            <strong className="text-xl text-aqua">{formula}</strong> <span className="text-sm text-ink-300">в одной клетке</span>
            <p className="mt-2 text-sm text-ink-200">{explanation}</p>
          </div>
          <p className="text-xs text-ink-300">n — число хромосом в гаплоидном наборе, c — количество ДНК в таком наборе до репликации. Для телофазы показан итог цитокинеза.</p>
          <div className="flex flex-wrap gap-2">
            <button className={button} disabled={!phase} onClick={() => jump(phase-1)}>Назад</button>
            <button className={button} onClick={() => { if (phase === last) setPhase(0); setPlay(!play) }}>{play ? 'Пауза' : phase === last ? 'Повторить' : 'Запустить'}</button>
            <button className={button} disabled={phase === last} onClick={() => jump(phase+1)}>Дальше</button>
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

function CheckLab({id,done}:{id:string;done:()=>void}){
 const {q,answer,other,i}=registry[id]
 const [choice,set]=useState('')
 return <section className="lab-space mt-6 rounded-xl border border-ink-700 p-4" data-check={id}>
 <h3 className="text-aqua">Самопроверка</h3><p className="my-3">{q}</p>
 <div className="lab-tabs">{(i%2?[answer,other]:[other,answer]).map(a=><button key={a} aria-pressed={a===choice} onClick={()=>{set(a);if(a===answer)done()}}>{a}</button>)}</div>
 {choice&&<p role="status" className="mt-3">{choice===answer?'Верно. Опыт пройден.':'Попробуй ещё раз.'} {explanations[i]}</p>}</section>
}
const explanations=[
 'При большем увеличении в кадре помещается меньшая часть препарата.',
 'Внутри клетки тонопласт отделяет вакуоль, снаружи мембраны лежит стенка из целлюлозы.',
 'Центромеры не разделяются до второго деления мейоза.',
 'Каждый родитель передаёт a с вероятностью ½. Умножаем независимые вероятности.',
 'Сосуды ксилемы проводят воду и соли, ситовидные трубки флоэмы — органические вещества.',
 'Сокращение левого желудочка направляет кровь в большой круг через аортальный клапан.',
 'Потребитель получает энергию с органическими веществами пищи.',
 'Складки увеличивают площадь для белков дыхательной цепи.',
 'Гуанин образует с цитозином три водородные связи.',
 'При фотолизе воды выделяется кислород и восполняется потеря электронов фотосистемой II.',
 'Носители наследуемых вариантов оставляют разное число потомков.',
 'Основная часть печени находится в правом подреберье. На виде спереди это слева для зрителя.',
 'Сокращение уплощает купол диафрагмы, объём грудной полости растёт.',
 'Мелкие капли обеспечивают большую поверхность для работы липазы.',
 'Медиатор диффундирует и связывается с рецепторами мышечной мембраны.',
 'Полезные вещества возвращаются из фильтрата в капилляры. Обратный процесс называется секрецией.',
 'У паука восемь ходильных ног, у взрослого насекомого шесть.',
 'Зелёное растение мха гаплоидно. Коробочка на ножке относится к спорофиту.',
 'Митохондрия для гликолиза не нужна. В матриксе идёт цикл Кребса.',
 'Стоп-кодон узнаёт фактор терминации. Аминокислота ему не соответствует.'
]
