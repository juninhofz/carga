import { useState } from 'react'
import { useUI } from '../store/useUI.js'
import { exercisePicker } from '../sheets.jsx'
import { exerciseNameText } from '../lib/format.js'
import Icon from './Icon.jsx'

/* CARGA: a sheet to pick several exercises, one list: "Escolher os exercícios de hoje" on the Start
   screen (today's session built from them) and "Quais exercícios" on a challenge post (what was
   done on that day). The library picker is the one the workout uses (search, muscle, equipment);
   each exercise tapped there is added here and the picker stays open for the next one. */
function PickExercises({ title, hint, confirm, initial, onDone, close }) {
  const [list, setList] = useState(initial || [])
  const add = ex => setList(l => (l.some(x => x.id === ex.id) ? l : [...l, ex]))
  const open = () => {
    const p = exercisePicker((ex, quick) => { add(ex); if (!quick) p.close() }, { title: 'Escolher exercício' })
  }
  return <div className="pkx">
    <h3 style={{ margin: 0 }}>{title}</h3>
    {hint && <p className="muted small" style={{ margin: '4px 0 10px' }}>{hint}</p>}
    <div className="pkx-list">{list.map((ex, i) => <div key={ex.id} className="pkx-row">
      <b>{i + 1}</b><span>{exerciseNameText(ex)}</span>
      <button type="button" className="iconbtn" aria-label={'Tirar ' + exerciseNameText(ex)} onClick={() => setList(l => l.filter(x => x.id !== ex.id))}><Icon name="xmark" /></button>
    </div>)}</div>
    <button type="button" className="cg-btn ghost" onClick={open}><Icon name="plus" />{list.length ? 'Adicionar mais um' : 'Adicionar exercício'}</button>
    <button type="button" className="cg-btn" disabled={!list.length} onClick={() => { close(); onDone(list) }}>{confirm}{list.length ? ' (' + list.length + ')' : ''}</button>
  </div>
}

/** Opens it; `onDone(exercises)` gets the picked ones (catalogue entries), in order. */
export function pickExercisesSheet({ title = 'Escolher os exercícios', hint = '', confirm = 'Pronto', initial = [], onDone }) {
  return useUI.getState().openSheet(close => <PickExercises title={title} hint={hint} confirm={confirm} initial={initial} onDone={onDone} close={close} />)
}
