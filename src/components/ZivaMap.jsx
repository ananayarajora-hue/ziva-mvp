import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, Tooltip } from 'react-leaflet'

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

function markerClass(status) {
  if (status === 'critical') return 'critical'
  if (status === 'warning') return 'warning'
  return 'active'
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
  const assessedCount = locations.filter((location) => location.assessed).length
  const riskCount = locations.filter((location) =>
    ['closed', 'unsafe'].includes(location.road_status),
  ).length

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
          <CircleMarker
            center={[route.start.latitude, route.start.longitude]}
            radius={13}
            pathOptions={{ color: markerColors.start, fillColor: markerColors.start, fillOpacity: 1 }}
          >
            <Tooltip permanent direction="top">OC</Tooltip>
            <Popup>{route.start.name}</Popup>
          </CircleMarker>
        )}
        {locations.map((location) => {
          const routeStop = route?.stops?.find((stop) => stop.id === location.id)
          const selected = selectedLocationId === location.id || Boolean(routeStop)
          const color = markerColors[location.status] || markerColors.active
          return (
            <CircleMarker
              key={location.id}
              center={[location.latitude, location.longitude]}
              radius={selected ? 15 : 11}
              eventHandlers={{ click: () => onLocationClick?.(location) }}
              pathOptions={{
                className: `pulse-marker ${markerClass(location.status)}`,
                color,
                fillColor: color,
                fillOpacity: selected ? 0.95 : 0.75,
                weight: selected ? 4 : 3,
              }}
            >
              {routeStop && <Tooltip permanent>{routeStop.order}</Tooltip>}
              <Popup>
                <strong>{location.name}</strong>
                <br />
                {location.need}
                <br />
                Road: {location.road_status}
              </Popup>
            </CircleMarker>
          )
        })}
        {showOperationsOverlay &&
          activeDeployments.map((organisation) => {
            const layer = organisationLayer(organisation)
            const color = organisation.map_color || layerColors[layer] || '#7c3aed'
            return (
              <CircleMarker
                key={organisation.id}
                center={[organisation.latitude, organisation.longitude]}
                radius={8}
                pathOptions={{
                  className: 'organisation-marker',
                  color,
                  fillColor: color,
                  fillOpacity: 0.96,
                  weight: 3,
                }}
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
              </CircleMarker>
            )
          })}
      </MapContainer>
      {showOperationsOverlay && (
        <>
          <div className="map-layer-panel">
            <span>Map layers</span>
            <strong>Teams</strong>
            <strong>Assessments</strong>
            <strong>Risk zones</strong>
            <strong>Resources</strong>
          </div>
          <div className="map-deployment-panel">
            <span>Deployments ({activeDeployments.length})</span>
            {activeDeployments.map((organisation) => {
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
          <div className="map-command-card">
            <strong>Cebu operations</strong>
            <span>Click markers for details</span>
            <div>
              <b>{activeDeployments.length}</b>
              <b>{assessedCount}</b>
              <b>{riskCount}</b>
            </div>
            <small>Deploy · Assess · Risks</small>
          </div>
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
