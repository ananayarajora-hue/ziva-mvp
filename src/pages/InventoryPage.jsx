import { AlertTriangle, Boxes, Droplets, Package, Pill, TrendingDown, Truck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Modal from '../components/Modal.jsx'
import { useData } from '../context/DataContext.jsx'

const mainResources = [
  { key: 'food_packs', label: 'Food packs', icon: Package, threshold: 500 },
  { key: 'water_packs', label: 'Water purification packs', icon: Droplets, threshold: 500 },
  { key: 'medical_kits', label: 'Responder medical kits', icon: Pill, threshold: 25 },
]

function resourceSummary(inventory, key) {
  const rows = inventory.filter((item) => item.resource_key === key)
  return rows.reduce(
    (summary, item) => ({
      available: summary.available + Number(item.available || 0),
      deployed: summary.deployed + Number(item.deployed || 0),
      reserved: summary.reserved + Number(item.reserved || 0),
      unit: item.unit || summary.unit,
      rows: [...summary.rows, item],
    }),
    { available: 0, deployed: 0, reserved: 0, unit: 'units', rows: [] },
  )
}

export default function InventoryPage() {
  const {
    inventory,
    deployments,
    requests,
    reports,
    organisations,
    locations,
    createRequest,
    updateInventoryItem,
    rankPartners,
  } = useData()
  const [selectedStock, setSelectedStock] = useState(null)
  const [stockForm, setStockForm] = useState({ available: '', deployed: '', reserved: '' })
  const [message, setMessage] = useState('')
  const incomingRequest =
    requests.find((request) => request.requesting_organisation?.name === 'UNICEF Medical Unit Bravo') ||
    requests.find((request) => request.status !== 'fulfilled')
  const incomingReport = reports.find((report) => report.id === incomingRequest?.report_id)
  const zivaDesk = organisations.find((organisation) => organisation.id === 'org-ziva-desk')
  const organisationsById = new Map(organisations.map((organisation) => [organisation.id, organisation]))
  const locationsById = new Map(locations.map((location) => [location.id, location]))
  const incomingRecommended = incomingRequest ? rankPartners(incomingRequest)[0] : null

  function stockRecommendation(key, label, summary, threshold) {
    const quantity = Math.max(threshold, Math.ceil((threshold - summary.available) * 1.5))
    const deliveryPoint = key === 'water_packs' ? 'mabini' : key === 'food_packs' ? 'talamban' : 'san-roque'
    const partner = rankPartners({
      location_id: deliveryPoint,
      requesting_organisation_id: zivaDesk?.id,
      resource_key: key,
      resource_label: label,
      quantity,
      rejected_organisation_ids: [],
    })[0]

    if (!partner) {
      return `AI flags this for immediate review. No nearby partner stock is currently recorded for ${label.toLowerCase()}.`
    }

    return `AI suggests requesting ${quantity.toLocaleString()} ${summary.unit} from ${partner.name}: ${partner.available.toLocaleString()} ${summary.unit} available, about ${partner.distance.toFixed(1)} km from the delivery point.`
  }

  function openStockModal(item) {
    setSelectedStock(item)
    setStockForm({
      available: item.available,
      deployed: item.deployed,
      reserved: item.reserved || 0,
    })
    setMessage('')
  }

  async function saveStockUpdate() {
    await updateInventoryItem(selectedStock.id, {
      available: Number(stockForm.available) || 0,
      deployed: Number(stockForm.deployed) || 0,
      reserved: Number(stockForm.reserved) || 0,
      notes: 'Operator updated stock count; AI tracking recalculated automatically.',
    })
    setMessage(`${selectedStock.item_name} stock updated.`)
    setSelectedStock(null)
  }

  async function requestRestock(summary, label, key) {
    const bestPartner = inventory
      .filter((item) => item.resource_key === key && item.organisation_id !== zivaDesk?.id)
      .sort((a, b) => Number(b.available || 0) - Number(a.available || 0))[0]
    await createRequest({
      report_id: null,
      location_id: 'mabini',
      requesting_organisation_id: zivaDesk?.id || null,
      recommended_organisation_id: bestPartner?.organisation_id || null,
      resource_key: key,
      resource_label: label,
      quantity: Math.max(50, Math.round(summary.deployed * 0.35)),
      urgency: summary.available < 50 ? 'Critical' : 'High',
      reason: `AI inventory tracking flagged low ${label.toLowerCase()} stock: ${summary.available} available and ${summary.deployed} deployed.`,
    })
    setMessage(`Restock request created for ${label}.`)
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">AI resource tracking</p>
          <h1>Inventory and deployment stock</h1>
        </div>
        <div className="status-row">
          {message && <span className="pill success">{message}</span>}
          <span className="pill blue">{deployments.length} active deployment records</span>
        </div>
      </div>

      <section className="main-resource-strip" aria-label="Main resource status">
        {mainResources.map(({ key, label, icon: Icon, threshold }) => {
          const summary = resourceSummary(inventory, key)
          const total = summary.available + summary.deployed + summary.reserved
          const percent = total ? Math.round((summary.available / total) * 100) : 0
          const critical = summary.available <= threshold
          return (
            <article className={`main-resource-card ${critical ? 'critical' : ''}`} key={key}>
              <header>
                <Icon size={22} />
                <Badge value={critical ? 'critical' : 'active'}>
                  {critical ? 'Critical shortage' : 'In stock'}
                </Badge>
              </header>
              <h2>{label}</h2>
              <p>
                <strong>{summary.available.toLocaleString()}</strong>
                <span>{summary.unit} available</span>
              </p>
              <div className="stock-meter">
                <i style={{ width: `${Math.max(percent, 4)}%` }} />
              </div>
              <small>
                {summary.deployed.toLocaleString()} deployed · {summary.reserved.toLocaleString()} reserved
              </small>
              {critical && (
                <div className="critical-stock-box">
                  <AlertTriangle size={17} />
                  <span>
                    <strong>Below operating threshold.</strong>
                    {stockRecommendation(key, label, summary, threshold)}
                  </span>
                </div>
              )}
              <div className="resource-card-actions">
                <button onClick={() => openStockModal(summary.rows[0])} disabled={!summary.rows[0]}>
                  Update stock
                </button>
                <button className="primary" onClick={() => requestRestock(summary, label, key)}>
                  Request restock
                </button>
              </div>
            </article>
          )
        })}
      </section>

      {incomingRequest && (
        <section className="panel incoming-request-panel">
          <div>
            <p className="eyebrow">Incoming partner request</p>
            <h2>{incomingRequest.requesting_organisation?.name || 'Partner organisation'} needs {incomingRequest.resource_label.toLowerCase()}</h2>
            <p>
              {incomingRequest.quantity} requested for {incomingReport?.location_name || 'affected community'}.
              {incomingReport?.population_affected
                ? ` ${incomingReport.population_affected.toLocaleString()} people affected.`
                : ''}
            </p>
            {incomingRecommended && (
              <p className="ai-inline-note">
                AI recommends {incomingRecommended.name}: {incomingRecommended.available.toLocaleString()} available,
                {` ${incomingRecommended.distance.toFixed(1)} km from delivery point.`}
              </p>
            )}
          </div>
          <Link className="primary button-link" to={`/inventory/requests/${incomingRequest.id}`}>
            Review acceptance decision
          </Link>
        </section>
      )}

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
                <button onClick={() => openStockModal(item)}>Update stock</button>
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
                  <small>
                    {organisationsById.get(deployment.organisation_id)?.name || 'Organisation'} to{' '}
                    {locationsById.get(deployment.location_id)?.name || 'response site'} · Status: {deployment.status}
                  </small>
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
      {selectedStock && (
        <Modal
          title={`Update ${selectedStock.item_name}`}
          onClose={() => setSelectedStock(null)}
          actions={
            <>
              <button onClick={() => setSelectedStock(null)}>Cancel</button>
              <button className="primary" onClick={saveStockUpdate}>Save stock update</button>
            </>
          }
        >
          <div className="form-row">
            <label>
              Available
              <input
                inputMode="numeric"
                value={stockForm.available}
                onChange={(event) =>
                  setStockForm((current) => ({ ...current, available: event.target.value }))
                }
              />
            </label>
            <label>
              Deployed
              <input
                inputMode="numeric"
                value={stockForm.deployed}
                onChange={(event) =>
                  setStockForm((current) => ({ ...current, deployed: event.target.value }))
                }
              />
            </label>
            <label>
              Reserved
              <input
                inputMode="numeric"
                value={stockForm.reserved}
                onChange={(event) =>
                  setStockForm((current) => ({ ...current, reserved: event.target.value }))
                }
              />
            </label>
          </div>
          <p className="next-step-note">
            Updating this stock count immediately changes AI shortage tracking, partner ranking,
            and resource recommendation cards.
          </p>
        </Modal>
      )}
    </section>
  )
}
