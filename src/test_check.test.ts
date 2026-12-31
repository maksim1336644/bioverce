import { describe, it } from 'vitest'
import { generateQuestionsForNotes } from '/home/user/bioverce/src/core/questionGen'
import { ALL_NOTES } from '/home/user/bioverce/src/data/notes'

describe('counts', () => {
  it('prints counts', () => {
    const bank = generateQuestionsForNotes(ALL_NOTES, ALL_NOTES, 70)
    const counts: Record<string, number> = {}
    for (const q of bank) counts[q.topicId] = (counts[q.topicId] || 0) + 1
    const rows = ALL_NOTES.map((n) => `${n.topicId} ${n.codifier} ${counts[n.topicId] || 0}`)
    console.log(rows.join('\n'))
    console.log('MIN', Math.min(...ALL_NOTES.map((n) => counts[n.topicId] || 0)))
    console.log('TOTAL', bank.length)
  })
})
