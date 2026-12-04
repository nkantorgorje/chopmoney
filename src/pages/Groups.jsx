import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'

export default function Groups() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Groups</p>
          <h1>Money with your people</h1>
          <p className="page-sub">Susu contributions and shared bills, without the group-chat maths.</p>
        </div>
      </header>

      <div className="grid-2">
        <section className="card" aria-labelledby="susu-title">
          <div className="card-head">
            <div>
              <h2 id="susu-title">Susu groups</h2>
              <p>Everyone contributes, everyone gets a turn.</p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="users" size={22} />
            </span>
          </div>
          <EmptyState
            icon="users"
            title="No susu groups yet"
            description="Start a round with friends or join one with a group code. You will see whose turn it is and who has paid."
          />
        </section>

        <section className="card" aria-labelledby="bills-title">
          <div className="card-head">
            <div>
              <h2 id="bills-title">Shared bills</h2>
              <p>Split rent, food or a taxi fairly.</p>
            </div>
            <span className="card-icon" aria-hidden="true">
              <Icon name="receipt" size={22} />
            </span>
          </div>
          <EmptyState
            icon="receipt"
            title="No shared bills yet"
            description="Add a bill, choose who shared it, and ChopMoney works out the fewest payments to settle up."
          />
        </section>
      </div>

      <section className="card" aria-labelledby="groups-note-title">
        <h2 id="groups-note-title">Your private money stays private</h2>
        <p className="card-note">
          Group members only see the bills and contributions they share with you — never
          your personal transactions.
        </p>
      </section>
    </div>
  )
}
