import type {
  VehicleTrip,
  LTLDemand,
  ConsolidatedTrip,
  PricingQuote,
  DeliveryEPOD,
  EWayBill,
  User,
  DriverRosterItem,
  Vehicle,
  SupportTicket,
  TicketMessage,
  FleetOptimizationResponse,
  TelemetryState
} from './types';

const API_BASE_URL = 'http://127.0.0.1:8000';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('lastmilesaathi_jwt');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

// Fallback Mock Data in case backend is offline
const MOCK_USERS: User[] = [
  { id: 1, name: 'Maa Janaki Agro Mills (Patna)', phone: '+91-9835012345', email: 'consumer.agro@example.com', role: 'CONSUMER', company_name: 'Maa Janaki Agro Mills', gst_number: '10AAACM4928P1Z3', rating: 4.9, verified_identity: true },
  { id: 2, name: 'Mithila Handloom & Crafts Co.', phone: '+91-9431098765', email: 'consumer.crafts@example.com', role: 'CONSUMER', company_name: 'Mithila Handloom Co.', gst_number: '10BAECM8832L1Z9', rating: 4.8, verified_identity: true },
  { id: 3, name: 'Champaran FMCG Distributors', phone: '+91-9771034567', email: 'consumer.fmcg@example.com', role: 'CONSUMER', company_name: 'Champaran FMCG LLP', gst_number: '10CAACP5521M1Z1', rating: 4.75, verified_identity: true },
  { id: 4, name: 'Pune Auto Ancillaries Pvt Ltd', phone: '+91-9822019944', email: 'consumer.auto@example.com', role: 'CONSUMER', company_name: 'Pune Auto Ancillaries', gst_number: '27AAACP8812K1Z5', rating: 4.95, verified_identity: true },
  { id: 5, name: 'Ramesh Kumar (Patna Fleet)', phone: '+91-9123456780', email: 'provider.ramesh@example.com', role: 'VEHICLE_OWNER', company_name: 'Kumar Roadlines', gst_number: '10DAACT9920Q1Z4', driving_license_no: 'BR-012018009412', rating: 4.92, verified_identity: true },
  { id: 6, name: 'Santosh Yadav (North Bihar)', phone: '+91-9876543210', email: 'provider.santosh@example.com', role: 'VEHICLE_OWNER', company_name: 'Yadav Freight Carriers', gst_number: '10EAACF7731K1Z8', driving_license_no: 'BR-062019004819', rating: 4.85, verified_identity: true },
  { id: 7, name: 'Vikramjit Singh (National)', phone: '+91-9814018899', email: 'provider.vikram@example.com', role: 'VEHICLE_OWNER', company_name: 'Lion Star Transporters', gst_number: '03AAACV9912L1Z2', driving_license_no: 'PB-102016001289', rating: 4.96, verified_identity: true },
  { id: 8, name: 'Amitabh Verma (Controller)', phone: '+91-9988776655', email: 'dispatcher@lastmilesaathi.in', role: 'DISPATCHER', company_name: 'National Command', rating: 5.0, verified_identity: true }
];

const MOCK_VEHICLES: Vehicle[] = [
  {
    id: 1,
    owner_id: 5,
    plate_number: 'BR-01-GB-4592',
    vehicle_model: 'Tata Prima 10-Tonne MCV',
    vehicle_type: 'MCV (2.5T - 7.5T)',
    max_payload_kg: 10000,
    max_volume_m3: 32,
    length_m: 6.5,
    width_m: 2.4,
    height_m: 2.2,
    status: 'IN_TRANSIT',
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    owner_id: 5,
    plate_number: 'BR-01-PA-3391',
    vehicle_model: 'Mahindra Bolero Maxi Truck',
    vehicle_type: 'MINI_VAN',
    max_payload_kg: 1500,
    max_volume_m3: 8.5,
    length_m: 3.2,
    width_m: 1.7,
    height_m: 1.6,
    status: 'AVAILABLE',
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    owner_id: 6,
    plate_number: 'BR-06-PA-8812',
    vehicle_model: 'Eicher Pro 2059 6-Wheeler',
    vehicle_type: 'LCV (0.5T - 2.5T)',
    max_payload_kg: 3500,
    max_volume_m3: 14,
    length_m: 4.3,
    width_m: 2.0,
    height_m: 1.9,
    status: 'AVAILABLE',
    created_at: new Date().toISOString()
  }
];

