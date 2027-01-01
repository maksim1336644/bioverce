import {registry} from '../lab/registry'
import { useLayoutEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Page } from '../components/Layout'
import { sectionsWithTopics, TOPICS_BY_ID, TOTAL_TOPICS } from '../core/curriculum'
import { ALL_NOTES, NOTES_BY_ID } from '../data/notes'
import { useStore } from '../core/store'
import type { StudyNotes } from '../core/types'
import { Bookmark, ChevronLeft } from 'lucide-react'

export function TextbookPage() {
  const [params, setParams] = useSearchParams()
  const sections = sectionsWithTopics()
  const initialSection = params.get('section') ?? sections[0]?.section.id
  const selectedTopic = params.get('topic')
  const [query, setQuery] = useState('')
  const [savedOnly, setSavedOnly] = useState(false)
  useLayoutEffect(() => {
    if (!selectedTopic) return
    const key = 'bioverse:read:' + selectedTopic
    try { window.scrollTo(0, Number(localStorage.getItem(key)) || 0) } catch {}
    const remember = () => {
      try { localStorage.setItem(key, String(window.scrollY)) } catch {}
    }
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [selectedTopic])
  const { bookmarks, toggleBookmark } = useStore()

  const notesFor = useMemo(() => {
    return sections.map((s) => ({
      section: s.section,
      notes: s.topics.map((t) => NOTES_BY_ID.get(t.id)).filter((n): n is StudyNotes => Boolean(n)),
    }))
  }, [sections])

  const topicIds = useMemo(() => Array.from(NOTES_BY_ID.keys()), [])
  const topicById = (id: string) => TOPICS_BY_ID[id]

  const openTopic = (topicId: string) => {
    setParams({ topic: topicId })
  }

  const activeSection = notesFor.find((n) => n.section.id === initialSection)?.section.id

  if (selectedTopic && topicIds.includes(selectedTopic)) {
    const note = NOTES_BY_ID.get(selectedTopic)!
    const topic = topicById(selectedTopic)
    const section = sections.find((s) => s.topics.some((t) => t.id === selectedTopic))?.section
    const isBookmarked = bookmarks.some((b) => b.topicId === selectedTopic)
    return (
      <Page className="max-w-4xl">
        <button
          onClick={() => { setParams({ section: section!.id }); window.scrollTo(0, 0) }}
          className="mb-6 inline-flex items-center gap-2 rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 hover:text-aqua"
        >
          <ChevronLeft size={16} /> Назад к разделам
        </button>
        <header className="border-b border-ink-700/60 pb-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-400">{section?.title} · {topic.code}</p>
            <button
              onClick={() => toggleBookmark(selectedTopic)}
              className={`rounded-lg border px-3 py-1.5 text-xs ${isBookmarked ? 'border-aqua/70 text-aqua' : 'border-ink-700 text-ink-300 hover:text-aqua'}`}
            >
              <Bookmark size={14} className="inline mr-1" /> {isBookmarked ? 'В закладках' : 'В закладки'}
            </button>
          </div>
          <h1 className="mt-1 text-2xl font-bold">{note.title}</h1>
          <div className="mt-4 flex flex-wrap gap-3">
            {Object.values(registry).filter(r=>r.topic===selectedTopic||r.id===topic.lab||
              (r.id==='organelle'&&[13,15,16,17].includes(Number(selectedTopic.slice(-2))))||
              (r.id==='division'&&selectedTopic==='topic-23')).map(r=>{
              const index:Record<string,number>={'topic-13':5,'topic-14':0,'topic-15':1,'topic-16':2,'topic-17':6}
              return <Link className="rounded-lg border border-aqua/50 px-3 py-2 text-aqua" key={r.id} data-experiment={r.id} to={`/labs?lab=${r.id}${r.id==='organelle'?'&object='+(index[selectedTopic]??0):''}`}>{r.goal} ↗</Link>
            })}
            <Link className="rounded-lg bg-aqua px-4 py-2 font-medium text-ink-950" to={`/practice?topic=${selectedTopic}`}>Практика по теме</Link>
            <a href="#personal" onClick={e => { e.preventDefault(); document.getElementById('personal')?.scrollIntoView() }} className="rounded-lg border border-ink-700 px-4 py-2">Мои заметки</a>
          </div>
        </header>

        {note.objectives.length > 0 && (
          <Block title="Цели обучения">
            <ul className="list-disc space-y-1 pl-6 text-ink-200">
              {note.objectives.map((o) => <li key={o}>{o}</li>)}
            </ul>
          </Block>
        )}

        <Block title="Ключевые понятия">
          <div className="space-y-3">
            {note.concepts.map((c) => <p key={c} className="leading-relaxed text-ink-200">{c}</p>)}
          </div>
        </Block>

        {note.definitions.length > 0 && (
          <Block title="Термины и определения">
            <dl className="divide-y divide-ink-700/40">
              {note.definitions.map((d) => (
                <div key={d.term} className="grid sm:grid-cols-[1fr_2fr] gap-3 py-2.5">
                  <dt className="font-medium text-aqua">{d.term}</dt>
                  <dd className="text-ink-200">{d.text}</dd>
                </div>
              ))}
            </dl>
          </Block>
        )}

        {note.classification.length > 0 && (
          <Block title="Классификация">
            <ul className="list-disc space-y-1 pl-6 text-ink-200">
              {note.classification.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </Block>
        )}

        {note.structures.length > 0 && (
          <Block title="Структура и функция">
            <div className="space-y-3">
              {note.structures.map((st) => (
                <div key={st.name} className="rounded-lg border border-ink-700/60 bg-ink-900/50 p-3">
                  <p className="font-medium text-ink-100">{st.name}</p>
                  <p className="mt-1 text-sm text-ink-300">{st.characteristic}</p>
                  {st.function && <p className="mt-1 text-sm text-ink-300">Функция: {st.function}</p>}
                </div>
              ))}
            </div>
          </Block>
        )}

        {note.mechanisms.length > 0 && (
          <Block title="Механизмы и процессы">
            <div className="space-y-5">
              {note.mechanisms.map((m) => (
                <div key={m.title} className="rounded-lg border border-ink-700/60 bg-ink-900/50 p-4">
                  <h4 className="font-semibold text-ink-100">{m.title}</h4>
                  <ol className="mt-2 list-decimal space-y-1 pl-6 text-ink-200">
                    {m.steps.map((step) => <li key={step}>{step}</li>)}
                  </ol>
                </div>
              ))}
            </div>
          </Block>
        )}

        {note.tables.length > 0 && (
          <Block title="Таблицы">
            <div className="space-y-6">
              {note.tables.map((t) => (
                <div key={t.title}>
                  <h4 className="mb-2 text-sm font-semibold text-ink-100">{t.title}</h4>
                  <div className="overflow-x-auto rounded-lg border border-ink-700/60">
                    <table className="w-full text-sm">
                      <thead className="bg-ink-800 text-left text-ink-200">
                        <tr>{t.headers.map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr>
                      </thead>
                      <tbody>
                        {t.rows.map((row) => (
                          <tr key={row[0]} className="border-t border-ink-700/40">
                            {row.map((cell, i) => <td key={i} className="px-3 py-2 text-ink-200">{cell}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </Block>
        )}

        {note.examExamples.length > 0 && (
          <Block title="Примеры заданий">
            <div className="space-y-4">
              {note.examExamples.map((ex, i) => (
                <div key={i} className="rounded-lg border border-ink-700/60 bg-ink-900/50 p-4">
                  <p className="font-medium text-ink-100">{ex.question}</p>
                  <p className="mt-2 text-sm text-ink-300">{ex.solution}</p>
                  <p className="mt-2 text-sm text-aqua">Ответ: {ex.answer}</p>
                </div>
              ))}
            </div>
          </Block>
        )}

        {note.commonMistakes.length > 0 && (
          <Block title="Распространённые ошибки">
            <ul className="list-disc space-y-1 pl-6 text-ink-200">
              {note.commonMistakes.map((m) => <li key={m}>{m}</li>)}
            </ul>
          </Block>
        )}

        {note.examTraps.length > 0 && (
          <Block title="Ловушки экзамена">
            <ul className="list-disc space-y-1 pl-6 text-ink-200">
              {note.examTraps.map((m) => <li key={m}>{m}</li>)}
            </ul>
          </Block>
        )}

        <Block title="Итог">
          <ul className="list-disc space-y-1 pl-6 text-ink-200">
            {note.summary.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </Block>

        {note.flashcards.length > 0 && (
          <Block title="Карточки">
            <div className="grid gap-3 sm:grid-cols-2">
              {note.flashcards.map((f, i) => (
                <details key={selectedTopic + i} className="rounded-lg border border-ink-700/60 bg-ink-900/50 p-3">
                  <summary className="cursor-pointer text-sm font-medium text-aqua">{f.front}</summary>
                  <p className="mt-1 text-sm text-ink-300">{f.back}</p>
                </details>
              ))}
            </div>
          </Block>
        )}

        <Notebook key={selectedTopic} topic={selectedTopic} />
        <Block title="Источники">
          <ul className="space-y-1 text-sm text-ink-300">
            {note.sources.map((src) => (
              <li key={src.name}>
                {src.url ? (
                  <a href={src.url} target="_blank" rel="noreferrer" className="text-sky-300 hover:underline">{src.name}</a>
                ) : src.name}
              </li>
            ))}
          </ul>
        </Block>
      </Page>
    )
  }

  const search = query.trim().toLowerCase()
  const visible = notesFor.filter(n => search || savedOnly || !activeSection || n.section.id === activeSection)
    .map(group => ({ ...group, notes: group.notes.filter(note =>
      (!savedOnly || bookmarks.some(b => b.topicId === note.topicId)) &&
      [note.title, note.codifier, ...note.definitions.map(d => d.term)].some(t => t.toLowerCase().includes(search))
    ) })).filter(group => group.notes.length)
  return (
    <Page className="max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Интерактивный учебник</h1>
        <span className="text-sm text-ink-400">{ALL_NOTES.length} / {TOTAL_TOPICS} конспектов</span>
      </div>
      <p className="mt-2 text-ink-300">
        Полные конспекты по всем {TOTAL_TOPICS} темам программы ЕГЭ 2027: цели, понятия, термины, механизмы, таблицы, примеры, ошибки и карточки.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <input type="search" aria-label="Поиск в учебнике" placeholder="Тема, термин или код" className="min-w-0 flex-1 rounded-lg border border-ink-700 bg-ink-900 p-3" value={query} onChange={e => setQuery(e.target.value)} />
        <button aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)} className={savedOnly ? 'rounded-lg bg-aqua px-3 text-ink-950' : 'rounded-lg border border-ink-700 px-3'}>Закладки ({bookmarks.length})</button>
      </div>
      {!visible.length && <p className="mt-4" role="status">{savedOnly && !bookmarks.length ? 'Сохраняйте темы значком закладки.' : 'Темы не найдены. Измените запрос.'}</p>}
      <div className="mt-8 flex flex-wrap gap-2">
        {notesFor.map(({ section }) => (
          <button
            key={section.id}
            onClick={() => { setParams({ section: section.id }); setQuery(''); setSavedOnly(false) }}
            className={`rounded-lg border px-3 py-2 text-sm ${!search && !savedOnly && activeSection === section.id ? 'border-aqua/70 bg-ink-700/50 text-aqua' : 'border-ink-700 text-ink-300 hover:text-ink-50'}`}
          >
            {section.title}
          </button>
        ))}
      </div>

      <div className="mt-8 space-y-10">
        {visible.map(({ section, notes }) => (
          <section key={section.id}>
            <h2 className="text-lg font-bold text-aqua">{section.title}</h2>
            <div className="mt-3 grid gap-2.5">
              {notes.length > 0 ? notes.map((n) => {
                const isBookmarked = bookmarks.some((b) => b.topicId === n.topicId)
                return (
                  <div key={n.topicId} className="flex items-center gap-2">
                    <button
                      onClick={() => openTopic(n.topicId)}
                      className="flex-1 rounded-lg border border-ink-700/60 bg-ink-800/60 px-4 py-3 text-left transition hover:border-aqua/70 hover:bg-ink-700/40"
                    >
                      <span className="font-medium">{n.title}</span>
                      <span className="ml-4 block text-xs text-ink-400">{n.codifier}</span>
                    </button>
                    <button
                      aria-label={isBookmarked ? "Убрать из закладок" : "В закладки"} onClick={() => toggleBookmark(n.topicId)}
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border ${isBookmarked ? 'border-aqua/70 text-aqua' : 'border-ink-700 text-ink-400 hover:text-aqua'}`}
                    >
                      <Bookmark size={15} />
                    </button>
                  </div>
                )
              }) : (
                <p className="rounded-lg border border-dashed border-ink-700/60 px-4 py-3 text-sm text-ink-400">
                  Конспект в подготовке
                </p>
              )}
            </div>
          </section>
        ))}
      </div>
    </Page>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 rounded-xl border border-ink-700/60 bg-ink-800/40 p-6">
      <h2 className="mb-4 text-lg font-bold text-ink-50">{title}</h2>
      {children}
    </section>
  )
}

function Notebook({ topic }: { topic: string }) {
  const { notes, addNote, removeNote } = useStore()
  const [draft, setDraft] = useState('')
  return <div id="personal" className="scroll-mt-20">
    <Block title="Мои заметки">
      <form onSubmit={event => {
        event.preventDefault()
        if (!draft.trim()) return
        addNote(draft.trim(), topic)
        setDraft('')
      }}>
        <textarea className="w-full rounded-lg border border-ink-700 bg-ink-900 p-3" value={draft}
          onChange={event => setDraft(event.target.value)} rows={3} aria-label="Новая заметка" placeholder="Что важно запомнить?" />
        <button className="mt-2 rounded-lg bg-aqua px-4 py-2 text-ink-950 disabled:opacity-40" disabled={!draft.trim()}>Сохранить заметку</button>
      </form>
      {notes.filter(note => note.topicId === topic).map(note =>
        <div key={note.id} className="mt-4 border-t border-ink-700 pt-3">
          <p className="whitespace-pre-wrap break-words">{note.text}</p>
          <button className="mt-2 text-sm text-ink-300" onClick={() => { if (confirm('Удалить заметку?')) removeNote(note.id) }}>Удалить</button>
        </div>)}
    </Block>
  </div>
}
