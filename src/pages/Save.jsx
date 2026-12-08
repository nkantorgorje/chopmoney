import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'

export default function Save() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Save</p>
          <h1>Jars and fees</h1>
          <p className="page-sub">Set money aside for goals and the bills you know are coming.</p>
        </div>
      </header>

      <div className="grid-2">
        <section className="card" aria-labelledby="jars-title">
          <div className="card-head">
            <div>
              <h2 id="jars-title">Savings jars</h2>
              <p>Small deposits that add up.</p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="jar" size={22} />
            </span>
          </div>
          <EmptyState
            icon="jar"
            title="No jars yet"
            description="Create a jar for rent, a laptop or a rainy day, then watch the progress bar fill up."
            action={
              <Link to="/save" className="btn btn--primary">
                Create a jar
              </Link>
            }
          />
        </section>

        <section className="card" aria-labelledby="fees-title">
          <div className="card-head">
            <div>
              <h2 id="fees-title">Yearly fees</h2>
              <p>Spread a big bill over the months before it is due.</p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="calendar" size={22} />
            </span>
          </div>
          <EmptyState
            icon="calendar"
            title="No fees planned"
            description="Add hostel or school fees and ChopMoney works out what to set aside each month."
            action={
              <Link to="/save" className="btn btn--secondary">
                Plan a fee
              </Link>
            }
          />
        </section>
      </div>

      <section className="card" aria-labelledby="save-note-title">
        <h2 id="save-note-title">How saving affects your balance</h2>
        <p className="card-note">
          A deposit leaves your spendable balance and raises the jar. The money is yours —
          it is just held back from today&apos;s safe-to-spend.
        </p>
      </section>
    </div>
  )
}
