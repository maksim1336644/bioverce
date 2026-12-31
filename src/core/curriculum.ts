import type { Section, Subsection, Topic, LabId } from './types'

/**
 * Учебный план BIOVERSE 2027.
 * Коды тем соответствуют нумерации элементов содержания кодификатора ФИПИ по биологии
 * (1.x — биология как наука; 2.x — клетка; 2.x–3.x — организм; 3.x — многообразие;
 * 4.x–5.x — организм человека и здоровье; 6.x — эволюция и генетика; 7.x — экосистемы).
 * Структура КИМ ЕГЭ 2027 подтверждена демонстрационным вариантом ФИПИ.
 */

export const SECTIONS: Section[] = [
  {
    id: 'sec-1',
    code: '1',
    title: 'Биология как наука',
    summary: 'Предмет биологии, её разделы, методы познания, живые системы и их свойства.',
  },
  {
    id: 'sec-2',
    code: '2',
    title: 'Клетка как биологическая система',
    summary: 'Клеточная теория, химический состав, строение клетки и органоидов, обмен веществ, клеточный цикл, генетическая информация.',
  },
  {
    id: 'sec-3',
    code: '3',
    title: 'Организм как биологическая система',
    summary: 'Ткани, органы, системы органов, гомеостаз, регуляция, питание, движение, размножение и развитие.',
  },
  {
    id: 'sec-4',
    code: '4',
    title: 'Классификация и многообразие живого мира',
    summary: 'Систематические категории, царства живых: бактерии, грибы, растения, животные.',
  },
  {
    id: 'sec-5',
    code: '5',
    title: 'Организм человека и здоровье человека',
    summary: 'Системы органов человека, гомеостаз, физиология, здоровье и профилактика.',
  },
  {
    id: 'sec-6',
    code: '6',
    title: 'Эволюция живых организмов и генетика',
    summary: 'Теория эволюции, доказательства эволюции, генетика наследования, селекция, происхождение человека.',
  },
  {
    id: 'sec-7',
    code: '7',
    title: 'Экосистемы и присущие им закономерности',
    summary: 'Строение экосистем, трофические отношения, круговорот веществ, биосфера, охрана природы.',
  },
]

export const SUBSECTIONS: Subsection[] = [
  // Раздел 1
  { id: 'sub-1.1', sectionId: 'sec-1', code: '1.1', title: 'Предмет и методы биологии' },
  { id: 'sub-1.2', sectionId: 'sec-1', code: '1.2', title: 'Живые системы и их свойства' },
  // Раздел 2 — клетка
  { id: 'sub-2.1', sectionId: 'sec-2', code: '2.1', title: 'Клеточная теория и химический состав' },
  { id: 'sub-2.2', sectionId: 'sec-2', code: '2.3', title: 'Строение клетки и органоидов' },
  { id: 'sub-2.3', sectionId: 'sec-2', code: '2.4', title: 'Обмен веществ и превращение энергии' },
  { id: 'sub-2.4', sectionId: 'sec-2', code: '2.6', title: 'Клеточный цикл и генетическая информация' },
  // Раздел 3 — организм
  { id: 'sub-3.1', sectionId: 'sec-3', code: '2.1–3.3', title: 'Строение и функционирование организма' },
  { id: 'sub-3.2', sectionId: 'sec-3', code: '3.1', title: 'Организм как целостная система' },
  // Раздел 4 — многообразие
  { id: 'sub-4.1', sectionId: 'sec-4', code: '3.1', title: 'Систематика и царства живых' },
  { id: 'sub-4.2', sectionId: 'sec-4', code: '3.2–3.6', title: 'Грибы и растения' },
  { id: 'sub-4.3', sectionId: 'sec-4', code: '3.7–3.9', title: 'Животные' },
  // Раздел 5 — человек
  { id: 'sub-5.1', sectionId: 'sec-5', code: '4.1–4.4', title: 'Покровная, кровеносная и дыхательная системы' },
  { id: 'sub-5.2', sectionId: 'sec-5', code: '4.5–4.7', title: 'Питание и выделение' },
  { id: 'sub-5.3', sectionId: 'sec-5', code: '4.8–5.3', title: 'Регуляция и здоровье' },
  // Раздел 6 — эволюция и генетика
  { id: 'sub-6.1', sectionId: 'sec-6', code: '6.1–6.3', title: 'Эволюционная теория' },
  { id: 'sub-6.2', sectionId: 'sec-6', code: '6.4–6.5', title: 'Генетика наследования' },
  { id: 'sub-6.3', sectionId: 'sec-6', code: '6.6–6.7', title: 'Селекция и происхождение человека' },
  // Раздел 7 — экосистемы
  { id: 'sub-7.1', sectionId: 'sec-7', code: '7.1–7.2', title: 'Строение и энергия экосистем' },
  { id: 'sub-7.2', sectionId: 'sec-7', code: '7.3–7.5', title: 'Круговорот веществ и биосфера' },
]

