import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from 'react-leaflet';
import { mapCenter } from '../utils/constants';

const severityColors = {
  CRITICAL: '#dc2626',
  HIGH: '#ea580c',
  MEDIUM: '#ca8a04',
  LOW: '#16a34a',
  RESOLVED: '#64748b',
};

const typeSymbol = {
  FLOOD: 'W',
  FIRE: 'F',
  MEDICAL: '+',
  FOOD: 'B',
  RESCUE: 'R',
  SHELTER: 'H',
  ROAD: 'RD',
  OTHER: '!',
};

const makeIcon = (incident) => {
  const color = incident.status === 'RESOLVED' ? severityColors.RESOLVED : severityColors[incident.severity] || '#0284c7';
  return L.divIcon({
    className: '',
    html: `<div style="height:30px;width:30px;border-radius:999px;background:${color};color:white;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;border:2px solid white;box-shadow:0 8px 18px rgba(15,23,42,.35)">${typeSymbol[incident.type] || '!'}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

function ClickHandler({ onPick }) {
  useMapEvents({
    click(event) {
      onPick?.({ lat: Number(event.latlng.lat.toFixed(6)), lng: Number(event.latlng.lng.toFixed(6)) });
    },
  });
  return null;
}

export default function MapView({ incidents = [], onSelect, onPickLocation, height = 'h-[420px]', compact = false }) {
  return (
    <div className={`${height} overflow-hidden rounded-md border border-slate-200`}>
      <MapContainer center={mapCenter} zoom={compact ? 10 : 11} scrollWheelZoom={!compact}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {onPickLocation ? <ClickHandler onPick={onPickLocation} /> : null}
        {incidents.map((incident) => (
          <Marker
            key={incident.id}
            position={[incident.location_lat, incident.location_lng]}
            icon={makeIcon(incident)}
            eventHandlers={{ click: () => onSelect?.(incident) }}
          >
            <Popup>
              <div className="text-sm font-bold">{incident.type}</div>
              <div>{incident.location_name || 'Unknown location'}</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
