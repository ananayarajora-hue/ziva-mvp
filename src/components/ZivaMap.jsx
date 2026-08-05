import { useState } from 'react'
import { divIcon } from 'leaflet'
import { MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip } from 'react-leaflet'

const markerColors = {
  critical: '#c92a2a',
  warning: '#c76b00',
  active: '#17815a',
  start: '#0b3b66',
}

const layerColors = {
  Relief: '#7c3aed',
  Medical: '#2878d8',
  Food: '#36b46c',
  Rescue: '#ff6b3d',
  Assessment: '#f2c94c',
}

const layerNames = ['Teams', 'Assessments', 'Risk zones', 'Resources']

function markerClass(status) {
  if (status === 'critical') return 'critical'
  if (status === 'warning') return 'warning'
  return 'active'
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function pulseIcon({ color, label = '', variant = 'location', selected = false }) {
  const size = selected ? 38 : 32
  return divIcon({
    className: 'ziva-leaflet-icon',
    html: `<span class="map-pulse-dot ${variant} ${selected ? 'selected' : ''}" style="--marker-color:${color}"><i>${escapeHtml(label)}</i></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    tooltipAnchor: [size / 2, 0],
  })
}

function organisationLayer(organisation) {
  if (organisation.map_layer) return organisation.map_layer
  const text = `${organisation.activity} ${organisation.organisation_type}`.toLowerCase()
  if (text.includes('medical') || text.includes('clinic')) return 'Medical'
  if (text.includes('food') || text.includes('kitchen')) return 'Food'
  if (text.includes('rescue') || text.includes('shelter')) return 'Rescue'
  if (text.includes('assessment')) return 'Assessment'
  return 'Relief'
}

export default function ZivaMap({
  locations = [],
  organisations = [],
  route = null,
  selectedLocationId,
  onLocationClick,
  height = 420,
  showOperationsOverlay = false,
}) {
  const [visibleLayers, setVisibleLayers] = useState({
    Teams: true,
    Assessments: true,
    'Risk zones': true,
    Resources: true,
  })
  const routePoints = route?.stops?.length
    ? [
        [route.start.latitude, route.start.longitude],
        ...route.stops.map((stop) => [stop.latitude, stop.longitude]),
      ]
    : []
  const activeDeployments = organisations
    .filter((organisation) => organisation.owner_type === 'external_partner')
    .filter((organisation) => organisation.status !== 'offline')
    .slice(0, 4)
  const shownDeployments = showOperationsOverlay
    ? activeDeployments.filter((organisation) => {
        const layer = organisationLayer(organisation)
        if (['Medical', 'Food', 'Relief'].includes(layer)) {
          return visibleLayers.Resources
        }
        return visibleLayers.Teams
      })
    : activeDeployments
  const shownLocations = locations.filter((location) => {
    const routeStop = route?.stops?.find((stop) => stop.id === location.id)
    if (routeStop) return true
    const isRisk = ['closed', 'unsafe', 'partial'].includes(location.road_status)
    if (isRisk && visibleLayers['Risk zones']) return true
    return visibleLayers.Assessments && !isRisk
  })

  function toggleLayer(layer) {
    setVisibleLayers((current) => ({ ...current, [layer]: !current[layer] }))
  }

  return (
    <div
      className={`map-frame ${showOperationsOverlay ? 'operations-map blinking-map' : ''}`}
      style={{ minHeight: height }}
    >
      <MapContainer
        center={[10.3298, 123.9044]}
        zoom={12}
        scrollWheelZoom
        className="leaflet-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {routePoints.length > 1 && (
          <Polyline
            positions={routePoints}
            pathOptions={{ color: '#2878d8', weight: 6, opacity: 0.88 }}
          />
        )}
        {route?.start && (
          <Marker
            position={[route.start.latitude, route.start.longitude]}
            icon={pulseIcon({ color: markerColors.start, label: 'OC', variant: 'start', selected: true })}
          >
            <Popup>{route.start.name}</Popup>
          </Marker>
        )}
        {shownLocations.map((location) => {
          const routeStop = route?.stops?.find((stop) => stop.id === location.id)
          const selected = selectedLocationId === location.id || Boolean(routeStop)
          const color = markerColors[location.status] || markerColors.active
          return (
            <Marker
              key={location.id}
              position={[location.latitude, location.longitude]}
              icon={pulseIcon({
                color,
                label: routeStop?.order || '',
                variant: `location ${markerClass(location.status)}`,
                selected,
              })}
              eventHandlers={{ click: () => onLocationClick?.(location) }}
            >
              <Popup>
                <strong>{location.name}</strong>
                <br />
                {location.need}
                <br />
                Road: {location.road_status}
              </Popup>
            </Marker>
          )
        })}
        {showOperationsOverlay &&
          shownDeployments.map((organisation) => {
            const layer = organisationLayer(organisation)
            const color = organisation.map_color || layerColors[layer] || '#7c3aed'
            return (
              <Marker
                key={organisation.id}
                position={[organisation.latitude, organisation.longitude]}
                icon={pulseIcon({ color, variant: `organisation ${layer.toLowerCase()}` })}
              >
                <Tooltip direction="right" permanent>
                  {organisation.location_name}
                </Tooltip>
                <Popup>
                  <strong>{organisation.name}</strong>
                  <br />
                  {organisation.activity}
                  <br />
                  Status: {organisation.status}
                </Popup>
              </Marker>
            )
          })}
      </MapContainer>
      {showOperationsOverlay && (
        <>
          <div className="map-layer-panel">
            <span>Map layers</span>
            {layerNames.map((layer) => (
              <button
                key={layer}
                type="button"
                className={visibleLayers[layer] ? 'active' : ''}
                onClick={() => toggleLayer(layer)}
              >
                {layer}
              </button>
            ))}
          </div>
          {visibleLayers.Teams || visibleLayers.Resources ? (
            <div className="map-deployment-panel">
              <span>Deployments ({shownDeployments.length})</span>
              {shownDeployments.map((organisation) => {
                const layer = organisationLayer(organisation)
                const color = organisation.map_color || layerColors[layer] || '#7c3aed'
                return (
                  <p key={organisation.id}>
                    <i style={{ background: color }} />
                    <span>
                      <strong>{organisation.activity_short || organisation.name}</strong>
                      <small>{organisation.name}</small>
                    </span>
                  </p>
                )
              })}
            </div>
          ) : null}
          <div className="map-legend-panel">
            <span className="online-dot">Online</span>
            <strong>Legend</strong>
            {Object.entries(layerColors).map(([label, color]) => (
              <p key={label}>
                <i style={{ background: color }} />
                {label}
              </p>
            ))}
          </div>
        </>
      )}
      {route?.stops?.length ? (
        <div className="map-status">
          {route.estimatedTravelMinutes} min route, {route.estimatedDistanceKm} km
        </div>
      ) : null}
    </div>
  )
}
