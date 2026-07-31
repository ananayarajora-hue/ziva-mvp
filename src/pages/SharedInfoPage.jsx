import { Radio } from 'lucide-react'
import { useData } from '../context/DataContext.jsx'

export default function SharedInfoPage() {
  const { sharedInformation } = useData()
  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Common operating picture</p>
          <h1>Shared information</h1>
        </div>
        <Radio size={24} />
      </div>
      <div className="info-grid">
        {sharedInformation.map((item) => (
          <article className="panel" key={item.id}>
            <span className="eyebrow">{item.category}</span>
            <h2>{item.title}</h2>
            <p>{item.content}</p>
            <small>{item.source_name}</small>
          </article>
        ))}
      </div>
    </section>
  )
}
