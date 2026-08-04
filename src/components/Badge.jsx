const classMap = {
  Critical: 'danger',
  High: 'warning',
  Medium: 'blue',
  Low: 'muted',
  critical: 'danger',
  warning: 'warning',
  active: 'success',
  open: 'success',
  partial: 'warning',
  closed: 'danger',
  unsafe: 'danger',
  Verified: 'success',
  Unverified: 'warning',
  Rejected: 'danger',
  pending_review: 'warning',
  sent: 'blue',
  accepted: 'success',
  fulfilled: 'success',
  rejected: 'danger',
}

export default function Badge({ value, children }) {
  const label = children || value
  return <span className={`badge ${classMap[value] || 'blue'}`}>{label}</span>
}
