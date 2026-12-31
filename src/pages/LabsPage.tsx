import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Page, Card } from '../components/Layout'
import { useStore } from '../core/store'
import { FlaskConical, Microscope, Dna, Leaf, HeartPulse, Globe2, Layers, Sparkles, Atom, Activity, FlaskRound, Brain, Droplets, Waves, TreePine, PawPrint } from 'lucide-react'
import { Cell3D } from '../components/Cell3D'
import {
  OrganelleLab,
  MolecularLab,
  PhotosynthesisLab,
  EvolutionLab,
  AnatomyLab,
  RespiratoryLab,
  DigestiveLab,
  NervousLab,
  NephronLab,
  ZoologyLab,
  PlantCyclesLab,
  EnergyLab,
  ProteinSynthesisLab,
} from '../components/LabModules'

type LabId = 'hall' | 'microscope' | 'cell3d' | 'division' | 'genetics' | 'botany' | 'cardiac' | 'ecology'
  | 'organelle' | 'molecular' | 'photosynthesis' | 'evolution' | 'anatomy'
  | 'respiratory' | 'digestive' | 'nervous' | 'nephron' | 'zoology' | 'plantcycles' | 'energy' | 'protein'

const LABS: Record<Exclude<LabId, 'hall'>, { title: string; desc: string; icon: typeof FlaskConical }> = {
  microscope: { title: 'Виртуальный микроскоп', desc: 'Исследуйте препараты клетки растения и животного под увеличением', icon: Microscope },
  cell3d: { title: 'Интерактивная 3D-клетка', desc: 'Разучите строение эукариотической клетки в объёмной модели', icon: Layers },
  division: { title: 'Симулятор деления клетки', desc: 'Проследите за этапами митоз и мейоза', icon: Dna },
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
  nervous: { title: 'Лаборатория нервной системы', desc: 'Нервный импульс, синапс и рефлекторный круг', icon: Brain },
  nephron: { title: 'Лаборатория нефрона', desc: 'Формирование мочи в структурной единицы почки', icon: Droplets },
  zoology: { title: 'Зоологическая лаборатория', desc: 'Классификация животных: строение и признаки', icon: PawPrint },
  plantcycles: { title: 'Жизненные циклы растений', desc: 'Алтернация поколений у водорослей, мхов, папоротников', icon: TreePine },
  energy: { title: 'Энергетический обмен', desc: 'Гликолиз, Крёссов цикл и цепь переноса электронов', icon: FlaskRound },
  protein: { title: 'Синтез белка', desc: 'Репликация, транскрипция и трансляция', icon: Atom },
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
}

