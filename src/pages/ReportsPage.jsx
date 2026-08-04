import { Eye, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import { useData } from '../context/DataContext.jsx'

export default function ReportsPage() {
  const { reports } = useData()
  const [filter, setFilter] = useState('All')
  const visibleReports = useMemo(
    () => reports.filter((report) => filter === 'All' || report.priority === filter),
    [reports, filter],
  )

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Situation reports</p>
          <h1>Field and partner reports</h1>
        </div>
        <div className="segmented">
          {['All', 'Critical', 'High', 'Medium', 'Low'].map((item) => (
            <button
              key={item}
              className={filter === item ? 'active' : ''}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2>Reports</h2>
          <SlidersHorizontal size={20} />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reference</th>
                <th>Community / location</th>
                <th>Reporting organisation</th>
                <th>Need</th>
                <th>Priority</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibleReports.map((report) => (
                <tr key={report.id}>
                  <td>{report.reference_code}</td>
                  <td>
                    <strong>Community: {report.location_name}</strong>
                    <small>{report.source}</small>
                  </td>
                  <td>
                    <strong>Organisation: {report.organisation?.name || 'Unknown organisation'}</strong>
                    <small>
                      {report.organisation?.owner_type === 'ziva_internal'
                        ? 'Ziva internal'
                        : 'External partner'}
                    </small>
                  </td>
                  <td>{report.title}</td>
                  <td><Badge value={report.priority} /></td>
                  <td><Badge value={report.verification_status} /></td>
                  <td>
                    <Link className="icon-button table-action" to={`/reports/${report.id}`} title="Open report">
                      <Eye size={18} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}
