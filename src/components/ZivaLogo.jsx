export default function ZivaLogo({ compact = false }) {
  return (
    <div className={`ziva-logo ${compact ? 'compact' : ''}`} aria-label="Ziva">
      <div className="ziva-logo-mark">
        <img src={`${import.meta.env.BASE_URL}ziva-logo.png`} alt="" />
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