export function LabsPage() {
  const [lab, setLab] = useState<LabId>('hall')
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
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-block text-aqua"
            >
              <FlaskConical size={26} />
            </motion.span>
            Виртуальные лаборатории
          </h1>
          <p className="mt-1 text-sm text-ink-300">
            {labVisits > 0 && `Посещено лабораторий: ${labVisits}. `}
            Interactive models и симуляторы для закрепления знаний по клетке, генетике, физиологии и экологии.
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
              <motion.button
                key={id}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                animate="show"
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => open(id)}
                className="group relative overflow-hidden rounded-xl border border-ink-700/60 bg-ink-800/60 p-5 text-left transition hover:border-aqua/70"
              >
                <span className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-aqua/5 blur-2xl transition group-hover:bg-aqua/10" />
                <motion.span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink-700/70 text-aqua"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
                >
                  <l.icon size={20} />
                </motion.span>
                <div className="relative">
                  <h3 className="font-semibold group-hover:text-aqua">{l.title}</h3>
                  <p className="mt-1 text-sm text-ink-300">{l.desc}</p>
                </div>
                <motion.span
                  className="absolute right-5 top-5 text-ink-500 transition group-hover:text-aqua"
                  animate={{ x: [0, 6, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.2 }}
                >
                  →
                </motion.span>
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key={lab}
            initial={{ opacity: 0, x: 24, filter: 'blur(4px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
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
            <p className="mt-1 text-sm text-ink-300">{LABS[lab].desc}</p>
            <div className="mt-6">
              {lab === 'microscope' && <MicroscopeLab />}
              {lab === 'cell3d' && <Cell3D />}
              {lab === 'division' && <DivisionLab />}
              {lab === 'genetics' && <GeneticsLab />}
              {lab === 'botany' && <BotanyLab />}
              {lab === 'cardiac' && <CardiacLab />}
              {lab === 'ecology' && <EcologyLab />}
              {lab === 'organelle' && <OrganelleLab />}
              {lab === 'molecular' && <MolecularLab />}
              {lab === 'photosynthesis' && <PhotosynthesisLab />}
              {lab === 'evolution' && <EvolutionLab />}
              {lab === 'anatomy' && <AnatomyLab />}
              {lab === 'respiratory' && <RespiratoryLab />}
              {lab === 'digestive' && <DigestiveLab />}
              {lab === 'nervous' && <NervousLab />}
              {lab === 'nephron' && <NephronLab />}
              {lab === 'zoology' && <ZoologyLab />}
              {lab === 'plantcycles' && <PlantCyclesLab />}
              {lab === 'energy' && <EnergyLab />}
              {lab === 'protein' && <ProteinSynthesisLab />}
            </div>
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
  const [zoom, setZoom] = useState(1)
  const [object, setObject] = useState<'plant' | 'animal'>('plant')
  return (
    <div className="space-y-6">
      <LabFrame title="Управление микроскопом">
        <div className="grid gap-6 md:grid-cols-[1fr_280px]">
          <motion.div
            key={object}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="relative aspect-video overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950"
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.svg
                viewBox="0 0 400 240"
                className="h-full w-full"
                animate={{ scale: zoom }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                {object === 'plant' ? (
                  <g>
                    <motion.rect x="100" y="80" width="200" height="120" rx="10" fill="#14E3C0" opacity="0.85" />
                    <rect x="100" y="80" width="200" height="120" rx="10" fill="none" stroke="#0a3" strokeWidth="3" />
                    <motion.circle cx="160" cy="130" r="22" fill="#35BFFF" opacity="0.9" animate={{ r: [22, 24, 22] }} transition={{ duration: 2, repeat: Infinity }} />
                    <circle cx="160" cy="130" r="10" fill="#0a2a3a" />
                    <motion.circle cx="240" cy="140" r="14" fill="#35BFFF" opacity="0.8" animate={{ opacity: [0.8, 1, 0.8] }} transition={{ duration: 1.8, repeat: Infinity }} />
                    <ellipse cx="120" cy="160" rx="10" ry="5" fill="#0a3" />
                    <ellipse cx="280" cy="165" rx="10" ry="5" fill="#0a3" />
                  </g>
                ) : (
                  <g>
                    <circle cx="200" cy="120" r="85" fill="none" stroke="#35BFFF" strokeWidth="3" opacity="0.8" />
                    <circle cx="200" cy="120" r="60" fill="#35BFFF" opacity="0.15" />
                    <motion.circle cx="180" cy="110" r="14" fill="#14E3C0" opacity="0.9" animate={{ r: [14, 16, 14] }} transition={{ duration: 2.2, repeat: Infinity }} />
                    <circle cx="215" cy="125" r="10" fill="#14E3C0" opacity="0.8" />
                    <circle cx="230" cy="100" r="8" fill="#FFB45A" opacity="0.9" />
                    <circle cx="170" cy="135" r="7" fill="#FFB45A" opacity="0.8" />
                  </g>
                )}
              </motion.svg>
            </div>
            <motion.div
              className="absolute bottom-2 left-2 rounded bg-ink-950/80 px-2 py-1 text-xs text-ink-300"
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              Увеличение ×{Math.round(zoom * 400)}
            </motion.div>
          </motion.div>
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium text-ink-200">Объект исследования</p>
              <div className="flex gap-2">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setObject('plant'); setZoom(1) }}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm ${object === 'plant' ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
                >
                  Клетка растения
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => { setObject('animal'); setZoom(1) }}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm ${object === 'animal' ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700/60 text-ink-300'}`}
                >
                  Клетка животного
                </motion.button>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-ink-200">Увеличение: ×{Math.round(zoom * 400)}</p>
              <input type="range" min="0.5" max="3" step="0.1" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-aqua" />
            </div>
            <p className="text-xs text-ink-400">
              {object === 'plant'
                ? 'Клетка растения: клеточная стенка, хлоропласт, вакуоль. Отличительный признак — наличие клеточной стенки.'
                : 'Клетка животного: ядро, митохондрии, лизосомы. Отличительный признак — отсутствие клеточной стенки.'}
            </p>
          </div>
        </div>
      </LabFrame>
      <LabFrame title="Что видно под микроскопом">
        <div className="grid gap-3 sm:grid-cols-3">
          {object === 'plant' ? (
            <>
              <InfoCell title="Клеточная стенка" text="Твердая оболочка из целлюлозы, придаёт форме" color="bg-aqua/20 text-aqua" delay={0} />
              <InfoCell title="Хлоропласт" text="Органелла фотосинтеза, содержит зелёный хлорофилл" color="bg-sky-400/20 text-sky-300" delay={0.1} />
              <InfoCell title="Боковой вакуоль" text="Огромная вакуоль, занимает большую часть клетки" color="bg-warn/20 text-warn" delay={0.2} />
            </>
          ) : (
            <>
              <InfoCell title="Ядро" text="Центр управления клеткой, содержит ДНК" color="bg-aqua/20 text-aqua" delay={0} />
              <InfoCell title="Митохондрии" text="Энергетическая станция клетки, синтез АФТ" color="bg-sky-400/20 text-sky-300" delay={0.1} />
              <InfoCell title="Лизосомы" text="Органеллы переваривания веществ" color="bg-warn/20 text-warn" delay={0.2} />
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
  const phases = ['Интерфаза', 'Профаза', 'Метафаза', 'Анафаза', 'Телофаза']
  const [phase, setPhase] = useState(0)
  const [play, setPlay] = useState(false)

  useEffect(() => {
    if (play) {
      const t = setInterval(() => setPhase((p) => (p + 1) % phases.length), 1500)
      return () => clearInterval(t)
    }
  }, [play])

  const desc = [
    'Клетка готовится к делению: синтезируется ДНК, клетка растёт.',
    'Хромосомы конденсируются, ядерная оболочка распадается, формируется веретено деления.',
    'Хромосомы выстраиваются по экватору клетки.',
    'Хромосомы расходятся к полюсам клетки, разъединяются хроматиды.',
    'Образованы два дочерних ядра, клетка делится на две.',
  ]

  return (
    <LabFrame title="Симулятор митоз">
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <motion.div
          key={phase}
          initial={{ opacity: 0.4, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative aspect-square overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950"
        >
          <svg viewBox="0 0 300 300" className="h-full w-full">
            <motion.circle cx="150" cy="150" r="130" fill="none" stroke="#35BFFF" strokeWidth="2" opacity="0.5" animate={{ opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 3, repeat: Infinity }} />
            {phase === 0 && (
              <g>
                <motion.circle cx="150" cy="150" r="30" fill="#14E3C0" opacity="0.9" animate={{ r: [30, 34, 30] }} transition={{ duration: 2.5, repeat: Infinity }} />
                <circle cx="150" cy="150" r="15" fill="#0a2a3a" />
              </g>
            )}
            {phase === 1 && (
              <g>
                <circle cx="150" cy="150" r="60" fill="none" stroke="#35BFFF" strokeWidth="2" />
                {['a', 'b', 'c'].map((k, i) => (
                  <motion.g key={k} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.15 }}>
                    <line x1="150" y1="150" x2={90 + i * 20} y2={80 + i * 30} stroke="#FFB45A" strokeWidth="1.5" />
                    <circle cx={90 + i * 20} cy={80 + i * 30} r="6" fill="#FFB45A" />
                  </motion.g>
                ))}
              </g>
            )}
            {phase === 2 && (
              <g>
                <line x1="100" y1="150" x2="200" y2="150" stroke="#FFB45A" strokeWidth="1.5" />
                {['a', 'b'].map((k, i) => (
                  <motion.rect key={k} x={135 + i * 20} y="140" width="10" height="20" fill="#FFB45A" initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 140 }} transition={{ delay: i * 0.2 }} />
                ))}
              </g>
            )}
            {phase === 3 && (
              <g>
                {[
                  [90, 120], [90, 180], [210, 120], [210, 180],
                ].map(([x, y], i) => (
                  <motion.circle key={i} cx={x} cy={y} r="8" fill="#FFB45A" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.12 }} />
                ))}
                <line x1="150" y1="150" x2="90" y2="120" stroke="#35BFFF" strokeWidth="1.5" />
                <line x1="150" y1="150" x2="210" y2="120" stroke="#35BFFF" strokeWidth="1.5" />
                <line x1="150" y1="150" x2="90" y2="180" stroke="#35BFFF" strokeWidth="1.5" />
                <line x1="150" y1="150" x2="210" y2="180" stroke="#35BFFF" strokeWidth="1.5" />
              </g>
            )}
            {phase === 4 && (
              <g>
                {[[90, 120], [90, 180], [210, 120], [210, 180]].map(([x, y], i) => (
                  <motion.circle key={i} cx={x} cy={y} r="22" fill="none" stroke="#14E3C0" strokeWidth="2" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.15 }} />
                ))}
              </g>
            )}
          </svg>
        </motion.div>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {phases.map((p, i) => (
              <motion.button
                key={p}
                whileTap={{ scale: 0.92 }}
                onClick={() => setPhase(i)}
                className={`rounded-lg px-2.5 py-1.5 text-xs transition ${i === phase ? 'bg-aqua text-ink-950 font-bold' : 'bg-ink-700/60 text-ink-300'}`}
              >
                {p}
              </motion.button>
            ))}
          </div>
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-ink-200"
          >
            {desc[phase]}
          </motion.p>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => setPlay((p) => !p)}
            className="w-full rounded-lg border border-ink-700 py-2 text-sm text-ink-300 hover:text-aqua"
          >
            {play ? 'Стоп' : 'Воспроизвести'}
          </motion.button>
        </div>
      </div>
    </LabFrame>
  )
}

