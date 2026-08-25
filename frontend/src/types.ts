export type UserRole = 'CONSUMER' | 'VEHICLE_OWNER' | 'DISPATCHER' | 'shipper' | 'driver' | 'dispatcher';

export interface User {
  id: number;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  company_name?: string;
  gst_number?: string;
  tax_id?: string;
  driving_license_no?: string;
  address?: string;
  avatar_url?: string;
  rating: number;
  verified_identity?: boolean;
}

export interface Vehicle {
  id: number;
  owner_id: number;
  plate_number: string;
  vehicle_model: string;
  vehicle_type: string;
  max_payload_kg: number;
  max_volume_m3: number;
  length_m: number;
  width_m: number;
  height_m: number;
  photos_json?: string[];
  rc_doc_url?: string;
  insurance_doc_url?: string;
  status: 'AVAILABLE' | 'IN_TRANSIT' | 'MAINTENANCE';
  current_lat?: number;
  current_lng?: number;
  created_at: string;
}

export interface DriverRosterItem {
  id: number;
  name: string;
  phone: string;
  rating: number;
  avatar_url: string;
  driving_license_no: string;
  verified_identity: boolean;
  vehicle_number: string;
  vehicle_model: string;
  vehicle_segment: string;
  rc_status?: string;
  assigned_route: string;
  live_gps: {
    lat: number;
    lng: number;
    heading: number;
  };
  status: string;
  eway_bill_status: string;
}

export interface VehicleTrip {
  id: number;
  driver_id: number;
  vehicle_id?: number;
  vehicle_number: string;
  vehicle_model?: string;
  vehicle_segment?: string;
  service_mode?: 'STANDARD_POOLING' | 'EXPRESS_DIRECT';
  rc_status?: string;
  origin_city: string;
  destination_city: string;
  origin_coords: [number, number];
  dest_coords: [number, number];
  total_capacity_tonnes: number;
  current_load_tonnes: number;
  available_capacity_tonnes: number;
  total_volume_m3?: number;
  current_volume_m3?: number;
  available_volume_m3?: number;
  detour_threshold_pct: number;
  base_fare_per_km: number;
  departure_time: string;
  live_gps?: {
    lat: number;
    lng: number;
    heading: number;
    speed?: number;
  };
  status: string;
  driver?: User;
}

export interface LTLDemand {
  id: number;
  shipper_id: number;
  assigned_trip_id?: number | null;
  pickup_city: string;
  drop_city: string;
  pickup_coords: [number, number];
  drop_coords: [number, number];
  weight_tonnes: number;
  length_m?: number;
  width_m?: number;
  height_m?: number;
  cubic_volume_m3?: number;
  cubic_volume_cuft?: number;
  chargeable_weight_tonnes?: number;
  booking_mode?: 'LTL' | 'FTL';
  cargo_segment?: string;
  cargo_type: string;
  urgency: 'standard' | 'express';
  max_budget?: number;
  quoted_price?: number;
  price_breakdown?: PricingQuote;
  anti_contraband_declared?: boolean;
  pickup_window_start?: string;
  pickup_window_end?: string;
  status: 'pending' | 'matched' | 'in_transit' | 'delivered';
  shipper?: User;
}

export interface WaypointDetail {
  sequence: number;
  stop_name: string;
  location_coords: [number, number];
  action: 'START' | 'PICKUP' | 'DROP' | 'END';
  demand_id?: number | null;
  tonnes_delta: number;
  cumulative_load_tonnes: number;
  volume_delta_m3?: number;
  cumulative_volume_m3?: number;
  distance_from_prev_km: number;
  eta_mins: number;
}

export interface ShipperBreakdown {
  demand_id: number;
  shipper_name: string;
  pickup_city: string;
  drop_city: string;
  weight_tonnes: number;
  chargeable_weight_tonnes?: number;
  raw_solo_price: number;
  final_pooled_price: number;
  savings_inr: number;
  savings_pct: number;
}

