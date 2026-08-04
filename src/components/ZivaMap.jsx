import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, Tooltip } from 'react-leaflet'

const markerColors = {
  critical: '#c92a2a',
  warning: '#c76b00',
  active: '#17815a',
  start: '#0b3b66',
}

function markerClass(status) {
  if (status === 'critical') return 'critical'
  if (status === 'warning') return 'warning'
  return 'active'
}

export default function ZivaMap({
  locations = [],
  route = null,
  selectedLocationId,
  onLocationClick,
  height = 420,
}) {
  const routePoints = route?.stops?.length
    ? [
        [route.start.latitude, route.start.longitude],
        ...route.stops.map((stop) => [stop.latitude, stop.longitude]),
      ]
    : []

  return (
    <div className="map-frame" style={{ minHeight: height }}>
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
      </MapContainer>
      {route?.stops?.length ? (
        <div className="map-status">
          {route.estimatedTravelMinutes} min route, {route.estimatedDistanceKm} km
        </div>
      ) : null}
    </div>
  )
}
