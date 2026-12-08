import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'

export default function Spend() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Spend</p>
          <h1>Spending</h1>
          <p className="page-sub">Every MoMo, cash and one-off expense in one place.</p>
        </div>
        <Link to="/spend" className="btn btn--primary">
          <Icon name="plus" size={20} />
          Add expense
        </Link>
      </header>

      <div className="grid-2">
        <section className="card" aria-labelledby="spend-list-title">
          <div className="card-head">
            <div>
              <h2 id="spend-list-title">Recent activity</h2>
              <p>Newest first, grouped by the day you spent it.</p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="receipt" size={22} />
            </span>
          </div>
          <EmptyState
            icon="receipt"
            title="No spending yet"
            description="When you log an expense, it shows here with its category, method and MoMo fee."
            action={
              <Link to="/spend" className="btn btn--primary">
                Log your first expense
              </Link>
            }
          />
        </section>

        <section className="card" aria-labelledby="spend-summary-title">
          <h2 id="spend-summary-title">This allowance</h2>
          <dl className="detail-list">
            <div>
              <dt>Allowance received</dt>
              <dd>—</dd>
            </div>
            <div>
              <dt>Spent so far</dt>
              <dd>—</dd>
            </div>
            <div>
              <dt>Balance left</dt>
              <dd>—</dd>
            </div>
            <div>
              <dt>Safe to spend today</dt>
              <dd>—</dd>
            </div>
          </dl>
          <p className="card-note">
            These figures fill in as soon as your allowance and first expense are saved.
          </p>
        </section>
      </div>
    </div>
  )
}