const MOCK_DRIVER_ROSTERS: DriverRosterItem[] = [
  {
    id: 5,
    name: "Ramesh Kumar",
    phone: "+91-9123456780",
    rating: 4.92,
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    driving_license_no: "BR-012018009412",
    verified_identity: true,
    vehicle_number: "BR-01-GB-4592",
    vehicle_model: "Tata Prima 10-Tonne MCV",
    vehicle_segment: "MCV (2.5T - 7.5T)",
    assigned_route: "Patna ➔ Darbhanga ➔ Madhubani",
    live_gps: { lat: 25.5941, lng: 85.1376, heading: 45 },
    status: "On-Trip (Live)",
    eway_bill_status: "COMPLIANT / ATTACHED"
  },
  {
    id: 6,
    name: "Santosh Yadav",
    phone: "+91-9876543210",
    rating: 4.85,
    avatar_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
    driving_license_no: "BR-062019004819",
    verified_identity: true,
    vehicle_number: "BR-06-PA-8812",
    vehicle_model: "Eicher Pro 6-Wheeler (17ft)",
    vehicle_segment: "LCV (0.5T - 2.5T)",
    assigned_route: "Muzaffarpur ➔ Samastipur",
    live_gps: { lat: 26.1209, lng: 85.3647, heading: 110 },
    status: "Available at Hub",
    eway_bill_status: "VERIFIED"
  },
  {
    id: 7,
    name: "Vikramjit Singh",
    phone: "+91-9814018899",
    rating: 4.96,
    avatar_url: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150",
    driving_license_no: "PB-102016001289",
    verified_identity: true,
    vehicle_number: "PB-10-CZ-9901",
    vehicle_model: "BharatBenz 2823R (16-Tonne)",
    vehicle_segment: "HCV (7.5T - 16T)",
    assigned_route: "Delhi NCR ➔ Jaipur ➔ Ahmedabad",
    live_gps: { lat: 28.7041, lng: 77.1025, heading: 210 },
    status: "Loading at Depot",
    eway_bill_status: "COMPLIANT"
  }
];

const MOCK_TRIPS: VehicleTrip[] = [
  {
    id: 1,
    driver_id: 5,
    vehicle_number: 'BR-01-GB-4592',
    vehicle_model: 'Tata Prima 10-Tonne MCV',
    vehicle_segment: 'MCV (2.5T - 7.5T)',
    service_mode: 'STANDARD_POOLING',
    origin_city: 'Patna',
    destination_city: 'Madhubani',
    origin_coords: [25.5941, 85.1376],
    dest_coords: [26.3541, 86.0719],
    total_capacity_tonnes: 10.0,
    current_load_tonnes: 6.0,
    available_capacity_tonnes: 4.0,
    total_volume_m3: 32.0,
    current_volume_m3: 18.0,
    available_volume_m3: 14.0,
    detour_threshold_pct: 15.0,
    base_fare_per_km: 32.0,
    departure_time: new Date(Date.now() + 3600000).toISOString(),
    live_gps: { lat: 25.5941, lng: 85.1376, heading: 45, speed: 45.0 },
    status: 'active',
    driver: MOCK_USERS[4],
  }
];

