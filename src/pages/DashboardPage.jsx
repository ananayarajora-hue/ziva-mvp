import { ClipboardCheck, FileText, PackageCheck, RefreshCw, Route, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Modal from '../components/Modal.jsx'
import ZivaMap from '../components/ZivaMap.jsx'
import ZivaLogo from '../components/ZivaLogo.jsx'
import { useData } from '../context/DataContext.jsx'
import { buildAiScan } from '../lib/aiScan'
import { buildRoute, hoursSince } from '../lib/routeEngine'

function statCount(locations, reports, requests, organisations) {
  return [
    {
      label: 'Critical needs',
      value: locations.filter((location) => location.status === 'critical').length,
      tone: 'danger',
      icon: FileText,
    },
    {
      label: 'Stale reports',
      value: reports.filter((report) => hoursSince(report.submitted_at) >= 12).length,
      tone: 'warning',
      icon: ClipboardCheck,
    },
    {
      label: 'Active organisations',
      value: organisations.filter((organisation) => organisation.status !== 'offline').length,
      tone: 'success',
      icon: PackageCheck,
    },
    {
      label: 'Resource requests',
      value: requests.filter((request) => request.status !== 'fulfilled').length,
      tone: 'blue',
      icon: Route,
    },
  ]
}

function affectedPeople(report) {
  const count = report?.population_affected || report?.population_total
  return count ? count.toLocaleString() : 'Unknown'
}

function routeGuidance(location) {
  if (['closed', 'unsafe'].includes(location.road_status)) {
    return `Do not assign a standard road route. ${location.road_warning} Use the AI Planner to review an alternative access route or specialist deployment.`
  }
  if (location.road_status === 'partial') {
    return `Use alternative access and confirm conditions before dispatch. ${location.road_warning}`
  }
  return `Road route can be considered with manager approval. ${location.road_warning}`
}

function actionGuidance(location, report) {
  if (report?.next_action) return report.next_action
  if (location.road_status === 'closed') {
    return 'Escalate for alternative access, evacuation support, and partner dispatch before assigning a field team.'
  }
  if (!location.assessed) return 'Send an assessment team before assigning bulk relief stock.'
  return 'Review, assign an owner, and approve a route before dispatch.'
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const {
    locations,
    reports,
    requests,
    organisations,
    inventory,
    reviewAlert,
    resetDemoWorkspace,
    updateReport,
    loading,
  } = useData()
  const [selectedAlert, setSelectedAlert] = useState(null)
  const stats = useMemo(
    () => statCount(locations, reports, requests, organisations),
    [locations, reports, requests, organisations],
  )

  const alerts = useMemo(
    () =>
      locations
        .filter((location) => ['critical', 'warning'].includes(location.status))
        .sort((a, b) => b.priority - a.priority),
    [locations],
  )

  const selectedReport = selectedAlert
    ? reports.find((report) => report.location_id === selectedAlert.id)
    : null
  const aiInsights = useMemo(
    () => buildAiScan({ locations, reports, requests, organisations, inventory }),
    [locations, reports, requests, organisations, inventory],
  )
  const suggestedDeployments = useMemo(() => buildRoute(locations).stops, [locations])

  if (loading) return <div className="page">Loading workspace...</div>
  const topInsights = aiInsights.slice(0, 3)

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Operations dashboard</p>
          <h1>Today's response picture</h1>
        </div>
        <div className="dashboard-brand-card">
          <ZivaLogo compact />
          <span>Live coordination view</span>
        </div>
        <button className="primary" onClick={() => navigate('/planner')}>
          <Sparkles size={18} />
          Generate recommendation
        </button>
      </div>

      <section className="panel dashboard-map-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Live operating picture</p>
            <h2>Live disaster map</h2>
          </div>
          <span className="pill blue">Pulsating markers</span>
        </div>
        <ZivaMap
          locations={locations}
          organisations={organisations}
          selectedLocationId={selectedAlert?.id}
          onLocationClick={setSelectedAlert}
          height={560}
          showOperationsOverlay
        />
      </section>

      <div className="dashboard-summary-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Priority alerts</h2>
            <Link className="text-link" to="/reports">View reports</Link>
          </div>
          <div className="stack-list">
            {alerts.map((location) => (
              <button
                key={location.id}
                className={`alert-row compact ${location.status}`}
                onClick={() => setSelectedAlert(location)}
              >
                <span>
                  <strong>Community: {location.name}</strong>
                  <small>{location.need} · {location.road_status} road</small>
                </span>
                <Badge value={location.status}>{location.status}</Badge>
              </button>
            ))}
          </div>
          <div className="suggested-deployments">
            <h3>Suggested deployments</h3>
            {suggestedDeployments.map((stop) => (
              <button
                key={stop.id}
                className="deployment-suggestion-row"
                onClick={() => navigate(`/planner?to=${stop.id}`)}
              >
                <span>
                  <strong>{stop.order}. {stop.name}</strong>
                  <small>{stop.reason}</small>
                </span>
                <small>{stop.travelMinutes} min</small>
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Automatic AI scan</p>
              <h2>Recommendations</h2>
            </div>
            <button className="icon-button" onClick={resetDemoWorkspace} title="Reset demo data">
              <RefreshCw size={18} />
            </button>
          </div>
          <div className="mini-insight-list">
            {topInsights.map((insight) => (
              <article className={insight.tone} key={insight.id}>
                <strong>{insight.title}</strong>
                <span>{insight.action}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Key metrics</h2>
          </div>
          <div className="compact-stat-list">
            {stats.map(({ label, value, tone, icon: Icon }) => (
              <article className={`compact-stat ${tone}`} key={label}>
                <Icon size={18} />
                <span>{label}</span>
                <strong>{value}</strong>
              </article>
            ))}
          </div>
        </section>
      </div>

      {selectedAlert && (
        <Modal
          title={selectedAlert.name}
          onClose={() => setSelectedAlert(null)}
          actions={
            <>
              <button
                onClick={async () => {
                  await reviewAlert(selectedAlert.id)
                  setSelectedAlert(null)
                }}
              >
                Mark reviewed
              </button>
              {selectedReport && (
                <button
                  onClick={async () => {
                    await updateReport(selectedReport.id, {
                      report_status: 'actioned',
                      next_action: 'Operations manager actioned this alert.',
                    })
                    setSelectedAlert(null)
                  }}
                >
                  Action alert
                </button>
              )}
              <button className="primary" onClick={() => navigate(`/planner?to=${selectedAlert.id}`)}>
                {['closed', 'unsafe'].includes(selectedAlert.road_status) ? 'Plan alternative' : 'Plan route'}
              </button>
            </>
          }
        >
          <div className="detail-grid">
            <p><strong>Need:</strong> {selectedAlert.need}</p>
            <p><strong>Type:</strong> Community / affected location</p>
            <p><strong>Priority:</strong> {selectedAlert.priority}/5</p>
            <p><strong>Medical urgency:</strong> {selectedAlert.medical_urgency}</p>
            <p><strong>Affected people:</strong> {affectedPeople(selectedReport)}</p>
            <p><strong>Road status:</strong> {selectedAlert.road_status}</p>
            <p><strong>Security:</strong> {selectedAlert.security_status}</p>
            <p><strong>Assessed:</strong> {selectedAlert.assessed ? 'Yes' : 'No'}</p>
          </div>
          <p className="warning-box">{selectedAlert.road_warning}</p>
          <div className="ai-decision-card">
            <h3>AI summary</h3>
            <p><strong>Route:</strong> {routeGuidance(selectedAlert)}</p>
            <p><strong>Resources:</strong> {selectedReport?.stock_status || 'No stock status reported yet.'}</p>
            <p><strong>Manager action:</strong> {actionGuidance(selectedAlert, selectedReport)}</p>
          </div>
          {selectedReport && (
            <div className="modal-section">
              <h3>Latest report</h3>
              <p>{selectedReport.notes}</p>
              <p><strong>Affected people:</strong> {affectedPeople(selectedReport)}</p>
              <p><strong>Next action:</strong> {selectedReport.next_action}</p>
              <Link className="text-link" to={`/reports/${selectedReport.id}`}>
                Open full report
              </Link>
            </div>
          )}
        </Modal>
      )}
    </section>
  )
}
