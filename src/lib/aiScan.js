import { hoursSince } from './routeEngine'
import { rankResourcePartners } from './resourceEngine'

function communityName(locationOrReport) {
  return locationOrReport?.name || locationOrReport?.location_name || 'Unlisted community'
}

export function buildAiScan({
  locations = [],
  reports = [],
  requests = [],
  organisations = [],
  inventory = [],
} = {}) {
  const insights = []
  const criticalMedical = locations.find(
    (location) =>
      location.medical_urgency === 'critical' &&
      location.road_status !== 'closed' &&
      location.security_status === 'clear',
  )
  const staleReport = reports.find((report) => hoursSince(report.submitted_at) >= 12)
  const unassessed = locations.find((location) => !location.assessed)
  const blocked = locations.filter((location) =>
    ['closed', 'unsafe'].includes(location.road_status),
  )
  const pendingRequest = requests.find((request) =>
    ['pending_review', 'rejected'].includes(request.status),
  )
  const lowStock = inventory.find((item) => {
    const total = Number(item.available || 0) + Number(item.deployed || 0)
    return total > 0 && Number(item.available || 0) <= Math.max(10, total * 0.15)
  })

  if (criticalMedical) {
    insights.push({
      id: 'critical-medical',
      tone: 'danger',
      title: `Prioritise ${communityName(criticalMedical)}`,
      detail:
        'Critical medical need is reachable by the current field team and has no active organisation assigned.',
      action: 'Generate or approve a route before assigning the team.',
    })
  }

  if (pendingRequest) {
    const partners = rankResourcePartners(pendingRequest, organisations, inventory, locations)
    const partner = partners[0]
    insights.push({
      id: 'resource-request',
      tone: 'warning',
      title: `${pendingRequest.resource_label} request needs operator action`,
      detail: partner
        ? `${partner.name} is the nearest suitable partner with ${partner.available} available.`
        : 'No partner with matching stock is currently available.',
      action: partner
        ? `Send request to ${partner.name}.`
        : 'Escalate manually or update partner inventory.',
    })
  }

  if (staleReport) {
    insights.push({
      id: 'stale-report',
      tone: 'warning',
      title: `Update needed for ${communityName(staleReport)}`,
      detail: `Latest report is ${Math.floor(hoursSince(staleReport.submitted_at))} hours old.`,
      action: 'Ask the assigned organisation for a fresh field update.',
    })
  }

  if (unassessed) {
    insights.push({
      id: 'unassessed',
      tone: 'blue',
      title: `${communityName(unassessed)} has not been assessed`,
      detail: 'The community has no confirmed field assessment in the current response picture.',
      action: 'Add it to the next assessment route if roads remain open.',
    })
  }

  if (blocked.length) {
    insights.push({
      id: 'blocked-roads',
      tone: 'danger',
      title: `${blocked.length} community route${blocked.length === 1 ? '' : 's'} blocked or unsafe`,
      detail: blocked.map((location) => communityName(location)).join(', '),
      action: 'Do not assign teams until access or security status changes.',
    })
  }

  if (lowStock) {
    insights.push({
      id: 'low-stock',
      tone: 'warning',
      title: `${lowStock.item_name} is running low`,
      detail: `${lowStock.available} available and ${lowStock.deployed} already deployed.`,
      action: 'Prepare a partner request before the next route is approved.',
    })
  }

  return insights.slice(0, 5)
}
