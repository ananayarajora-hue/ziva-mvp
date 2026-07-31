import { describe, expect, it } from 'vitest'
import { buildRoute, DEFAULT_TEAM } from './routeEngine'

const baseLocation = {
  latitude: DEFAULT_TEAM.latitude,
  longitude: DEFAULT_TEAM.longitude,
  priority: 3,
  assigned_organisations: 0,
  assessed: true,
  organisations_covering: 0,
  last_updated_at: new Date().toISOString(),
  road_status: 'open',
  road_warning: '',
  security_status: 'clear',
  required_vehicle: '4x4',
  community_reached: false,
  status: 'warning',
}

describe('route engine', () => {
  it('excludes closed and unsafe roads from generated routes', () => {
    const route = buildRoute([
      { ...baseLocation, id: 'closed', name: 'Closed road', road_status: 'closed' },
      { ...baseLocation, id: 'unsafe', name: 'Unsafe road', road_status: 'unsafe' },
      { ...baseLocation, id: 'open', name: 'Open road', latitude: 10.33 },
    ])

    expect(route.stops).toHaveLength(1)
    expect(route.stops[0].id).toBe('open')
    expect(route.excluded.map((location) => location.id)).toEqual(['closed', 'unsafe'])
  })

  it('prioritises critical medical needs over lower priority work', () => {
    const route = buildRoute([
      {
        ...baseLocation,
        id: 'food',
        name: 'Food stop',
        need_category: 'Food',
        medical_urgency: 'moderate',
        priority: 5,
        latitude: 10.316,
      },
      {
        ...baseLocation,
        id: 'medical',
        name: 'Medical stop',
        need_category: 'Medical',
        medical_urgency: 'critical',
        priority: 4,
        latitude: 10.35,
      },
    ], { maxStops: 1 })

    expect(route.stops[0].id).toBe('medical')
    expect(route.stops[0].reason).toContain('critical medical need')
  })

  it('returns no selected route when the selected destination is blocked', () => {
    const route = buildRoute([
      { ...baseLocation, id: 'blocked', name: 'Blocked', road_status: 'closed' },
    ], { selectedId: 'blocked' })

    expect(route.stops).toHaveLength(0)
    expect(route.excluded[0].id).toBe('blocked')
  })
})