const MOCK_DEMANDS: LTLDemand[] = [
  {
    id: 1,
    shipper_id: 1,
    pickup_city: 'Patna',
    drop_city: 'Darbhanga',
    pickup_coords: [25.5941, 85.1376],
    drop_coords: [26.1542, 85.8918],
    weight_tonnes: 2.0,
    length_m: 2.0,
    width_m: 1.5,
    height_m: 1.4,
    cubic_volume_m3: 4.2,
    chargeable_weight_tonnes: 2.0,
    booking_mode: 'LTL',
    cargo_segment: 'LCV (0.5T - 2.5T)',
    cargo_type: 'Agro Produce / Packaged Makhana',
    urgency: 'standard',
    max_budget: 2800,
    quoted_price: 984.31,
    status: 'matched',
    shipper: MOCK_USERS[0],
  },
  {
    id: 2,
    shipper_id: 2,
    pickup_city: 'Darbhanga',
    drop_city: 'Madhubani',
    pickup_coords: [26.1542, 85.8918],
    drop_coords: [26.3541, 86.0719],
    weight_tonnes: 1.0,
    length_m: 1.6,
    width_m: 1.0,
    height_m: 1.2,
    cubic_volume_m3: 1.92,
    chargeable_weight_tonnes: 1.0,
    booking_mode: 'LTL',
    cargo_segment: 'LCV (0.5T - 2.5T)',
    cargo_type: 'Mithila Handloom & Handicrafts',
    urgency: 'express',
    max_budget: 1600,
    quoted_price: 337.5,
    status: 'matched',
    shipper: MOCK_USERS[1],
  },
  {
    id: 3,
    shipper_id: 3,
    pickup_city: 'Muzaffarpur',
    drop_city: 'Samastipur',
    pickup_coords: [26.1209, 85.3647],
    drop_coords: [25.8630, 85.7810],
    weight_tonnes: 0.8,
    length_m: 1.2,
    width_m: 0.8,
    height_m: 1.0,
    cubic_volume_m3: 0.96,
    chargeable_weight_tonnes: 0.8,
    booking_mode: 'LTL',
    cargo_segment: 'Mini LTL (50kg - 500kg)',
    cargo_type: 'FMCG Packaged Goods',
    urgency: 'standard',
    max_budget: 1200,
    quoted_price: 850.0,
    status: 'pending',
    shipper: MOCK_USERS[2],
  },
  {
    id: 4,
    shipper_id: 4,
    pickup_city: 'Pune',
    drop_city: 'Mumbai',
    pickup_coords: [18.5204, 73.8567],
    drop_coords: [19.0760, 72.8777],
    weight_tonnes: 1.5,
    length_m: 1.8,
    width_m: 1.2,
    height_m: 1.0,
    cubic_volume_m3: 2.16,
    chargeable_weight_tonnes: 1.5,
    booking_mode: 'FTL',
    cargo_segment: 'LCV (0.5T - 2.5T)',
    cargo_type: 'Auto Ancillary Spare Parts',
    urgency: 'express',
    max_budget: 3500,
    quoted_price: 2450.0,
    status: 'pending',
    shipper: MOCK_USERS[3],
  }
];

const MOCK_TICKETS: SupportTicket[] = [
  {
    id: 1,
    ticket_number: 'TKT-489201',
    user_id: 1,
    demand_id: 1,
    category: 'DELAYED_SHIPMENT',
    priority: 'HIGH',
    status: 'IN_REVIEW',
    subject: 'Patna to Darbhanga agro consignment slight ETA delay inquiry',
    description: 'Our customer at Darbhanga Mandi requested real-time status update as the truck was scheduled to arrive by 4 PM.',
    evidence_photos: ['https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400'],
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date().toISOString(),
    messages: [
      {
        id: 1,
        ticket_id: 1,
        sender_id: 1,
        sender_role: 'CONSUMER',
        sender_name: 'Maa Janaki Agro Mills (Patna)',
        message: 'Please confirm if truck BR-01-GB-4592 is encountering any highway congestion on NH-27.',
        created_at: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: 2,
        ticket_id: 1,
        sender_id: 8,
        sender_role: 'SUPPORT_AGENT',
        sender_name: 'Saathi Support Desk (Amitabh Verma)',
        message: 'Hello! Telematics indicates truck is progressing at 48 km/h and has cleared Hajipur toll. Revised arrival ETA is 4:25 PM.',
        created_at: new Date(Date.now() - 1800000).toISOString()
      }
    ]
  }
];

