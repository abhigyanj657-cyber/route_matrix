import { create } from 'zustand';
import {
  VehicleTrip,
  LTLDemand,
  ConsolidatedTrip,
  User,
  DriverRosterItem,
  Vehicle,
  SupportTicket,
  FleetOptimizationResponse,
  TelemetryState
} from '../types';
import * as api from '../api';

interface SaathiState {
  currentUser: User | null;
  activeTrips: VehicleTrip[];
  pendingDemands: LTLDemand[];
  users: User[];
  driverRosters: DriverRosterItem[];
  vehicles: Vehicle[];
  supportTickets: SupportTicket[];
  activeTicket: SupportTicket | null;
  selectedTrip: VehicleTrip | null;
  consolidatedTrip: ConsolidatedTrip | null;
  fleetOptimizationResult: FleetOptimizationResponse | null;
  telemetryState: TelemetryState | null;
  activeRole: 'consumer' | 'provider' | 'dispatcher';
  isLoading: boolean;
  isOptimizing: boolean;
  isFleetOptimizing: boolean;
  toastMessage: string | null;
  toastType: 'success' | 'error' | 'info' | null;

  // Modals visibility state
  isAuthModalOpen: boolean;
  isBookingModalOpen: boolean;
  isSupportModalOpen: boolean;
  isEpodModalOpen: boolean;
  selectedDemandForEpod: LTLDemand | null;

  // Actions
  setActiveRole: (role: 'consumer' | 'provider' | 'dispatcher') => void;
  setSelectedTrip: (trip: VehicleTrip | null) => void;
  setCurrentUser: (user: User | null) => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  openBookingModal: () => void;
  closeBookingModal: () => void;
  openSupportModal: (ticketId?: number) => void;
  closeSupportModal: () => void;
  openEpodModal: (demand: LTLDemand) => void;
  closeEpodModal: () => void;

  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;

  loadInitialData: () => Promise<void>;
  loadDriverRosters: () => Promise<void>;
  loadVehicles: (ownerId?: number) => Promise<void>;
  loadSupportTickets: (userId?: number) => Promise<void>;
  selectTicket: (ticketId: number) => Promise<void>;
  createNewTicket: (payload: any) => Promise<void>;
  replyToTicket: (ticketId: number, message: string) => Promise<void>;
  toggleVehicleStatus: (vehicleId: number, status: string) => Promise<void>;

  optimizeSelectedTrip: () => Promise<void>;
  runFleetCVRP: (payload?: any) => Promise<void>;
  addNewDemand: (payload: any) => Promise<void>;
  publishNewTrip: (payload: any) => Promise<void>;
  resetScenario: () => Promise<void>;
}

