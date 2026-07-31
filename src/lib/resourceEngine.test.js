import { describe, expect, it } from 'vitest'
import { rankResourcePartners } from './resourceEngine'

const organisations = [
  { id: 'ziva', name: 'Ziva', owner_type: 'ziva_internal', latitude: 10, longitude: 10, status: 'available' },
  { id: 'near', name: 'Near NGO', owner_type: 'external_partner', latitude: 10.01, longitude: 10.01, status: 'available' },
  { id: 'far', name: 'Far NGO', owner_type: 'external_partner', latitude: 11, longitude: 11, status: 'available' },
  { id: 'empty', name: 'Empty NGO', owner_type: 'external_partner', latitude: 10, longitude: 10, status: 'available' },
]

const inventory = [
  { organisation_id: 'near', resource_key: 'medical_kits', available: 5 },
  { organisation_id: 'far', resource_key: 'medical_kits', available: 50 },
  { organisation_id: 'empty', resource_key: 'medical_kits', available: 0 },
]

const locations = [{ id: 'site', latitude: 10, longitude: 10 }]

describe('resource engine', () => {
  it('ranks external partners with matching stock by practical distance', () => {
    const ranked = rankResourcePartners(
      { location_id: 'site', resource_key: 'medical_kits', quantity: 4, rejected_organisation_ids: [] },
      organisations,
      inventory,
      locations,
    )

    expect(ranked.map((partner) => partner.id)).toEqual(['near', 'far'])
  })

  it('pushes rejected partners behind available alternatives', () => {
    const ranked = rankResourcePartners(
      { location_id: 'site', resource_key: 'medical_kits', quantity: 4, rejected_organisation_ids: ['near'] },
      organisations,
      inventory,
      locations,
    )

    expect(ranked[0].id).toBe('far')
  })
})