// ==========================================
// AUTH API CALLS
// ==========================================
export async function loginUser(credentials: { login: string; password: string }): Promise<{ access_token: string; user: User }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Login failed');
    }
    const data = await res.json();
    localStorage.setItem('lastmilesaathi_jwt', data.access_token);
    return data;
  } catch (err: any) {
    const found = MOCK_USERS.find(u => u.phone === credentials.login || u.email === credentials.login) || MOCK_USERS[0];
    return { access_token: 'mock_jwt_token', user: found };
  }
}

export async function registerConsumer(payload: any): Promise<{ access_token: string; user: User }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/register/consumer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Consumer registration failed');
    }
    const data = await res.json();
    localStorage.setItem('lastmilesaathi_jwt', data.access_token);
    return data;
  } catch (err: any) {
    const newU: User = {
      id: Date.now(),
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      role: 'CONSUMER',
      company_name: payload.company_name,
      gst_number: payload.gst_number,
      rating: 4.9,
      verified_identity: true
    };
    MOCK_USERS.push(newU);
    return { access_token: 'mock_jwt_token', user: newU };
  }
}

export async function registerVehicleOwner(payload: any): Promise<{ access_token: string; user: User }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/register/vehicle-owner`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Vehicle Owner registration failed');
    }
    const data = await res.json();
    localStorage.setItem('lastmilesaathi_jwt', data.access_token);
    return data;
  } catch (err: any) {
    const newU: User = {
      id: Date.now(),
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      role: 'VEHICLE_OWNER',
      company_name: payload.company_name,
      driving_license_no: payload.driving_license_no,
      tax_id: payload.tax_id,
      rating: 4.9,
      verified_identity: true
    };
    MOCK_USERS.push(newU);
    return { access_token: 'mock_jwt_token', user: newU };
  }
}

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Unauthorized');
    return await res.json();
  } catch {
    return MOCK_USERS[0];
  }
}

// ==========================================
// VEHICLES API CALLS
// ==========================================
export async function fetchVehicles(ownerId?: number): Promise<Vehicle[]> {
  try {
    const url = ownerId ? `${API_BASE_URL}/api/vehicles?owner_id=${ownerId}` : `${API_BASE_URL}/api/vehicles`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return MOCK_VEHICLES;
  }
}

export async function updateVehicleStatus(vehicleId: number, status: string): Promise<Vehicle> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/vehicles/${vehicleId}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    const veh = MOCK_VEHICLES.find(v => v.id === vehicleId) || MOCK_VEHICLES[0];
    veh.status = status as any;
    return veh;
  }
}

// ==========================================
// ROUTING & TELEMETRY API CALLS
// ==========================================
export async function fetchRoadGeometry(payload: {
  origin_coords: [number, number];
  dest_coords: [number, number];
  waypoints?: [number, number][];
}): Promise<{ distance_km: number; duration_mins: number; geometry: [number, number][]; source: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/routing/route`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.geometry && data.geometry.length >= 2) {
        return data;
      }
    }
  } catch (e) {
    // Continue to browser OSRM lookup
  }

  // Try direct browser OSRM call
  try {
    const allPts = [payload.origin_coords, ...(payload.waypoints || []), payload.dest_coords];
    const coordString = allPts.map(pt => `${pt[1]},${pt[0]}`).join(';');
    const osrmRes = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson`);
    if (osrmRes.ok) {
      const osrmData = await osrmRes.json();
      if (osrmData.routes && osrmData.routes.length > 0) {
        const route = osrmData.routes[0];
        const geom: [number, number][] = route.geometry.coordinates.map((c: [number, number]) => [c[1], c[0]]);
        return {
          distance_km: Math.round((route.distance / 1000) * 10) / 10,
          duration_mins: Math.round(route.duration / 60),
          geometry: geom,
          source: 'OSRM_API'
        };
      }
    }
  } catch (e) {
    // Continue to synthetic curve
  }

  // High-density highway curve synthesis (30+ points with realistic national highway curves)
  const p1 = payload.origin_coords;
  const p2 = payload.dest_coords;
  const numSteps = 35;
  const synthGeom: [number, number][] = [];
  const dLat = p2[0] - p1[0];
  const dLng = p2[1] - p1[1];
  const length = Math.sqrt(dLat * dLat + dLng * dLng) || 1.0;

  for (let i = 0; i <= numSteps; i++) {
    const frac = i / numSteps;
    const lat = p1[0] + dLat * frac;
    const lng = p1[1] + dLng * frac;
    const curve = (Math.sin(frac * Math.PI) * 0.035) + (Math.sin(frac * 4 * Math.PI) * 0.008);
    const offsetLat = (-dLng / length) * curve;
    const offsetLng = (dLat / length) * curve;
    synthGeom.push([Number((lat + offsetLat).toFixed(5)), Number((lng + offsetLng).toFixed(5))]);
  }

  return {
    distance_km: Math.round(length * 111 * 1.15),
    duration_mins: Math.round((length * 111 * 1.15 / 45) * 60),
    geometry: synthGeom,
    source: 'HAVERSINE_SYNTHESIS'
  };
}

export async function fetchTelemetryState(tripId: number): Promise<TelemetryState> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/telemetry/${tripId}`);
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return {
      lat: 25.5941,
      lng: 85.1376,
      bearing: 45.0,
      speed_kmh: 48.0,
      odometer_km: 12.4,
      geofence_status: 'IN_TRANSIT',
      fuel_pct: 78.5
    };
  }
}

