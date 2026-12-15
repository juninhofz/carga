// @vitest-environment happy-dom
// "Escolher os exercícios de hoje": the session starts from exactly the exercises picked, in order,
// instead of today's planned routine.
import { describe, it, expect, vi } from 'vitest'

vi.mock('./nav.js', async o => ({ ...(await o()), navToWorkout: vi.fn() }))

describe('a session started from picked exercises', () => {
  it('has those exercises, in that order, with the library start for each, and no routine', async () => {
    const { useStore } = await import('../store/useStore.js')
    const { startChosen } = await import('../sheets.jsx')
    const { EXDB } = await import('./exercises.js')
    useStore.getState().update(s => { s.active = null; s.weighIn = false })
    const [a, b, c] = EXDB.filter(e => e.cat !== 'stretching').slice(0, 3)
    startChosen([c, a, b])
    const A = useStore.getState().S.active
    expect(A).toBeTruthy()
    expect(A.entries.map(e => e.id)).toEqual([c.id, a.id, b.id])
    expect(A.routineIds).toEqual([])
    expect(A.entries.every(e => e.sets.length > 0)).toBe(true)
  }, 60000)
  it('does nothing with nothing picked', async () => {
    const { useStore } = await import('../store/useStore.js')
    const { startChosen } = await import('../sheets.jsx')
    useStore.getState().update(s => { s.active = null })
    startChosen([])
    expect(useStore.getState().S.active).toBe(null)
  }, 60000)
})
