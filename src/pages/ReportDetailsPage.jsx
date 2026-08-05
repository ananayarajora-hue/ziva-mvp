import { ArrowLeft, CheckCircle2, Route, Sparkles, XCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import { useData } from '../context/DataContext.jsx'

function countValue(value) {
  return value === null || value === undefined || value === '' ? 'Unknown' : value
}

function reportRouteSuggestion(report, location) {
  const roadStatus = String(report.road_status || '').toLowerCase()
  if (['closed', 'unsafe'].includes(roadStatus)) {
    return `Main road access is ${roadStatus}. AI suggests holding normal road dispatch until an alternative access plan is approved. ${location?.road_warning || report.road_access || ''}`
  }
  if (roadStatus === 'partial') {
    return `Use the alternate accessible route and confirm road/bridge status before departure. ${report.road_access || location?.road_warning || ''}`
  }
  return `Road route is usable for approved teams. ${report.road_access || location?.road_warning || ''}`
}

function reportResourceSuggestion(report) {
  const criticalNeed = report.immediate_needs?.find((need) =>
    ['Critical', 'High'].includes(need.severity),
  )
  const people = report.population_affected || criticalNeed?.people
  const count = people ? `${people.toLocaleString()} people affected` : 'affected population count pending'
  return `${criticalNeed?.category || report.category || 'Response'} support required, ${count}. ${report.stock_status || 'Stock status should be confirmed before assignment.'}`
}

export default function ReportDetailsPage() {
  const { id } = useParams()
  const { reports, locations, updateReport } = useData()
  const report = reports.find((item) => String(item.id) === String(id))
  const location = locations.find((item) => item.id === report?.location_id)

  if (!report) {
    return (
      <section className="page">
        <Link className="text-link" to="/reports"><ArrowLeft size={16} /> Back to reports</Link>
        <div className="empty-state">Report not found.</div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Report details</p>
          <h1>{report.title}</h1>
        </div>
        <Link className="button-link" to="/reports">
          <ArrowLeft size={18} />
          Back to Reports
        </Link>
      </div>

      <div className="details-layout">
        <section className="panel">
          <div className="panel-header">
            <h2>Community: {report.location_name}</h2>
            <div className="status-row">
              <Badge value={report.priority} />
              <Badge value={report.verification_status} />
            </div>
          </div>
          <div className="detail-grid">
            <p><strong>Reference:</strong> {report.reference_code}</p>
            <p><strong>Reported by:</strong> {report.completed_by}</p>
            <p><strong>Reporting organisation:</strong> {report.organisation?.name || 'Unknown'}</p>
            <p><strong>Ownership:</strong> {report.organisation?.owner_type === 'ziva_internal' ? 'Ziva internal' : 'External partner'}</p>
            <p><strong>Source:</strong> {report.source}</p>
            <p><strong>Submitted:</strong> {new Date(report.submitted_at).toLocaleString()}</p>
            <p><strong>Report date:</strong> {report.report_date}</p>
            <p><strong>Disaster:</strong> {report.disaster_type || 'Not specified'}</p>
            <p><strong>Region:</strong> {[report.region, report.district, report.subdistrict].filter(Boolean).join(', ') || 'Not specified'}</p>
            <p><strong>Access:</strong> {report.accessible || 'Unknown'}</p>
            <p><strong>Road:</strong> {report.road_status || 'Unknown'}</p>
            <p><strong>Status:</strong> {report.report_status}</p>
          </div>
        </section>

        <section className="panel">
          <h2>Population impact</h2>
          <div className="metric-grid">
            <div><span>Total</span><strong>{countValue(report.population_total)}</strong></div>
            <div><span>Affected</span><strong>{countValue(report.population_affected)}</strong></div>
            <div><span>Dead</span><strong>{countValue(report.dead)}</strong></div>
            <div><span>Injured</span><strong>{countValue(report.injured)}</strong></div>
            <div><span>Missing</span><strong>{countValue(report.missing)}</strong></div>
            <div><span>Displaced</span><strong>{countValue(report.displaced)}</strong></div>
          </div>
          <p><strong>Figures source:</strong> {report.population_source || 'Not provided'}</p>
          <p><strong>Affected population location:</strong> {report.affected_population_location || 'Not provided'}</p>
        </section>

        <section className="panel wide">
          <h2>Immediate needs</h2>
          <div className="needs-grid">
            {(report.immediate_needs || []).map((need, index) => (
              <article key={`${need.category}-${index}`} className="need-card">
                <Badge value={need.severity}>{need.severity}</Badge>
                <h3>{need.category}</h3>
                <p>{need.description}</p>
                <small>{need.people ? `${need.people} people affected` : 'People count not provided'}</small>
                {need.items?.length > 0 && (
                  <ul>
                    {need.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Access and security</h2>
          <p><strong>Road access:</strong> {report.road_access || 'Not provided'}</p>
          <p><strong>Security concerns:</strong> {report.security_concerns || 'None reported'}</p>
          <p><strong>Access source:</strong> {report.access_source || 'Not provided'}</p>
        </section>

        <section className="panel">
          <h2>Response and stock</h2>
          <p><strong>Assigned to:</strong> {report.assigned_to || 'Unassigned'}</p>
          <p><strong>Stock status:</strong> {report.stock_status || 'Not provided'}</p>
          <p><strong>Next action:</strong> {report.next_action || 'Awaiting review'}</p>
          <p><strong>Notes:</strong> {report.notes || 'No notes'}</p>
        </section>

        <section className="panel ai-report-summary wide">
          <div className="panel-header">
            <h2>AI report summary</h2>
            <Sparkles size={20} />
          </div>
          <div className="detail-grid">
            <p><strong>Affected people:</strong> {countValue(report.population_affected)}</p>
            <p><strong>Priority:</strong> {report.priority}</p>
            <p><strong>Route/access:</strong> {reportRouteSuggestion(report, location)}</p>
            <p><strong>Resource suggestion:</strong> {reportResourceSuggestion(report)}</p>
          </div>
          <p className="next-step-note">
            <Route size={18} />
            {report.next_action || 'Manager should review this AI summary before assigning a team.'}
          </p>
        </section>
      </div>

      <div className="floating-actions">
        <button
          className="success"
          onClick={() =>
            updateReport(report.id, {
              verification_status: 'Verified',
              verified_at: new Date().toISOString(),
            })
          }
        >
          <CheckCircle2 size={18} />
          Verify
        </button>
        <button
          onClick={() =>
            updateReport(report.id, {
              verification_status: 'Rejected',
              report_status: 'closed',
            })
          }
        >
          <XCircle size={18} />
          Reject
        </button>
      </div>
    </section>
  )
}
