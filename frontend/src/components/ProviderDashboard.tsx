import React, { useState } from 'react';
import { useSaathiStore } from '../store/useSaathiStore';
import { useLanguageStore } from '../store/languageStore';
import { formatCurrency, formatWeight } from '../i18n';
import { RouteMap } from './RouteMap';
import {
  Truck,
  ShieldCheck,
  Zap,
  CheckCircle2,
  TrendingUp,
  Sliders,
  Play,
  RotateCw,
  Navigation,
  Key,
  FileCheck,
  AlertCircle,
  X
} from 'lucide-react';
import * as api from '../api';

export const ProviderDashboard: React.FC = () => {
  const {
    vehicles,
    activeTrips,
    selectedTrip,
    setSelectedTrip,
    consolidatedTrip,
    optimizeSelectedTrip,
    runFleetCVRP,
    isOptimizing,
    isFleetOptimizing,
    toggleVehicleStatus,
    openEpodModal,
    showToast,
    loadInitialData
  } = useSaathiStore();

  const { t, currentLanguage } = useLanguageStore();

  // Dual-OTP Handshake modal states
  const [pickupOtpModal, setPickupOtpModal] = useState<{ isOpen: boolean; demandId: number; stopName: string }>({
    isOpen: false,
    demandId: 0,
    stopName: ''
  });
  const [pickupOtpInput, setPickupOtpInput] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const totalTrucks = vehicles.length || activeTrips.length;
  const onTripTrucks = vehicles.filter(v => v.status === 'IN_TRANSIT').length || 1;
  const backhaulEarnings = consolidatedTrip?.dynamic_pricing_breakdown?.driver_extra_earnings_inr || 991.36;
  const dieselCutKg = consolidatedTrip?.co2_cut_kg || 104.45;

  const currentLoadTonnes = selectedTrip?.current_load_tonnes || 6.0;
  const maxCapacityTonnes = selectedTrip?.total_capacity_tonnes || 10.0;
  const weightUtilPct = Math.min(100, Math.round((currentLoadTonnes / maxCapacityTonnes) * 100));

  const currentVolM3 = selectedTrip?.current_volume_m3 || 18.0;
  const maxVolM3 = selectedTrip?.total_volume_m3 || 32.0;
  const volUtilPct = Math.min(100, Math.round((currentVolM3 / maxVolM3) * 100));

  const handleVerifyPickupOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickupOtpInput.trim()) return;
    setIsVerifyingOtp(true);
    try {
      const res = await api.verifyPickupOTP({
        demand_id: pickupOtpModal.demandId,
        pickup_otp: pickupOtpInput.trim()
      });
      showToast(res.message, 'success');
      setPickupOtpModal({ isOpen: false, demandId: 0, stopName: '' });
      setPickupOtpInput('');
      await loadInitialData();
    } catch (err: any) {
      showToast(err.message || 'Pickup OTP verification failed', 'error');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner & Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              SERVICE PROVIDER & FLEET HUB
            </span>
            <span className="text-xs text-slate-400">Backhaul Pooling & Revenue Floor Guarantee</span>
          </div>
          <h1 className="text-2xl font-black text-white">
            {t('provider.welcome')} <span className="text-cyan-400">{selectedTrip?.driver?.name || 'Ramesh Kumar (Patna Fleet)'}</span>
          </h1>
          <p className="text-xs text-slate-400">
            Multi-vehicle routing, volumetric payload gauges, and dual-OTP verified release of payouts.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => runFleetCVRP()}
            disabled={isFleetOptimizing}
            className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-black rounded-xl flex items-center space-x-2 shadow-lg shadow-cyan-500/20 transition disabled:opacity-50"
          >
            <Sliders className="w-4 h-4" />
            <span>{isFleetOptimizing ? t('common.loading') : t('provider.runFleetOptimizer')}</span>
          </button>

          <button
            onClick={optimizeSelectedTrip}
            disabled={isOptimizing}
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 text-xs font-black rounded-xl flex items-center space-x-2 shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>{isOptimizing ? t('common.loading') : 'Optimize Active Truck'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-3.5 shadow-md">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">{t('provider.stats.activeTrucks')}</span>
            <span className="text-xl font-extrabold text-white font-mono">{totalTrucks} Trucks</span>
          </div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-3.5 shadow-md">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">{t('provider.stats.onTrip')}</span>
            <span className="text-xl font-extrabold text-white font-mono">{onTripTrucks} Live</span>
          </div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-3.5 shadow-md">
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">{t('provider.stats.backhaulEarned')}</span>
            <span className="text-xl font-extrabold text-emerald-400 font-mono">
              +{formatCurrency(backhaulEarnings, currentLanguage)}
            </span>
          </div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-3.5 shadow-md">
          <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-xl text-teal-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">{t('provider.stats.dieselCut')}</span>
            <span className="text-xl font-extrabold text-cyan-300 font-mono">{dieselCutKg} kg CO₂</span>
          </div>
        </div>
      </div>

      {/* Fleet Overview Table */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Truck className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">{t('provider.fleetOverviewTitle')}</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">{vehicles.length} Registered Units</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {vehicles.map((veh) => {
            const isSelected = selectedTrip?.vehicle_number === veh.plate_number;
            return (
              <div
                key={veh.id}
                className={`p-4 rounded-2xl border transition space-y-3 ${isSelected ? 'bg-slate-800/80 border-cyan-500 shadow-lg shadow-cyan-500/10' : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-sm text-cyan-300">{veh.plate_number}</span>
                  <select
                    value={veh.status}
                    onChange={(e) => toggleVehicleStatus(veh.id, e.target.value)}
                    className={`text-[11px] font-bold px-2 py-1 rounded-lg border bg-slate-900 cursor-pointer ${veh.status === 'AVAILABLE' ? 'text-emerald-400 border-emerald-500/30' : veh.status === 'IN_TRANSIT' ? 'text-cyan-400 border-cyan-500/30' : 'text-rose-400 border-rose-500/30'}`}
                  >
                    <option value="AVAILABLE">{t('provider.statusAvailable')}</option>
                    <option value="IN_TRANSIT">{t('provider.statusInTransit')}</option>
                    <option value="MAINTENANCE">{t('provider.statusMaintenance')}</option>
                  </select>
                </div>

                <div className="text-xs space-y-1 text-slate-300">
                  <div className="font-semibold text-slate-200">{veh.vehicle_model}</div>
                  <div className="text-slate-400 flex justify-between">
                    <span>Segment: {veh.vehicle_type}</span>
                    <span>Max: {veh.max_payload_kg / 1000}T / {veh.max_volume_m3}m³</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Bed: {veh.length_m}m × {veh.width_m}m × {veh.height_m}m</span>
                  <button
                    onClick={() => {
                      const trip = activeTrips.find(t => t.vehicle_number === veh.plate_number) || activeTrips[0];
                      if (trip) setSelectedTrip(trip);
                    }}
                    className="px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 rounded-lg text-[11px] font-semibold transition"
                  >
                    Select Truck
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Volumetric & Weight Capacity Utilization Manifest */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Gauges & Waypoint Turn-by-Turn Guidance */}
        <div className="lg:col-span-6 space-y-6">
          {/* Capacity Gauges */}
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
              {t('provider.activeManifestTitle')}
            </h3>

            <div className="grid grid-cols-2 gap-4">
              {/* Weight Gauge */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-center space-y-2">
                <span className="text-xs text-slate-400 block font-semibold">{t('provider.weightUtilization')}</span>
                <div className="text-2xl font-black text-emerald-400 font-mono">{weightUtilPct}%</div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full transition-all" style={{ width: `${weightUtilPct}%` }}></div>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">{currentLoadTonnes}T / {maxCapacityTonnes} Tonnes</span>
              </div>

              {/* Volume Gauge */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-center space-y-2">
                <span className="text-xs text-slate-400 block font-semibold">{t('provider.volumeUtilization')}</span>
                <div className="text-2xl font-black text-cyan-400 font-mono">{volUtilPct}%</div>
                <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-cyan-500 h-full rounded-full transition-all" style={{ width: `${volUtilPct}%` }}></div>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">{currentVolM3}m³ / {maxVolM3} m³</span>
              </div>
            </div>
          </div>

          {/* Turn-by-Turn Waypoint Guidance with Dual-OTP Handshake Actions */}
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-emerald-400" />
                {t('provider.routeStopsTitle')}
              </span>
              <span className="text-xs text-cyan-400 font-mono">
                {consolidatedTrip?.optimized_waypoints?.length || 0} Waypoints
              </span>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {consolidatedTrip?.optimized_waypoints?.map((wp) => {
                const isPickup = wp.action === 'PICKUP';
                const isDrop = wp.action === 'DROP';

                return (
                  <div
                    key={wp.sequence}
                    className="p-3.5 bg-slate-950/70 border border-slate-800/80 rounded-2xl flex items-center justify-between text-xs space-x-3"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs ${isPickup ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : isDrop ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-slate-800 text-slate-300'}`}>
                        {wp.sequence}
                      </div>
                      <div>
                        <div className="font-bold text-slate-200">{wp.stop_name}</div>
                        <div className="text-[10px] text-slate-400">
                          {wp.distance_from_prev_km} km leg • ETA: {wp.eta_mins} mins • Payload: {wp.cumulative_load_tonnes}T
                        </div>
                      </div>
                    </div>

                    {/* Dual-OTP Verification Trigger Buttons */}
                    {isPickup && wp.demand_id && (
                      <button
                        onClick={() => setPickupOtpModal({ isOpen: true, demandId: wp.demand_id!, stopName: wp.stop_name })}
                        className="px-2.5 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <Key className="w-3.5 h-3.5" />
                        <span>{t('provider.verifyPickupBtn')}</span>
                      </button>
                    )}

                    {isDrop && wp.demand_id && (
                      <button
                        onClick={() => openEpodModal({ id: wp.demand_id!, shipper_id: 1, pickup_city: '', drop_city: '', pickup_coords: [0, 0], drop_coords: [0, 0], weight_tonnes: 1, cargo_type: '', urgency: 'standard', status: 'in_transit' })}
                        className="px-2.5 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>{t('provider.verifyDeliveryBtn')}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Live Interactive Telemetry Map & Driver Payouts */}
        <div className="lg:col-span-6 space-y-6">
          <RouteMap />

          {/* Payout Analytics Card */}
          {consolidatedTrip?.dynamic_pricing_breakdown && (
            <div className="p-5 bg-slate-900 border border-slate-800 rounded-3xl shadow-xl space-y-3">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider border-b border-slate-800 pb-2">
                {t('provider.payoutAnalyticsTitle')}
              </h3>

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('provider.guaranteedFloor')}:</span>
                  <span className="font-mono">{formatCurrency(consolidatedTrip.dynamic_pricing_breakdown.driver_min_guaranteed_floor, currentLanguage)}</span>
                </div>
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>{t('provider.poolingBonus')}:</span>
                  <span className="font-mono">+{formatCurrency(consolidatedTrip.dynamic_pricing_breakdown.driver_extra_earnings_inr, currentLanguage)}</span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-400 block">{t('provider.netPayout')}</span>
                    <span className="text-2xl font-black text-emerald-400 font-mono">
                      {formatCurrency(consolidatedTrip.dynamic_pricing_breakdown.driver_final_payout, currentLanguage)}
                    </span>
                  </div>
                  <span className="px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs font-bold font-mono">
                    +{consolidatedTrip.dynamic_pricing_breakdown.driver_gain_over_baseline_pct}% Gain
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pickup OTP Verification Modal */}
      {pickupOtpModal.isOpen && (
        <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Key className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-100">Pickup OTP Verification</h3>
              </div>
              <button
                onClick={() => setPickupOtpModal({ isOpen: false, demandId: 0, stopName: '' })}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Enter the 6-digit Pickup Verification OTP provided by the sender at <strong>{pickupOtpModal.stopName}</strong>:
            </p>

            <form onSubmit={handleVerifyPickupOtp} className="space-y-4">
              <input
                type="text"
                maxLength={6}
                required
                value={pickupOtpInput}
                onChange={(e) => setPickupOtpInput(e.target.value)}
                placeholder="e.g. 419820"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-center text-xl font-mono tracking-widest text-emerald-400 focus:outline-none focus:border-emerald-500"
              />

              <button
                type="submit"
                disabled={isVerifyingOtp || pickupOtpInput.length !== 6}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl text-xs transition disabled:opacity-50"
              >
                {isVerifyingOtp ? t('common.loading') : 'Verify Pickup & Start Transit'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
