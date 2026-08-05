import { ArrowLeft, Check, Forward, MapPin, PackageCheck, Route, Users, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import { useData } from '../context/DataContext.jsx'
import { requestStatusLabel } from '../lib/resourceEngine'

export default function InventoryRequestDecisionPage() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const { requests, reports, inventory, rankPartners, actionRequest } = useData()
  const request = requests.find((item) => item.id === requestId)
  const report = reports.find((item) => item.id === request?.report_id)
  const partners = useMemo(() => (request ? rankPartners(request) : []), [rankPartners, request])
  const recommended = partners.find(
    (partner) => !request?.rejected_organisation_ids?.includes(partner.id),
  )
  const requesterStock = inventory.find(
    (item) =>
      item.organisation_id === request?.requesting_organisation_id &&
      item.resource_key === request?.resource_key,
  )
  const [message, setMessage] = useState('')

  if (!request) {
    return (
      <section className="page">
        <Link className="text-link" to="/inventory">
          <ArrowLeft size={17} />
          Back to inventory
        </Link>
        <div className="empty-state">Resource request not found.</div>
      </section>
    )
  }

  async function runAction(action, organisationId, note) {
    await actionRequest(request.id, action, organisationId, note)
    setMessage(`Request ${action.replaceAll('_', ' ')} complete.`)
  }

  async function approveRecommended() {
    if (!recommended) return
    const partnerId = request.assigned_organisation_id || recommended.id
    await runAction(
      'accept',
      partnerId,
      `Inventory decision approved: dispatch ${request.quantity} ${request.resource_label} from ${recommended.name}.`,
    )
  }

  async function sendRecommended() {
    if (!recommended) return
    await runAction('send', recommended.id, `Sent from inventory decision page to ${recommended.name}.`)
  }

  async function rejectCurrent() {
    const partnerId = request.assigned_organisation_id || recommended?.id
    if (!partnerId) return
    await runAction('reject', partnerId, 'Operator rejected this partner and requested the next match.')
  }

  const affectedPeople = report?.population_affected || report?.population_total || 0
  const canAct = request.status !== 'fulfilled'

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <Link className="text-link" to="/inventory">
            <ArrowLeft size={17} />
            Back to inventory
          </Link>
          <p className="eyebrow">Inventory acceptance decision</p>
          <h1>{request.requesting_organisation?.name || 'Partner'} request</h1>
        </div>
        <Badge value={request.status}>{requestStatusLabel(request.status)}</Badge>
      </div>

      <div className="decision-layout">
        <section className="panel decision-hero">
          <div>
            <p className="eyebrow">{request.request_code}</p>
            <h2>{request.quantity} {request.resource_label}</h2>
            <p>{request.reason}</p>
          </div>
          <div className="decision-metrics">
            <article>
              <Users size={20} />
              <strong>{affectedPeople ? affectedPeople.toLocaleString() : 'Unknown'}</strong>
              <span>affected people</span>
            </article>
            <article>
              <Route size={20} />
              <strong>{recommended ? `${recommended.distance.toFixed(1)} km` : 'No match'}</strong>
              <span>delivery distance</span>
            </article>
            <article>
              <PackageCheck size={20} />
              <strong>{recommended ? recommended.available.toLocaleString() : 0}</strong>
              <span>partner stock available</span>
            </article>
          </div>
          {message && <p className="success-note">{message}</p>}
        </section>

        <aside className="panel">
          <div className="panel-header">
            <h2>AI decision support</h2>
          </div>
          <div className="decision-fact-list">
            <p>
              <MapPin size={18} />
              <span>
                <strong>Delivery point</strong>
                {report?.location_name || request.location_id || 'Unknown community'}
              </span>
            </p>
            <p>
              <PackageCheck size={18} />
              <span>
                <strong>{request.requesting_organisation?.name || 'Requesting organisation'} stock</strong>
                {requesterStock
                  ? `${requesterStock.available} ${requesterStock.unit} available locally`
                  : 'No local stock recorded'}
              </span>
            </p>
            <p>
              <Users size={18} />
              <span>
                <strong>Affected group</strong>
                {report?.affected_population_location || 'Location pending confirmation'}
              </span>
            </p>
          </div>
          <div className="decision-actions">
            <button className="primary" disabled={!canAct || !recommended} onClick={sendRecommended}>
              Send request
            </button>
            <button className="success" disabled={!canAct || !recommended} onClick={approveRecommended}>
              <Check size={18} />
              Accept and dispatch
            </button>
            <button disabled={!canAct || !recommended} onClick={rejectCurrent}>
              <X size={18} />
              Reject partner
            </button>
            <button
              disabled={request.status !== 'rejected' || !recommended}
              onClick={sendRecommended}
            >
              <Forward size={18} />
              Request next
            </button>
          </div>
        </aside>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2>Partner stock ranking</h2>
        </div>
        <div className="partner-rank-list">
          {partners.map((partner, index) => (
            <article key={partner.id}>
              <span>{index + 1}</span>
              <div>
                <strong>{partner.name}</strong>
                <small>
                  {partner.available} available · {partner.distance.toFixed(1)} km from delivery point · {partner.deployment_summary}
                </small>
              </div>
              <Badge value={partner.available >= request.quantity ? 'active' : 'warning'}>
                {partner.available >= request.quantity ? 'Enough stock' : 'Partial'}
              </Badge>
            </article>
          ))}
        </div>
      </section>

      <button className="button-link" onClick={() => navigate('/resource-requests')}>
        Open full resource request workflow
      </button>
    </section>
  )
}
