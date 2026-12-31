import type { StudyNotes } from '../../core/types'
import { NOTES_SEC1 } from './notes-sec1'
import { NOTES_SEC2A } from './notes-sec2a'
import { NOTES_SEC2B } from './notes-sec2b'
import { NOTES_SEC3 } from './notes-sec3'
import { NOTES_SEC4 } from './notes-sec4'
import { NOTES_SEC5 } from './notes-sec5'
import { NOTES_SEC6, NOTES_SEC7 } from './notes-sec67'

/** Все конспекты платформы: 65 тем по 7 разделам (кодификатор ФИПИ 2027). */
export const ALL_NOTES: StudyNotes[] = [
  ...NOTES_SEC1,
  ...NOTES_SEC2A,
  ...NOTES_SEC2B,
  ...NOTES_SEC3,
  ...NOTES_SEC4,
  ...NOTES_SEC5,
  ...NOTES_SEC6,
  ...NOTES_SEC7,
]

export const NOTES_BY_ID = new Map(ALL_NOTES.map((n) => [n.topicId, n]))
