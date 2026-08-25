import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(120), nullable=True, unique=True, index=True)
    phone = Column(String(30), nullable=False, unique=True, index=True)
    password_hash = Column(String(255), nullable=True)
    role = Column(String(30), nullable=False, default="CONSUMER")  # 'CONSUMER', 'VEHICLE_OWNER', 'DISPATCHER', 'shipper', 'driver', 'dispatcher'
    company_name = Column(String(150), nullable=True)
    gst_number = Column(String(30), nullable=True)
    tax_id = Column(String(50), nullable=True)  # PAN / Aadhaar / EIN
    driving_license_no = Column(String(50), nullable=True)
    address = Column(String(255), nullable=True)
    avatar_url = Column(String(255), nullable=True)
    rating = Column(Float, default=4.8)
    verified_identity = Column(Boolean, default=True)
    documents_json = Column(JSON, nullable=True)  # {"rc_doc": "url", "insurance_doc": "url", "id_proof": "url"}
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    vehicles = relationship("Vehicle", back_populates="owner", cascade="all, delete-orphan")
    trips = relationship("VehicleTrip", back_populates="driver")
    demands = relationship("LTLDemand", back_populates="shipper")
    tickets = relationship("SupportTicket", back_populates="user")
    messages = relationship("TicketMessage", back_populates="sender")

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    plate_number = Column(String(30), nullable=False, unique=True, index=True)
    vehicle_model = Column(String(100), default="Tata Prima 10-Tonne MCV")
    vehicle_type = Column(String(50), default="BOX_TRUCK")  # 'MINI_VAN', 'BOX_TRUCK', 'FLATBED', 'SEMI_TRAILER', 'LCV', 'MCV', 'HCV'
    max_payload_kg = Column(Float, default=10000.0)
    max_volume_m3 = Column(Float, default=32.0)
    length_m = Column(Float, default=6.5)
    width_m = Column(Float, default=2.4)
    height_m = Column(Float, default=2.2)
    photos_json = Column(JSON, nullable=True)  # ["front_url", "side_url", "cargo_bay_url"]
    rc_doc_url = Column(String(255), nullable=True)
    insurance_doc_url = Column(String(255), nullable=True)
    status = Column(String(30), default="AVAILABLE")  # 'AVAILABLE', 'IN_TRANSIT', 'MAINTENANCE'
    current_lat = Column(Float, nullable=True)
    current_lng = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    owner = relationship("User", back_populates="vehicles")
    trips = relationship("VehicleTrip", back_populates="vehicle")

class VehicleTrip(Base):
    __tablename__ = "vehicle_trips"

    id = Column(Integer, primary_key=True, index=True)
    driver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=True)
    vehicle_number = Column(String(30), default="BR-01-GB-4592")
    vehicle_model = Column(String(100), default="Tata Prima 10-Tonne MCV")
    vehicle_segment = Column(String(50), default="MCV (2.5T - 7.5T)")
    service_mode = Column(String(30), default="STANDARD_POOLING")  # 'EXPRESS_DIRECT' vs 'STANDARD_POOLING'
    rc_status = Column(String(30), default="ACTIVE & VERIFIED")
    origin_city = Column(String(100), nullable=False)
    destination_city = Column(String(100), nullable=False)
    origin_coords = Column(JSON, nullable=False)  # [lat, lng]
    dest_coords = Column(JSON, nullable=False)    # [lat, lng]
    total_capacity_tonnes = Column(Float, default=10.0)
    current_load_tonnes = Column(Float, default=6.0)
    available_capacity_tonnes = Column(Float, default=4.0)
    total_volume_m3 = Column(Float, default=32.0)
    current_volume_m3 = Column(Float, default=18.0)
    available_volume_m3 = Column(Float, default=14.0)
    detour_threshold_pct = Column(Float, default=15.0)
    base_fare_per_km = Column(Float, default=32.0)
    departure_time = Column(DateTime, default=datetime.datetime.utcnow)
    sla_hours = Column(Float, default=24.0)
    live_gps = Column(JSON, nullable=True)  # {"lat": float, "lng": float, "heading": int, "speed": float}
    status = Column(String(20), default="active")  # 'scheduled', 'active', 'completed'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    driver = relationship("User", back_populates="trips")
    vehicle = relationship("Vehicle", back_populates="trips")
    consolidated_trips = relationship("ConsolidatedTrip", back_populates="trip")
    assigned_demands = relationship("LTLDemand", back_populates="assigned_trip")

