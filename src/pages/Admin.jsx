import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'

const STATS = [
  { label: 'Students', value: '—', icon: 'users' },
  { label: 'Campuses', value: '—', icon: 'building' },
  { label: 'Logged this week', value: '—', icon: 'receipt' },
]

export default function Admin() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Campus dashboard</h1>
          <p className="page-sub">Anonymous, campus-wide totals only.</p>
        </div>
      </header>

      <div className="stat-grid">
        {STATS.map((stat) => (
          <section key={stat.label} className="card stat-card">
            <span className="card-icon" aria-hidden="true">
              <Icon name={stat.icon} size={22} />
            </span>
            <p className="stat-card__value">{stat.value}</p>
            <p className="stat-card__label">{stat.label}</p>
          </section>
        ))}
      </div>

      <section className="card" aria-labelledby="admin-empty-title">
        <div className="card-head">
          <div>
            <h2 id="admin-empty-title">Spending by category</h2>
            <p>Campuses with fewer than five students stay hidden.</p>
          </div>
          <span className="badge badge--ok">
            <Icon name="shield" size={14} />
            Private
          </span>
        </div>
        <EmptyState
          icon="chart"
          title="No totals yet"
          description="As students log spending, anonymous category totals will appear here."
        />
      </section>

      <section className="card" aria-labelledby="admin-privacy-title">
        <h2 id="admin-privacy-title">What admins can and cannot see</h2>
        <dl className="detail-list">
          <div>
            <dt>Campus totals by category</dt>
            <dd>Visible</dd>
          </div>
          <div>
            <dt>Default categories and MoMo rates</dt>
            <dd>Editable</dd>
          </div>
          <div>
            <dt>Any individual student&apos;s records</dt>
            <dd>Never</dd>
          </div>
          <div>
            <dt>Campuses with fewer than 5 students</dt>
            <dd>Hidden</dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
