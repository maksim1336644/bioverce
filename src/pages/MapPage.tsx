import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Page, Card } from '../components/Layout'
import { sectionsWithTopics, SECTIONS, TOTAL_TOPICS } from '../core/curriculum'
import { ALL_NOTES, NOTES_BY_ID } from '../data/notes'
import { QUESTION_COUNTS } from '../data/questions/bank'
import { useStore } from '../core/store'
import { CheckCircle2, Circle, Search, ZoomIn, ZoomOut, MoveHorizontal } from 'lucide-react'

interface TreeNode {
  type: 'section' | 'topic'
  id: string
  title: string
  code?: string
  sectionId?: string
  topicId?: string
  x: number
  y: number
  r: number
  mastery: number
  done: boolean
}

export function MapPage() {
  const sections = sectionsWithTopics()
  const navigate = useNavigate()
  const { progress } = useStore()
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [search, setSearch] = useState('')
  const [dragging, setDragging] = useState<{ x: number; y: number } | null>(null)

  const doneCount = Object.values(progress).filter((p) => p.completed).length

  const tree = useMemo<TreeNode[]>(() => {
    const nodes: TreeNode[] = []
    const colW = 320
    const x0 = 60
    let yCursor = 80
    sections.forEach((item, si) => {
      const sx = x0 + si * colW
      const sMastery = Math.round(
        (item.topics.filter((t) => progress[t.id]?.completed).length / item.topics.length) * 100,
      )
      const sDone = item.topics.filter((t) => progress[t.id]?.completed).length
      nodes.push({
        type: 'section',
        id: item.section.id,
        title: item.section.title,
        sectionId: item.section.id,
        x: sx,
        y: yCursor,
        r: 54,
        mastery: sMastery,
        done: sDone === item.topics.length,
      })
      const topicGap = Math.max(96, Math.min(130, 7200 / (sections.length * item.topics.length + 1)))
      item.topics.forEach((t, ti) => {
        const ty = yCursor + 110 + ti * topicGap
        nodes.push({
          type: 'topic',
          id: `${item.section.id}-${t.id}`,
          title: t.title,
          code: t.code,
          topicId: t.id,
          x: sx + 170,
          y: ty,
          r: 26,
          mastery: progress[t.id]?.mastery ?? (progress[t.id]?.completed ? 100 : 0),
          done: Boolean(progress[t.id]?.completed),
        })
      })
      const blockHeight = Math.max(item.topics.length * topicGap + 160, 420)
      yCursor += blockHeight + 120
    })
    return nodes
  }, [sections, progress])

  const q = search.trim().toLowerCase()
  const visible = q
    ? tree.filter((n) => n.title.toLowerCase().includes(q) || (n.code ?? '').includes(q))
    : tree

  const onDragDown = (e: React.PointerEvent) => setDragging({ x: e.clientX - offset.x, y: e.clientY - offset.y })
  const onDragMove = (e: React.PointerEvent) => {
    if (!dragging) return
    setOffset({ x: (e.clientX - dragging.x) / zoom, y: (e.clientY - dragging.y) / zoom })
  }

  return (
    <Page>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Карта знаний</h1>
          <p className="mt-1 text-sm text-ink-300">
            Структура 7 разделов и {TOTAL_TOPICS} тем по кодификатору ФИПИ 2027. Кликните по теме, чтобы открыть конспект.
          </p>
        </div>
        <Card className="px-5 py-3 text-center">
          <div className="text-2xl font-bold text-aqua">{doneCount}/{ALL_NOTES.length}</div>
          <div className="text-xs text-ink-400">пройдено тем</div>
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по темам и разделам…"
            className="w-full rounded-lg border border-ink-700 bg-ink-900 py-2 pl-9 pr-3 text-sm text-ink-50 outline-none focus:border-aqua"
          />
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setZoom((z) => Math.max(0.4, z - 0.15))} className="rounded-lg border border-ink-700 p-2 text-ink-300 hover:text-aqua" title="Меньше">
            <ZoomOut size={16} />
          </button>
          <span className="w-12 text-center text-xs text-ink-400">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom((z) => Math.min(1.8, z + 0.15))} className="rounded-lg border border-ink-700 p-2 text-ink-300 hover:text-aqua" title="Больше">
            <ZoomIn size={16} />
          </button>
        </div>
        <button
          onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }) }}
          className="rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 hover:text-aqua"
        >
          Reset
        </button>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-ink-700/60 bg-ink-950">
        <div
          className="relative h-[680px] overflow-hidden"
          onPointerDown={onDragDown}
          onPointerMove={onDragMove}
          onPointerUp={() => setDragging(null)}
          onPointerLeave={() => setDragging(null)}
        >
          {/* Связи-ветви */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full" style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}>
            {visible
              .filter((n) => n.type === 'topic')
              .map((topicNode) => {
                const parent = tree.find((n) => n.type === 'section' && n.x < topicNode.x)
                if (!parent) return null
                return (
                  <motion.path
                    key={`l-${topicNode.id}`}
                    d={`M ${parent.x + parent.r} ${parent.y} Q ${parent.x + parent.r + 70} ${(parent.y + topicNode.y) / 2} ${topicNode.x - topicNode.r} ${topicNode.y}`}
                    stroke={masteryColor(topicNode.mastery)}
                    strokeWidth="2.5"
                    fill="none"
                    strokeOpacity={0.55}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.55 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  />
                )
              })}
          </svg>

          {/* Узлы дерева */}
          <div className="absolute inset-0" style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})` }}>
            {visible.map((node) => (
              node.type === 'section' ? (
                <SectionNode key={node.id} node={node} />
              ) : (
                <TopicNode key={node.id} node={node} />
              )
            ))}
          </div>

          {dragging && (
            <div className="pointer-events-none absolute bottom-3 right-3 rounded-lg border border-ink-700 bg-ink-900/80 px-2 py-1 text-xs text-ink-300">
              <MoveHorizontal size={12} className="inline mr-1" /> перетаскивание карты
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-ink-400">
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-aqua/80" /> Пройдено</span>
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-sky/80" /> В работе</span>
        <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-ink-500" /> Нет прогресса</span>
      </div>

      <Card className="mt-8 p-5">
        <h3 className="font-bold">О программе</h3>
        <p className="mt-2 text-sm text-ink-300">
          Все {SECTIONS.length} разделов охватывают кодификаторы ЕГЭ 2027: от 1.1 (биология как наука) до 7.5 (экосистемы и охрана природы).
          Темы соответствуют темам КИМ и подготовлены для достижения 90–100 баллов.
        </p>
      </Card>
    </Page>
  )
}

function SectionNode({ node }: { node: TreeNode }) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.96 }}
      onClick={() => (window.location.hash = `#/textbook?section=${node.sectionId}`)}
      className="absolute"
      style={{
        left: node.x - node.r,
        top: node.y - node.r,
        width: node.r * 2,
        height: node.r * 2,
        borderRadius: '50%',
        border: `2px solid ${masteryColor(node.mastery)}`,
        background: `radial-gradient(circle at 50% 40%, ${masteryColor(node.mastery)}22, transparent 72%)`,
        boxShadow: `0 0 30px ${masteryColor(node.mastery)}55`,
        display: 'grid',
        placeItems: 'center',
        cursor: 'pointer',
      }}
    >
      <span className="px-2 text-center text-[10px] font-bold leading-tight text-ink-100">{node.title}</span>
      <span className="absolute bottom-3 text-[9px] text-ink-300">{node.mastery}%</span>
    </motion.button>
  )
}

