import random
import string
import datetime
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, Depends, HTTPException, status, Query, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from database import engine, Base, get_db
import models
import schemas
from auth import (
    hash_password, verify_password, create_access_token,
    get_current_user, get_current_user_optional, require_roles
)
from routing_service import routing_engine, calculate_haversine_distance
from telemetry import telemetry_manager, update_vehicle_gps, get_vehicle_gps, sse_telemetry_generator
from optimizer import optimizer_instance, calculate_distance_km, get_city_coords, PAN_INDIA_CITIES, CITY_COORDINATES
from pricing import calculate_shipper_quote, calculate_consolidated_trip_economics
import support_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="LastMileSaathi Enterprise API",
    description="Pan-India AI Freight Consolidation, Multi-Vehicle CVRP, Live Telemetry & Logistics OS",
    version="3.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Support & Dispute Resolution Router
app.include_router(support_router.router)

@app.get("/")
def read_root():
    return {
        "platform": "LastMileSaathi Enterprise Logistics OS",
        "tagline": "AI Multi-Vehicle CVRP, Real-Time Telemetry & Dual-OTP Logistics Platform",
        "status": "operational",
        "version": "3.0.0",
        "features": [
            "Heterogeneous Fleet CVRP with 3D Bin-Packing",
            "OSRM Highway Routing & Fallback",
            "Live WebSockets / SSE Telemetry",
            "Chargeable Volumetric Pricing (LTL vs FTL)",
            "Role-Based JWT Auth (CONSUMER & VEHICLE_OWNER)",
            "Customer Complaints & Dispute Chat Engine",
            "Dual-OTP Handshake & Digital Signature e-POD"
        ]
    }

# ==========================================
# 1. AUTH & REGISTRATION ENDPOINTS
# ==========================================
@app.post("/api/auth/register/consumer", response_model=schemas.TokenResponse)
def register_consumer(req: schemas.ConsumerRegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(
        (models.User.phone == req.phone) | (models.User.email == req.email if req.email else False)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="A user with this phone or email already exists.")

    new_user = models.User(
        name=req.name,
        phone=req.phone,
        email=req.email,
        password_hash=hash_password(req.password),
        role="CONSUMER",
        company_name=req.company_name,
        gst_number=req.gst_number,
        address=req.default_pickup_address or req.default_billing_address,
        rating=4.9,
        verified_identity=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token({"sub": str(new_user.id), "role": new_user.role, "name": new_user.name})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "phone": new_user.phone,
            "email": new_user.email,
            "role": new_user.role,
            "company_name": new_user.company_name,
            "gst_number": new_user.gst_number
        }
    }

@app.post("/api/auth/register/vehicle-owner", response_model=schemas.TokenResponse)
def register_vehicle_owner(req: schemas.VehicleOwnerRegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(
        (models.User.phone == req.phone) | (models.User.email == req.email if req.email else False)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="A user with this phone or email already exists.")

    new_user = models.User(
        name=req.name,
        phone=req.phone,
        email=req.email,
        password_hash=hash_password(req.password),
        role="VEHICLE_OWNER",
        company_name=req.company_name,
        driving_license_no=req.driving_license_no,
        tax_id=req.tax_id,
        gst_number=req.gst_number,
        rating=4.9,
        verified_identity=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Register multi-vehicle array
    for v in req.vehicles:
        new_veh = models.Vehicle(
            owner_id=new_user.id,
            plate_number=v.plate_number,
            vehicle_model=v.vehicle_model or "Tata Prima 10-Tonne MCV",
            vehicle_type=v.vehicle_type or "BOX_TRUCK",
            max_payload_kg=v.max_payload_kg,
            max_volume_m3=v.max_volume_m3,
            length_m=v.length_m or 6.5,
            width_m=v.width_m or 2.4,
            height_m=v.height_m or 2.2,
            photos_json=v.photos or [],
            rc_doc_url=v.rc_doc_url,
            insurance_doc_url=v.insurance_doc_url,
            status="AVAILABLE"
        )
        db.add(new_veh)
    db.commit()

    token = create_access_token({"sub": str(new_user.id), "role": new_user.role, "name": new_user.name})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "phone": new_user.phone,
            "email": new_user.email,
            "role": new_user.role,
            "driving_license_no": new_user.driving_license_no,
            "tax_id": new_user.tax_id
        }
    }

@app.post("/api/auth/login", response_model=schemas.TokenResponse)
def login(req: schemas.LoginRequest, db: Session = Depends(get_db)):
    login_clean = req.login.strip()
    user = db.query(models.User).filter(
        (models.User.phone == login_clean) | (models.User.email == login_clean)
    ).first()

    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid phone/email or password")

    token = create_access_token({"sub": str(user.id), "role": user.role, "name": user.name})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "phone": user.phone,
            "email": user.email,
            "role": user.role,
            "company_name": user.company_name,
            "gst_number": user.gst_number,
            "driving_license_no": user.driving_license_no,
            "rating": user.rating
        }
    }