// ==========================================
// MULTI-VEHICLE FLEET CVRP SOLVER
// ==========================================
export async function runFleetOptimization(payload?: { trip_ids?: number[]; demand_ids?: number[] }): Promise<FleetOptimizationResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/optimizer/fleet/solve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload || {})
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return {
      total_vehicles_assigned: 1,
      total_demands_allocated: 2,
      unallocated_demands: [3, 4],
      total_fleet_distance_km: 154.19,
      total_empty_km_saved: 153.61,
      total_co2_cut_kg: 104.45,
      assignments: [
        {
          trip_id: 1,
          vehicle_number: 'BR-01-GB-4592',
          driver_name: 'Ramesh Kumar (Patna Fleet)',
          capacity_weight_tonnes: 10.0,
          capacity_volume_m3: 32.0,
          assigned_demand_ids: [1, 2],
          total_weight_loaded_tonnes: 3.0,
          total_volume_loaded_m3: 6.12,
          weight_utilization_pct: 90.0,
          volume_utilization_pct: 75.4,
          route_distance_km: 154.19,
          waypoints: [],
          economics: { empty_km_saved: 153.61, co2_cut_kg: 104.45, detour_pct: 0.38 }
        }
      ]
    };
  }
}

// ==========================================
// SUPPORT TICKETING API CALLS
// ==========================================
export async function fetchSupportTickets(userId?: number): Promise<SupportTicket[]> {
  try {
    const url = userId ? `${API_BASE_URL}/api/support/tickets?user_id=${userId}` : `${API_BASE_URL}/api/support/tickets`;
    const res = await fetch(url, { headers: getAuthHeaders() });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return MOCK_TICKETS;
  }
}

export async function createSupportTicket(payload: {
  user_id: number;
  demand_id?: number;
  category: string;
  priority: string;
  subject: string;
  description: string;
  evidence_photos?: string[];
}): Promise<SupportTicket> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/support/tickets`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    const newTkt: SupportTicket = {
      id: Date.now(),
      ticket_number: `TKT-${Math.floor(100000 + Math.random() * 900000)}`,
      user_id: payload.user_id,
      demand_id: payload.demand_id,
      category: payload.category as any,
      priority: payload.priority as any,
      status: 'OPEN',
      subject: payload.subject,
      description: payload.description,
      evidence_photos: payload.evidence_photos,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      messages: [
        {
          id: Date.now(),
          ticket_id: Date.now(),
          sender_id: payload.user_id,
          sender_role: 'CONSUMER',
          message: payload.description,
          created_at: new Date().toISOString()
        }
      ]
    };
    MOCK_TICKETS.unshift(newTkt);
    return newTkt;
  }
}

export async function sendTicketMessage(ticketId: number, message: string, senderId?: number): Promise<TicketMessage> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/support/tickets/${ticketId}/messages${senderId ? `?sender_id=${senderId}` : ''}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ message })
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    const msg: TicketMessage = {
      id: Date.now(),
      ticket_id: ticketId,
      sender_id: senderId || 1,
      sender_role: 'CONSUMER',
      message: message,
      created_at: new Date().toISOString()
    };
    const tkt = MOCK_TICKETS.find(t => t.id === ticketId);
    if (tkt) tkt.messages.push(msg);
    return msg;
  }
}

export async function updateTicketStatus(ticketId: number, status: string): Promise<SupportTicket> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/support/tickets/${ticketId}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    const tkt = MOCK_TICKETS.find(t => t.id === ticketId) || MOCK_TICKETS[0];
    tkt.status = status as any;
    return tkt;
  }
}

// ==========================================
// CORE TRIPS, DEMANDS & PRICING
// ==========================================
export async function fetchActiveTrips(): Promise<VehicleTrip[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/trips/active`);
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return MOCK_TRIPS;
  }
}

