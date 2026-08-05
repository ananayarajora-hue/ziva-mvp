import { Building2, Shield } from 'lucide-react'
import { useState } from 'react'
import Badge from '../components/Badge.jsx'
import Modal from '../components/Modal.jsx'
import ZivaMap from '../components/ZivaMap.jsx'
import { useData } from '../context/DataContext.jsx'

export default function OrganisationsPage() {
  const { organisations, locations } = useData()
  const [selected, setSelected] = useState(null)
  const ziva = organisations.filter((organisation) => organisation.owner_type === 'ziva_internal')
  const partners = organisations.filter((organisation) => organisation.owner_type === 'external_partner')

  function group(title, items, icon) {
    const Icon = icon
    return (
      <section className="panel">
        <div className="panel-header">
          <h2>{title}</h2>
          <Icon size={22} />
        </div>
        <div className="org-grid">
          {items.map((organisation) => (
            <button className="org-card org-card-button" key={organisation.id} onClick={() => setSelected(organisation)}>
              <header>
                <h3>{organisation.name}</h3>
                <Badge value={organisation.status}>{organisation.status}</Badge>
              </header>
              <p>{organisation.organisation_type}</p>
              <p>{organisation.activity}</p>
              <small>{organisation.location_name} · {organisation.deployment_summary}</small>
            </button>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Coordination network</p>
          <h1>Organisations</h1>
        </div>
        <span className="pill blue">{organisations.length} organisations tracked, separate from communities</span>
      </div>
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Who is doing what and where</p>
            <h2>Organisation response map</h2>
          </div>
          <span className="pill blue">{partners.length} partner teams shown</span>
        </div>
        <ZivaMap
          locations={locations}
          organisations={organisations}
          height={520}
          showOperationsOverlay
        />
      </section>
      <div className="two-stack">
        {group('Ziva internal teams and desks', ziva, Shield)}
        {group('External partner organisations', partners, Building2)}
      </div>
      {selected && (
        <Modal
          title={selected.name}
          onClose={() => setSelected(null)}
          actions={<button className="primary" onClick={() => setSelected(null)}>Close</button>}
        >
          <div className="detail-grid">
            <p><strong>Type:</strong> {selected.organisation_type}</p>
            <p><strong>Ownership:</strong> {selected.owner_type === 'ziva_internal' ? 'Ziva internal' : 'External partner'}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>Current location:</strong> {selected.location_name}</p>
            <p><strong>Map layer:</strong> {selected.map_layer || 'Relief'}</p>
            <p><strong>Families reached:</strong> {selected.families_reached || 0}</p>
          </div>
          <p><strong>Activity:</strong> {selected.activity}</p>
          <p className="next-step-note">{selected.deployment_summary}</p>
        </Modal>
      )}
    </section>
  )
}
