import asyncio
import json
import time
import math
from typing import Dict, List, Any, Optional
from fastapi import WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse

# In-memory store of active vehicle telemetry
# trip_id -> { lat, lng, bearing, speed_kmh, odometer_km, geofence_status, timestamp }
_LIVE_TELEMETRY: Dict[int, Dict[str, Any]] = {}

class TelemetryConnectionManager:
    """Manages active WebSocket and SSE client connections for live vehicle tracking."""
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.trip_subscribers: Dict[int, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, trip_id: Optional[int] = None):
        await websocket.accept()
        self.active_connections.append(websocket)
        if trip_id:
            if trip_id not in self.trip_subscribers:
                self.trip_subscribers[trip_id] = []
            self.trip_subscribers[trip_id].append(websocket)

    def disconnect(self, websocket: WebSocket, trip_id: Optional[int] = None):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        if trip_id and trip_id in self.trip_subscribers and websocket in self.trip_subscribers[trip_id]:
            self.trip_subscribers[trip_id].remove(websocket)

    async def broadcast_trip_telemetry(self, trip_id: int, telemetry_data: Dict[str, Any]):
        message = json.dumps({
            "type": "TELEMETRY_UPDATE",
            "trip_id": trip_id,
            "data": telemetry_data
        })
        # Broadcast to general subscribers
        for connection in list(self.active_connections):
            try:
                await connection.send_text(message)
            except Exception:
                pass

def update_vehicle_gps(
    trip_id: int,
    lat: float,
    lng: float,
    bearing: float = 0.0,
    speed_kmh: float = 48.0,
    odometer_km: float = 0.0,
    geofence_status: str = "IN_TRANSIT"
) -> Dict[str, Any]:
    state = {
        "lat": round(lat, 5),
        "lng": round(lng, 5),
        "bearing": round(bearing, 1),
        "speed_kmh": round(speed_kmh, 1),
        "odometer_km": round(odometer_km, 2),
        "geofence_status": geofence_status,
        "fuel_pct": 78.5,
        "timestamp": time.time()
    }
    _LIVE_TELEMETRY[trip_id] = state
    return state

def get_vehicle_gps(trip_id: int, fallback_origin: Optional[List[float]] = None) -> Dict[str, Any]:
    if trip_id in _LIVE_TELEMETRY:
        return _LIVE_TELEMETRY[trip_id]
    origin = fallback_origin or [25.5941, 85.1376]
    return {
        "lat": origin[0],
        "lng": origin[1],
        "bearing": 45.0,
        "speed_kmh": 0.0,
        "odometer_km": 0.0,
        "geofence_status": "AT_ORIGIN_DEPOT",
        "fuel_pct": 85.0,
        "timestamp": time.time()
    }

telemetry_manager = TelemetryConnectionManager()

async def sse_telemetry_generator(trip_id: int):
    """Server-Sent Events generator yielding continuous vehicle telemetry pulses."""
    while True:
        data = get_vehicle_gps(trip_id)
        yield f"data: {json.dumps(data)}\n\n"
        await asyncio.sleep(1.5)
