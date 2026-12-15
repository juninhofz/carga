// @vitest-environment happy-dom
// Posting a workout forgotten yesterday: the photo post gets a day and the exercises done; a
// challenge that had not started on that day cannot take it; the check-in goes out for that day.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { MemoryRouter } from 'react-router-dom'

const sent = []
const day = n => { const d = new Date(Date.now() - n * 86400000); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') }

vi.mock('../components/CloudAccount.jsx', () => ({ useCloud: sel => sel({ user: { id: 'u1', name: 'Eu' }, profile: { name: 'Eu' }, numbers: {} }) }))
vi.mock('../components/Notes.jsx', () => ({ NotesBell: () => null }))
vi.mock('../lib/challenges-group.js', async orig => {
  const m = await orig()
  return {
    ...m,
    myChallenges: async () => [
      { id: 'old', name: 'Desafio antigo', scoring: 'days', starts: day(10), ends: day(-10), members: [], people: {} },
      { id: 'new', name: 'Desafio de hoje', scoring: 'days', starts: day(0), ends: day(-20), members: [], people: {} },
    ],
    postCheckin: vi.fn(async (ids, activity) => { sent.push({ ids, activity }); return ids }),
  }
})

const { PostCheckin } = await import('./Challenges.jsx')

let host, root
const flush = async () => { for (let i = 0; i < 6; i++) await act(async () => { await new Promise(r => setTimeout(r, 0)) }) }
const click = el => act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
const text = () => host.textContent

beforeEach(async () => {
  sent.length = 0
  host = document.createElement('div'); document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => { root.render(<MemoryRouter><PostCheckin /></MemoryRouter>) })
  await flush()
})

describe('posting a workout for another day', () => {
  it('asks when it was, and offers to pick the exercises, in the photo mode', async () => {
    // no recorded activity in this profile: the photo mode opens by itself
    expect(text()).toContain('Quando foi?')
    expect(text()).toContain('Hoje')
    expect(text()).toContain('Ontem')
    expect(text()).toContain('Escolher os exercícios')
  })

  it('"Ontem" leaves out a challenge that had not started yet and keeps the one that had', async () => {
    const yesterday = [...host.querySelectorAll('button')].find(b => b.textContent === 'Ontem')
    click(yesterday)
    await flush()
    const boxes = [...host.querySelectorAll('.cg-checks label')]
    const byName = n => boxes.find(l => l.textContent.includes(n))
    expect(byName('Desafio antigo').querySelector('input').disabled).toBe(false)
    expect(byName('Desafio de hoje').querySelector('input').disabled).toBe(true)
    expect(byName('Desafio de hoje').textContent).toContain('ainda não tinha começado')
    expect(text()).toContain('Vai valer no dia do treino')
  })
})
