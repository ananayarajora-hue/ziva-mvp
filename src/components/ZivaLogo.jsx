import { ShieldCheck } from 'lucide-react'

export default function ZivaLogo({ compact = false }) {
  return (
    <div className={`ziva-logo ${compact ? 'compact' : ''}`} aria-label="Ziva">
      <div className="ziva-logo-mark">
        <ShieldCheck size={compact ? 20 : 24} />
        <span>Z</span>
      </div>
      {!compact && (
        <div>
          <strong>Ziva</strong>
          <span>Disaster coordination</span>
        </div>
      )}
    </div>
  )
}
