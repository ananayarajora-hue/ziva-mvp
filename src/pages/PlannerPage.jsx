import { CheckCircle2, GitBranch, RefreshCw, Route as RouteIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import ZivaMap from '../components/ZivaMap.jsx'
import { useData } from '../context/DataContext.jsx'
import { buildAiScan } from '../lib/aiScan'
import { buildRoute, formatMinutes } from '../lib/routeEngine'

export default function PlannerPage() {
  const { locations, reports, inventory, organisations, requests, rankPartners, saveRoute, approveRoute, routePlans } =
    useData()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedId = searchParams.get('to') || ''
  const [alternative, setAlternative] = useState(false)
  const [showRoute, setShowRoute] = useState(true)
  const [status, setStatus] = useState('')
  const [lastPlanId, setLastPlanId] = useState(null)

  const route = useMemo(
    () => buildRoute(locations, { selectedId: selectedId || null, alternative }),
    [locations, selectedId, alternative],
  )
  const aiInsights = useMemo(
    () => buildAiScan({ locations, reports, requests, inventory, organisations }),
    [locations, reports, requests, inventory, organisations],
  )
  const latestApproved = routePlans.find((plan) => plan.status === 'approved')
  const medicalStock = inventory
    .filter((item) => item.resource_key === 'medical_kits')
    .reduce((sum, item) => sum + Number(item.available || 0), 0)
  const unassignedReports = reports.filter((report) =>
    String(report.assigned_to || '').toLowerCase().includes('unassigned'),
  ).length
  const activePartners = organisations.filter(
    (organisation) =>
      organisation.owner_type === 'external_partner' && organisation.status !== 'offline',
  ).length
  const openRequests = requests.filter((request) => request.status !== 'fulfilled')
  const pendingRequest = openRequests[0]
  const partnerSuggestion = pendingRequest ? rankPartners(pendingRequest)[0] : null
  const routeProgress = route.stops.length
    ? Math.round(
        (route.stops.filter((stop) => stop.assessed || stop.community_reached).length /
          route.stops.length) *
          100,
      )
    : 0

  async function saveAndApprove() {
    if (!route.stops.length) return
    const plan = await saveRoute(route)
    await approveRoute(plan.id, true)
    setLastPlanId(plan.id)
    setStatus('Route approved and ready for assignment.')
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Operator-controlled AI planner</p>
          <h1>Route suggestion</h1>
        </div>
        <span className="pill warning">Pending manager review</span>
      </div>

      <div className="planner-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Route 1</h2>
            <Badge value="High">{formatMinutes(route.estimatedTravelMinutes || 0)}</Badge>
          </div>

          <div className="form-row">
            <label>
              Suggested destination
              <select
                value={selectedId}
                onChange={(event) => {
                  const next = event.target.value
                  setSearchParams(next ? { to: next } : {})
                  setAlternative(false)
                  setStatus('')
                }}
              >
                <option value="">Let AI choose next stops</option>
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    Community: {location.name} - {location.need}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="summary-strip">
            <div>
              <span>Start</span>
              <strong>{route.start.name}</strong>
            </div>
            <div>
              <span>Destination</span>
              <strong>{route.stops[0] ? `Community: ${route.stops[0].name}` : 'No safe route'}</strong>
            </div>
            <div>
              <span>Distance</span>
              <strong>{route.estimatedDistanceKm || 0} km</strong>
            </div>
            <div>
              <span>Team</span>
              <strong>{route.team.name}</strong>
            </div>
          </div>

          <div className="route-list">
            {route.stops.map((stop) => (
              <article key={stop.id} className="route-stop">
                <span className="step-badge">{stop.order}</span>
                <div>
                  <h3>{stop.name}</h3>
                  <small>Community / affected location</small>
                  <p>{stop.reason}.</p>
                  <small>
                    {stop.need} · {stop.road_status} road · {stop.legDistanceKm} km ·{' '}
                    {formatMinutes(stop.travelMinutes)}
                  </small>
                </div>
              </article>
            ))}
            {!route.stops.length && (
              <div className="empty-state">
                The selected location has a closed or unsafe route for this team.
              </div>
            )}
          </div>

          {route.excluded.length > 0 && (
            <div className="warning-box">
              {route.excluded.map((location) => (
                <p key={location.id}>
                  <strong>{location.name}:</strong> {location.road_warning}
                </p>
              ))}
            </div>
          )}

          <div className="action-grid">
            <button className="primary" onClick={() => setShowRoute(true)}>
              <RouteIcon size={18} />
              Show Route on Map
            </button>
            <button onClick={() => setAlternative((current) => !current)}>
              <GitBranch size={18} />
              Use Alternative Route
            </button>
            <button
              onClick={() => {
                setAlternative(false)
                setSearchParams({})
                setStatus('Route regenerated from current reports and stock.')
              }}
            >
              <RefreshCw size={18} />
              Regenerate Route
            </button>
            <button className="success" onClick={saveAndApprove} disabled={!route.stops.length}>
              <CheckCircle2 size={18} />
              Approve Route
            </button>
          </div>
          {status && <p className="success-note">{status}</p>}
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Map route</h2>
            <span className="pill blue">
              {showRoute && route.stops.length ? 'Route visible' : 'Route hidden'}
            </span>
          </div>
          <ZivaMap
            locations={locations}
            route={showRoute ? route : null}
            selectedLocationId={selectedId}
            height={610}
            onLocationClick={(location) => {
              setSearchParams({ to: location.id })
              setShowRoute(true)
            }}
          />
          <div className="ai-summary">
            <h3>Automatic AI scan</h3>
            <div className="mini-insight-list">
              {aiInsights.slice(0, 3).map((insight) => (
                <article className={insight.tone} key={insight.id}>
                  <strong>{insight.title}</strong>
                  <span>{insight.action}</span>
                </article>
              ))}
            </div>
            <h3>Analysis inputs</h3>
            <p>
              It is using {reports.length} reports, {activePartners} active partner
              organisations, {medicalStock} available medical kits, road status, urgency,
              assignment coverage, and current team position.
            </p>
            {latestApproved && (
              <p>
                Latest approved plan: {latestApproved.name} for {latestApproved.team_name}.
              </p>
            )}
            <p>Unassigned reports currently influencing routing: {unassignedReports}.</p>
          </div>
        </section>
      </div>

      <section className="planner-suggestion-board">
        <article className="panel suggestion-section">
          <p className="eyebrow">Typhoon response · route</p>
          <h2>Route suggestion</h2>
          <strong>{route.stops.length ? route.stops.map((stop) => stop.name).join(' → ') : 'No safe route'}</strong>
          <p>
            Starts at {route.start.name}, covers {route.estimatedDistanceKm || 0} km, and takes{' '}
            {formatMinutes(route.estimatedTravelMinutes || 0)} before manager assignment.
          </p>
        </article>
        <article className="panel suggestion-section">
          <p className="eyebrow">Typhoon response · resources</p>
          <h2>Resource suggestion</h2>
          {pendingRequest ? (
            <>
              <strong>{pendingRequest.quantity} {pendingRequest.resource_label}</strong>
              <p>
                Send to {partnerSuggestion?.name || 'next available partner'}.
                {partnerSuggestion
                  ? ` ${partnerSuggestion.available} available, ${partnerSuggestion.distance.toFixed(1)} km away.`
                  : ' AI needs updated stock before dispatch.'}
              </p>
            </>
          ) : (
            <p>No open resource requests need dispatch.</p>
          )}
        </article>
        <article className="panel suggestion-section">
          <p className="eyebrow">Typhoon response · organisations</p>
          <h2>Organisation suggestion</h2>
          <strong>{activePartners} active partner organisations</strong>
          <p>
            Prioritise Ziva Team Alpha for assessment/medical movement and use the nearest
            partner with matching stock for restock support.
          </p>
        </article>
        <article className="panel suggestion-section">
          <p className="eyebrow">Typhoon response · progress</p>
          <h2>Progress suggestion</h2>
          <strong>{routeProgress}% of suggested stops have coverage signals</strong>
          <p>
            {unassignedReports} unassigned report{unassignedReports === 1 ? '' : 's'} still need
            manager review before field assignment.
          </p>
        </article>
      </section>
    </section>
  )
}
