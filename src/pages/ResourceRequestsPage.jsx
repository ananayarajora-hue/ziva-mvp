import { Check, Forward, PackageSearch, RotateCcw, Send, Truck, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import Badge from '../components/Badge.jsx'
import Modal from '../components/Modal.jsx'
import { useData } from '../context/DataContext.jsx'
import { requestStatusLabel } from '../lib/resourceEngine'

export default function ResourceRequestsPage() {
  const { requests, reports, requestEvents, rankPartners, actionRequest } = useData()
  const [selected, setSelected] = useState(null)
  const [message, setMessage] = useState(null)
  const selectedPartners = selected ? rankPartners(selected) : []
  const latestRequests = useMemo(
    () => [...requests].sort((a, b) => new Date(b.requested_at) - new Date(a.requested_at)),
    [requests],
  )
  const selectedEvents = selected
    ? requestEvents.filter((event) => event.request_id === selected.id)
    : []
  const canSend = selected && ['pending_review', 'rejected'].includes(selected.status)
  const canReject = selected && ['sent', 'pending_review'].includes(selected.status)
  const canRequestNext = selected && selected.status === 'rejected'
  const canAccept = selected && ['sent', 'pending_review'].includes(selected.status)
  const canDeliver = selected?.status === 'accepted'
  const nextAvailablePartner = selectedPartners.find(
    (partner) => !selected?.rejected_organisation_ids?.includes(partner.id),
  )

  function nextStepText(request) {
    if (request.status === 'pending_review') return 'Next: send to the AI-recommended partner.'
    if (request.status === 'sent') return 'Next: partner accepts or rejects the request.'
    if (request.status === 'rejected') return 'Next: request the next ranked partner.'
    if (request.status === 'accepted') return 'Next: mark delivered when supplies arrive.'
    if (request.status === 'fulfilled') return 'Complete: stock is delivered and logged.'
    return 'Awaiting operator review.'
  }

  useEffect(() => {
    if (!selected) return
    const updated = requests.find((request) => request.id === selected.id)
    if (updated) setSelected(updated)
  }, [requests, selected?.id])

  async function runAction(action, organisationId, note) {
    try {
      const updated = await actionRequest(selected.id, action, organisationId, note)
      if (updated) setSelected(updated)
      setMessage({ tone: 'success', text: `Request ${action.replaceAll('_', ' ')} complete.` })
    } catch (error) {
      setMessage({ tone: 'danger', text: error.message || 'Action could not be completed.' })
    }
  }

  async function sendToBest() {
    const partner = nextAvailablePartner
    if (!partner) return
    await runAction('send', partner.id, `AI suggested ${partner.name}`)
  }

  async function sendToNext() {
    if (!nextAvailablePartner) return
    await runAction(
      'send',
      nextAvailablePartner.id,
      `Sent to next available partner: ${nextAvailablePartner.name}`,
    )
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Resource coordination</p>
          <h1>Requests and partner dispatch</h1>
        </div>
        {message && <span className={`pill ${message.tone}`}>{message.text}</span>}
      </div>

      <div className="request-board">
        {latestRequests.map((request) => {
          const report = reports.find((item) => item.id === request.report_id)
          const partners = rankPartners(request)
          const recommended = partners[0]
          return (
            <button
              key={request.id}
              className="request-card"
              onClick={() => {
                setSelected(request)
                setMessage(null)
              }}
            >
              <header>
                <span>{request.request_code}</span>
                <Badge value={request.status}>{requestStatusLabel(request.status)}</Badge>
              </header>
              <div className="request-card-body">
                <h2>{request.resource_label}</h2>
                <p>{request.quantity} requested · {request.urgency} urgency</p>
                <small>Community: {report?.location_name || 'No linked report'}</small>
                <small>
                  AI recommends: {request.recommended_organisation?.name || recommended?.name || 'Awaiting stock match'}
                </small>
                {request.assigned_organisation && (
                  <small>Sent to: {request.assigned_organisation.name}</small>
                )}
              </div>
              <div className="request-ai">
                <PackageSearch size={17} />
                {recommended
                  ? `${recommended.name}: ${recommended.available} available, ${recommended.distance.toFixed(1)} km away`
                  : 'No partner stock currently available'}
              </div>
            </button>
          )
        })}
      </div>

      {selected && (
        <Modal
          title={`${selected.request_code} - ${selected.resource_label}`}
          onClose={() => setSelected(null)}
          actions={
            <>
              <button className="primary" onClick={sendToBest} disabled={!canSend || !nextAvailablePartner}>
                <Send size={18} />
                Send request
              </button>
              <button
                onClick={() =>
                  runAction(
                    'reject',
                    selected.assigned_organisation_id || selectedPartners[0]?.id,
                    'Partner rejected or operator moved to next option',
                  )
                }
                disabled={!canReject || !(selected.assigned_organisation_id || selectedPartners[0])}
              >
                <X size={18} />
                Reject
              </button>
              <button onClick={sendToNext} disabled={!canRequestNext || !nextAvailablePartner}>
                <Forward size={18} />
                Request next
              </button>
              <button
                className="success"
                onClick={() =>
                  runAction(
                    'accept',
                    selected.assigned_organisation_id || selectedPartners[0]?.id,
                    'Partner accepted request',
                  )
                }
                disabled={!canAccept || !(selected.assigned_organisation_id || selectedPartners[0])}
              >
                <Check size={18} />
                Accept
              </button>
              <button
                onClick={() =>
                  runAction('fulfil', selected.assigned_organisation_id, 'Delivered to field team')
                }
                disabled={!canDeliver}
              >
                <Truck size={18} />
                Mark delivered
              </button>
            </>
          }
        >
          <div className="detail-grid">
            <p><strong>Status:</strong> {requestStatusLabel(selected.status)}</p>
            <p><strong>Quantity:</strong> {selected.quantity}</p>
            <p><strong>Allocated:</strong> {selected.quantity_allocated || 0}</p>
            <p><strong>Urgency:</strong> {selected.urgency}</p>
            <p><strong>AI recommended partner:</strong> {selected.recommended_organisation?.name || selectedPartners[0]?.name || 'No match yet'}</p>
            <p><strong>Assigned partner organisation:</strong> {selected.assigned_organisation?.name || 'Not sent yet'}</p>
            <p><strong>Requesting Ziva/team organisation:</strong> {selected.requesting_organisation?.name || 'Unknown'}</p>
          </div>
          <p className="next-step-note">{nextStepText(selected)}</p>
          <p>{selected.reason}</p>
          {message && (
            <p className={message.tone === 'danger' ? 'form-error' : 'success-note'}>
              {message.text}
            </p>
          )}
          <div className="modal-section">
            <h3>AI partner ranking</h3>
            <div className="partner-rank-list">
              {selectedPartners.map((partner, index) => (
                <article key={partner.id}>
                  <span>{index + 1}</span>
                  <div>
                    <strong>{partner.name}</strong>
                    <small>
                      {partner.available} available · {partner.distance.toFixed(1)} km · {partner.status}
                    </small>
                  </div>
                  {selected.rejected_organisation_ids?.includes(partner.id) && (
                    <RotateCcw size={16} />
                  )}
                </article>
              ))}
            </div>
          </div>
          <div className="modal-section">
            <h3>Workflow history</h3>
            {selectedEvents.length ? (
              <div className="timeline-list">
                {selectedEvents.map((event) => (
                  <article key={event.id}>
                    <strong>{event.event_type}</strong>
                    <span>{event.note || 'No note provided'}</span>
                    <small>{new Date(event.created_at).toLocaleString()}</small>
                  </article>
                ))}
              </div>
            ) : (
              <p className="muted-text">No actions yet. Send the request to begin.</p>
            )}
          </div>
        </Modal>
      )}
    </section>
  )
}
