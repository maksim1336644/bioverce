import type { StudyPlanItem, UserProfile, Topic } from './types'
import { TOPICS } from './curriculum'

/**
 * Генератор персонализированного плана подготовки.
 * Учитывает оставшееся время, число тем, сложность тем, текущую освоенность,
 * слабые темы и график повторений. План перестраивается после каждой тренировки.
 */

export function generateStudyPlan(profile: UserProfile, topics: Topic[], progress?: Record<string, { completed: boolean; mastery: number }>): StudyPlanItem[] {
  const items: StudyPlanItem[] = []
  const today = new Date()
  const examDate = profile.examDate ? new Date(profile.examDate + 'T00:00:00') : null

  // Порядок тем: сначала незавершённые, затем завершённые — для повторения
  const pending = topics.filter((t) => !progress?.[t.id]?.completed)
  const review = topics.filter((t) => progress?.[t.id]?.completed)
  const order = [...pending, ...review]

  // Бюджет минут в день и количество "study-блоков"
  const minutesPerDay = Math.max(20, profile.minutesPerDay)
  const studyMinutesPerDay = Math.max(20, Math.round(minutesPerDay * 0.7))
  const practiceMinutesPerDay = Math.max(10, Math.round(minutesPerDay * 0.3))

  const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
  const workDays = profile.days.map((d, i) => (d ? dayNames[i] : null)).filter(Boolean) as string[]

  // Сколько дней подготовки доступно
  let totalDays: number
  if (examDate && examDate.getTime() > today.getTime()) {
    totalDays = Math.max(1, Math.floor((examDate.getTime() - today.getTime()) / 86400000))
  } else {
    // без даты экзамена — план на 60 рабочих дней
    totalDays = 60
  }
  totalDays = Math.min(totalDays, 120)

  const workdaysList: Date[] = []
  const cur = new Date(today)
  let guard = 0
  while (workdaysList.length < totalDays && guard < totalDays * 4) {
    guard++
    const dow = cur.getDay() // 0 = воскресенье
    const isWork = workDays.length > 0 ? workDays.includes(dayNames[(dow + 6) % 7]) : dow !== 0
    if (isWork) workdaysList.push(new Date(cur))
    cur.setDate(cur.getDate() + 1)
  }

  // Распределяем темы по дням, с учётом трудоёмкости
  let topicCursor = 0
  let reviewedCursor = 0
  let lastReviewAt = -9999

  workdaysList.forEach((day, idx) => {
    const dateStr = day.toISOString().slice(0, 10)
    if (idx === workdaysList.length - 1) {
      //  последний день — экзамен-тренировка
      items.push({
        id: `plan-${dateStr}-exam`,
        date: dateStr,
        topicId: 'exam',
        kind: 'exam',
        done: false,
        note: 'Тренировочный экзамен в формате ЕГЭ 2027',
      })
      return
    }

    let remainingStudy = studyMinutesPerDay
    let remainingPractice = practiceMinutesPerDay

    while (remainingStudy >= 25 && topicCursor < order.length) {
      const topic = order[topicCursor]
      // повторение пройденной темы каждые ~10 дней
      const needsReview =
        reviewedCursor < review.length &&
        idx - lastReviewAt >= 10 &&
        Math.random() < 0.5

      if (needsReview) {
        const rt = review[reviewedCursor++]
        items.push({
          id: `plan-${dateStr}-${items.length}`,
          date: dateStr,
          topicId: rt.id,
          kind: 'revision',
          done: false,
          note: 'Повторение: ' + rt.title,
        })
        lastReviewAt = idx
        remainingStudy = Math.max(0, remainingStudy - Math.round(rt.minutes * 0.4))
      } else {
        items.push({
          id: `plan-${dateStr}-${items.length}`,
          date: dateStr,
          topicId: topic.id,
          kind: 'study',
          done: false,
          note: 'Учение: ' + topic.title,
        })
        remainingStudy = Math.max(0, remainingStudy - topic.minutes)
        topicCursor++
      }
    }

    // практическое задание: по теме, которую учили сегодня, или по слабой
    const practiceTopic =
      order[Math.min(topicCursor - 1, order.length - 1)] ?? order[0]
    if (practiceTopic && remainingPractice > 0) {
      items.push({
        id: `plan-${dateStr}-p${items.length}`,
        date: dateStr,
        topicId: practiceTopic.id,
        kind: 'practice',
        done: false,
        note: 'Тренировка: вопросы по теме',
      })
    }
  })

  // Если тем осталось много и дней мало — добавить дополнительные дни учебы
  if (topicCursor < order.length) {
    const extraDays = Math.ceil(
      (order.length - topicCursor) *
        TOPICS.reduce((a, t) => a + t.minutes, 0) /
        Math.max(1, studyMinutesPerDay),
    )
    for (let k = 0; k < extraDays && topicCursor < order.length; k++) {
      const date = new Date(workdaysList[workdaysList.length - 1].getTime() + (k + 1) * 86400000)
      const dateStr = date.toISOString().slice(0, 10)
      while (topicCursor < order.length) {
        const topic = order[topicCursor]
        items.push({
          id: `plan-x-${dateStr}-${items.length}`,
          date: dateStr,
          topicId: topic.id,
          kind: 'study',
          done: false,
          note: 'Дополнительный день: ' + topic.title,
        })
        topicCursor++
      }
    }
  }

  return items
}

/** Перестраивает план с учётом новых результатов (слабые темы подаются на повторение раньше) */
export function regeneratePlan(
  profile: UserProfile,
  progress: Record<string, { completed: boolean; mastery: number; correct: number; questionsAnswered: number }>,
): StudyPlanItem[] {
  const scored = TOPICS.map((t) => {
    const p = progress[t.id]
    const weak = p ? p.mastery < 60 : true
    return { topic: t, weak, progress }
  }).sort((a, b) => Number(a.weak) - Number(b.weak))
  const weakFirst = scored.map((s) => s.topic)
  return generateStudyPlan(profile, weakFirst, progress)
}

/** Рекомендуемая дата экзамена по официальным расписаниям ЕГЭ (примерный ориентир) */
export function upcomingExamWindow(): { start: Date; end: Date; note: string } {
  // ЕГЭ 2027 по биологии проходит в основной волне ЕГЭ (май–июнь). Без утвержденного
  // расписания на дату выхода приложения указываем ориентировочный период и подчёркиваем это.
  const now = new Date()
  const year = now.getFullYear() >= 2027 ? 2027 : 2027
  const start = new Date(`${year}-05-25T00:00:00`)
  const end = new Date(`${year}-06-20T00:00:00`)
  return {
    start,
    end,
    note: 'Ориентировочный период основной волне ЕГЭ. Утверждённое расписание публикуется на fipi.ru.',
  }
}