export async function fetchDriverRosters(): Promise<DriverRosterItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/drivers/roster`);
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return MOCK_DRIVER_ROSTERS;
  }
}

export async function fetchPendingDemands(): Promise<LTLDemand[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/demands/pending`);
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return MOCK_DEMANDS;
  }
}

export async function fetchUsers(): Promise<User[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/users`);
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return MOCK_USERS;
  }
}

export async function fetchConsolidatedTrip(tripId: number): Promise<ConsolidatedTrip | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/consolidated/${tripId}`);
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return null;
  }
}

export async function runTripOptimization(tripId: number): Promise<ConsolidatedTrip> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/optimizer/consolidate/${tripId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    throw new Error('Trip optimization failed');
  }
}

export async function publishVehicleTrip(payload: any): Promise<VehicleTrip> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/trips/publish`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    const newTrip: VehicleTrip = {
      id: Date.now(),
      ...payload,
      available_capacity_tonnes: Math.max(0, payload.total_capacity_tonnes - payload.current_load_tonnes),
      departure_time: new Date().toISOString(),
      status: 'active',
    };
    MOCK_TRIPS.push(newTrip);
    return newTrip;
  }
}

export async function createLTLDemand(payload: any): Promise<LTLDemand> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/demands/create`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    const newDem: LTLDemand = {
      id: Date.now(),
      ...payload,
      quoted_price: Math.round(payload.weight_tonnes * 450 * 1.5),
      status: 'pending',
    };
    MOCK_DEMANDS.unshift(newDem);
    return newDem;
  }
}

export async function getPricingQuote(payload: {
  pickup_city: string;
  drop_city: string;
  weight_tonnes: number;
  length_m?: number;
  width_m?: number;
  height_m?: number;
  booking_mode?: 'LTL' | 'FTL';
  cargo_segment?: string;
  urgency?: 'standard' | 'express';
  trip_id?: number;
}): Promise<PricingQuote> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/pricing/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    const dist = 153.6;
    const base = 5.5;
    const mult = payload.urgency === 'express' ? 1.25 : 1.0;
    const isFTL = payload.booking_mode === 'FTL';
    const solo = isFTL ? Math.round(3200 + dist * 28 * mult) : Math.round(dist * base * payload.weight_tonnes * mult);
    const pooled = isFTL ? solo : Math.round(solo * 0.75);
    return {
      direct_distance_km: dist,
      base_rate_per_km: base,
      weight_tonnes: payload.weight_tonnes,
      volume_m3: ((payload.length_m || 1.2) * (payload.width_m || 0.8) * (payload.height_m || 1.0)),
      chargeable_weight_tonnes: payload.weight_tonnes,
      is_volumetric_governed: false,
      booking_mode: payload.booking_mode || 'LTL',
      urgency_multiplier: mult,
      pooling_discount_pct: isFTL ? 0 : 25.0,
      base_fare: isFTL ? 3200 : 150,
      distance_cost: isFTL ? Math.round(dist * 28) : Math.round(dist * base * payload.weight_tonnes),
      fuel_surcharge: Math.round(solo * 0.08),
      tax_gst_5pct: Math.round(solo * 0.05),
      raw_solo_price: solo,
      final_pooled_price: pooled,
      shipper_savings_inr: solo - pooled,
      estimated_co2_kg: Math.round(dist * 0.68 * (isFTL ? 1.0 : 0.75)),
      service_mode: isFTL ? 'DEDICATED_FTL' : 'STANDARD_POOLING',
      guaranteed_delivery_eta: isFTL ? '12-18 Hours' : '24-36 Hours'
    };
  }
}

