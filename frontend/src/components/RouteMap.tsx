import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useSaathiStore } from '../store/useSaathiStore';
import { useLanguageStore } from '../store/languageStore';
import { LTLDemand } from '../types';
import * as api from '../api';
import { Navigation, Radio, Gauge, Compass, MapPin } from 'lucide-react';

interface RouteMapProps {
  trackingDemand?: LTLDemand | null;
  customTitle?: string;
}

// Auto Map Bounds Fitter with validation and resize invalidation
const ChangeView: React.FC<{ coords: [number, number][] }> = ({ coords }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const timer = setTimeout(() => {
      try {
        map.invalidateSize();
      } catch (e) {}
    }, 200);

    if (coords && coords.length > 0) {
      try {
        const validCoords = coords.filter(
          (c) => Array.isArray(c) && c.length === 2 && !isNaN(c[0]) && !isNaN(c[1]) && typeof c[0] === 'number' && typeof c[1] === 'number'
        );

        if (validCoords.length >= 2) {
          const bounds = L.latLngBounds(validCoords.map((c) => [c[0], c[1]]));
          if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [45, 45], maxZoom: 11 });
          }
        } else if (validCoords.length === 1) {
          map.setView([validCoords[0][0], validCoords[0][1]], 10);
        }
      } catch (err) {
        console.warn('Leaflet fitBounds handled:', err);
      }
    }

    return () => clearTimeout(timer);
  }, [coords, map]);

  return null;
};

// Custom SVG Icons using Leaflet DivIcon
const createCustomIcon = (type: 'truck' | 'pickup' | 'drop' | 'depot', label?: string, seq?: number, bearing?: number) => {
  let bgClass = 'bg-emerald-500 text-white';
  let iconSvg = '📍';

  if (type === 'truck') {
    return L.divIcon({
      className: 'custom-leaflet-truck',
      html: `
        <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
          <div style="width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #06b6d4, #3b82f6); border: 2px solid #ffffff; box-shadow: 0 0 15px rgba(6, 182, 212, 0.7); transform: rotate(${bearing || 0}deg); transition: transform 0.4s ease;">
            <span style="font-size: 16px;">🚛</span>
          </div>
          <div style="font-size: 10px; font-weight: bold; color: #38bdf8; background: rgba(15,23,42,0.92); padding: 1px 6px; border-radius: 6px; border: 1px solid #0284c7; margin-top: 3px; white-space: nowrap;">
            ${label || 'Truck Live'}
          </div>
        </div>
      `,
      iconSize: [40, 52],
      iconAnchor: [20, 26],
    });
  } else if (type === 'pickup') {
    bgClass = 'bg-emerald-500 text-slate-950 border-2 border-white shadow-lg shadow-emerald-500/50 font-black';
    iconSvg = seq ? `P${seq}` : '📦';
  } else if (type === 'drop') {
    bgClass = 'bg-rose-500 text-white border-2 border-white shadow-lg shadow-rose-500/50 font-black';
    iconSvg = seq ? `D${seq}` : '🎯';
  } else if (type === 'depot') {
    bgClass = 'bg-amber-500 text-slate-950 border-2 border-white shadow-lg shadow-amber-500/50 font-black';
    iconSvg = '🏁';
  }

  return L.divIcon({
    className: 'custom-leaflet-pin',
    html: `
      <div style="display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 50%;" class="${bgClass}">
        <span style="font-size: 12px; font-weight: bold;">${iconSvg}</span>
      </div>
      ${label ? `<div style="font-size: 10px; font-weight: 600; color: #f8fafc; background: rgba(15,23,42,0.92); padding: 2px 6px; border-radius: 4px; border: 1px solid #334155; margin-top: 2px; white-space: nowrap; text-align: center;">${label}</div>` : ''}
    `,
    iconSize: [30, 46],
    iconAnchor: [15, 23],
  });
};