function GeneticsLab() {
  const [alleleA, setAlleleA] = useState('A')
  const [alleleB, setAlleleB] = useState('a')
  const parentA = `${alleleA}${alleleB}`
  const gametes = [alleleA, alleleB]
  const parentB = 'Aa'

  const offspring = gametes.flatMap((g1) => [alleleA, alleleB].map((g2) => g1 + g2))
  const ratio = offspring.reduce((acc, g) => {
    acc[g] = (acc[g] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <LabFrame title="Моногибридное скрещивание">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-lg border border-ink-700/60 p-4">
            <p className="text-sm font-medium text-ink-200">Генетический состав родителя 1 (гетерозигота):</p>
            <div className="mt-2 flex gap-3">
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs text-ink-400">Доминантный аллель</span>
                <motion.button
                  whileTap={{ scale: 0.9, rotate: 6 }}
                  whileHover={{ rotate: -4 }}
                  onClick={() => setAlleleA(alleleA === 'A' ? 'a' : 'A')}
                  className="rounded-lg bg-ink-700/70 px-4 py-3 font-mono text-lg text-aqua"
                >
                  {alleleA}
                </motion.button>
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs text-ink-400">Рецессивный аллель</span>
                <motion.button
                  whileTap={{ scale: 0.9, rotate: 6 }}
                  whileHover={{ rotate: 4 }}
                  onClick={() => setAlleleB(alleleB === 'a' ? 'A' : 'a')}
                  className="rounded-lg bg-ink-700/70 px-4 py-3 font-mono text-lg text-aqua"
                >
                  {alleleB}
                </motion.button>
              </div>
            </div>
            <p className="mt-2 text-xs text-ink-400">Генотип родителя 1: {parentA} · Гаметы родителя 1: {gametes.join(', ')}</p>
          </div>
          <div className="rounded-lg border border-ink-700/60 p-4">
            <p className="text-sm font-medium text-ink-200">Родитель 2 (гетерозигота): Aa</p>
            <p className="mt-1 text-xs text-ink-400">Гаметы родителя 2: A, a</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-lg border border-ink-700/60 p-4">
            <p className="text-sm font-medium text-ink-200">Клетка Пеннета</p>
            <table className="mt-3 w-full text-center text-sm">
              <thead className="bg-ink-800 text-ink-200">
                <tr>
                  <th className="px-3 py-2">A</th>
                  <th className="px-3 py-2">a</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <motion.td
                    key={alleleA}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="border-t border-ink-700/40 px-3 py-2 font-mono text-aqua"
                  >
                    {alleleA}
                  </motion.td>
                  <motion.td
                    key={alleleB}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="border-t border-ink-700/40 px-3 py-2 font-mono text-aqua"
                  >
                    {alleleB}
                  </motion.td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="rounded-lg border border-ink-700/60 p-4">
            <p className="text-sm font-medium text-ink-200">Потомство (генотипы)</p>
            <div className="mt-2 space-y-1.5">
              {Object.entries(ratio).map(([g, n], i) => (
                <motion.div
                  key={g}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center justify-between rounded bg-ink-900/50 px-3 py-1.5"
                >
                  <span className="font-mono text-aqua">{g}</span>
                  <span className="text-xs text-ink-300">{n} из 4</span>
                </motion.div>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-400">
              Соотношение генотипов: {Object.entries(ratio).map(([g, n]) => `${g}:${n}`).join(' ')};
              по признаку — доминантный : рецессивный = {offspring.filter((g) => g !== 'aa').length} : {offspring.filter((g) => g === 'aa').length}
            </p>
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

function BotanyLab() {
  const steps = ['Споры', 'Протоколапсты', 'Гаметофиты', 'Оплодотворение', 'Споровозиная стадия', 'Замыкание цикла']
  const [step, setStep] = useState(0)
  const desc = [
    'Споры распространяются и прорастают.',
    'Прорастающая спора даёт протоколапст — длинную цевочку с хлорофиллом.',
    'На протоколапсте формируются гаметофиты — мужские и женские гаметы.',
    'Гаметы сливаются — происходит оплодотворение.',
    'После оплодотворения вырастает споровозиная стадия (из чего образуются новые споры).',
    'Жизненный цикл замыкается — обновляются споры.',
  ]
  return (
    <LabFrame title="Жизненный цикл растения (алтернация поколений)">
      <div className="flex flex-wrap gap-2">
        {steps.map((s, i) => (
          <motion.button
            key={s}
            whileTap={{ scale: 0.92 }}
            onClick={() => setStep(i)}
            className={`rounded-lg px-3 py-2 text-sm transition ${i === step ? 'bg-aqua text-ink-950 font-bold' : 'bg-ink-700/60 text-ink-300'}`}
          >
            {s}
          </motion.button>
        ))}
      </div>
      <div className="mt-6 rounded-xl border border-ink-700/60 bg-ink-900/40 p-5">
        <svg viewBox="0 0 400 160" className="h-40 w-full">
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#35BFFF" />
            </marker>
            <linearGradient id="glow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#35BFFF" />
              <stop offset="1" stopColor="#14E3C0" />
            </linearGradient>
          </defs>
          <motion.circle cx="60" cy="80" r="20" fill="#FFB45A" opacity="0.8" animate={{ r: [20, 24, 20], opacity: [0.8, 1, 0.8] }} transition={{ duration: 2, repeat: Infinity }} />
          <motion.line x1="80" y1="80" x2="140" y2="80" stroke="#35BFFF" strokeWidth="2" markerEnd="url(#arrow)" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }} />
          <motion.circle cx="140" cy="80" r="18" fill="#14E3C0" opacity="0.8" animate={{ r: [18, 22, 18] }} transition={{ duration: 2.2, repeat: Infinity, delay: 0.3 }} />
          <motion.line x1="158" y1="80" x2="210" y2="80" stroke="#35BFFF" strokeWidth="2" markerEnd="url(#arrow)" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }} />
          <rect x="210" y="65" width="30" height="30" rx="6" fill="#35BFFF" opacity="0.7" />
          <motion.line x1="240" y1="80" x2="300" y2="80" stroke="#35BFFF" strokeWidth="2" markerEnd="url(#arrow)" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }} />
          <motion.circle cx="300" cy="80" r="22" fill="#FF647C" opacity="0.7" animate={{ r: [22, 26, 22] }} transition={{ duration: 2.4, repeat: Infinity, delay: 0.6 }} />
          <motion.line x1="322" y1="80" x2="380" y2="80" stroke="url(#glow)" strokeWidth="2" markerEnd="url(#arrow)" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.9 }} />
          <motion.circle cx="380" cy="80" r="16" fill="#FFB45A" opacity="0.8" animate={{ r: [16, 19, 16] }} transition={{ duration: 2, repeat: Infinity, delay: 0.9 }} />
        </svg>
        <motion.p
          key={step}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-sm text-ink-200"
        >
          {desc[step]}
        </motion.p>
      </div>
    </LabFrame>
  )
}

