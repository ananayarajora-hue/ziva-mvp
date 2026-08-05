import { Camera, Download, FilePlus2, Mic, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function ResponderAppPage() {
  const [message, setMessage] = useState('')

  return (
    <section className="page responder-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Field responder PWA</p>
          <h1>Responder app preview</h1>
        </div>
        {message && <span className="pill success">{message}</span>}
        <Link className="button-link primary" to="/responder/report">
          <FilePlus2 size={18} />
          New assessment
        </Link>
      </div>

      <div className="phone-demo-shell">
        <div className="phone-frame">
          <div className="phone-notch" />
          <section className="phone-screen">
            <header>
              <span>Ziva Field</span>
              <strong>Ready</strong>
            </header>
            <div className="phone-card urgent">
              <span>Current task</span>
              <strong>San Roque medical assessment</strong>
              <small>Route approved · 58 min ETA</small>
            </div>
            <div className="phone-actions">
              <Link to="/responder/report">Submit report</Link>
              <button onClick={() => setMessage('Offline draft saved on this phone preview.')}>
                Save offline draft
              </button>
              <button onClick={() => setMessage('Resource request shortcut opened. Use New assessment to submit it.')}>
                Request resources
              </button>
            </div>
            <div className="phone-card">
              <span>Offline queue</span>
              <strong>0 drafts waiting</strong>
              <small>Uploads when signal returns</small>
            </div>
            <div className="phone-bottom-tools" aria-label="Evidence shortcuts">
              <button onClick={() => setMessage('Camera evidence shortcut opened in this phone preview.')}>
                <Camera size={18} />
                Photo
              </button>
              <button onClick={() => setMessage('Voice note shortcut opened in this phone preview.')}>
                <Mic size={18} />
                Voice
              </button>
            </div>
          </section>
        </div>

        <section className="panel responder-copy">
          <Smartphone size={28} />
          <h2>Separate mobile workflow</h2>
          <p>
            Responders use this PWA on phones to submit field assessments, evidence,
            access/security updates, stock status, and resource requests. When the app is
            deployed over HTTPS, phones can install it from the browser.
          </p>
          <div className="install-row">
            <Download size={18} />
            <span>Installable once hosted with the included manifest and service worker.</span>
          </div>
        </section>
      </div>
    </section>
  )
}