export const RouteMap: React.FC<RouteMapProps> = ({ trackingDemand, customTitle }) => {
  const { selectedTrip, consolidatedTrip, telemetryState } = useSaathiStore();
  const { t } = useLanguageStore();

  const [roadPolyline, setRoadPolyline] = useState<[number, number][]>([]);
  const [routeMeta, setRouteMeta] = useState<{ distance_km: number; duration_mins: number; source: string } | null>(null);

  // Active Origin and Destination based on whether we're tracking a specific Demand or a full Trip
  const activeOrigin = useMemo<[number, number]>(() => {
    if (trackingDemand && trackingDemand.pickup_coords) {
      return trackingDemand.pickup_coords;
    }
    if (selectedTrip && selectedTrip.origin_coords) {
      return selectedTrip.origin_coords;
    }
    return [25.5941, 85.1376];
  }, [trackingDemand, selectedTrip]);

  const activeDest = useMemo<[number, number]>(() => {
    if (trackingDemand && trackingDemand.drop_coords) {
      return trackingDemand.drop_coords;
    }
    if (selectedTrip && selectedTrip.dest_coords) {
      return selectedTrip.dest_coords;
    }
    return [26.3541, 86.0719];
  }, [trackingDemand, selectedTrip]);

  const originName = trackingDemand?.pickup_city || selectedTrip?.origin_city || 'Patna';
  const destName = trackingDemand?.drop_city || selectedTrip?.destination_city || 'Madhubani';

  // Fetch actual OSRM road geometry when trip, waypoints, or tracking demand change
  useEffect(() => {
    const waypoints: [number, number][] = [];

    if (!trackingDemand && consolidatedTrip?.optimized_waypoints) {
      consolidatedTrip.optimized_waypoints.forEach((wp) => {
        if (wp.action !== 'START' && wp.action !== 'END') {
          waypoints.push([wp.location_coords[0], wp.location_coords[1]]);
        }
      });
    }

    api.fetchRoadGeometry({
      origin_coords: activeOrigin,
      dest_coords: activeDest,
      waypoints: waypoints
    }).then((res) => {
      setRoadPolyline(res.geometry);
      setRouteMeta({
        distance_km: res.distance_km,
        duration_mins: res.duration_mins,
        source: res.source
      });
    }).catch(() => {
      setRoadPolyline([activeOrigin, activeDest]);
    });
  }, [activeOrigin, activeDest, trackingDemand, consolidatedTrip]);

  // Coordinates array for map auto-fit
  const allCoordinates: [number, number][] = useMemo(() => {
    if (roadPolyline.length > 0) {
      return roadPolyline;
    }
    const list: [number, number][] = [activeOrigin, activeDest];
    if (!trackingDemand && consolidatedTrip?.optimized_waypoints) {
      consolidatedTrip.optimized_waypoints.forEach((wp) => {
        list.push([wp.location_coords[0], wp.location_coords[1]]);
      });
    }
    return list;
  }, [roadPolyline, activeOrigin, activeDest, trackingDemand, consolidatedTrip]);

  // Live vehicle position (interpolated or from telemetry)
  const vehiclePos: [number, number] = useMemo(() => {
    if (telemetryState?.lat && telemetryState?.lng && !isNaN(telemetryState.lat) && !isNaN(telemetryState.lng)) {
      return [telemetryState.lat, telemetryState.lng];
    }
    return activeOrigin;
  }, [telemetryState, activeOrigin]);

  return (
    <div className="relative w-full h-[520px] rounded-3xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl">
      {/* Telemetry HUD Overlay Header */}
      <div className="absolute top-3 left-3 z-[1000] bg-slate-900/90 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-700 shadow-xl space-y-1.5 max-w-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-bold text-white">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>{customTitle || (trackingDemand ? `Tracking #${trackingDemand.id}` : t('telemetry.liveStatus'))}</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            {routeMeta?.source === 'OSRM_API' ? t('telemetry.sourceRoad') : t('telemetry.sourceFallback')}
          </span>
        </div>

        <div className="flex items-center space-x-3 text-xs text-slate-300">
          <span className="flex items-center gap-1">
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
            <strong className="text-white font-mono">{telemetryState?.speed_kmh || 48.0}</strong> {t('common.units.speed')}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            <strong className="text-white font-mono">{telemetryState?.bearing || 45}°</strong> {t('telemetry.bearing')}
          </span>
        </div>

        <div className="text-[11px] text-slate-300 font-medium">
          Route: <span className="text-emerald-400 font-bold">{originName}</span> ➔ <span className="text-cyan-400 font-bold">{destName}</span> ({routeMeta?.distance_km || 154.2} km)
        </div>
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 right-3 z-[1000] bg-slate-900/90 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-slate-700 shadow-lg text-[11px] space-y-1.5">
        <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Legend & Geofences</div>
        <div className="flex items-center space-x-2 text-slate-200">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block shadow-sm shadow-cyan-400"></span>
          <span>Live GPS Vehicle Marker</span>
        </div>
        <div className="flex items-center space-x-2 text-slate-200">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
          <span>Pickup Hub & Geofence (3km)</span>
        </div>
        <div className="flex items-center space-x-2 text-slate-200">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
          <span>Delivery Hub & Geofence (3km)</span>
        </div>
      </div>

      {/* Leaflet Map Canvas */}
      <MapContainer
        center={[25.95, 85.60]}
        zoom={8}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ChangeView coords={allCoordinates} />

        {/* Road Network Polyline (OSRM Road Snapped) */}
        {roadPolyline.length > 0 && (
          <>
            <Polyline
              positions={roadPolyline}
              pathOptions={{
                color: '#0284c7',
                weight: 6,
                opacity: 0.8,
                lineJoin: 'round',
              }}
            />
            <Polyline
              positions={roadPolyline}
              pathOptions={{
                color: '#38bdf8',
                weight: 3,
                opacity: 1.0,
              }}
            />
          </>
        )}

        {/* Live Truck Marker */}
        <Marker
          position={vehiclePos}
          icon={createCustomIcon('truck', selectedTrip?.vehicle_number || 'BR-01-GB-4592', undefined, telemetryState?.bearing || 45)}
        >
          <Popup>
            <div className="p-2 space-y-1 text-slate-100 min-w-[180px]">
              <div className="font-bold text-sm text-cyan-400">{selectedTrip?.vehicle_number || 'BR-01-GB-4592'}</div>
              <div className="text-xs">Speed: <span className="font-mono text-emerald-400 font-bold">{telemetryState?.speed_kmh || 48.0} km/h</span></div>
              <div className="text-xs">Geofence: <span className="text-slate-300 font-bold">{telemetryState?.geofence_status || 'IN_TRANSIT'}</span></div>
              <div className="text-xs">Driver: {selectedTrip?.driver?.name || 'Ramesh Kumar'}</div>
            </div>
          </Popup>
        </Marker>

        {/* Origin / Pickup Marker & Geofence Circle */}
        <Marker
          position={activeOrigin}
          icon={createCustomIcon(trackingDemand ? 'pickup' : 'depot', originName)}
        >
          <Popup>
            <div className="p-2 space-y-1 text-slate-100">
              <div className="font-bold text-sm text-emerald-400">Pickup Origin: {originName}</div>
              {trackingDemand && <div className="text-xs">Commodity: {trackingDemand.cargo_type} ({trackingDemand.weight_tonnes}T)</div>}
            </div>
          </Popup>
        </Marker>
        <Circle
          center={activeOrigin}
          radius={3500}
          pathOptions={{ color: '#10b981', fillColor: '#10b981', fillOpacity: 0.12, weight: 1.5, dashArray: '4, 4' }}
        />

        {/* Destination / Drop Marker & Geofence Circle */}
        <Marker
          position={activeDest}
          icon={createCustomIcon(trackingDemand ? 'drop' : 'depot', destName)}
        >
          <Popup>
            <div className="p-2 space-y-1 text-slate-100">
              <div className="font-bold text-sm text-rose-400">Delivery Destination: {destName}</div>
              {trackingDemand && <div className="text-xs">Status: {trackingDemand.status}</div>}
            </div>
          </Popup>
        </Marker>
        <Circle
          center={activeDest}
          radius={3500}
          pathOptions={{ color: '#f43f5e', fillColor: '#f43f5e', fillOpacity: 0.12, weight: 1.5, dashArray: '4, 4' }}
        />

        {/* Multi-Stop Optimized Waypoints (when viewing full trip) */}
        {!trackingDemand && consolidatedTrip?.optimized_waypoints && consolidatedTrip.optimized_waypoints.map((wp) => {
          if (wp.action === 'START' || wp.action === 'END') return null;
          const isPickup = wp.action === 'PICKUP';
          return (
            <React.Fragment key={`wp-${wp.sequence}-${wp.action}`}>
              <Marker
                position={[wp.location_coords[0], wp.location_coords[1]]}
                icon={createCustomIcon(isPickup ? 'pickup' : 'drop', wp.stop_name, wp.sequence)}
              >
                <Popup>
                  <div className="p-2 space-y-1 text-slate-100 min-w-[190px]">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 text-xs font-bold rounded ${isPickup ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
                        Stop #{wp.sequence}: {wp.action}
                      </span>
                      <span className="text-xs text-slate-400">ETA: {wp.eta_mins} mins</span>
                    </div>
                    <div className="font-semibold text-sm">{wp.stop_name}</div>
                    <div className="text-xs text-slate-300">
                      Payload: <strong className={isPickup ? 'text-emerald-400' : 'text-rose-400'}>{wp.tonnes_delta > 0 ? `+${wp.tonnes_delta}` : wp.tonnes_delta} T</strong>
                    </div>
                  </div>
                </Popup>
              </Marker>
              <Circle
                center={[wp.location_coords[0], wp.location_coords[1]]}
                radius={2500}
                pathOptions={{
                  color: isPickup ? '#10b981' : '#f43f5e',
                  fillColor: isPickup ? '#10b981' : '#f43f5e',
                  fillOpacity: 0.12,
                  weight: 1.5,
                  dashArray: '3, 5'
                }}
              />
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};
