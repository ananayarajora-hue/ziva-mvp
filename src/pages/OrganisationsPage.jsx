import { Building2, Shield } from 'lucide-react'
import Badge from '../components/Badge.jsx'
import { useData } from '../context/DataContext.jsx'

export default function OrganisationsPage() {
  const { organisations } = useData()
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
            <article className="org-card" key={organisation.id}>
              <header>
                <h3>{organisation.name}</h3>
                <Badge value={organisation.status}>{organisation.status}</Badge>
              </header>
              <p>{organisation.organisation_type}</p>
              <p>{organisation.activity}</p>
              <small>{organisation.location_name} · {organisation.deployment_summary}</small>
            </article>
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
      <div className="two-stack">
        {group('Ziva internal teams and desks', ziva, Shield)}
        {group('External partner organisations', partners, Building2)}
      </div>
    </section>
  )
}