export const useSaathiStore = create<SaathiState>((set, get) => ({
  currentUser: null,
  activeTrips: [],
  pendingDemands: [],
  users: [],
  driverRosters: [],
  vehicles: [],
  supportTickets: [],
  activeTicket: null,
  selectedTrip: null,
  consolidatedTrip: null,
  fleetOptimizationResult: null,
  telemetryState: {
    lat: 25.5941,
    lng: 85.1376,
    bearing: 45.0,
    speed_kmh: 48.0,
    odometer_km: 12.4,
    geofence_status: 'IN_TRANSIT',
    fuel_pct: 78.5
  },
  activeRole: 'consumer',
  isLoading: false,
  isOptimizing: false,
  isFleetOptimizing: false,
  toastMessage: null,
  toastType: null,

  isAuthModalOpen: false,
  isBookingModalOpen: false,
  isSupportModalOpen: false,
  isEpodModalOpen: false,
  selectedDemandForEpod: null,

  setActiveRole: (role) => {
    const user = get().currentUser;
    if (user) {
      const uRole = (user.role || '').toUpperCase();
      if (uRole.includes('CONSUMER') || uRole === 'SHIPPER') {
        if (role !== 'consumer') {
          get().showToast(
            'Access Restricted: Logged in as Consumer. You cannot access the Fleet/Driver Hub. Switch accounts to access Fleet tools.',
            'error'
          );
          return;
        }
      } else if (uRole.includes('VEHICLE_OWNER') || uRole === 'DRIVER') {
        if (role !== 'provider') {
          get().showToast(
            'Access Restricted: Logged in as Fleet Owner. You cannot access the Consumer Portal. Switch accounts to book freight.',
            'error'
          );
          return;
        }
      }
    }
    set({ activeRole: role });
  },

  setSelectedTrip: (trip) => {
    set({ selectedTrip: trip });
    if (trip) {
      api.fetchConsolidatedTrip(trip.id).then((ct) => set({ consolidatedTrip: ct }));
      api.fetchTelemetryState(trip.id).then((tel) => set({ telemetryState: tel }));
    } else {
      set({ consolidatedTrip: null });
    }
  },

  setCurrentUser: (user) => {
    set({ currentUser: user });
    if (user) {
      const r = (user.role || '').toUpperCase();
      if (r.includes('VEHICLE_OWNER') || r === 'DRIVER') {
        set({ activeRole: 'provider' });
      } else if (r.includes('DISPATCHER')) {
        set({ activeRole: 'dispatcher' });
      } else {
        set({ activeRole: 'consumer' });
      }
    }
  },

  openAuthModal: () => set({ isAuthModalOpen: true }),
  closeAuthModal: () => set({ isAuthModalOpen: false }),
  openBookingModal: () => set({ isBookingModalOpen: true }),
  closeBookingModal: () => set({ isBookingModalOpen: false }),
  openSupportModal: (ticketId?: number) => {
    set({ isSupportModalOpen: true });
    if (ticketId) {
      get().selectTicket(ticketId);
    }
  },
  closeSupportModal: () => set({ isSupportModalOpen: false, activeTicket: null }),
  openEpodModal: (demand) => set({ isEpodModalOpen: true, selectedDemandForEpod: demand }),
  closeEpodModal: () => set({ isEpodModalOpen: false, selectedDemandForEpod: null }),

  showToast: (msg, type = 'info') => {
    set({ toastMessage: msg, toastType: type });
    setTimeout(() => {
      set({ toastMessage: null, toastType: null });
    }, 4500);
  },

  clearToast: () => set({ toastMessage: null, toastType: null }),

  loadDriverRosters: async () => {
    try {
      const rosters = await api.fetchDriverRosters();
      set({ driverRosters: rosters });
    } catch (e) {
      console.error('Failed to load rosters', e);
    }
  },

  loadVehicles: async (ownerId?: number) => {
    try {
      const vehs = await api.fetchVehicles(ownerId);
      set({ vehicles: vehs });
    } catch (e) {
      console.error('Failed to load vehicles', e);
    }
  },

  loadSupportTickets: async (userId?: number) => {
    try {
      const tkts = await api.fetchSupportTickets(userId);
      set({ supportTickets: tkts });
      if (tkts.length > 0 && !get().activeTicket) {
        set({ activeTicket: tkts[0] });
      }
    } catch (e) {
      console.error('Failed to load support tickets', e);
    }
  },

  selectTicket: async (ticketId: number) => {
    const tkt = get().supportTickets.find(t => t.id === ticketId);
    if (tkt) set({ activeTicket: tkt });
  },

  createNewTicket: async (payload: any) => {
    try {
      const newTkt = await api.createSupportTicket(payload);
      const tkts = await api.fetchSupportTickets(payload.user_id);
      set({ supportTickets: tkts, activeTicket: newTkt });
      get().showToast(`Dispute ticket #${newTkt.ticket_number} created successfully!`, 'success');
    } catch (err: any) {
      get().showToast(`Failed to create ticket: ${err.message}`, 'error');
    }
  },

  replyToTicket: async (ticketId: number, message: string) => {
    try {
      const user = get().currentUser;
      await api.sendTicketMessage(ticketId, message, user?.id);
      const tkts = await api.fetchSupportTickets(user?.id);
      set({ supportTickets: tkts });
      const updated = tkts.find(t => t.id === ticketId);
      if (updated) set({ activeTicket: updated });
    } catch (err: any) {
      get().showToast(`Failed to send reply: ${err.message}`, 'error');
    }
  },

  toggleVehicleStatus: async (vehicleId: number, status: string) => {
    try {
      await api.updateVehicleStatus(vehicleId, status);
      const vehs = await api.fetchVehicles();
      set({ vehicles: vehs });
      get().showToast(`Vehicle status updated to ${status}`, 'success');
    } catch (err: any) {
      get().showToast(`Status update failed: ${err.message}`, 'error');
    }
  },

  loadInitialData: async () => {
    set({ isLoading: true });
    try {
      const [trips, demands, users, rosters, vehs, tkts] = await Promise.all([
        api.fetchActiveTrips(),
        api.fetchPendingDemands(),
        api.fetchUsers(),
        api.fetchDriverRosters(),
        api.fetchVehicles(),
        api.fetchSupportTickets()
      ]);
      set({
        activeTrips: trips,
        pendingDemands: demands,
        users: users,
        driverRosters: rosters,
        vehicles: vehs,
        supportTickets: tkts,
        activeTicket: tkts.length > 0 ? tkts[0] : null
      });

      if (!get().currentUser && users.length > 0) {
        const defaultUser = users[0];
        set({ currentUser: defaultUser });
      }

      if (trips.length > 0) {
        const firstTrip = trips[0];
        set({ selectedTrip: firstTrip });
        const ct = await api.fetchConsolidatedTrip(firstTrip.id);
        set({ consolidatedTrip: ct });
        const tel = await api.fetchTelemetryState(firstTrip.id);
        set({ telemetryState: tel });
      }
    } catch (err: any) {
      console.error('Failed to load initial data:', err);
      get().showToast('Could not load backend data. Using resilient offline dataset.', 'info');
    } finally {
      set({ isLoading: false });
    }
  },

  optimizeSelectedTrip: async () => {
    const trip = get().selectedTrip;
    if (!trip) return;
    set({ isOptimizing: true });
    try {
      const ct = await api.runTripOptimization(trip.id);
      set({ consolidatedTrip: ct });
      const demands = await api.fetchPendingDemands();
      set({ pendingDemands: demands });
      get().showToast(
        `Optimized! Pooled ${ct.demand_ids.length} MSME shipments with ${ct.detour_pct}% detour and ${ct.empty_km_saved} km cut!`,
        'success'
      );
    } catch (err: any) {
      console.error('Optimization error:', err);
      get().showToast(`Optimization failed: ${err.message}`, 'error');
    } finally {
      set({ isOptimizing: false });
    }
  },

  runFleetCVRP: async (payload?: any) => {
    set({ isFleetOptimizing: true });
    try {
      const result = await api.runFleetOptimization(payload);
      set({ fleetOptimizationResult: result });
      const demands = await api.fetchPendingDemands();
      set({ pendingDemands: demands });
      get().showToast(
        `Fleet CVRP Solved! Allocated ${result.total_demands_allocated} shipments across ${result.total_vehicles_assigned} trucks with ${result.total_empty_km_saved} km saved!`,
        'success'
      );
    } catch (err: any) {
      get().showToast(`Fleet CVRP solver failed: ${err.message}`, 'error');
    } finally {
      set({ isFleetOptimizing: false });
    }
  },

  addNewDemand: async (payload) => {
    try {
      await api.createLTLDemand(payload);
      const demands = await api.fetchPendingDemands();
      set({ pendingDemands: demands });
      get().showToast('New freight consignment posted to corridor network!', 'success');
      get().closeBookingModal();
    } catch (err: any) {
      get().showToast(`Failed to post freight: ${err.message}`, 'error');
    }
  },

  publishNewTrip: async (payload) => {
    try {
      const newTrip = await api.publishVehicleTrip(payload);
      const trips = await api.fetchActiveTrips();
      set({ activeTrips: trips, selectedTrip: newTrip });
      get().showToast('Truck route and capacity published to fleet network!', 'success');
    } catch (err: any) {
      get().showToast(`Failed to publish trip: ${err.message}`, 'error');
    }
  },

  resetScenario: async () => {
    set({ isLoading: true });
    try {
      await api.resetSeedData();
      await get().loadInitialData();
      get().showToast('Database reset to Enterprise Multi-Vehicle Pan-India scenario!', 'success');
    } catch (err: any) {
      get().showToast(`Reset failed: ${err.message}`, 'error');
    } finally {
      set({ isLoading: false });
    }
  }
}));
