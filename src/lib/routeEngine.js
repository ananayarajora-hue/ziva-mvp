export const OPERATIONS_CENTRE = {
  name: 'Cebu Operations Centre',
  latitude: 10.3157,
  longitude: 123.8854,
}

export const DEFAULT_TEAM = {
  name: 'Ziva Team Alpha',
  latitude: OPERATIONS_CENTRE.latitude,
  longitude: OPERATIONS_CENTRE.longitude,
  vehicles: ['4x4', 'truck', 'van'],
}

export function distanceKm(fromLatitude, fromLongitude, toLatitude, toLongitude) {
  const earthRadius = 6371
  const latitudeDelta = ((toLatitude - fromLatitude) * Math.PI) / 180
  const longitudeDelta = ((toLongitude - fromLongitude) * Math.PI) / 180
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos((fromLatitude * Math.PI) / 180) *
      Math.cos((toLatitude * Math.PI) / 180) *
      Math.sin(longitudeDelta / 2) ** 2

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function formatMinutes(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (!hours) return `${minutes} minutes`
  return `${hours} hour${hours === 1 ? '' : 's'} ${minutes} minutes`
}

export function hoursSince(timestamp, now = new Date()) {
  if (!timestamp) return Number.POSITIVE_INFINITY
  return Math.max(0, (now.getTime() - new Date(timestamp).getTime()) / 3_600_000)
}

export function recommendationReasons(location, now = new Date()) {
  const reasons = []
  const staleHours = hoursSince(location.last_updated_at, now)

  if (location.medical_urgency === 'critical') reasons.push('critical medical need')
  if (location.medical_urgency === 'high') reasons.push('high medical urgency')
  if (location.assigned_organisations === 0) reasons.push('no organisation assigned')
  if (!location.assessed) reasons.push('community has not yet been assessed')
  if (staleHours >= 12 && Number.isFinite(staleHours)) {
    reasons.push(`report not updated for ${Math.floor(staleHours)} hours`)
  }
  if (!location.community_reached) reasons.push('community not yet reached')
  if (['closed', 'unsafe'].includes(location.road_status)) {
    reasons.push(`${location.road_status} road`)
  }

  return reasons.length ? reasons.slice(0, 3) : ['nearest suitable unmet need']
}

export function scoreLocation(location, team = DEFAULT_TEAM, now = new Date()) {
  const distance = distanceKm(
    team.latitude,
    team.longitude,
    location.latitude,
    location.longitude,
  )
  let score = Number(location.priority || 1) * 100
  const staleHours = hoursSince(location.last_updated_at, now)

  if (location.medical_urgency === 'critical') score += 350
  if (location.medical_urgency === 'high') score += 180
  if (location.assigned_organisations === 0) score += 160
  if (!location.assessed) score += 130
  if (staleHours >= 12) score += 90
  if (!location.community_reached) score += 80
  if (location.organisations_covering >= 2) score -= 120
  if (location.road_status === 'partial') score -= 35

  return { score: score - distance * 8, distance }
}

export function isLocationEligible(location, team = DEFAULT_TEAM) {
  return (
    !['closed', 'unsafe'].includes(location.road_status) &&
    location.security_status === 'clear' &&
    (!location.required_vehicle || team.vehicles.includes(location.required_vehicle))
  )
}

function orderNearest(stops, team) {
  const remaining = [...stops]
  const ordered = []
  let latitude = team.latitude
  let longitude = team.longitude

  while (remaining.length) {
    remaining.sort(
      (a, b) =>
        distanceKm(latitude, longitude, a.latitude, a.longitude) -
        distanceKm(latitude, longitude, b.latitude, b.longitude),
    )
    const next = remaining.shift()
    const legDistanceKm = Number(
      distanceKm(latitude, longitude, next.latitude, next.longitude).toFixed(1),
    )
    ordered.push({ ...next, legDistanceKm })
    latitude = next.latitude
    longitude = next.longitude
  }

  return ordered
}

export function buildRoute(
  locations,
  {
    selectedId = null,
    alternative = false,
    team = DEFAULT_TEAM,
    maxStops = 3,
    now = new Date(),
  } = {},
) {
  const eligible = locations.filter((location) => isLocationEligible(location, team))
  const ranked = eligible
    .map((location) => ({ ...location, ...scoreLocation(location, team, now) }))
    .sort((a, b) => b.score - a.score || a.distance - b.distance)

  let candidates
  if (selectedId) {
    candidates = eligible.filter((location) => location.id === selectedId)
  } else {
    const offset = alternative ? maxStops : 0
    candidates = ranked.slice(offset, offset + maxStops)
    if (alternative && candidates.length === 0) candidates = ranked.slice(0, maxStops).reverse()
  }

  const stops = orderNearest(candidates, team).map((stop, index) => {
    const roadPenalty = stop.road_status === 'partial' ? 15 : 0
    return {
      ...stop,
      order: index + 1,
      reason: recommendationReasons(stop, now).join(' and '),
      travelMinutes: Math.max(Math.round((stop.legDistanceKm / 24) * 60 + roadPenalty), 5),
    }
  })
  const estimatedDistanceKm = Number(
    stops.reduce((sum, stop) => sum + stop.legDistanceKm, 0).toFixed(1),
  )
  const estimatedTravelMinutes = stops.reduce((sum, stop) => sum + stop.travelMinutes, 0)

  return {
    start: OPERATIONS_CENTRE,
    team,
    stops,
    estimatedDistanceKm,
    estimatedTravelMinutes,
    isAlternative: alternative,
    excluded: locations.filter((location) => !isLocationEligible(location, team)),
  }
}
