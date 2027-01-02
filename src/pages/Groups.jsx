import { useEffect, useState } from 'react'
import AmountInput from '../components/AmountInput'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import MembershipPreview from '../components/MembershipPreview'
import GroupActivity from '../components/GroupActivity'
import { createSusuGroup, deleteSusuGroup, fetchMember, fetchSusuGroups, updateSusuMembers } from '../api/community'
import { useAuth } from '../hooks/useAuth'
import { formatDate, formatMoney, todayISO } from '../lib/format'
import { susuRound, toPesewas } from '../lib/money'
import { appendMember, memberId, memberOrder } from '../lib/susu'

function GroupCard({ group, userId, onUpdate, onDelete }) {
  const [newMember, setNewMember] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [names, setNames] = useState({})
  const [foundMember, setFoundMember] = useState(null)
  const round = susuRound(group, todayISO())

  useEffect(() => {
    let active = true
    Promise.all(group.payoutOrder.map((id) => fetchMember(id).catch(() => ({ id, name: `Member ${id}` }))))
      .then((members) => { if (active) setNames(Object.fromEntries(members.map((member) => [member.id, member.name]))) })
    return () => { active = false }
  }, [group.payoutOrder])

  async function findMember() {
    setError(''); setFoundMember(null); setBusy(true)
    try {
      const id = memberId(newMember)
      if (!id) throw new Error('Enter a valid member ID.')
      appendMember(group.payoutOrder, id)
      setFoundMember(await fetchMember(id))
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }

  async function addMember(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (!foundMember || Number(newMember) !== Number(foundMember.id)) throw new Error('Look up the member first.')
      const order = appendMember(group.payoutOrder, newMember)
      const updated = await updateSusuMembers(group.id, order)
      onUpdate(updated)
      setNewMember('')
      setFoundMember(null)
    } catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }

  async function removeGroup() {
    setError('')
    setBusy(true)
    try {
      await deleteSusuGroup(group.id)
      onDelete(group.id)
    } catch (failure) { setError(failure.message); setConfirmDelete(false) } finally { setBusy(false) }
  }

  return <article className="spend-summary">
    <h3>{group.name}</h3>
    {group.code && <p>Group code <strong>#{group.code}</strong></p>}
    <p>{formatMoney(group.contributionAmount, { withSymbol: true })} every {group.frequencyDays} days</p>
    <p>Starts {formatDate(group.startDate)} · Current recipient ID {round.recipientId}</p>
    <MembershipPreview group={group} userId={userId} names={names} />
    <GroupActivity group={group} names={names} />
    <form className="form-grid" onSubmit={addMember}>
      <label className="field">Member ID<input inputMode="numeric" value={newMember} onChange={(event) => { setNewMember(event.target.value); setFoundMember(null) }} required /></label>
      <button type="button" className="btn btn--secondary" disabled={busy || !newMember} onClick={findMember}>Look up member</button>
      {foundMember && <p>Student found · {foundMember.name} (ID {foundMember.id})</p>}
      <button className="btn btn--secondary" disabled={busy || !foundMember}>Add member</button>
    </form>
    {confirmDelete ? <div className="form-grid">
      <p>Delete {group.name}? This cannot be undone. Groups with recorded activity cannot be deleted.</p>
      <button type="button" className="btn btn--primary" disabled={busy} onClick={removeGroup}>Confirm delete</button>
      <button type="button" className="btn btn--secondary" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</button>
    </div> : <button type="button" className="btn btn--secondary" disabled={busy} onClick={() => setConfirmDelete(true)}>Delete group</button>}
    {error && <p className="form-alert" role="alert">{error}</p>}
  </article>
}

export default function Groups() {
  const { user } = useAuth()
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [frequency, setFrequency] = useState('7')
  const [startDate, setStartDate] = useState(todayISO())
  const [members, setMembers] = useState('')

  useEffect(() => {
    let active = true
    if (!user?.id) return () => { active = false }
    fetchSusuGroups().then((rows) => {
      if (active) setGroups(Array.isArray(rows) ? rows.filter((group) =>
        group.payoutOrder?.some((id) => Number(id) === Number(user.id))) : [])
    }).catch((failure) => { if (active) setError(failure.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user?.id])

  async function createGroup(event) {
    event.preventDefault()
    setFormError('')
    setBusy(true)
    try {
      const contributionAmount = toPesewas(amount)
      const frequencyDays = memberId(frequency)
      if (!name.trim() || !Number.isSafeInteger(contributionAmount) || contributionAmount <= 0 || !frequencyDays || !startDate) {
        throw new Error('Enter a name, positive contribution, frequency and start date.')
      }
      const payoutOrder = memberOrder(user.id, members)
      const group = await createSusuGroup({ name: name.trim(), contributionAmount, frequencyDays, startDate, payoutOrder })
      setGroups((current) => [...current, group])
      setName(''); setAmount(''); setMembers('')
    } catch (failure) { setFormError(failure.message) } finally { setBusy(false) }
  }

  function updateGroup(updated) {
    setGroups((current) => current.map((group) => group.id === updated.id ? updated : group))
  }

  function removeGroup(id) {
    setGroups((current) => current.filter((group) => group.id !== id))
  }

  return <div className="page">
    <header className="page-head"><div>
      <p className="eyebrow">Groups</p><h1>Money with your people</h1>
      <p className="page-sub">Track Susu contributions and payout turns.</p>
    </div></header>
    <section className="card">
      <h2>Your Susu groups</h2>
      <p>Your member ID is <strong>{user?.id}</strong>. Share it with friends who want to add you to a group.</p>
      {loading && <p>Loading groups…</p>}
      {error && <p className="form-alert" role="alert">{error}</p>}
      {!loading && !error && !groups.length && <EmptyState icon="users" title="No susu groups yet" description="Create a group below to get started." />}
      {groups.map((group) => <GroupCard key={group.id} group={group} userId={user?.id} onUpdate={updateGroup} onDelete={removeGroup} />)}
    </section>
    <section className="card">
      <h2>Create Susu Group</h2>
      <form className="form-grid" onSubmit={createGroup}>
        <label className="field">Group name<input value={name} maxLength={80} onChange={(event) => setName(event.target.value)} required /></label>
        <AmountInput label="Contribution per member" value={amount} onChange={setAmount} />
        <label className="field">Days per round<input type="number" min="1" step="1" value={frequency} onChange={(event) => setFrequency(event.target.value)} required /></label>
        <label className="field">Start date<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required /></label>
        <label className="field">Other member IDs (optional)<input value={members} placeholder="e.g. 3, 8" onChange={(event) => setMembers(event.target.value)} /></label>
        <p className="card-note">Your ID comes first in the payout order, followed by the IDs you enter.</p>
        {formError && <p className="form-alert" role="alert">{formError}</p>}
        <button className="btn btn--primary" disabled={busy}><Icon name="users" size={20} /> Create Susu Group</button>
      </form>
    </section>
    <section className="card"><h2>Shared bills</h2>
      <EmptyState icon="receipt" title="No shared bills yet" description="Shared bill entry is not available on this screen yet." />
    </section>
  </div>
}
