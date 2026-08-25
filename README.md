# LastMileSaathi (Route Matrix) — Enterprise Logistics Operating System
### AI Multi-Vehicle CVRP, Real-Time Telemetry, 3D Bin-Packing & Dual-OTP Logistics Network

LastMileSaathi is a production-ready, full-stack logistics operating system featuring role-isolated experiences for **Consumers** and **Vehicle Owners (Fleet Providers)**, multi-vehicle fleet routing (CVRP), volumetric cargo bin-packing, production road-network routing (OSRM) with live WebSocket telemetry, dual-OTP electronic proof of delivery (e-POD), and an integrated customer complaints & dispute resolution engine.

---

## 1. Enterprise Architecture Overview

```mermaid
graph TD
    subgraph Frontend [React 18 + TypeScript + TailwindCSS + Leaflet]
        AuthModal[Auth & Registration Modal<br/>Consumer & Multi-Truck Vehicle Owner]
        i18nEngine[i18n Locale Engine<br/>en / hi / es JSON Dictionaries]
        ConsumerUI[Consumer Dashboard<br/>Active Consignments, Live Map, e-POD, LTL/FTL Booking]
        ProviderUI[Vehicle Owner Dashboard<br/>Fleet Management, Manifest, Volumetric Gauges, Payouts]
        SupportUI[Customer Complaints & Dispute Desk<br/>Tickets, Evidence Photos & Live Chat Thread]
        LeafletMap[Interactive Route Map<br/>OSRM Road Polylines, Geofences, Live Telemetry Snapping]
    end

    subgraph Backend [FastAPI + SQLAlchemy + Google OR-Tools + WebSockets]
        AuthAPI[Auth & JWT Controller<br/>/api/auth/*]
        FleetCVRP[Multi-Vehicle CVRP Engine<br/>Heterogeneous Fleets, 3D Bin-Packing, Time Windows]
        RoutingSvc[OSRM Road Routing Engine<br/>Road Polylines, Highway Matrices & Fallback]
        TelemetryWS[Live Telemetry WebSockets & SSE<br/>/ws/telemetry, /api/telemetry/*]
        PricingEngine[Smart Pricing Engine<br/>LTL Volumetric Chargeable Weight vs FTL Dedicated]
        SupportAPI[Support & Complaints Engine<br/>/api/support/*]
        EPODAPI[Dual-OTP Handshake & e-POD<br/>Pickup & Delivery Verification]
    end

    AuthModal --> AuthAPI
    ConsumerUI --> PricingEngine
    ConsumerUI --> EPODAPI
    ProviderUI --> FleetCVRP
    ProviderUI --> EPODAPI
    LeafletMap --> RoutingSvc
    LeafletMap --> TelemetryWS
    SupportUI --> SupportAPI
```

---

## 2. Key Modules & Architectural Enhancements

### 1. 🌐 Robust Internationalization (i18n) Engine
- **Centralized JSON Locales**: Full dictionary coverage located in `frontend/src/locales/en.json`, `hi.json`, and `es.json`.
- **Dynamic Helper & Formatting**: `translate(key, params)` with dot-notation resolution, dynamic interpolation, and unit formatters (`formatCurrency`, `formatWeight`, `formatVolume`, `formatDistance`).
- **Locale Persistence**: User choice persisted in `localStorage` with graceful fallback to `en`.

### 2. 📡 Real-Time Telemetry & Production Routing Layer
- **OSRM Road Network Routing**: Integrated OSRM public API with caching and spherical Great-Circle Haversine fallback with highway curvature factors ($1.15\times$).
- **Live WebSockets / SSE**: Dual transport support (`/ws/telemetry` and `/api/telemetry/stream/{trip_id}`) broadcasting live vehicle coordinates (`lat`, `lng`, `bearing`, `speed_kmh`, `odometer_km`, `geofence_status`).
- **Interactive Leaflet Map**: Renders true road polylines, animated truck marker with directional bearing rotation and speed badge, plus glowing geofences around pickup/delivery hubs.

### 3. 🚛 Multi-Vehicle Fleet Optimization Engine (CVRP / Bin-Packing)
- **Heterogeneous Multi-Truck CVRP**: Solves Capacitated Vehicle Routing Problems with Time Windows (CVRP-TW) across multiple trucks simultaneously using Google OR-Tools.
- **Volumetric 3D Bin-Packing**: Enforces simultaneous weight capacity ($\le W_{max}$) and volumetric capacity ($\le V_{max}$ in $m^3$) dimensions, with 3D package dimensional pre-checks ($L \times W \times H$).
- **Multi-Truck Batching**: Optimally assigns and schedules unallocated shipments across available fleet units to minimize deadhead distance and maximize backhaul load factors.

### 4. 🔐 Role-Based Authentication & Specialized Registration
- **Secure JWT Auth**: PBKDF2 password hashing with HS256 JWT tokens and role guards.
- **Two Primary Roles**:
  1. `CONSUMER`: Company name, GSTIN, default pickup and billing addresses.
  2. `VEHICLE_OWNER`: Driving license, business tax ID, and a multi-vehicle registration array (license plate, vehicle type, max payload weight, volumetric capacity, dimensions $L \times W \times H$, and document uploads).

### 5. 📦 Smart Booking & Pricing Engine (LTL vs FTL)
- **Volumetric Chargeable Weight Formulation**:
  $$\text{Volumetric Weight (kg)} = \text{Volume (m}^3\text{)} \times 250\text{ kg/m}^3$$
  $$\text{Chargeable Weight} = \max(\text{Actual Weight}, \text{Volumetric Weight})$$
- **LTL Mode (Shared Cargo)**: Fair-share rate based on chargeable weight, distance, and a $25\%$ MSME pooling discount.
- **FTL Mode (Dedicated Fleet)**: Flat dedicated vehicle rate based on vehicle segment with 0 intermediate stops.
- **Itemized Breakdown**: Base fare, corridor distance cost, volumetric surcharge, fuel surcharge ($10\%$), GST tax ($5\%$), pooling discount, and net CO2 footprint avoided.

### 6. 🎛️ Role-Isolated Dashboards
- **Consumer Dashboard**: Active shipments table with live tracking, e-POD inspection with digital signature and photo, billing history, and instant freight booking modal.
- **Vehicle Owner / Driver Dashboard**: Registered fleet management with real-time status toggles (`AVAILABLE`, `IN_TRANSIT`, `MAINTENANCE`), volumetric & weight capacity utilization gauges, turn-by-turn stop guidance with Dual-OTP actions, and payout analytics.

### 7. 🛡️ Support & Dispute Resolution Module
- **Ticketing Engine**: Create tickets categorized by `Delayed Shipment`, `Damaged Goods`, `Pricing Issue`, `Driver Misbehavior`, with order attachment and photo evidence.
- **Live Conversational Chat**: Interactive split view with real-time message thread, sender role tags, and instant replies between customers and support staff.

---

## 3. Quick Start & Execution

### 1. Backend Server
```bash
cd backend
..\.venv\Scripts\python.exe main.py
# Or with uvicorn:
..\.venv\Scripts\uvicorn.exe main:app --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend Application
```bash
cd frontend
npm run dev
```

### 3. Run Automated Test Suite
```bash
cd backend
..\.venv\Scripts\python.exe test_suite.py
```

### 4. Interactive URLs:
- **Frontend Web UI**: [http://localhost:5173](http://localhost:5173)
- **FastAPI Swagger Interactive Docs**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **API Health Check**: [http://127.0.0.1:8000/](http://127.0.0.1:8000/)