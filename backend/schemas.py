from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field
import datetime

# ==========================================
# 1. AUTH & USER SCHEMAS
# ==========================================
class UserBase(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    role: str = "CONSUMER"  # 'CONSUMER', 'VEHICLE_OWNER', 'DISPATCHER', 'shipper', 'driver', 'dispatcher'
    company_name: Optional[str] = None
    gst_number: Optional[str] = None
    tax_id: Optional[str] = None
    driving_license_no: Optional[str] = None
    address: Optional[str] = None
    avatar_url: Optional[str] = None
    rating: Optional[float] = 4.8
    verified_identity: Optional[bool] = True
    documents_json: Optional[Dict[str, Any]] = None

class UserCreate(UserBase):
    password: Optional[str] = "demo123"

class LoginRequest(BaseModel):
    login: str = Field(..., description="Phone number or Email")
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class ConsumerRegisterRequest(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    password: str
    company_name: Optional[str] = None
    gst_number: Optional[str] = None
    default_pickup_address: Optional[str] = None
    default_billing_address: Optional[str] = None

class VehicleRegistrationItem(BaseModel):
    plate_number: str
    vehicle_model: Optional[str] = "Tata Prima 10-Tonne MCV"
    vehicle_type: str = "BOX_TRUCK"  # 'MINI_VAN', 'BOX_TRUCK', 'FLATBED', 'SEMI_TRAILER', 'LCV', 'MCV', 'HCV'
    max_payload_kg: float = 10000.0
    max_volume_m3: float = 32.0
    length_m: Optional[float] = 6.5
    width_m: Optional[float] = 2.4
    height_m: Optional[float] = 2.2
    photos: Optional[List[str]] = None  # [front, side, cargo_bay]
    rc_doc_url: Optional[str] = None
    insurance_doc_url: Optional[str] = None

class VehicleOwnerRegisterRequest(BaseModel):
    name: str
    phone: str
    email: Optional[str] = None
    password: str
    company_name: Optional[str] = None
    driving_license_no: str
    tax_id: Optional[str] = None  # Business Tax ID / PAN
    gst_number: Optional[str] = None
    vehicles: List[VehicleRegistrationItem] = []

class UserResponse(UserBase):
    id: int
    created_at: Optional[datetime.datetime] = None

    class Config:
        from_attributes = True

# ==========================================
# 2. VEHICLE SCHEMAS
# ==========================================
class VehicleCreate(BaseModel):
    plate_number: str
    vehicle_model: Optional[str] = "Tata Prima 10-Tonne MCV"
    vehicle_type: str = "BOX_TRUCK"
    max_payload_kg: float = 10000.0
    max_volume_m3: float = 32.0
    length_m: Optional[float] = 6.5
    width_m: Optional[float] = 2.4
    height_m: Optional[float] = 2.2
    photos_json: Optional[List[str]] = None
    rc_doc_url: Optional[str] = None
    insurance_doc_url: Optional[str] = None
    status: Optional[str] = "AVAILABLE"

class VehicleResponse(BaseModel):
    id: int
    owner_id: int
    plate_number: str
    vehicle_model: str
    vehicle_type: str
    max_payload_kg: float
    max_volume_m3: float
    length_m: float
    width_m: float
    height_m: float
    photos_json: Optional[List[str]] = None
    rc_doc_url: Optional[str] = None
    insurance_doc_url: Optional[str] = None
    status: str
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class VehicleStatusUpdate(BaseModel):
    status: str  # 'AVAILABLE', 'IN_TRANSIT', 'MAINTENANCE'

# ==========================================
# 3. VEHICLE TRIP SCHEMAS
# ==========================================
class VehicleTripCreate(BaseModel):
    driver_id: int
    vehicle_id: Optional[int] = None
    vehicle_number: Optional[str] = "BR-01-GB-4592"
    vehicle_model: Optional[str] = "Tata Prima 10-Tonne MCV"
    vehicle_segment: Optional[str] = "MCV (2.5T - 7.5T)"
    service_mode: Optional[str] = "STANDARD_POOLING"  # 'EXPRESS_DIRECT' vs 'STANDARD_POOLING'
    rc_status: Optional[str] = "ACTIVE & VERIFIED"
    origin_city: str
    destination_city: str
    origin_coords: List[float] = Field(..., description="[lat, lng]")
    dest_coords: List[float] = Field(..., description="[lat, lng]")
    total_capacity_tonnes: float = 10.0
    current_load_tonnes: float = 6.0
    available_capacity_tonnes: Optional[float] = 4.0
    total_volume_m3: Optional[float] = 32.0
    current_volume_m3: Optional[float] = 18.0
    available_volume_m3: Optional[float] = 14.0
    detour_threshold_pct: float = 15.0
    base_fare_per_km: float = 32.0
    departure_time: Optional[datetime.datetime] = None
    sla_hours: Optional[float] = 24.0
    live_gps: Optional[Dict[str, Any]] = None

class VehicleTripResponse(BaseModel):
    id: int
    driver_id: int
    vehicle_id: Optional[int] = None
    vehicle_number: str
    vehicle_model: Optional[str] = "Tata Prima 10-Tonne MCV"
    vehicle_segment: Optional[str] = "MCV (2.5T - 7.5T)"
    service_mode: Optional[str] = "STANDARD_POOLING"
    rc_status: Optional[str] = "ACTIVE & VERIFIED"
    origin_city: str
    destination_city: str
    origin_coords: List[float]
    dest_coords: List[float]
    total_capacity_tonnes: float
    current_load_tonnes: float
    available_capacity_tonnes: float
    total_volume_m3: Optional[float] = 32.0
    current_volume_m3: Optional[float] = 18.0
    available_volume_m3: Optional[float] = 14.0
    detour_threshold_pct: float
    base_fare_per_km: float
    departure_time: datetime.datetime
    sla_hours: Optional[float] = 24.0
    live_gps: Optional[Dict[str, Any]] = None
    status: str
    created_at: datetime.datetime
    driver: Optional[UserResponse] = None

    class Config:
        from_attributes = True

# ==========================================
# 4. LTL / FTL DEMAND & BOOKING SCHEMAS
# ==========================================
class LTLDemandCreate(BaseModel):
    shipper_id: int
    pickup_city: str
    drop_city: str
    pickup_coords: Optional[List[float]] = None  # [lat, lng]
    drop_coords: Optional[List[float]] = None    # [lat, lng]
    weight_tonnes: float
    length_m: Optional[float] = 1.2
    width_m: Optional[float] = 0.8
    height_m: Optional[float] = 1.0
    cubic_volume_m3: Optional[float] = None
    cubic_volume_cuft: Optional[float] = None
    booking_mode: Optional[str] = "LTL"  # 'LTL' or 'FTL'
    cargo_segment: Optional[str] = "LCV (0.5T - 2.5T)"
    cargo_type: Optional[str] = "Agri Produce / FMCG"
    urgency: Optional[str] = "standard"  # 'standard' or 'express'
    service_mode_required: Optional[str] = "STANDARD_POOLING"
    max_budget: Optional[float] = None
    anti_contraband_declared: Optional[bool] = True
    pickup_window_start: Optional[datetime.datetime] = None
    pickup_window_end: Optional[datetime.datetime] = None

class LTLDemandResponse(BaseModel):
    id: int
    shipper_id: int
    assigned_trip_id: Optional[int] = None
    pickup_city: str
    drop_city: str
    pickup_coords: List[float]
    drop_coords: List[float]
    weight_tonnes: float
    length_m: Optional[float] = 1.2
    width_m: Optional[float] = 0.8
    height_m: Optional[float] = 1.0
    cubic_volume_m3: Optional[float] = 0.96
    cubic_volume_cuft: Optional[float] = 33.9
    chargeable_weight_tonnes: Optional[float] = 0.24
    cargo_segment: Optional[str] = "LCV (0.5T - 2.5T)"
    cargo_type: str
    booking_mode: Optional[str] = "LTL"
    urgency: str
    service_mode_required: Optional[str] = "STANDARD_POOLING"
    max_budget: Optional[float] = None
    quoted_price: Optional[float] = None
    price_breakdown: Optional[Dict[str, Any]] = None
    anti_contraband_declared: Optional[bool] = True
    pickup_window_start: Optional[datetime.datetime] = None
    pickup_window_end: Optional[datetime.datetime] = None
    time_window_deadline: Optional[datetime.datetime] = None
    status: str
    created_at: datetime.datetime
    shipper: Optional[UserResponse] = None

    class Config:
        from_attributes = True

# ==========================================
# 5. PRICING QUOTE SCHEMAS
# ==========================================
class PricingQuoteRequest(BaseModel):
    pickup_city: str
    drop_city: str
    pickup_coords: Optional[List[float]] = None
    drop_coords: Optional[List[float]] = None
    weight_tonnes: float
    length_m: Optional[float] = 1.2
    width_m: Optional[float] = 0.8
    height_m: Optional[float] = 1.0
    booking_mode: Optional[str] = "LTL"  # 'LTL' (Shared) vs 'FTL' (Dedicated)
    cargo_segment: Optional[str] = "LCV (0.5T - 2.5T)"
    urgency: Optional[str] = "standard"
    trip_id: Optional[int] = None

class PricingQuoteResponse(BaseModel):
    direct_distance_km: float
    base_rate_per_km: float
    weight_tonnes: float
    volume_m3: float
    chargeable_weight_tonnes: float
    is_volumetric_governed: bool
    booking_mode: str = "LTL"
    urgency_multiplier: float
    pooling_discount_pct: float
    base_fare: float
    distance_cost: float
    weight_surcharge: float
    fuel_surcharge: float
    tax_gst_5pct: float
    raw_solo_price: float
    final_pooled_price: float
    shipper_savings_inr: float
    estimated_co2_kg: float
    service_mode: str = "STANDARD_POOLING"
    guaranteed_delivery_eta: str = "24-36 Hours"

# ==========================================
# 6. DUAL-OTP & e-POD SCHEMAS
# ==========================================
class PickupOTPVerifyRequest(BaseModel):
    demand_id: int
    pickup_otp: str

class DeliveryOTPVerifyRequest(BaseModel):
    demand_id: int
    delivery_otp: str
    signature_svg: Optional[str] = None
    photo_url: Optional[str] = None
    receiver_name: Optional[str] = None

class EPODVerifyRequest(BaseModel):
    demand_id: int
    otp_code: str
    signature_svg: Optional[str] = None
    photo_url: Optional[str] = None
    receiver_name: Optional[str] = None

class DualEPODResponse(BaseModel):
    id: int
    demand_id: int
    pickup_otp: str
    pickup_verified: bool
    pickup_verified_at: Optional[datetime.datetime] = None
    delivery_otp: str
    delivery_verified: bool
    delivery_verified_at: Optional[datetime.datetime] = None
    signature_svg: Optional[str] = None
    photo_url: Optional[str] = None
    receiver_name: Optional[str] = None
    timestamp: Optional[datetime.datetime] = None

    class Config:
        from_attributes = True

# ==========================================
# 7. E-WAY BILL SCHEMAS
# ==========================================
class EWayBillPartBRequest(BaseModel):
    demand_id: int
    vehicle_number: str
    transporter_id: Optional[str] = "TRANS-BR-9941"
    driver_phone: Optional[str] = None

class EWayBillResponse(BaseModel):
    id: int
    demand_id: int
    eway_bill_no: str
    part_a_data: Dict[str, Any]
    part_b_vehicle_no: Optional[str]
    transport_doc_no: Optional[str]
    valid_until: datetime.datetime
    status: str

    class Config:
        from_attributes = True

# ==========================================
# 8. MULTI-VEHICLE FLEET OPTIMIZATION SCHEMAS
# ==========================================
class WaypointDetail(BaseModel):
    sequence: int
    stop_name: str
    location_coords: List[float]
    action: str  # 'START', 'PICKUP', 'DROP', 'END'
    demand_id: Optional[int] = None
    tonnes_delta: float
    cumulative_load_tonnes: float
    volume_delta_m3: Optional[float] = 0.0
    cumulative_volume_m3: Optional[float] = 0.0
    distance_from_prev_km: float
    eta_mins: int
    time_window_start_mins: Optional[int] = 0
    time_window_end_mins: Optional[int] = 1440

class ConsolidatedTripResponse(BaseModel):
    id: int
    trip_id: int
    service_mode: Optional[str] = "STANDARD_POOLING"
    demand_ids: List[int]
    optimized_waypoints: List[WaypointDetail]
    dynamic_pricing_breakdown: Dict[str, Any]
    empty_km_saved: float
    co2_cut_kg: float
    total_trip_km: float
    baseline_direct_km: float
    detour_pct: float
    status: str
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class FleetOptimizationRequest(BaseModel):
    trip_ids: Optional[List[int]] = None
    demand_ids: Optional[List[int]] = None
    allow_cross_pooling: bool = True

class VehicleAssignment(BaseModel):
    trip_id: int
    vehicle_number: str
    driver_name: str
    capacity_weight_tonnes: float
    capacity_volume_m3: float
    assigned_demand_ids: List[int]
    total_weight_loaded_tonnes: float
    total_volume_loaded_m3: float
    weight_utilization_pct: float
    volume_utilization_pct: float
    route_distance_km: float
    waypoints: List[WaypointDetail]
    economics: Dict[str, Any]

class FleetOptimizationResponse(BaseModel):
    total_vehicles_assigned: int
    total_demands_allocated: int
    unallocated_demands: List[int]
    total_fleet_distance_km: float
    total_empty_km_saved: float
    total_co2_cut_kg: float
    assignments: List[VehicleAssignment]

# ==========================================
# 9. SUPPORT & DISPUTE TICKETS SCHEMAS
# ==========================================
class TicketMessageCreateRequest(BaseModel):
    message: str
    attachments: Optional[List[str]] = None

class TicketCreateRequest(BaseModel):
    user_id: int
    demand_id: Optional[int] = None
    category: str = "DELAYED_SHIPMENT"  # 'DELAYED_SHIPMENT', 'DAMAGED_GOODS', 'PRICING_ISSUE', 'DRIVER_MISBEHAVIOR', 'OTHER'
    priority: str = "MEDIUM"  # 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    subject: str
    description: str
    evidence_photos: Optional[List[str]] = None

class TicketStatusUpdate(BaseModel):
    status: str  # 'OPEN', 'IN_REVIEW', 'RESOLVED', 'CLOSED'

class TicketMessageResponse(BaseModel):
    id: int
    ticket_id: int
    sender_id: int
    sender_role: str
    sender_name: Optional[str] = None
    message: str
    attachments: Optional[List[str]] = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class SupportTicketResponse(BaseModel):
    id: int
    ticket_number: Optional[str] = None
    user_id: int
    demand_id: Optional[int] = None
    category: str
    priority: str
    status: str
    subject: str
    description: str
    evidence_photos: Optional[List[str]] = None
    created_at: datetime.datetime
    updated_at: datetime.datetime
    messages: List[TicketMessageResponse] = []
    user: Optional[UserResponse] = None

    class Config:
        from_attributes = True