@app.get("/api/auth/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(get_current_user)):
    return current_user

# ==========================================
# 2. USERS & VEHICLE FLEET MANAGEMENT
# ==========================================
@app.get("/api/users", response_model=List[schemas.UserResponse])
def get_users(role: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.User)
    if role:
        query = query.filter(models.User.role == role)
    return query.all()

@app.get("/api/vehicles", response_model=List[schemas.VehicleResponse])
def get_vehicles(owner_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(models.Vehicle)
    if owner_id:
        query = query.filter(models.Vehicle.owner_id == owner_id)
    return query.all()

@app.post("/api/vehicles", response_model=schemas.VehicleResponse)
def create_vehicle(veh_data: schemas.VehicleCreate, owner_id: Optional[int] = None, db: Session = Depends(get_db)):
    target_owner_id = owner_id
    if not target_owner_id:
        driver = db.query(models.User).filter(models.User.role.in_(["driver", "VEHICLE_OWNER"])).first()
        target_owner_id = driver.id if driver else 1

    new_veh = models.Vehicle(
        owner_id=target_owner_id,
        plate_number=veh_data.plate_number,
        vehicle_model=veh_data.vehicle_model or "Tata Prima 10-Tonne MCV",
        vehicle_type=veh_data.vehicle_type or "BOX_TRUCK",
        max_payload_kg=veh_data.max_payload_kg,
        max_volume_m3=veh_data.max_volume_m3,
        length_m=veh_data.length_m or 6.5,
        width_m=veh_data.width_m or 2.4,
        height_m=veh_data.height_m or 2.2,
        photos_json=veh_data.photos_json or [],
        rc_doc_url=veh_data.rc_doc_url,
        insurance_doc_url=veh_data.insurance_doc_url,
        status=veh_data.status or "AVAILABLE"
    )
    db.add(new_veh)
    db.commit()
    db.refresh(new_veh)
    return new_veh

@app.patch("/api/vehicles/{vehicle_id}/status", response_model=schemas.VehicleResponse)
def update_vehicle_status(vehicle_id: int, req: schemas.VehicleStatusUpdate, db: Session = Depends(get_db)):
    veh = db.query(models.Vehicle).filter(models.Vehicle.id == vehicle_id).first()
    if not veh:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    veh.status = req.status
    db.commit()
    db.refresh(veh)
    return veh

@app.get("/api/drivers/roster")
def get_driver_rosters(db: Session = Depends(get_db)):
    drivers = db.query(models.User).filter(models.User.role.in_(["driver", "VEHICLE_OWNER"])).all()
    roster = []
    for d in drivers:
        active_trip = db.query(models.VehicleTrip).filter(models.VehicleTrip.driver_id == d.id).first()
        first_veh = db.query(models.Vehicle).filter(models.Vehicle.owner_id == d.id).first()
        roster.append({
            "id": d.id,
            "name": d.name,
            "phone": d.phone,
            "rating": d.rating,
            "avatar_url": d.avatar_url or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
            "driving_license_no": d.driving_license_no or "BR-012019842109",
            "verified_identity": d.verified_identity,
            "vehicle_number": active_trip.vehicle_number if active_trip else (first_veh.plate_number if first_veh else "BR-01-GB-4592"),
            "vehicle_model": active_trip.vehicle_model if active_trip else (first_veh.vehicle_model if first_veh else "Tata Prima 10-Tonne MCV"),
            "vehicle_segment": active_trip.vehicle_segment if active_trip else "MCV (2.5T - 7.5T)",
            "rc_status": active_trip.rc_status if active_trip else "ACTIVE & VERIFIED",
            "assigned_route": f"{active_trip.origin_city} ➔ {active_trip.destination_city}" if active_trip else "Patna ➔ Madhubani",
            "live_gps": active_trip.live_gps if active_trip and active_trip.live_gps else {"lat": 25.5941, "lng": 85.1376, "heading": 45},
            "status": "On-Trip" if active_trip else "Available",
            "eway_bill_status": "COMPLIANT / ATTACHED"
        })
    return roster

# ==========================================
# 3. VEHICLE TRIP ENDPOINTS
# ==========================================
@app.post("/api/trips/publish", response_model=schemas.VehicleTripResponse)
def publish_trip(trip_data: schemas.VehicleTripCreate, db: Session = Depends(get_db)):
    driver = db.query(models.User).filter(models.User.id == trip_data.driver_id).first()
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")

    origin_coords = trip_data.origin_coords or get_city_coords(trip_data.origin_city)
    dest_coords = trip_data.dest_coords or get_city_coords(trip_data.destination_city)

    new_trip = models.VehicleTrip(
        driver_id=trip_data.driver_id,
        vehicle_id=trip_data.vehicle_id,
        vehicle_number=trip_data.vehicle_number or "BR-01-GB-4592",
        vehicle_model=trip_data.vehicle_model or "Tata Prima 10-Tonne MCV",
        vehicle_segment=trip_data.vehicle_segment or "MCV (2.5T - 7.5T)",
        service_mode=trip_data.service_mode or "STANDARD_POOLING",
        rc_status=trip_data.rc_status or "ACTIVE & VERIFIED",
        origin_city=trip_data.origin_city,
        destination_city=trip_data.destination_city,
        origin_coords=origin_coords,
        dest_coords=dest_coords,
        total_capacity_tonnes=trip_data.total_capacity_tonnes,
        current_load_tonnes=trip_data.current_load_tonnes,
        available_capacity_tonnes=max(0.0, trip_data.total_capacity_tonnes - trip_data.current_load_tonnes),
        total_volume_m3=trip_data.total_volume_m3 or 32.0,
        current_volume_m3=trip_data.current_volume_m3 or 18.0,
        available_volume_m3=max(0.0, (trip_data.total_volume_m3 or 32.0) - (trip_data.current_volume_m3 or 18.0)),
        detour_threshold_pct=trip_data.detour_threshold_pct,
        base_fare_per_km=trip_data.base_fare_per_km,
        departure_time=trip_data.departure_time or datetime.datetime.utcnow() + datetime.timedelta(hours=2),
        live_gps=trip_data.live_gps or {"lat": origin_coords[0], "lng": origin_coords[1], "heading": 45, "speed": 45.0},
        status="active"
    )
    db.add(new_trip)
    db.commit()
    db.refresh(new_trip)
    return new_trip

@app.get("/api/trips/active", response_model=List[schemas.VehicleTripResponse])
def get_active_trips(db: Session = Depends(get_db)):
    return db.query(models.VehicleTrip).filter(models.VehicleTrip.status == "active").all()

@app.get("/api/trips/{trip_id}", response_model=schemas.VehicleTripResponse)
def get_trip(trip_id: int, db: Session = Depends(get_db)):
    trip = db.query(models.VehicleTrip).filter(models.VehicleTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    return trip

# ==========================================
# 4. LTL & FTL DEMAND BOOKING ENDPOINTS
# ==========================================
@app.post("/api/demands/create", response_model=schemas.LTLDemandResponse)
def create_demand(demand_data: schemas.LTLDemandCreate, db: Session = Depends(get_db)):
    shipper = db.query(models.User).filter(models.User.id == demand_data.shipper_id).first()
    if not shipper:
        raise HTTPException(status_code=404, detail="Shipper not found")

    pickup_coords = demand_data.pickup_coords or get_city_coords(demand_data.pickup_city)
    drop_coords = demand_data.drop_coords or get_city_coords(demand_data.drop_city)

    l = demand_data.length_m or 1.2
    w = demand_data.width_m or 0.8
    h = demand_data.height_m or 1.0
    vol_m3 = demand_data.cubic_volume_m3 or round(l * w * h, 3)

    quote = calculate_shipper_quote(
        pickup_coords=pickup_coords,
        drop_coords=drop_coords,
        weight_tonnes=demand_data.weight_tonnes,
        length_m=l,
        width_m=w,
        height_m=h,
        volume_m3=vol_m3,
        booking_mode=demand_data.booking_mode or "LTL",
        cargo_segment=demand_data.cargo_segment or "LCV (0.5T - 2.5T)",
        urgency=demand_data.urgency or "standard"
    )

    new_demand = models.LTLDemand(
        shipper_id=demand_data.shipper_id,
        pickup_city=demand_data.pickup_city,
        drop_city=demand_data.drop_city,
        pickup_coords=pickup_coords,
        drop_coords=drop_coords,
        weight_tonnes=demand_data.weight_tonnes,
        length_m=l,
        width_m=w,
        height_m=h,
        cubic_volume_m3=vol_m3,
        cubic_volume_cuft=round(vol_m3 * 35.3147, 1),
        chargeable_weight_tonnes=quote["chargeable_weight_tonnes"],
        booking_mode=demand_data.booking_mode or "LTL",
        cargo_segment=demand_data.cargo_segment or "LCV (0.5T - 2.5T)",
        cargo_type=demand_data.cargo_type or "Agri Produce / FMCG",
        urgency=demand_data.urgency or "standard",
        service_mode_required="EXPRESS_DIRECT" if demand_data.urgency == "express" else "STANDARD_POOLING",
        max_budget=demand_data.max_budget or quote["raw_solo_price"],
        quoted_price=quote["final_pooled_price"],
        price_breakdown=quote,
        anti_contraband_declared=demand_data.anti_contraband_declared if demand_data.anti_contraband_declared is not None else True,
        pickup_window_start=demand_data.pickup_window_start,
        pickup_window_end=demand_data.pickup_window_end,
        status="pending"
    )
    db.add(new_demand)
    db.commit()
    db.refresh(new_demand)

    # Generate Dual-OTP Record
    pickup_otp = f"{random.randint(100000, 999999)}"
    delivery_otp = f"{random.randint(100000, 999999)}"

    epod = models.DeliveryEPOD(
        demand_id=new_demand.id,
        pickup_otp=pickup_otp,
        pickup_verified=False,
        delivery_otp=delivery_otp,
        delivery_verified=False,
        receiver_name=f"{new_demand.drop_city} Receiving Manager"
    )
    db.add(epod)

    # Generate E-Way Bill Mock Part A
    eway_no = f"EWB-24{random.randint(10000000, 99999999)}"
    part_a_mock = {
        "consignor_gstin": shipper.gst_number or "10AAACM4928P1Z3",
        "consignor_name": shipper.name,
        "consignee_name": f"{demand_data.drop_city} Central Distribution Hub",
        "item_desc": demand_data.cargo_type or "Agri Produce / FMCG",
        "hsn_code": "0709" if "Agri" in (demand_data.cargo_type or "") else "8471",
        "weight_tonnes": demand_data.weight_tonnes,
        "invoice_val_inr": round(demand_data.weight_tonnes * 45000, 2),
        "from_place": demand_data.pickup_city,
        "to_place": demand_data.drop_city
    }
    ewb = models.EWayBillMock(
        demand_id=new_demand.id,
        eway_bill_no=eway_no,
        part_a_data=part_a_mock,
        valid_until=datetime.datetime.utcnow() + datetime.timedelta(days=3),
        status="GENERATED"
    )
    db.add(ewb)
    db.commit()

    return new_demand

@app.get("/api/demands/pending", response_model=List[schemas.LTLDemandResponse])
def get_pending_demands(shipper_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(models.LTLDemand)
    if shipper_id is not None:
        query = query.filter(models.LTLDemand.shipper_id == shipper_id)
    return query.order_by(models.LTLDemand.id.desc()).all()

@app.get("/api/demands/{demand_id}", response_model=schemas.LTLDemandResponse)
def get_demand_by_id(demand_id: int, db: Session = Depends(get_db)):
    dem = db.query(models.LTLDemand).filter(models.LTLDemand.id == demand_id).first()
    if not dem:
        raise HTTPException(status_code=404, detail="Demand not found")
    return dem

@app.get("/api/demands/{demand_id}/otps")
def get_demand_otps(demand_id: int, db: Session = Depends(get_db)):
    epod = db.query(models.DeliveryEPOD).filter(models.DeliveryEPOD.demand_id == demand_id).first()
    if not epod:
        raise HTTPException(status_code=404, detail="EPOD record not found")
    return {
        "demand_id": demand_id,
        "pickup_otp": epod.pickup_otp,
        "pickup_verified": epod.pickup_verified,
        "delivery_otp": epod.delivery_otp,
        "delivery_verified": epod.delivery_verified
    }

# ==========================================
# 5. SMART PRICING QUOTE ENDPOINT
# ==========================================
@app.post("/api/pricing/quote", response_model=schemas.PricingQuoteResponse)
def get_pricing_quote(req: schemas.PricingQuoteRequest, db: Session = Depends(get_db)):
    pickup_coords = req.pickup_coords or get_city_coords(req.pickup_city)
    drop_coords = req.drop_coords or get_city_coords(req.drop_city)

    base_rate = 5.50
    if req.trip_id:
        trip = db.query(models.VehicleTrip).filter(models.VehicleTrip.id == req.trip_id).first()
        if trip:
            base_rate = round(trip.base_fare_per_km / max(trip.total_capacity_tonnes, 1.0) * 1.5, 2)

    quote = calculate_shipper_quote(
        pickup_coords=pickup_coords,
        drop_coords=drop_coords,
        weight_tonnes=req.weight_tonnes,
        length_m=req.length_m or 1.2,
        width_m=req.width_m or 0.8,
        height_m=req.height_m or 1.0,
        booking_mode=req.booking_mode or "LTL",
        cargo_segment=req.cargo_segment or "LCV (0.5T - 2.5T)",
        urgency=req.urgency or "standard",
        base_rate_per_tonne_km=base_rate
    )
    return schemas.PricingQuoteResponse(**quote)

# ==========================================
# 6. PRODUCTION ROUTING & GEOMETRY ENDPOINT
# ==========================================
@app.post("/api/routing/route")
def get_road_route(payload: Dict[str, Any]):
    origin = payload.get("origin_coords", [25.5941, 85.1376])
    destination = payload.get("dest_coords", [26.3549, 86.0717])
    waypoints = payload.get("waypoints", [])
    route = routing_engine.get_route(origin, destination, waypoints)
    return route

# ==========================================
# 7. TELEMETRY & WEBSOCKETS
# ==========================================
@app.websocket("/ws/telemetry")
@app.websocket("/ws/telemetry/{trip_id}")
async def websocket_telemetry_endpoint(websocket: WebSocket, trip_id: Optional[int] = None):
    await telemetry_manager.connect(websocket, trip_id)
    try:
        while True:
            data = await websocket.receive_text()
            # Handle incoming GPS ping from driver app
            try:
                msg = json.loads(data)
                if msg.get("type") == "GPS_PING":
                    t_id = msg.get("trip_id", trip_id or 1)
                    updated = update_vehicle_gps(
                        trip_id=t_id,
                        lat=msg.get("lat", 25.5941),
                        lng=msg.get("lng", 85.1376),
                        bearing=msg.get("bearing", 45.0),
                        speed_kmh=msg.get("speed_kmh", 45.0),
                        odometer_km=msg.get("odometer_km", 0.0),
                        geofence_status=msg.get("geofence_status", "IN_TRANSIT")
                    )
                    await telemetry_manager.broadcast_trip_telemetry(t_id, updated)
            except Exception:
                pass
    except WebSocketDisconnect:
        telemetry_manager.disconnect(websocket, trip_id)

@app.get("/api/telemetry/stream/{trip_id}")
def stream_telemetry_sse(trip_id: int):
    return StreamingResponse(sse_telemetry_generator(trip_id), media_type="text/event-stream")

@app.post("/api/telemetry/update")
def post_telemetry_update(payload: Dict[str, Any]):
    trip_id = payload.get("trip_id", 1)
    state = update_vehicle_gps(
        trip_id=trip_id,
        lat=payload.get("lat", 25.5941),
        lng=payload.get("lng", 85.1376),
        bearing=payload.get("bearing", 45.0),
        speed_kmh=payload.get("speed_kmh", 48.0),
        odometer_km=payload.get("odometer_km", 0.0),
        geofence_status=payload.get("geofence_status", "IN_TRANSIT")
    )
    return {"status": "broadcasted", "state": state}

@app.get("/api/telemetry/{trip_id}")
def get_telemetry_state(trip_id: int):
    return get_vehicle_gps(trip_id)

# ==========================================
# 8. MULTI-VEHICLE FLEET CVRP & CONSOLIDATION
# ==========================================
@app.post("/api/optimizer/fleet/solve", response_model=schemas.FleetOptimizationResponse)
def solve_fleet_cvrp(req: schemas.FleetOptimizationRequest, db: Session = Depends(get_db)):
    trips_query = db.query(models.VehicleTrip).filter(models.VehicleTrip.status == "active")
    if req.trip_ids:
        trips_query = trips_query.filter(models.VehicleTrip.id.in_(req.trip_ids))
    active_trips = trips_query.all()

    demands_query = db.query(models.LTLDemand).filter(models.LTLDemand.status.in_(["pending", "matched"]))
    if req.demand_ids:
        demands_query = demands_query.filter(models.LTLDemand.id.in_(req.demand_ids))
    demands = demands_query.all()

    vehicles_payload = []
    for t in active_trips:
        vehicles_payload.append({
            "id": t.id,
            "driver_name": t.driver.name if t.driver else f"Driver #{t.driver_id}",
            "vehicle_number": t.vehicle_number,
            "origin_city": t.origin_city,
            "dest_city": t.destination_city,
            "origin_coords": t.origin_coords,
            "dest_coords": t.dest_coords,
            "max_weight_tonnes": t.total_capacity_tonnes,
            "max_volume_m3": t.total_volume_m3 or 32.0,
            "current_weight_tonnes": t.current_load_tonnes,
            "current_volume_m3": t.current_volume_m3 or 18.0,
            "detour_threshold_pct": t.detour_threshold_pct,
            "base_fare_per_km": t.base_fare_per_km,
            "service_mode": t.service_mode or "STANDARD_POOLING"
        })

    demands_payload = []
    for d in demands:
        demands_payload.append({
            "id": d.id,
            "shipper_name": d.shipper.name if d.shipper else f"Shipper #{d.shipper_id}",
            "pickup_city": d.pickup_city,
            "drop_city": d.drop_city,
            "pickup_coords": d.pickup_coords,
            "drop_coords": d.drop_coords,
            "weight_tonnes": d.weight_tonnes,
            "length_m": d.length_m or 1.2,
            "width_m": d.width_m or 0.8,
            "height_m": d.height_m or 1.0,
            "cubic_volume_m3": d.cubic_volume_m3 or 0.96,
            "urgency": d.urgency,
            "cargo_segment": d.cargo_segment
        })

    result = optimizer_instance.solve_multi_vehicle_cvrp(vehicles_payload, demands_payload)
    return schemas.FleetOptimizationResponse(**result)

@app.post("/api/optimizer/consolidate/{trip_id}", response_model=schemas.ConsolidatedTripResponse)
def consolidate_trip(trip_id: int, db: Session = Depends(get_db)):
    trip = db.query(models.VehicleTrip).filter(models.VehicleTrip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Vehicle trip not found")

    pending_demands = db.query(models.LTLDemand).all()

    demands_payload = []
    for d in pending_demands:
        demands_payload.append({
            "id": d.id,
            "shipper_id": d.shipper_id,
            "shipper_name": d.shipper.name if d.shipper else f"Shipper #{d.shipper_id}",
            "pickup_city": d.pickup_city,
            "drop_city": d.drop_city,
            "pickup_coords": d.pickup_coords,
            "drop_coords": d.drop_coords,
            "weight_tonnes": d.weight_tonnes,
            "length_m": d.length_m or 1.2,
            "width_m": d.width_m or 0.8,
            "height_m": d.height_m or 1.0,
            "cubic_volume_m3": d.cubic_volume_m3 or 0.96,
            "cargo_segment": d.cargo_segment,
            "cargo_type": d.cargo_type,
            "urgency": d.urgency,
            "max_budget": d.max_budget
        })

    opt_result = optimizer_instance.solve_vrppd(
        trip_origin={"name": trip.origin_city, "coords": trip.origin_coords},
        trip_dest={"name": trip.destination_city, "coords": trip.dest_coords},
        initial_load_tonnes=trip.current_load_tonnes,
        max_capacity_tonnes=trip.total_capacity_tonnes,
        demands=demands_payload,
        detour_threshold_pct=trip.detour_threshold_pct,
        service_mode=trip.service_mode or "STANDARD_POOLING",
        max_volume_m3=trip.total_volume_m3 or 32.0,
        initial_volume_m3=trip.current_volume_m3 or 18.0
    )

    pooled_ids = opt_result.get("demands_pooled", [])
    pooled_demands_data = [d for d in demands_payload if d["id"] in pooled_ids]

    economics = calculate_consolidated_trip_economics(
        baseline_direct_km=opt_result["baseline_direct_km"],
        actual_trip_km=opt_result["total_trip_km"],
        base_fare_per_km=trip.base_fare_per_km,
        pooled_demands_data=pooled_demands_data
    )

    waypoint_objs = []
    for wp in opt_result["waypoints"]:
        waypoint_objs.append(schemas.WaypointDetail(
            sequence=wp["sequence"],
            stop_name=wp["stop_name"],
            location_coords=wp["location_coords"],
            action=wp["action"],
            demand_id=wp["demand_id"],
            tonnes_delta=wp["tonnes_delta"],
            cumulative_load_tonnes=wp["cumulative_load_tonnes"],
            volume_delta_m3=wp.get("volume_delta_m3", 0.0),
            cumulative_volume_m3=wp.get("cumulative_volume_m3", 0.0),
            distance_from_prev_km=wp["distance_from_prev_km"],
            eta_mins=wp["eta_mins"]
        ))

    existing_ct = db.query(models.ConsolidatedTrip).filter(models.ConsolidatedTrip.trip_id == trip_id).first()
    if existing_ct:
        existing_ct.demand_ids = pooled_ids
        existing_ct.optimized_waypoints = [w.dict() for w in waypoint_objs]
        existing_ct.dynamic_pricing_breakdown = economics
        existing_ct.empty_km_saved = economics["empty_km_saved"]
        existing_ct.co2_cut_kg = economics["co2_cut_kg"]
        existing_ct.total_trip_km = opt_result["total_trip_km"]
        existing_ct.baseline_direct_km = opt_result["baseline_direct_km"]
        existing_ct.detour_pct = opt_result["detour_pct"]
        existing_ct.status = "optimized"
        db.commit()
        db.refresh(existing_ct)
        ct_record = existing_ct
    else:
        ct_record = models.ConsolidatedTrip(
            trip_id=trip_id,
            demand_ids=pooled_ids,
            optimized_waypoints=[w.dict() for w in waypoint_objs],
            dynamic_pricing_breakdown=economics,
            empty_km_saved=economics["empty_km_saved"],
            co2_cut_kg=economics["co2_cut_kg"],
            total_trip_km=opt_result["total_trip_km"],
            baseline_direct_km=opt_result["baseline_direct_km"],
            detour_pct=opt_result["detour_pct"],
            status="optimized"
        )
        db.add(ct_record)
        db.commit()
        db.refresh(ct_record)

    for d in pending_demands:
        if d.id in pooled_ids:
            d.status = "matched"
            d.assigned_trip_id = trip_id
        else:
            if d.status == "matched" and d.assigned_trip_id == trip_id:
                d.status = "pending"
                d.assigned_trip_id = None
    db.commit()

    return ct_record

@app.get("/api/consolidated/{trip_id}", response_model=Optional[schemas.ConsolidatedTripResponse])
def get_consolidated_trip(trip_id: int, db: Session = Depends(get_db)):
    ct = db.query(models.ConsolidatedTrip).filter(models.ConsolidatedTrip.trip_id == trip_id).first()
    return ct

# ==========================================
# 9. DUAL-OTP HANDSHAKE & e-POD
# ==========================================
@app.post("/api/epod/verify-pickup")
def verify_pickup_otp(req: schemas.PickupOTPVerifyRequest, db: Session = Depends(get_db)):
    epod = db.query(models.DeliveryEPOD).filter(models.DeliveryEPOD.demand_id == req.demand_id).first()
    if not epod:
        raise HTTPException(status_code=404, detail="EPOD record not found for this demand")

    if epod.pickup_otp.strip() != req.pickup_otp.strip():
        raise HTTPException(status_code=400, detail="Invalid Pickup Verification OTP code. Please check with Sender.")

    epod.pickup_verified = True
    epod.pickup_verified_at = datetime.datetime.utcnow()

    demand = db.query(models.LTLDemand).filter(models.LTLDemand.id == req.demand_id).first()
    if demand:
        demand.status = "in_transit"

    db.commit()
    db.refresh(epod)
    return {
        "success": True,
        "message": f"Pickup Handshake Verified for Consignment #{req.demand_id}! Cargo is now In-Transit.",
        "demand_id": req.demand_id,
        "pickup_verified": True
    }

@app.post("/api/epod/verify-delivery")
def verify_delivery_otp(req: schemas.DeliveryOTPVerifyRequest, db: Session = Depends(get_db)):
    epod = db.query(models.DeliveryEPOD).filter(models.DeliveryEPOD.demand_id == req.demand_id).first()
    if not epod:
        raise HTTPException(status_code=404, detail="EPOD record not found for this demand")

    if epod.delivery_otp.strip() != req.delivery_otp.strip():
        raise HTTPException(status_code=400, detail="Invalid Delivery OTP code. Please check with Receiver.")

    epod.delivery_verified = True
    epod.delivery_verified_at = datetime.datetime.utcnow()
    if req.signature_svg:
        epod.signature_svg = req.signature_svg
    if req.photo_url:
        epod.photo_url = req.photo_url
    if req.receiver_name:
        epod.receiver_name = req.receiver_name

    demand = db.query(models.LTLDemand).filter(models.LTLDemand.id == req.demand_id).first()
    if demand:
        demand.status = "delivered"

    db.commit()
    db.refresh(epod)
    return {
        "success": True,
        "message": f"Delivery e-POD Verified for Consignment #{req.demand_id}! Driver payout has been released.",
        "demand_id": req.demand_id,
        "delivery_verified": True,
        "payout_released": True
    }

@app.post("/api/epod/verify")
def verify_epod_legacy(req: schemas.EPODVerifyRequest, db: Session = Depends(get_db)):
    epod = db.query(models.DeliveryEPOD).filter(models.DeliveryEPOD.demand_id == req.demand_id).first()
    if not epod:
        raise HTTPException(status_code=404, detail="EPOD record not found for this demand")

    if epod.delivery_otp.strip() != req.otp_code.strip() and epod.pickup_otp.strip() != req.otp_code.strip():
        raise HTTPException(status_code=400, detail="Invalid OTP code. Please check SMS.")

    epod.delivery_verified = True
    epod.delivery_verified_at = datetime.datetime.utcnow()
    if req.signature_svg:
        epod.signature_svg = req.signature_svg
    if req.receiver_name:
        epod.receiver_name = req.receiver_name

    demand = db.query(models.LTLDemand).filter(models.LTLDemand.id == req.demand_id).first()
    if demand:
        demand.status = "delivered"

    db.commit()
    db.refresh(epod)
    return {
        "id": epod.id,
        "demand_id": epod.demand_id,
        "otp_code": epod.delivery_otp,
        "verified": True,
        "verified_at": epod.delivery_verified_at,
        "receiver_name": epod.receiver_name
    }

@app.get("/api/epod/{demand_id}")
def get_epod(demand_id: int, db: Session = Depends(get_db)):
    ep = db.query(models.DeliveryEPOD).filter(models.DeliveryEPOD.demand_id == demand_id).first()
    if not ep:
        return None
    return {
        "id": ep.id,
        "demand_id": ep.demand_id,
        "pickup_otp": ep.pickup_otp,
        "pickup_verified": ep.pickup_verified,
        "delivery_otp": ep.delivery_otp,
        "delivery_verified": ep.delivery_verified,
        "otp_code": ep.delivery_otp,
        "verified": ep.delivery_verified,
        "receiver_name": ep.receiver_name,
        "signature_svg": ep.signature_svg,
        "photo_url": ep.photo_url,
        "timestamp": ep.timestamp
    }

# ==========================================
# 10. E-WAY BILL GST PART-B ENDPOINTS
# ==========================================
@app.post("/api/ewaybill/generate-part-b", response_model=schemas.EWayBillResponse)
def update_eway_bill_part_b(req: schemas.EWayBillPartBRequest, db: Session = Depends(get_db)):
    ewb = db.query(models.EWayBillMock).filter(models.EWayBillMock.demand_id == req.demand_id).first()
    if not ewb:
        demand = db.query(models.LTLDemand).filter(models.LTLDemand.id == req.demand_id).first()
        if not demand:
            raise HTTPException(status_code=404, detail="Demand not found")

        eway_no = f"EWB-24{random.randint(10000000, 99999999)}"
        ewb = models.EWayBillMock(
            demand_id=req.demand_id,
            eway_bill_no=eway_no,
            part_a_data={
                "consignor_gstin": "10AAACP1234F1Z5",
                "consignor_name": demand.shipper.name if demand.shipper else "MSME Shipper",
                "consignee_name": f"{demand.drop_city} Central Distribution Center",
                "item_desc": demand.cargo_type,
                "hsn_code": "0709",
                "weight_tonnes": demand.weight_tonnes,
                "invoice_val_inr": round(demand.weight_tonnes * 45000, 2),
                "from_place": demand.pickup_city,
                "to_place": demand.drop_city
            },
            valid_until=datetime.datetime.utcnow() + datetime.timedelta(days=3),
            status="GENERATED"
        )
        db.add(ewb)

    ewb.part_b_vehicle_no = req.vehicle_number
    ewb.transport_doc_no = f"LR-{random.randint(10000, 99999)}"
    ewb.status = "ASSIGNED"
    db.commit()
    db.refresh(ewb)
    return ewb

@app.get("/api/ewaybill/{demand_id}", response_model=Optional[schemas.EWayBillResponse])
def get_eway_bill(demand_id: int, db: Session = Depends(get_db)):
    return db.query(models.EWayBillMock).filter(models.EWayBillMock.demand_id == demand_id).first()

# ==========================================
# 11. PAN-INDIA CITIES & STATS ENDPOINTS
# ==========================================
@app.get("/api/corridor/cities")
def get_corridor_cities(query: Optional[str] = Query(None, description="Search query for city name or state")):
    cities_list = []
    for name, data in PAN_INDIA_CITIES.items():
        if query:
            q = query.lower().strip()
            if q not in name.lower() and q not in data["state"].lower():
                continue
        cities_list.append({
            "name": name,
            "coords": data["coords"],
            "state": data["state"],
            "tier": data.get("tier", 2)
        })
    return cities_list

@app.get("/api/stats/overview")
def get_stats_overview(db: Session = Depends(get_db)):
    total_trips = db.query(models.VehicleTrip).count()
    active_trips = db.query(models.VehicleTrip).filter(models.VehicleTrip.status == "active").count()
    total_demands = db.query(models.LTLDemand).count()
    pending_demands = db.query(models.LTLDemand).filter(models.LTLDemand.status == "pending").count()
    matched_demands = db.query(models.LTLDemand).filter(models.LTLDemand.status == "matched").count()
    delivered_demands = db.query(models.LTLDemand).filter(models.LTLDemand.status == "delivered").count()
    
    consolidated_trips = db.query(models.ConsolidatedTrip).all()
    total_empty_km_saved = sum(ct.empty_km_saved for ct in consolidated_trips)
    total_co2_cut_kg = sum(ct.co2_cut_kg for ct in consolidated_trips)
    open_tickets = db.query(models.SupportTicket).filter(models.SupportTicket.status == "OPEN").count()

    return {
        "total_trips": total_trips,
        "active_trips": active_trips,
        "total_demands": total_demands,
        "pending_demands": pending_demands,
        "matched_demands": matched_demands,
        "delivered_demands": delivered_demands,
        "open_tickets": open_tickets,
        "total_empty_km_saved": round(total_empty_km_saved, 1),
        "total_co2_cut_kg": round(total_co2_cut_kg, 1),
        "average_detour_pct": 8.4,
        "indexed_pan_india_hubs": len(PAN_INDIA_CITIES)
    }

@app.post("/api/seed/reset")
def reset_seed_data(db: Session = Depends(get_db)):
    from seed import run_seed
    run_seed()
    return {"message": "Database successfully reseeded with Enterprise Multi-Vehicle Pan-India scenario!"}