class LTLDemand(Base):
    __tablename__ = "ltl_demands"

    id = Column(Integer, primary_key=True, index=True)
    shipper_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_trip_id = Column(Integer, ForeignKey("vehicle_trips.id"), nullable=True)
    pickup_city = Column(String(100), nullable=False)
    drop_city = Column(String(100), nullable=False)
    pickup_coords = Column(JSON, nullable=False)  # [lat, lng]
    drop_coords = Column(JSON, nullable=False)    # [lat, lng]
    weight_tonnes = Column(Float, nullable=False)
    length_m = Column(Float, default=1.2)
    width_m = Column(Float, default=0.8)
    height_m = Column(Float, default=1.0)
    cubic_volume_m3 = Column(Float, default=0.96)
    cubic_volume_cuft = Column(Float, default=33.9)
    chargeable_weight_tonnes = Column(Float, default=0.24)
    cargo_segment = Column(String(50), default="LCV (0.5T - 2.5T)")
    cargo_type = Column(String(100), default="Agri Produce / FMCG")
    booking_mode = Column(String(20), default="LTL")  # 'LTL' (Shared Cargo) vs 'FTL' (Dedicated Fleet)
    urgency = Column(String(20), default="standard")  # 'standard' or 'express'
    service_mode_required = Column(String(30), default="STANDARD_POOLING")
    max_budget = Column(Float, nullable=True)
    quoted_price = Column(Float, nullable=True)
    price_breakdown = Column(JSON, nullable=True)  # Detailed cost breakdown
    anti_contraband_declared = Column(Boolean, default=True)
    time_window_deadline = Column(DateTime, nullable=True)
    pickup_window_start = Column(DateTime, nullable=True)
    pickup_window_end = Column(DateTime, nullable=True)
    status = Column(String(20), default="pending")  # 'pending', 'matched', 'in_transit', 'delivered'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    shipper = relationship("User", back_populates="demands")
    assigned_trip = relationship("VehicleTrip", back_populates="assigned_demands")
    epod = relationship("DeliveryEPOD", back_populates="demand", uselist=False)
    eway_bill = relationship("EWayBillMock", back_populates="demand", uselist=False)
    support_tickets = relationship("SupportTicket", back_populates="demand")

class ConsolidatedTrip(Base):
    __tablename__ = "consolidated_trips"

    id = Column(Integer, primary_key=True, index=True)
    trip_id = Column(Integer, ForeignKey("vehicle_trips.id"), nullable=False)
    service_mode = Column(String(30), default="STANDARD_POOLING")
    demand_ids = Column(JSON, nullable=False)  # list of int IDs
    optimized_waypoints = Column(JSON, nullable=False)  # list of stops
    dynamic_pricing_breakdown = Column(JSON, nullable=False)
    empty_km_saved = Column(Float, default=0.0)
    co2_cut_kg = Column(Float, default=0.0)
    total_trip_km = Column(Float, default=0.0)
    baseline_direct_km = Column(Float, default=0.0)
    detour_pct = Column(Float, default=0.0)
    status = Column(String(20), default="optimized")  # 'optimized', 'in_progress', 'completed'
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    trip = relationship("VehicleTrip", back_populates="consolidated_trips")

class DeliveryEPOD(Base):
    __tablename__ = "delivery_epods"

    id = Column(Integer, primary_key=True, index=True)
    demand_id = Column(Integer, ForeignKey("ltl_demands.id"), nullable=False, unique=True)
    pickup_otp = Column(String(6), default="419820")
    pickup_verified = Column(Boolean, default=False)
    pickup_verified_at = Column(DateTime, nullable=True)
    
    delivery_otp = Column(String(6), default="784920")
    delivery_verified = Column(Boolean, default=False)
    delivery_verified_at = Column(DateTime, nullable=True)

    signature_svg = Column(Text, nullable=True)
    photo_url = Column(String(255), nullable=True)
    receiver_name = Column(String(100), nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    @property
    def otp_code(self):
        return self.delivery_otp

    @property
    def verified(self):
        return self.delivery_verified

    # Relationships
    demand = relationship("LTLDemand", back_populates="epod")

class EWayBillMock(Base):
    __tablename__ = "eway_bill_mocks"

    id = Column(Integer, primary_key=True, index=True)
    demand_id = Column(Integer, ForeignKey("ltl_demands.id"), nullable=False, unique=True)
    eway_bill_no = Column(String(50), nullable=False, unique=True)
    part_a_data = Column(JSON, nullable=False)
    part_b_vehicle_no = Column(String(30), nullable=True)
    transport_doc_no = Column(String(50), nullable=True)
    valid_until = Column(DateTime, nullable=False)
    status = Column(String(20), default="GENERATED")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    demand = relationship("LTLDemand", back_populates="eway_bill")

class SupportTicket(Base):
    __tablename__ = "support_tickets"

    id = Column(Integer, primary_key=True, index=True)
    ticket_number = Column(String(30), unique=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    demand_id = Column(Integer, ForeignKey("ltl_demands.id"), nullable=True)
    category = Column(String(50), nullable=False)  # 'DELAYED_SHIPMENT', 'DAMAGED_GOODS', 'PRICING_ISSUE', 'DRIVER_MISBEHAVIOR', 'OTHER'
    priority = Column(String(20), default="MEDIUM")  # 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    status = Column(String(20), default="OPEN")      # 'OPEN', 'IN_REVIEW', 'RESOLVED', 'CLOSED'
    subject = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    evidence_photos = Column(JSON, nullable=True)     # List of photo URLs
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="tickets")
    demand = relationship("LTLDemand", back_populates="support_tickets")
    messages = relationship("TicketMessage", back_populates="ticket", cascade="all, delete-orphan")

class TicketMessage(Base):
    __tablename__ = "ticket_messages"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("support_tickets.id"), nullable=False)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    sender_role = Column(String(30), nullable=False)  # 'CONSUMER', 'VEHICLE_OWNER', 'SUPPORT_AGENT', 'DISPATCHER'
    sender_name = Column(String(120), nullable=True)
    message = Column(Text, nullable=False)
    attachments = Column(JSON, nullable=True)  # list of URLs
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    ticket = relationship("SupportTicket", back_populates="messages")
    sender = relationship("User", back_populates="messages")