export interface DynamicPricingBreakdown {
  driver_baseline_revenue: number;
  driver_min_guaranteed_floor: number;
  driver_final_payout: number;
  driver_gain_over_baseline_pct: number;
  driver_extra_earnings_inr: number;
  total_shipper_revenue: number;
  total_msme_savings_inr: number;
  platform_fee_inr: number;
  empty_km_saved: number;
  co2_cut_kg: number;
  detour_km: number;
  shipper_breakdowns: ShipperBreakdown[];
}

export interface ConsolidatedTrip {
  id: number;
  trip_id: number;
  service_mode?: string;
  demand_ids: number[];
  optimized_waypoints: WaypointDetail[];
  dynamic_pricing_breakdown: DynamicPricingBreakdown;
  empty_km_saved: number;
  co2_cut_kg: number;
  total_trip_km: number;
  baseline_direct_km: number;
  detour_pct: number;
  status: string;
}

export interface PricingQuote {
  direct_distance_km: number;
  base_rate_per_km: number;
  weight_tonnes: number;
  volume_m3?: number;
  chargeable_weight_tonnes?: number;
  is_volumetric_governed?: boolean;
  booking_mode?: 'LTL' | 'FTL';
  urgency_multiplier: number;
  pooling_discount_pct: number;
  base_fare?: number;
  distance_cost?: number;
  weight_surcharge?: number;
  fuel_surcharge?: number;
  tax_gst_5pct?: number;
  raw_solo_price: number;
  final_pooled_price: number;
  shipper_savings_inr: number;
  estimated_co2_kg: number;
  service_mode?: string;
  guaranteed_delivery_eta?: string;
}

export interface DeliveryEPOD {
  id: number;
  demand_id: number;
  pickup_otp?: string;
  pickup_verified?: boolean;
  pickup_verified_at?: string;
  delivery_otp?: string;
  delivery_verified?: boolean;
  delivery_verified_at?: string;
  otp_code?: string;
  signature_svg?: string;
  photo_url?: string;
  verified?: boolean;
  verified_at?: string;
  receiver_name?: string;
  timestamp?: string;
}

export interface EWayBill {
  id: number;
  demand_id: number;
  eway_bill_no: string;
  part_a_data: {
    consignor_gstin: string;
    consignor_name: string;
    consignee_name: string;
    item_desc: string;
    hsn_code: string;
    weight_tonnes: number;
    invoice_val_inr: number;
    from_place: string;
    to_place: string;
  };
  part_b_vehicle_no?: string;
  transport_doc_no?: string;
  valid_until: string;
  status: string;
}

export interface SupportTicket {
  id: number;
  ticket_number: string;
  user_id: number;
  demand_id?: number | null;
  category: 'DELAYED_SHIPMENT' | 'DAMAGED_GOODS' | 'PRICING_ISSUE' | 'DRIVER_MISBEHAVIOR' | 'OTHER';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'CLOSED';
  subject: string;
  description: string;
  evidence_photos?: string[];
  created_at: string;
  updated_at: string;
  messages: TicketMessage[];
  user?: User;
}

export interface TicketMessage {
  id: number;
  ticket_id: number;
  sender_id: number;
  sender_role: string;
  sender_name?: string;
  message: string;
  attachments?: string[];
  created_at: string;
}

export interface VehicleAssignment {
  trip_id: number;
  vehicle_number: string;
  driver_name: string;
  capacity_weight_tonnes: number;
  capacity_volume_m3: number;
  assigned_demand_ids: number[];
  total_weight_loaded_tonnes: number;
  total_volume_loaded_m3: number;
  weight_utilization_pct: number;
  volume_utilization_pct: number;
  route_distance_km: number;
  waypoints: WaypointDetail[];
  economics: {
    empty_km_saved: number;
    co2_cut_kg: number;
    detour_pct: number;
  };
}

export interface FleetOptimizationResponse {
  total_vehicles_assigned: number;
  total_demands_allocated: number;
  unallocated_demands: number[];
  total_fleet_distance_km: number;
  total_empty_km_saved: number;
  total_co2_cut_kg: number;
  assignments: VehicleAssignment[];
}

export interface TelemetryState {
  lat: number;
  lng: number;
  bearing: number;
  speed_kmh: number;
  odometer_km: number;
  geofence_status: string;
  fuel_pct?: number;
  timestamp?: number;
}
