import { useState } from 'react'

export default function MembershipPreview({ group, userId, names = {} }) {
  const [selection, setSelection] = useState(null)
  const remaining = selection ? group.payoutOrder.filter((id) => String(id) !== String(selection.id)) : []

  return <div className="form-grid">
    <h4>Payout order</h4>
    <ol>
      {group.payoutOrder.map((id) => <li key={id}>
        {names[id] || `Member ID ${id}`} · ID {id}{' '}
        <button type="button" className="btn btn--secondary" onClick={() => setSelection({ kind: 'remove', id })}>Preview removal</button>
      </li>)}
    </ol>
    <button type="button" className="btn btn--secondary" onClick={() => setSelection({ kind: 'leave', id: userId })}>Preview leaving group</button>
    {selection && <section className="spend-summary" aria-label="Membership change preview">
      <h3>{selection.kind === 'leave' ? 'Leave group' : 'Remove member'}</h3>
      <p>{selection.kind === 'leave' ? 'Leave' : `Remove member ID ${selection.id} from`} {group.name}?</p>
      <p>Proposed payout order: {remaining.length ? remaining.map((id) => `ID ${id}`).join(', ') : 'No members remaining'}.</p>
      <p>Outstanding contributions and past payouts need to be checked before this change.</p>
      <p className="card-note">Preview only. Membership changes are not connected yet.</p>
      <button type="button" className="btn btn--secondary" onClick={() => setSelection(null)}>Close preview</button>
    </section>}
  </div>
}