function CardiacLab() {
  const [beat, setBeat] = useState(0)
  const phases = [
    { name: 'Систола', desc: 'Сердце сокращается, кровь выбрасывается в аорту и легочную артерию', color: '#FF647C' },
    { name: 'Диастола', desc: 'Сердце расслабляется, наполняется кровью', color: '#35BFFF' },
  ]
  const phase = phases[beat % 2]
  return (
    <LabFrame title="Сердечный цикл">
      <div className="grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="relative aspect-square overflow-hidden rounded-xl border border-ink-700/60 bg-ink-950">
          <motion.svg
            viewBox="0 0 300 300"
            className="h-full w-full"
            animate={{ scale: beat % 2 === 0 ? 1.1 : 1 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          >
            <motion.path
              d="M150 60 C120 40, 90 60, 90 90 C90 110, 100 120, 110 130 C95 140, 80 150, 80 170 C80 190, 100 200, 110 210 C120 220, 130 240, 150 250 C170 240, 180 220, 190 210 C200 200, 220 190, 220 170 C220 150, 205 140, 190 130 C200 120, 210 110, 210 90 C210 60, 180 40, 150 60 Z"
              fill={phase.color}
              opacity={0.5}
              style={{ filter: `drop-shadow(0 0 18px ${phase.color})` }}
            />
            <path d="M150 90 L150 200 M90 145 L210 145" stroke="#0a2a3a" strokeWidth="3" opacity="0.5" />
            <text x="150" y="285" textAnchor="middle" fill="#9fb3c8" fontSize="12">сердце</text>
          </motion.svg>
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setBeat((b) => b + 1)}
            className="absolute bottom-3 right-3 rounded-lg bg-aqua px-3 py-1.5 text-sm font-medium text-ink-950"
          >
            Сократить
          </motion.button>
        </div>
        <div className="space-y-3">
          <motion.div
            key={phase.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border border-ink-700/60 p-4"
          >
            <p className="font-bold text-aqua">{phase.name}</p>
            <p className="mt-1 text-sm text-ink-300">{phase.desc}</p>
          </motion.div>
          <div className="rounded-lg border border-ink-700/60 p-4">
            <p className="text-xs text-ink-400">Кровь движется: правый желудочек → легочная артерия → легкие → левый желудочек → аорта → тело.</p>
          </div>
        </div>
      </div>
    </LabFrame>
  )
}

function EcologyLab() {
  const [chain, setChain] = useState<string[]>(['Трава', 'Заяц', 'Лисица'])
  const organisms = ['Трава', 'Заяц', 'Лисица', 'Овод', 'Волк', 'Деструцент']
  return (
    <LabFrame title="Трофическая цепь">
      <p className="text-sm text-ink-300">Добавьте организм в цепь. Добавление зайца после травы и лисицы после зайца сохраняет порядок питания.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {organisms.map((o) => (
          <motion.button
            key={o}
            whileTap={{ scale: 0.92 }}
            whileHover={{ y: -3 }}
            onClick={() => setChain((c) => [...c, o])}
            className="rounded-lg border border-ink-700/60 px-3 py-2 text-sm text-ink-200 hover:border-aqua/70 hover:text-aqua"
          >
            + {o}
          </motion.button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {chain.length === 0 && <p className="text-sm text-ink-400">Цепь пуста</p>}
        {chain.map((org, i) => (
          <div key={i} className="flex items-center gap-2">
            <motion.span
              key={org}
              initial={{ scale: 0.5, opacity: 0, y: -10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${i === 0 ? 'bg-aqua/20 text-aqua' : i === chain.length - 1 ? 'bg-err/20 text-err' : 'bg-sky-400/20 text-sky-300'}`}
            >
              {org}
            </motion.span>
            {i < chain.length - 1 && <motion.span animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.6, repeat: Infinity }} className="text-ink-400">→</motion.span>}
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <InfoCell title="Продуцент" text="Первое звено — растение, синтезирующее органику" color="bg-aqua/20 text-aqua" delay={0} />
        <InfoCell title="Консументы" text="Травоядные и хищники, передающие энергию вверх" color="bg-sky-400/20 text-sky-300" delay={0.1} />
        <InfoCell title="Деструцент" text="Разлагает мёртвую органику, замыкает круговорот" color="bg-err/20 text-err" delay={0.2} />
      </div>
      <p className="mt-4 text-xs text-ink-400">На каждом переходе по цепочке около 10% энергии переходит на следующий уровень.</p>
    </LabFrame>
  )
}
