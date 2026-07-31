import { Boxes, TrendingDown, Truck } from 'lucide-react'
import Badge from '../components/Badge.jsx'
import { useData } from '../context/DataContext.jsx'

export default function InventoryPage() {
  const { inventory, deployments } = useData()

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">AI resource tracking</p>
          <h1>Inventory and deployment stock</h1>
        </div>
        <span className="pill blue">{deployments.length} active deployment records</span>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2>Tracked stock</h2>
          <Boxes size={22} />
        </div>
        <div className="inventory-grid">
          {inventory.map((item) => {
            const total = Number(item.available) + Number(item.deployed) + Number(item.reserved || 0)
            const low = item.available <= Math.max(10, total * 0.15)
            return (
              <article className="inventory-card" key={item.id}>
                <header>
                  <h3>{item.item_name}</h3>
                  <Badge value={low ? 'High' : 'active'}>{low ? 'Low stock' : 'Healthy'}</Badge>
                </header>
                <p>{item.organisation?.name}</p>
                <div className="inventory-numbers">
                  <span><strong>{item.available}</strong> available</span>
                  <span><strong>{item.deployed}</strong> deployed</span>
                  <span><strong>{item.reserved || 0}</strong> reserved</span>
                </div>
                <small>{item.notes}</small>
              </article>
            )
          })}
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>Deployment ledger</h2>
          <Truck size={22} />
        </div>
        {deployments.length === 0 ? (
          <div className="empty-state">
            Accepted resource requests will appear here and automatically reduce available stock.
          </div>
        ) : (
          <div className="stack-list">
            {deployments.map((deployment) => (
              <article className="ledger-row" key={deployment.id}>
                <TrendingDown size={19} />
                <span>
                  <strong>{deployment.quantity} {deployment.resource_key.replaceAll('_', ' ')}</strong>
                  <small>Status: {deployment.status}</small>
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  )
}