function TopicNode({ node }: { node: TreeNode }) {
  const { progress } = useStore()
  const note = NOTES_BY_ID.get(node.topicId!)
  const qCount = QUESTION_COUNTS[node.topicId!] || 0
  const m = progress[node.topicId!]?.mastery ?? (node.done ? 100 : 0)
  const done = Boolean(progress[node.topicId!]?.completed)

  return (
    <div
      className="absolute"
      style={{
        left: node.x - node.r,
        top: node.y - node.r,
        width: node.r * 2,
        height: node.r * 2,
      }}
    >
      <motion.button
        whileHover={{ scale: 1.25 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => (window.location.hash = `#/textbook?topic=${node.topicId}`)}
        className="grid h-full w-full place-items-center rounded-full border-2 transition"
        style={{
          borderColor: masteryColor(m),
          background: done ? `${masteryColor(m)}1f` : '#0c1a2a',
          boxShadow: `0 0 14px ${masteryColor(m)}44`,
        }}
        title={`${note?.title ?? node.title}${qCount ? ` · ${qCount} заданий` : ''}`}
      >
        {done ? <CheckCircle2 size={15} className="text-aqua" /> : <Circle size={12} className="text-ink-500" />}
      </motion.button>
      {/* Лейбл при наведении */}
      <div className="pointer-events-none absolute left-full ml-2 top-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-ink-900/90 px-2 py-1 text-[10px] text-ink-200 opacity-0 transition group-hover:opacity-100">
        {note?.title ?? node.title}
      </div>
    </div>
  )
}

function masteryColor(mastery: number): string {
  if (mastery >= 80) return '#14E3C0'
  if (mastery >= 40) return '#35BFFF'
  return '#5b7083'
}
