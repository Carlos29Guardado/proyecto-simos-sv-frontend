import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Marker, useMapEvents, useMap as useLeafletMap } from 'react-leaflet';
import type { Map as LeafletMap } from 'leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { HistoryEntry, RiskLevel } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Map as MapIcon, MousePointerClick } from 'lucide-react';

interface SismoMapProps {
  history: HistoryEntry[];
  latestPoint?: { latitud: number; longitud: number; magnitud_estimada: number; nivel_riesgo: string } | null;
  selectedCoords?: { latitud: number; longitud: number } | null;
  onMapClick?: (lat: number, lng: number) => void;
}

const RISK_COLORS: Record<string, string> = {
  Bajo: '#22c55e',
  Medio: '#eab308',
  Alto: '#ef4444',
};

const CENTER: [number, number] = [13.7942, -88.8965];

const selectionIcon = L.divIcon({
  className: 'selection-marker',
  html: '<div style="width:20px;height:20px;background:#6366f1;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function MapClickHandler({ onMapClick }: { onMapClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function HeatmapLayer({ history }: { history: HistoryEntry[] }) {
  const map: LeafletMap = useLeafletMap();
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!map) return;

    if (layerRef.current) {
      map.removeLayer(layerRef.current);
    }

    const heatPoints: [number, number, number][] = history.map((entry) => [
      entry.latitud,
      entry.longitud,
      Math.min(entry.magnitud_estimada / 7, 1),
    ]);

    if (heatPoints.length === 0) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const heat = (L as any).heatLayer
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (L as any).heatLayer(heatPoints, {
          radius: 25,
          blur: 20,
          maxZoom: 12,
          gradient: { 0.3: '#22c55e', 0.6: '#eab308', 1: '#ef4444' },
        })
      : null;

    const group = L.layerGroup();
    if (heat) group.addLayer(heat);
    group.addTo(map);
    layerRef.current = group;

    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
      }
    };
  }, [map, history]);

  return null;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('es-SV', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function SismoMap({ history, latestPoint, selectedCoords, onMapClick }: SismoMapProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapIcon className="size-5 text-primary" />
          Mapa de Actividad Sismica
        </CardTitle>
        <CardDescription className="flex items-center gap-1.5">
          <MousePointerClick className="size-3.5" />
          Haz clic en el mapa para seleccionar coordenadas y llenar el formulario automaticamente.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-lg border">
          <MapContainer center={CENTER} zoom={8} className="h-[420px] w-full">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <HeatmapLayer history={history} />
            <MapClickHandler onMapClick={onMapClick} />

            {selectedCoords && (
              <Marker
                position={[selectedCoords.latitud, selectedCoords.longitud]}
                icon={selectionIcon}
              >
                <Popup>
                  <strong>Punto seleccionado</strong>
                  <br />
                  Lat: {selectedCoords.latitud.toFixed(4)}
                  <br />
                  Lng: {selectedCoords.longitud.toFixed(4)}
                </Popup>
              </Marker>
            )}

            {latestPoint && (
              <CircleMarker
                center={[latestPoint.latitud, latestPoint.longitud]}
                radius={12}
                fillColor={RISK_COLORS[latestPoint.nivel_riesgo] || '#3b82f6'}
                color="#fff"
                weight={3}
                fillOpacity={0.9}
              >
                <Popup>
                  <strong>Ultima consulta</strong>
                  <br />
                  Magnitud: {latestPoint.magnitud_estimada} Mw
                  <br />
                  Riesgo: {latestPoint.nivel_riesgo}
                </Popup>
              </CircleMarker>
            )}

            {history.map((entry) => (
              <CircleMarker
                key={entry._id}
                center={[entry.latitud, entry.longitud]}
                radius={7}
                fillColor={RISK_COLORS[entry.nivel_riesgo as RiskLevel] || '#3b82f6'}
                color="#fff"
                weight={1.5}
                fillOpacity={0.7}
              >
                <Popup>
                  <strong>Magnitud: {entry.magnitud_estimada} Mw</strong>
                  <br />
                  Riesgo: {entry.nivel_riesgo}
                  <br />
                  Profundidad: {entry.profundidad_km} km
                  <br />
                  Fecha: {formatDate(entry.fecha_consulta)}
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      </CardContent>
    </Card>
  );
}
