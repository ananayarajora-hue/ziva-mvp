import { distanceKm } from './routeEngine'

export function inventoryForOrganisation(inventory, organisationId, resourceKey) {
  return inventory.find(
    (item) =>
      item.organisation_id === organisationId && item.resource_key === resourceKey,
  )
}

export function rankResourcePartners(request, organisations, inventory, locations) {
  const requestLocation = locations.find((location) => location.id === request.location_id)
  const latitude = requestLocation?.latitude ?? request.latitude
  const longitude = requestLocation?.longitude ?? request.longitude

  return organisations
    .filter(
      (organisation) =>
        organisation.owner_type === 'external_partner' &&
        organisation.id !== request.requesting_organisation_id,
    )
    .map((organisation) => {
      const stock = inventoryForOrganisation(
        inventory,
        organisation.id,
        request.resource_key,
      )
      const available = Number(stock?.available || 0)
      const distance =
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        Number.isFinite(organisation.latitude) &&
        Number.isFinite(organisation.longitude)
          ? distanceKm(
              latitude,
              longitude,
              organisation.latitude,
              organisation.longitude,
            )
          : 999
      const statusPenalty = organisation.status === 'available' ? 0 : 5
      const rejectedPenalty = request.rejected_organisation_ids?.includes(organisation.id)
        ? 10_000
        : 0
      const shortagePenalty = available < request.quantity ? 25 : 0

      return {
        ...organisation,
        stock,
        available,
        distance,
        score: distance + statusPenalty + shortagePenalty + rejectedPenalty,
      }
    })
    .filter((organisation) => organisation.available > 0)
    .sort((a, b) => a.score - b.score)
}

export function requestStatusLabel(status) {
  return (
    {
      pending_review: 'Pending operator review',
      sent: 'Sent to partner',
      accepted: 'Accepted and dispatched',
      rejected: 'Rejected - next partner needed',
      fulfilled: 'Delivered',
      cancelled: 'Cancelled',
    }[status] || status
  )
}

export function resourceKeyForCategory(category) {
  const normalised = String(category || '').toLowerCase()
  if (normalised.includes('water')) return 'water_packs'
  if (normalised.includes('food') || normalised.includes('nutrition')) return 'food_packs'
  if (normalised.includes('shelter')) return 'shelter_kits'
  return 'medical_kits'
}
