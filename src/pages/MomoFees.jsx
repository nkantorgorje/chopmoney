import { useEffect, useState } from 'react'
import AmountInput from '../components/AmountInput'
import { request } from '../api/http'
import { formatMoney } from '../lib/format'
import { momoFee, toPesewas } from '../lib/money'

export default function MomoFees() {
  const [rates, setRates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [provider, setProvider] = useState('')
  const [txType, setTxType] = useState('')
  const [amount, setAmount] = useState('')

  useEffect(() => {
    let active = true
    request('/momoRates').then((rows) => {
      if (active) setRates(Array.isArray(rows) ? rows : [])
    }).catch(() => {
      if (active) setError('Could not load MoMo rates. Please try again.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const providers = [...new Set(rates.map((rate) => rate.provider))]
  const types = [...new Set(rates.filter((rate) => rate.provider === provider).map((rate) => rate.txType))]
  const pesewas = toPesewas(amount)
  const validAmount = Number.isSafeInteger(pesewas) && pesewas > 0
  const quote = provider && txType && validAmount ? momoFee(rates, provider, txType, pesewas) : null

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Calculator</p>
          <h1>MoMo fees</h1>
          <p className="page-sub">Estimate the cost before sending money.</p>
        </div>
      </header>
      <section className="card" aria-labelledby="calculator-title">
        <h2 id="calculator-title">Transfer details</h2>
        {rates.some((rate) => rate.illustrative) && <p className="card-note">Demo MoMo rates are illustrative and do not represent provider tariffs.</p>}
        {loading && <p role="status">Loading rates…</p>}
        {error && <p role="alert">{error}</p>}
        {!loading && !error && !rates.length && <p role="status">MoMo rates have not been configured yet.</p>}
        <div className="form-grid">
          <label className="field">
            Provider
            <select value={provider} onChange={(event) => { setProvider(event.target.value); setTxType('') }}>
              <option value="">Choose provider</option>
              {providers.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <label className="field">
            Transfer type
            <select value={txType} disabled={!provider} onChange={(event) => setTxType(event.target.value)}>
              <option value="">Choose type</option>
              {types.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
          <AmountInput label="Amount to send" value={amount} onChange={setAmount} />
        </div>
        <div aria-live="polite" className="spend-summary">
          {quote ? (
            <dl className="detail-list">
              <div><dt>Transfer fee</dt><dd>{formatMoney(quote.fee, { withSymbol: true })}</dd></div>
              <div><dt>Total cost</dt><dd>{formatMoney(quote.total, { withSymbol: true })}</dd></div>
            </dl>
          ) : <p>{provider && txType && validAmount ? 'No rate covers this amount.' : 'Choose a provider, transfer type and amount to see the fee.'}</p>}
        </div>
      </section>
    </div>
  )
}