interface TopicSeed {
  code: string
  title: string
  difficulty: 1 | 2 | 3
  minutes: number
  lab?: LabId
}

const SEEDS: Record<string, TopicSeed[]> = {
  'sub-1.1': [
    { code: '1.1', title: 'Биология как комплексная наука', difficulty: 1, minutes: 45 },
    { code: '1.2', title: 'Методы биологического познания', difficulty: 1, minutes: 60 },
  ],
  'sub-1.2': [
    { code: '1.2', title: 'Свойства живых систем', difficulty: 1, minutes: 50 },
    { code: '1.2', title: 'Уровневая организация живой природы', difficulty: 2, minutes: 50 },
  ],
  'sub-2.1': [
    { code: '2.1', title: 'Клеточная теория и структурно-функциональная единица живого', difficulty: 2, minutes: 75, lab: 'cell3d' },
    { code: '2.1', title: 'Методы молекулярной и клеточной биологии', difficulty: 2, minutes: 70, lab: 'microscope' },
    { code: '2.2', title: 'Вода и неорганические вещества в клетке', difficulty: 1, minutes: 50, lab: 'molecules' },
    { code: '2.2', title: 'Белки: строение, свойства и функции', difficulty: 2, minutes: 80, lab: 'molecules' },
    { code: '2.2', title: 'Нуклеиновые кислоты: ДНК и РНК', difficulty: 2, minutes: 80, lab: 'molecules' },
    { code: '2.3', title: 'Биологические мембраны и транспорт веществ', difficulty: 2, minutes: 80, lab: 'cell3d' },
  ],
  'sub-2.2': [
    { code: '2.3', title: 'Прокариотическая и эукариотическая клетка', difficulty: 2, minutes: 80, lab: 'cell3d' },
    { code: '2.3', title: 'Плазматическая мембрана и цитоплазма', difficulty: 2, minutes: 70, lab: 'cell3d' },
    { code: '2.3', title: 'Одномембранные органоиды: эндоплазматическая сеть, аппарат Гольджи, лизосомы', difficulty: 2, minutes: 90, lab: 'organelles' },
    { code: '2.3', title: 'Митохондрии: строение и функция', difficulty: 2, minutes: 80, lab: 'organelles' },
    { code: '2.3', title: 'Пластиды и хлоропласты', difficulty: 2, minutes: 75, lab: 'organelles' },
    { code: '2.3', title: 'Ядро клетки и хроматин', difficulty: 2, minutes: 80, lab: 'organelles' },
    { code: '2.3', title: 'Рибосомы, центросома и цитоскелет', difficulty: 2, minutes: 70, lab: 'organelles' },
  ],
  'sub-2.3': [
    { code: '2.4', title: 'Обмен веществ: ассимиляция и диссимиляция', difficulty: 1, minutes: 50 },
    { code: '2.5', title: 'Энергетический обмен: дыхание и брожение', difficulty: 2, minutes: 90, lab: 'energy' },
    { code: '2.5', title: 'Фотосинтез: процесс и значение', difficulty: 2, minutes: 100, lab: 'photosynthesis' },
  ],
  'sub-2.4': [
    { code: '2.6', title: 'Репликация ДНК', difficulty: 2, minutes: 70, lab: 'biosynthesis' },
    { code: '2.6', title: 'Клеточный цикл и митоз', difficulty: 2, minutes: 90, lab: 'mitosis' },
    { code: '2.7', title: 'Мейоз', difficulty: 3, minutes: 90, lab: 'mitosis' },
    { code: '2.8', title: 'Гены и генетический код', difficulty: 2, minutes: 80, lab: 'biosynthesis' },
    { code: '2.8', title: 'Биосинтез белка: транскрипция и трансляция', difficulty: 3, minutes: 100, lab: 'biosynthesis' },
  ],
  'sub-3.1': [
    { code: '2.1–3.3', title: 'Ткани многоклеточного организма', difficulty: 2, minutes: 90, lab: 'microscope' },
    { code: '3.1', title: 'Образование органов и систем органов', difficulty: 2, minutes: 70, lab: 'atlas' },
    { code: '2.4', title: 'Питание организма на уровне клетки и организма', difficulty: 2, minutes: 70, lab: 'digestive' },
    { code: '3.2', title: 'Движение и скелетно-мышечная система', difficulty: 2, minutes: 70, lab: 'atlas' },
  ],
  'sub-3.2': [
    { code: '3.3', title: 'Гомеостаз и регуляция жизненных процессов', difficulty: 2, minutes: 70, lab: 'nervous' },
    { code: '3.3', title: 'Размножение и развитие организмов', difficulty: 2, minutes: 80 },
  ],
  'sub-4.1': [
    { code: '3.1', title: 'Систематические категории и биологическая номенклатура', difficulty: 1, minutes: 60 },
    { code: '3.1', title: 'Основные уровни классификации живого', difficulty: 1, minutes: 50 },
  ],
  'sub-4.2': [
    { code: '3.2', title: 'Бактерии и археи', difficulty: 2, minutes: 70, lab: 'microscope' },
    { code: '3.3', title: 'Грибы: строение и значение', difficulty: 2, minutes: 70, lab: 'microscope' },
    { code: '3.4', title: 'Низшие растения: водоросли, мхи, плауны, папоротники', difficulty: 2, minutes: 90, lab: 'botany' },
    { code: '3.5', title: 'Гнездосеменные и покрытосеменные растения', difficulty: 2, minutes: 90, lab: 'botany' },
    { code: '3.6', title: 'Жизненные циклы растений', difficulty: 2, minutes: 80, lab: 'lifecycles' },
  ],
  'sub-4.3': [
    { code: '3.7', title: 'Низшие животные: беспозвоночные', difficulty: 2, minutes: 90, lab: 'zoology' },
    { code: '3.8', title: 'Хордовые: рыбы, земноводные, пресмыкающиеся', difficulty: 2, minutes: 90, lab: 'zoology' },
    { code: '3.9', title: 'Птицы, млекопитающие и человека', difficulty: 2, minutes: 80, lab: 'zoology' },
  ],
  'sub-5.1': [
    { code: '4.1', title: 'Кожа и покровная система', difficulty: 1, minutes: 50, lab: 'microscope' },
    { code: '4.2', title: 'Кровь и кровеносная система', difficulty: 2, minutes: 80, lab: 'heart' },
    { code: '4.3', title: 'Лимфа и кроветворение', difficulty: 2, minutes: 60 },
    { code: '4.4', title: 'Дыхательная система и газообмен', difficulty: 2, minutes: 80, lab: 'respiratory' },
  ],
  'sub-5.2': [
    { code: '4.5', title: 'Питательная система: органы и пищеварение', difficulty: 2, minutes: 90, lab: 'digestive' },
    { code: '4.6', title: 'Выделительная система и образование мочи', difficulty: 2, minutes: 80, lab: 'physiology' },
    { code: '4.7', title: 'Печень и внутренняя среда организма', difficulty: 2, minutes: 70 },
  ],
  'sub-5.3': [
    { code: '4.8', title: 'Нервная система: нейрон, рефлекс, мозг', difficulty: 2, minutes: 90, lab: 'nervous' },
    { code: '4.9', title: 'Эндокринная система и гуморальная регуляция', difficulty: 2, minutes: 80, lab: 'physiology' },
    { code: '5.1', title: 'Сенсорные системы: зрение и слух', difficulty: 2, minutes: 80, lab: 'physiology' },
    { code: '5.2', title: 'Терморегуляция и физиологические циклы', difficulty: 2, minutes: 60 },
    { code: '5.3', title: 'Здоровье человека и профилактика заболеваний', difficulty: 1, minutes: 60 },
  ],
  'sub-6.1': [
    { code: '6.1', title: 'Теория эволюции: ламаркизм и дарвинизм', difficulty: 2, minutes: 90, lab: 'evolution' },
    { code: '6.2', title: 'Доказательства эволюции живых организмов', difficulty: 2, minutes: 80, lab: 'evolution' },
    { code: '6.3', title: 'Эволюция на популяционном уровне', difficulty: 3, minutes: 80, lab: 'evolution' },
  ],
  'sub-6.2': [
    { code: '6.4', title: 'Генетика: моно-, дигибридное и анализирующее скрещивание', difficulty: 3, minutes: 110, lab: 'genetics' },
    { code: '6.5', title: 'Наследование признаков: полигенные и взаимодействующие гены', difficulty: 3, minutes: 90, lab: 'genetics' },
  ],
  'sub-6.3': [
    { code: '6.6', title: 'Селекция: естественный и искусственный выбор', difficulty: 2, minutes: 70, lab: 'genetics' },
    { code: '6.7', title: 'Происхождение человека', difficulty: 2, minutes: 70, lab: 'evolution' },
  ],
  'sub-7.1': [
    { code: '7.1', title: 'Экосистема: состав, структура и свойства', difficulty: 2, minutes: 80, lab: 'ecology' },
    { code: '7.2', title: 'Трофические цепи, пирамиды и закономерности передачи энергии', difficulty: 2, minutes: 80, lab: 'ecology' },
  ],
  'sub-7.2': [
    { code: '7.3', title: 'Круговорот веществ в биосфере', difficulty: 2, minutes: 80, lab: 'ecology' },
    { code: '7.4', title: 'Биосфера и биологическое разнообразие', difficulty: 2, minutes: 70 },
    { code: '7.5', title: 'Воздействие человека на природу и охрана окружающей среды', difficulty: 1, minutes: 60 },
  ],
}

export const TOPICS: Topic[] = []
let counter = 0
for (const sub of SUBSECTIONS) {
  for (const seed of SEEDS[sub.id] ?? []) {
    counter += 1
    TOPICS.push({
      id: `topic-${String(counter).padStart(2, '0')}`,
      sectionId: sub.sectionId,
      subsectionId: sub.id,
      code: seed.code,
      title: seed.title,
      difficulty: seed.difficulty,
      minutes: seed.minutes,
      lab: seed.lab,
    })
  }
}

export const TOPICS_BY_ID: Record<string, Topic> = Object.fromEntries(
  TOPICS.map((t) => [t.id, t]),
)

export function topicsOfSection(sectionId: string): Topic[] {
  return TOPICS.filter((t) => t.sectionId === sectionId)
}

export function sectionsWithTopics(): { section: Section; subsections: Subsection[]; topics: Topic[] }[] {
  return SECTIONS.map((section) => ({
    section,
    subsections: SUBSECTIONS.filter((s) => s.sectionId === section.id),
    topics: TOPICS.filter((t) => t.sectionId === section.id),
  }))
}

export const TOTAL_TOPICS = TOPICS.length
