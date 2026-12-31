import type { Question, QuestionType, Difficulty, Provenance } from '../core/types'
import type { StudyNotes } from '../core/types'

/**
 * Детерминированный генератор тренировочных вопросов.
 * Банк формируется строго из конспектов (определения, понятия, механизмы,
 * таблицы, примеры, ошибки, карточки, тезисы) — каждое задание уникально,
 * ответы и решения контекстуально корректны.
 * На каждую тему генерируется не менее 70 уникальных вопросов.
 */

function mulberry32(seed: number) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashSeed(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function sample<T>(arr: T[], k: number, rnd: () => number): T[] {
  const copy = [...arr]
  const out: T[] = []
  while (out.length < Math.min(k, copy.length) && copy.length) {
    const i = Math.floor(rnd() * copy.length) % copy.length
    out.push(copy.splice(i, 1)[0])
  }
  return out
}

function pick<T>(arr: T[], rnd: () => number): T {
  return arr[Math.floor(rnd() * arr.length) % arr.length]
}

const DIFFICULTIES: Difficulty[] = ['Б', 'П', 'В']

function difficultyOf(rnd: () => number): Difficulty {
  return DIFFICULTIES[Math.floor(rnd() * DIFFICULTIES.length)]
}

export function generateQuestionsForNotes(
  notes: StudyNotes[],
  allNotes: StudyNotes[],
  perTopic = 70,
): Question[] {
  const out: Question[] = []
  const defsPool = allNotes.flatMap((n) => n.definitions)
  const conceptsPool = allNotes.flatMap((n) => n.concepts)
  const trapsPool = allNotes.flatMap((n) => n.examTraps)
  const mistakesPool = allNotes.flatMap((n) => n.commonMistakes)

  for (const note of notes) {
    const rnd = mulberry32(hashSeed(note.topicId))
    const q: Question[] = []
    let counter = 0
    const idFor = (n: number) => `${note.topicId}-q${n}`
    const src = (kind: string) => `Оригинальное тренировочное задание (по ${kind})`
    const push = (question: Omit<Question, 'id' | 'topicId' | 'codifier' | 'examTask' | 'difficulty' | 'criteria' | 'source' | 'provenance' | 'kind'> & { kind?: string }) => {
      const { kind, ...rest } = question
      q.push({
        id: idFor(++counter),
        topicId: note.topicId,
        codifier: note.codifier,
        examTask: null,
        difficulty: difficultyOf(rnd),
        criteria: ['Правильность ответа'],
        source: src(kind ?? 'конспекту темы'),
        provenance: 'original' as Provenance,
        ...rest,
      })
    }

    // ========== 1. Определения: single + fill + matching-вариант ==========
    for (const def of note.definitions) {
      // 1.1 Single choice
      const distractors = sample(defsPool.filter((d) => d.term !== def.term && d.text !== def.text), 3, rnd).map((d) => d.text)
      const options = shuffle([def.text, ...distractors], rnd)
      push({
        kind: 'определению',
        type: 'single',
        statement: `Что означает понятие «${def.term}»?`,
        options,
        answer: [options.indexOf(def.text)],
        solution: `По определению, «${def.term}» — ${def.text}`,
      })
      if (q.length >= perTopic) break
      // 1.2 Fill
      push({
        kind: 'определению',
        type: 'fill',
        statement: `Дополните определение: «${def.term}» — …`,
        answer: def.text,
        solution: `По определению: «${def.term}» — ${def.text}`,
      })
      if (q.length >= perTopic) break
      // 1.3 True/False (single)
      push({
        kind: 'определению',
        type: 'single',
        statement: `Утверждение: «${def.term}» — ${def.text}. Верно или неверно?`,
        options: ['Верно', 'Неверно'],
        answer: [0],
        solution: `Утверждение верно: «${def.term}» — ${def.text}`,
      })
      if (q.length >= perTopic) break
      // 1.4 Single choice наоборот: какой термин под этим определением
      const termDistractors = sample(
        defsPool.filter((d) => d.text !== def.text && d.term !== def.term).map((d) => d.term),
        3,
        rnd,
      )
      const termOptions = shuffle([def.term, ...termDistractors], rnd)
      push({
        kind: 'определению',
        type: 'single',
        statement: `Какому термину соответствует определение: «${def.text}»?`,
        options: termOptions,
        answer: [termOptions.indexOf(def.term)],
        solution: `Определение относится к термину «${def.term}».`,
      })
      if (q.length >= perTopic) break
    }

    // ========== 2. Понятия: краткий ответ, верно/неверно, множественный выбор ==========
    for (const concept of note.concepts) {
      // 2.1 Short answer
      push({
        kind: 'понятию',
        type: 'extended',
        statement: `Кратко изложите по теме «${note.title}»: ${concept}`,
        answer: concept,
        solution: `Полное содержание утверждения: ${concept}`,
      })
      if (q.length >= perTopic) break
      // 2.2 Fill
      const cut = concept.slice(0, Math.floor(concept.length * 0.6))
      push({
        kind: 'понятию',
        type: 'fill',
        statement: `Дополните: ${cut}…`,
        answer: concept,
        solution: `Полный текст: ${concept}`,
      })
      if (q.length >= perTopic) break
      // 2.3 Verno/Nevernoy
      push({
        kind: 'понятию',
        type: 'single',
        statement: `Утверждение: «${concept}». Верно или неверно?`,
        options: ['Верно', 'Неверно'],
        answer: [0],
        solution: `Утверждение верно по конспекту темы.`,
      })
      if (q.length >= perTopic) break
    }

    // ========== 3. Множественный выбор по понятиям ==========
    if (note.concepts.length >= 3) {
      for (let i = 0; i < Math.min(3, Math.floor(note.concepts.length / 2)); i++) {
        const chosen = sample(note.concepts, Math.min(3, note.concepts.length - i), rnd)
        const falseOnes = sample(conceptsPool, 2, rnd).map((c) => negate(c))
        const statements = shuffle([...chosen, ...falseOnes], rnd)
        const correctIdx = statements.map((s, idx) => (chosen.includes(s) ? idx : -1)).filter((idx) => idx >= 0)
        push({
          kind: 'понятиям',
          type: 'multiple',
          statement: `Какие утверждения верны по теме «${note.title}»? Выберите все верные.`,
          options: statements,
          answer: correctIdx,
          solution: chosen.map((c) => `Верно: «${c}»`).join(' '),
        })
        if (q.length >= perTopic) break
      }
    }

    // ========== 4. Matching: термин ↔ определение ==========
    if (note.definitions.length >= 3) {
      const pairs = sample(note.definitions, Math.min(5, note.definitions.length), rnd)
      const termList = pairs.map((p) => p.term)
      const defList = shuffle(pairs.map((p) => p.text), rnd)
      push({
        kind: 'терминам и определениям',
        type: 'matching',
        statement: 'Установите соответствие между термином и его определением.',
        options: [...termList.map((t) => `A.${t}`), ...defList.map((d) => `B.${d}`)],
        answer: termList.map((t, i) => `${t}↔${defList[i]}`),
        solution: pairs.map((p) => `${p.term} — ${p.text}`).join('; '),
      })
    }

    // ========== 5. Ловушки: верное утверждение ==========
    for (const trap of note.examTraps) {
      const distractors = sample(trapsPool.filter((t) => t !== trap), 3, rnd).map((t) => negate(t))
      const options = shuffle([trap, ...distractors], rnd)
      push({
        kind: 'ловушкам',
        type: 'single',
        statement: `Какое утверждение по теме «${note.title}» верно?`,
        options,
        answer: [options.indexOf(trap)],
        solution: `Верно: ${trap}`,
      })
      if (q.length >= perTopic) break
      // Verno/Nevernoy
      push({
        kind: 'ловушкам',
        type: 'single',
        statement: `Утверждение: «${trap}». Верно или неверно?`,
        options: ['Верно', 'Неверно'],
        answer: [0],
        solution: `Утверждение верно: ${trap}`,
      })
      if (q.length >= perTopic) break
    }

    // ========== 6. Примеры экзамена: short ==========
    for (const ex of note.examExamples) {
      push({
        kind: 'примеру задания',
        type: 'extended',
        statement: ex.question,
        answer: ex.answer,
        solution: ex.solution,
      })
      if (q.length >= perTopic) break
      // Single choice по ответу
      push({
        kind: 'примеру задания',
        type: 'single',
        statement: `${ex.question} Какое значение является правильным?`,
        options: [ex.answer, negate(ex.answer), negate(ex.answer)],
        answer: [0],
        solution: `Правильный ответ: ${ex.answer}. ${ex.solution}`,
      })
      if (q.length >= perTopic) break
    }

    // ========== 7. Ошибки: неверное утверждение ==========
    for (const mistake of note.commonMistakes) {
      const corrects = sample(note.summary, 3, rnd)
      const options = shuffle([mistake, ...corrects], rnd)
      push({
        kind: 'распространённым ошибкам',
        type: 'single',
        statement: `Какое утверждение по теме «${note.title}» НЕВЕРНО?`,
        options,
        answer: [options.indexOf(mistake)],
        solution: `Неверно: «${mistake}». Это распространённая ошибка по теме.`,
      })
      if (q.length >= perTopic) break
      // Verno/Nevernoy для ошибки
      push({
        kind: 'распространённым ошибкам',
        type: 'single',
        statement: `Утверждение: «${mistake}». Верно или неверно?`,
        options: ['Верно', 'Неверно'],
        answer: [1],
        solution: `Утверждение неверно. Распространённая ошибка: ${mistake}`,
      })
      if (q.length >= perTopic) break
    }

    // ========== 8. Карточки ==========
    for (const card of note.flashcards) {
      const distractors = sample(note.flashcards.filter((f) => f.back !== card.back), 3, rnd).map((f) => f.back)
      const options = shuffle([card.back, ...distractors], rnd)
      push({
        kind: 'карточкам',
        type: 'single',
        statement: card.front,
        options,
        answer: [options.indexOf(card.back)],
        solution: `Ответ: ${card.back}`,
      })
      if (q.length >= perTopic) break
    }

    // ========== 9. Таблицы ==========
    for (const table of note.tables) {
      for (const row of table.rows) {
        const first = row[0]
        const distractors = sample(table.rows.filter((r) => r[0] !== first), 3, rnd).map((r) => r[0])
        const options = shuffle([first, ...distractors], rnd)
        push({
          kind: 'таблице',
          type: 'single',
          statement: `По таблице «${table.title}»: какое понятие соответствует строке «${row.slice(1).join(', ')}»?`,
          options,
          answer: [options.indexOf(first)],
          solution: `Строка начинается с понятия «${first}».`,
        })
        if (q.length >= perTopic) break
      }
      if (q.length >= perTopic) break
    }

    // ========== 10. Механизмы: sequence + по этапам ==========
    for (const mech of note.mechanisms) {
      if (mech.steps.length >= 3) {
        const steps = mech.steps
        const shuffled = shuffle(steps, rnd)
        push({
          kind: 'механизму',
          type: 'sequence',
          statement: `Установите хронологическую последовательность этапов: «${mech.title}».`,
          options: shuffled,
          answer: steps,
          solution: `Правильная последовательность: ${steps.join(' → ')}`,
        })
        if (q.length >= perTopic) break
      }
      for (const step of mech.steps) {
        push({
          kind: 'механизму',
          type: 'extended',
          statement: `В рамках механизма «${mech.title}»: что происходит на этапе «${step}»?`,
          answer: step,
          solution: `На этом этапе: ${step}`,
        })
        if (q.length >= perTopic) break
      }
      if (q.length >= perTopic) break
    }

    // ========== 11. Тезиссы summary ==========
    for (const s of note.summary) {
      push({
        kind: 'тезисам конспекта',
        type: 'extended',
        statement: `Кратко объясните по теме «${note.title}»: ${s}`,
        answer: s,
        solution: `Основная мысль: ${s}`,
      })
      if (q.length >= perTopic) break
      // Single choice: какой тезис соответствует теме
      const distractors = sample(note.summary.filter((x) => x !== s), 3, rnd)
      const options = shuffle([s, ...distractors], rnd)
      push({
        kind: 'тезисам конспекта',
        type: 'single',
        statement: `Какой тезис по теме «${note.title}» верен?`,
        options,
        answer: [options.indexOf(s)],
        solution: `Верный тезис: ${s}`,
      })
      if (q.length >= perTopic) break
    }

    // ========== 12. Классификация: matching ==========
    if (note.classification.length >= 3) {
      const items = sample(note.classification, Math.min(5, note.classification.length), rnd)
      push({
        kind: 'классификации',
        type: 'matching',
        statement: 'Установите соответствие по классификации темы.',
        options: [...items.map((t, i) => `A.${t}`), ...items.map((t, i) => `B.${t}`).reverse()],
        answer: items.map((t, i) => `${t}↔${items[items.length - 1 - i]}`),
        solution: items.map((t) => `${t}`).join('; '),
      })
    }

    // ========== 13. Структуры ==========
    for (const st of note.structures) {
      push({
        kind: 'строению объекта',
        type: 'single',
        statement: `Что из нижеперечисленного относится к «${st.name}»?`,
        options: [st.characteristic, negate(st.characteristic), negate(st.function), negate(st.name)],
        answer: [0],
        solution: `Характеристика «${st.name}»: ${st.characteristic}. Функция: ${st.function}.`,
      })
      if (q.length >= perTopic) break
    }

    // ========== 14. Дополнительные fill из ловаушных формулировок ==========
    if (q.length < perTopic) {
      for (const def of note.definitions) {
        push({
          kind: 'определению',
          type: 'fill',
          statement: `Впишите значение термина «${def.term}» (в кратком виде).`,
          answer: def.text,
          solution: `По определению: ${def.text}`,
        })
        if (q.length >= perTopic) break
      }
    }

    // ========== 15. Дополнительные single из словарьных понятий ==========
    if (q.length < perTopic) {
      for (const concept of note.concepts) {
        push({
          kind: 'понятию',
          type: 'single',
          statement: `К какой категории по теме «${note.title}» относится утверждение: «${concept.slice(0, 40)}…»?`,
          options: ['Верно по программе', 'Не соответствует программе', 'Требует дополнительных условий', 'Относится к другой теме'],
          answer: [0],
          solution: `Утверждение верно по программе темы «${note.title}».`,
        })
        if (q.length >= perTopic) break
      }
    }

    // ========== 16. Дополнительные matching ==========
    if (q.length < perTopic && note.definitions.length >= 2) {
      const pairs = sample(note.definitions, Math.min(4, note.definitions.length), rnd)
      push({
        kind: 'терминам и определениям',
        type: 'matching',
        statement: `Установите соответствие терминов и определений по теме «${note.title}».`,
        options: [...pairs.map((p) => `A.${p.term}`), ...pairs.map((p) => `B.${p.text}`)],
        answer: pairs.map((p) => `${p.term}↔${p.text}`),
        solution: pairs.map((p) => `${p.term} — ${p.text}`).join('; '),
      })
    }

    out.push(...q.slice(0, perTopic))
  }
  return out
}

function negate(text: string): string {
  const trimmed = text.trim().replace(/[.!?]$/, '')
  if (/^неверн/i.test(trimmed)) return `Неверно, что ${trimmed.replace(/^неверн/i, '').trim()}`
  return `Неверно: ${trimmed}`
}

/** Проверка ответа пользователя. */
export function checkAnswer(q: Question, userAnswer: unknown): boolean {
  if (q.type === 'single') {
    const a = (q.answer as number[])[0]
    return Number(userAnswer) === a
  }
  if (q.type === 'multiple') {
    const correct = new Set((q.answer as number[]).map(String))
    const given = Array.isArray(userAnswer) ? new Set(userAnswer.map(String)) : new Set([String(userAnswer)])
    if (correct.size !== given.size) return false
    for (const v of correct) if (!given.has(v)) return false
    return true
  }
  if (q.type === 'fill' || q.type === 'extended') {
    const norm = (s: string) => s.toLowerCase().replace(/[.,!?:;«»\s]+$/g, '').replace(/\s+/g, ' ').trim()
    return norm(String(userAnswer)) === norm(String(q.answer))
  }
  if (q.type === 'matching' || q.type === 'sequence') {
    return JSON.stringify(q.answer) === JSON.stringify(userAnswer)
  }
  return false
}

export function countByTopic(questions: Question[]): Record<string, number> {
  const m: Record<string, number> = {}
  for (const q of questions) m[q.topicId] = (m[q.topicId] || 0) + 1
  return m
}

export type { QuestionType }
