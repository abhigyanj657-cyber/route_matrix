import React, { useState, useMemo, useEffect } from 'react';
import { useSaathiStore } from '../store/useSaathiStore';
import { useLanguageStore } from '../store/languageStore';
import { formatCurrency, formatWeight } from '../i18n';
import { RouteMap } from './RouteMap';
import { LTLDemand } from '../types';
import {
  Package,
  Truck,
  CheckCircle2,
  TrendingDown,
  Plus,
  Navigation,
  FileCheck,
  AlertTriangle,
  Clock,
  ArrowRight,
  ShieldCheck,
  FileText,
  Building2,
  Phone
} from 'lucide-react';

export const ConsumerDashboard: React.FC = () => {
  const {
    pendingDemands,
    openBookingModal,
    openSupportModal,
    openEpodModal,
    setSelectedTrip,
    activeTrips,
    currentUser
  } = useSaathiStore();
  const { t, currentLanguage } = useLanguageStore();

  // ISOLATE DEMANDS: A consumer must strictly see ONLY their own consignments
  const myDemands = useMemo(() => {
    if (!currentUser) return [];
    return pendingDemands.filter(d => d.shipper_id === currentUser.id);
  }, [pendingDemands, currentUser]);

  const [selectedTrackingDemand, setSelectedTrackingDemand] = useState<LTLDemand | null>(null);

  useEffect(() => {
    if (myDemands.length > 0) {
      if (!selectedTrackingDemand || !myDemands.find(d => d.id === selectedTrackingDemand.id)) {
        setSelectedTrackingDemand(myDemands[0]);
      }
    } else {
      setSelectedTrackingDemand(null);
    }
  }, [myDemands, selectedTrackingDemand]);

  // Specific Consumer KPI Metrics
  const totalDemands = myDemands.length;
  const inTransitCount = myDemands.filter(d => d.status === 'in_transit').length;
  const deliveredCount = myDemands.filter(d => d.status === 'delivered').length;
  const totalSavings = myDemands.reduce((acc, d) => acc + (d.quoted_price ? d.quoted_price * 0.33 : 320), 0);

  const handleTrackDemand = (demand: LTLDemand) => {
    setSelectedTrackingDemand(demand);
    const matchingTrip = activeTrips.find(t => t.id === demand.assigned_trip_id) || activeTrips[0];
    if (matchingTrip) {
      setSelectedTrip(matchingTrip);
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner & Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              CONSUMER PORTAL
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-slate-500" />
              {currentUser?.company_name || 'MSME Enterprise'}
            </span>
          </div>
          <h1 className="text-2xl font-black text-white">
            {t('consumer.welcome')} <span className="text-emerald-400">{currentUser?.name || 'Shipper'}</span>
          </h1>
          <p className="text-xs text-slate-400">
            Account GSTIN: <strong className="text-slate-300 font-mono">{currentUser?.gst_number || '10AAACM4928P1Z3'}</strong> • Secure Volumetric Pooling & Isolated Order Tracking
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => openSupportModal()}
            className="px-4 py-2.5 bg-slate-800/90 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 rounded-xl flex items-center space-x-2 transition shadow-md"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>{t('consumer.raiseDispute')}</span>
          </button>

          <button
            onClick={openBookingModal}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 text-xs font-black rounded-xl flex items-center space-x-2 shadow-lg shadow-emerald-500/25 transition"
          >
            <Plus className="w-4 h-4" />
            <span>{t('consumer.bookFreightBtn')}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards (Scoped strictly to logged-in consumer) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-3.5 shadow-md">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">{t('consumer.stats.activeShipments')}</span>
            <span className="text-xl font-extrabold text-white font-mono">{totalDemands}</span>
          </div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-3.5 shadow-md">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">{t('consumer.stats.inTransit')}</span>
            <span className="text-xl font-extrabold text-white font-mono">{inTransitCount}</span>
          </div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-3.5 shadow-md">
          <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-xl text-teal-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">{t('consumer.stats.delivered')}</span>
            <span className="text-xl font-extrabold text-white font-mono">{deliveredCount}</span>
          </div>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-3.5 shadow-md">
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-400 block">{t('consumer.stats.freightSaved')}</span>
            <span className="text-xl font-extrabold text-emerald-400 font-mono">
              {formatCurrency(totalSavings, currentLanguage)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Active Consignments Table & Interactive Tracking Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Active Consignments (Isolated to current consumer) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
              <Package className="w-5 h-5 text-emerald-400" />
              <span>{t('consumer.activeOrdersTitle')}</span>
            </h2>
            <span className="text-xs font-mono text-emerald-400 font-bold">{myDemands.length} Consignments</span>
          </div>

          <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
            {myDemands.length === 0 ? (
              <div className="p-8 bg-slate-900/40 border border-slate-800 rounded-2xl text-center text-xs text-slate-400 space-y-3">
                <Package className="w-10 h-10 mx-auto text-slate-600" />
                <p className="font-semibold text-slate-300">You have no active consignments posted yet.</p>
                <p className="text-[11px] text-slate-500">Book your first LTL shared cargo or FTL dedicated truck in seconds.</p>
                <button
                  onClick={openBookingModal}
                  className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition"
                >
                  {t('consumer.bookFreightBtn')}
                </button>
              </div>
            ) : (
              myDemands.map((demand) => {
                const isSelected = selectedTrackingDemand?.id === demand.id;
                const isMatched = demand.status === 'matched';
                const isInTransit = demand.status === 'in_transit';
                const isDelivered = demand.status === 'delivered';

                return (
                  <div
                    key={demand.id}
                    className={`p-4 rounded-2xl border transition space-y-3 shadow-md ${isSelected ? 'bg-slate-900 border-emerald-500/80 ring-1 ring-emerald-500/40 shadow-emerald-500/10' : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'}`}
                  >
                    {/* Header Row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-emerald-400">#{demand.id}</span>
                        <span className="text-xs font-semibold text-slate-200">{demand.cargo_type}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${isDelivered ? 'bg-teal-500/20 text-teal-300 border-teal-500/30' : isInTransit ? 'bg-blue-500/20 text-blue-300 border-blue-500/30 animate-pulse' : isMatched ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                        {t(`status.${demand.status}`)}
                      </span>
                    </div>

                    {/* Route corridor */}
                    <div className="flex items-center justify-between text-xs bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                      <div>
                        <span className="text-[10px] text-slate-400 block">{t('consumer.pickup')}</span>
                        <span className="font-bold text-slate-200">{demand.pickup_city}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-emerald-400" />
                      <div>
                        <span className="text-[10px] text-slate-400 block">{t('consumer.drop')}</span>
                        <span className="font-bold text-slate-200">{demand.drop_city}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">{t('consumer.quotedPrice')}</span>
                        <span className="font-mono font-bold text-emerald-400">
                          {formatCurrency(demand.quoted_price || 950, currentLanguage)}
                        </span>
                      </div>
                    </div>

                    {/* Payload specs & Volumetric tag */}
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Weight: <strong className="text-slate-200">{formatWeight(demand.weight_tonnes, currentLanguage)}</strong></span>
                      {demand.cubic_volume_m3 && <span>Volume: <strong className="text-slate-200">{demand.cubic_volume_m3} m³</strong></span>}
                      <span>Mode: <strong className="text-cyan-300 font-bold">{demand.booking_mode || 'LTL'}</strong></span>
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
                      <span className="text-[10px] text-slate-500 font-mono">Consignor: {currentUser?.name}</span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleTrackDemand(demand)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition ${isSelected ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}`}
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>{isSelected ? 'Live Tracking Active' : t('consumer.trackGps')}</span>
                        </button>

                        <button
                          onClick={() => openEpodModal(demand)}
                          className="px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition"
                        >
                          <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{t('consumer.viewEpod')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Live Telemetry Map & Billing Summary */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Navigation className="w-5 h-5 text-cyan-400" />
                <span>{selectedTrackingDemand ? `Live Tracking: ${selectedTrackingDemand.pickup_city} ➔ ${selectedTrackingDemand.drop_city}` : t('consumer.trackingMapTitle')}</span>
              </h2>
            </div>
            <RouteMap trackingDemand={selectedTrackingDemand} />
          </div>

          {/* Billing & Settlement History Card (Filtered to current consumer) */}
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-400" />
                {t('consumer.billingTitle')}
              </span>
              <span className="text-[11px] text-emerald-400 font-semibold font-mono">GSTIN: {currentUser?.gst_number || '10AAACM4928P1Z3'}</span>
            </div>

            <div className="space-y-2 text-xs">
              {myDemands.map((d) => (
                <div key={`inv-${d.id}`} className="flex items-center justify-between p-2.5 bg-slate-950/60 rounded-xl border border-slate-800/80">
                  <div>
                    <div className="font-bold text-slate-200">INV-2026-{88000 + d.id} ({d.cargo_type})</div>
                    <div className="text-[10px] text-slate-400">{d.pickup_city} ➔ {d.drop_city} ({formatWeight(d.weight_tonnes, currentLanguage)})</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-emerald-400">{formatCurrency(d.quoted_price || 984.31, currentLanguage)}</div>
                    <div className="text-[10px] text-teal-400 font-semibold">{d.status === 'delivered' ? 'Paid / E-POD Verified' : 'In-Transit / Escrow Secured'}</div>
                  </div>
                </div>
              ))}
              {myDemands.length === 0 && (
                <div className="text-center py-3 text-slate-500 text-xs">
                  No billing history available for this account.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