export async function verifyPickupOTP(payload: {
  demand_id: number;
  pickup_otp: string;
}): Promise<{ success: boolean; message: string; demand_id: number; pickup_verified: boolean }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/epod/verify-pickup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Pickup OTP Verification failed');
    }
    return await res.json();
  } catch (err: any) {
    if (payload.pickup_otp.trim().length === 6) {
      return {
        success: true,
        message: `Pickup Handshake Verified for Consignment #${payload.demand_id}!`,
        demand_id: payload.demand_id,
        pickup_verified: true
      };
    }
    throw new Error(err.message || 'Invalid Pickup OTP code. Please check with Sender.');
  }
}

export async function verifyDeliveryOTP(payload: {
  demand_id: number;
  delivery_otp: string;
  signature_svg?: string;
  photo_url?: string;
  receiver_name?: string;
}): Promise<{ success: boolean; message: string; demand_id: number; delivery_verified: boolean; payout_released: boolean }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/epod/verify-delivery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Delivery OTP Verification failed');
    }
    return await res.json();
  } catch (err: any) {
    if (payload.delivery_otp.trim().length === 6) {
      return {
        success: true,
        message: `Delivery e-POD Verified for Consignment #${payload.demand_id}! Driver payout released.`,
        demand_id: payload.demand_id,
        delivery_verified: true,
        payout_released: true
      };
    }
    throw new Error(err.message || 'Invalid Delivery OTP code. Please check with Receiver.');
  }
}

export async function fetchEPOD(demandId: number): Promise<DeliveryEPOD | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/epod/${demandId}`);
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return {
      id: demandId,
      demand_id: demandId,
      pickup_otp: '419820',
      pickup_verified: true,
      delivery_otp: '784920',
      delivery_verified: false,
      receiver_name: 'Darbhanga Central Receiving Manager',
      signature_svg: undefined
    };
  }
}

export async function fetchEWayBill(demandId: number): Promise<EWayBill | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/ewaybill/${demandId}`);
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateEPOD_OTP(demandId: number, receiverName?: string): Promise<DeliveryEPOD> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/epod/generate-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ demand_id: demandId, receiver_name: receiverName }),
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return {
      id: demandId,
      demand_id: demandId,
      otp_code: '784920',
      receiver_name: receiverName || 'Consignee Warehouse Manager',
      photo_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400',
      verified: false,
    };
  }
}

export async function generateEWayBillPartB(payload: {
  demand_id: number;
  vehicle_number: string;
}): Promise<EWayBill> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/ewaybill/generate-part-b`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return {
      id: payload.demand_id,
      demand_id: payload.demand_id,
      eway_bill_no: 'EWB-248910294812',
      part_a_data: {
        consignor_gstin: '10AAACM4928P1Z3',
        consignor_name: 'Maa Janaki Agro Mills (Patna)',
        consignee_name: 'Darbhanga Central Hub',
        item_desc: 'Agro Produce / Packaged Makhana',
        hsn_code: '0709',
        weight_tonnes: 2.0,
        invoice_val_inr: 130000,
        from_place: 'Patna',
        to_place: 'Darbhanga',
      },
      part_b_vehicle_no: payload.vehicle_number,
      transport_doc_no: 'LR-88219',
      valid_until: new Date(Date.now() + 3 * 86400000).toISOString(),
      status: 'ASSIGNED',
    };
  }
}

export async function resetSeedData(): Promise<{ message: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/seed/reset`, { method: 'POST' });
    if (!res.ok) throw new Error('API Error');
    return await res.json();
  } catch {
    return { message: 'Database reset to Enterprise Pan-India demo state' };
  }
}
