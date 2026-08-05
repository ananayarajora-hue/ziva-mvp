import { Radio } from 'lucide-react'
import { useState } from 'react'
import Modal from '../components/Modal.jsx'
import { useData } from '../context/DataContext.jsx'

export default function SharedInfoPage() {
  const { sharedInformation } = useData()
  const [selected, setSelected] = useState(null)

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
          <button className="panel info-card-button" key={item.id} onClick={() => setSelected(item)}>
            <span className="eyebrow">{item.category}</span>
            <h2>{item.title}</h2>
            <p>{item.content}</p>
            <small>{item.source_name}</small>
          </button>
        ))}
      </div>
      {selected && (
        <Modal
          title={selected.title}
          onClose={() => setSelected(null)}
          actions={<button className="primary" onClick={() => setSelected(null)}>Close</button>}
        >
          <div className="detail-grid">
            <p><strong>Category:</strong> {selected.category}</p>
            <p><strong>Source:</strong> {selected.source_name}</p>
          </div>
          <p>{selected.content}</p>
          <p className="next-step-note">
            This shared update is visible to operators, responders, and partner organisations
            in the common operating picture.
          </p>
        </Modal>
      )}
    </section>
  )
}
