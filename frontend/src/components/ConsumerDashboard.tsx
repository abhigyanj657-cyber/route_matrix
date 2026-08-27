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
  Phone,
  Receipt,
  Download,
  X,
  ChevronRight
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

  // Filter state for client order list: 'all' | 'pending' | 'in_transit' | 'delivered'
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'in_transit' | 'delivered'>('all');

  // Dynamic status counters
  const pendingCount = useMemo(() => {
    return myDemands.filter(d => d.status === 'pending' || d.status === 'matched').length;
  }, [myDemands]);

  const onTheWayCount = useMemo(() => {
    return myDemands.filter(d => d.status === 'in_transit').length;
  }, [myDemands]);

  const deliveredCount = useMemo(() => {
    return myDemands.filter(d => d.status === 'delivered').length;
  }, [myDemands]);

  const totalSavings = useMemo(() => {
    return myDemands.reduce((acc, d) => acc + (d.quoted_price ? d.quoted_price * 0.33 : 320), 0);
  }, [myDemands]);

  // Filtered consignments based on active card filter
  const filteredDemands = useMemo(() => {
    if (activeFilter === 'pending') {
      return myDemands.filter(d => d.status === 'pending' || d.status === 'matched');
    }
    if (activeFilter === 'in_transit') {
      return myDemands.filter(d => d.status === 'in_transit');
    }
    if (activeFilter === 'delivered') {
      return myDemands.filter(d => d.status === 'delivered');
    }
    return myDemands;
  }, [myDemands, activeFilter]);

  const [selectedTrackingDemand, setSelectedTrackingDemand] = useState<LTLDemand | null>(null);
  const [selectedInvoiceDemand, setSelectedInvoiceDemand] = useState<LTLDemand | null>(null);

  const getInvoiceBreakdown = (d: LTLDemand) => {
    const totalPrice = d.quoted_price || (d.id === 5 ? 9423.39 : 1180.16);
    const baseFare = Math.round(totalPrice * 0.12 * 100) / 100;
    const distanceCost = Math.round(totalPrice * 0.68 * 100) / 100;
    const volumetricSurcharge = Math.round(totalPrice * 0.10 * 100) / 100;
    const fuelSurcharge = Math.round(totalPrice * 0.10 * 100) / 100;
    const gstTax = Math.round(totalPrice * 0.05 * 100) / 100;
    const msmeDiscount = Math.round((baseFare + distanceCost + volumetricSurcharge + fuelSurcharge + gstTax - totalPrice) * 100) / 100;

    return {
      baseFare,
      distanceCost,
      volumetricSurcharge,
      fuelSurcharge,
      gstTax,
      msmeDiscount: msmeDiscount > 0 ? msmeDiscount : 0,
      totalPrice
    };
  };

  useEffect(() => {
    if (filteredDemands.length > 0) {
      if (!selectedTrackingDemand || !filteredDemands.find(d => d.id === selectedTrackingDemand.id)) {
        setSelectedTrackingDemand(filteredDemands[0]);
      }
    } else {
      setSelectedTrackingDemand(null);
    }
  }, [filteredDemands, selectedTrackingDemand]);

  const handleTrackDemand = (demand: LTLDemand) => {
    setSelectedTrackingDemand(demand);
    const matchingTrip = activeTrips.find(t => t.id === demand.assigned_trip_id) || activeTrips[0];
    if (matchingTrip) {
      setSelectedTrip(matchingTrip);
    }
  };

  return (
    <div className="space-y-6">
      {/* Organization Welcome Header */}
      <div className="p-6 bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-900/90 border border-slate-800/90 rounded-3xl shadow-xl space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          {t('consumer.welcome')} <span className="text-emerald-400">{currentUser?.name || 'Shipper'}</span>
        </h1>
        <p className="text-xs text-slate-400">
          Account GSTIN: <strong className="text-slate-300 font-mono">{currentUser?.gst_number || '10AAACM4928P1Z3'}</strong> • Secure Volumetric Freight Pooling & Isolated Order Tracking
        </p>
      </div>

      {/* Separate Standalone Action Toolbar */}
      <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-200">Freight & Dispatch Hub</h3>
            <p className="text-[11px] text-slate-400">Instantly schedule cargo pickup or submit support ticket requests</p>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <button
            onClick={() => openSupportModal()}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-800/90 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs font-bold text-slate-200 rounded-xl flex items-center justify-center space-x-2 transition shadow-sm"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>{t('consumer.raiseDispute')}</span>
          </button>

          <button
            onClick={openBookingModal}
            className="flex-1 sm:flex-none px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 text-xs font-black rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/25 transition hover:scale-[1.01] active:scale-[0.99]"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>{t('consumer.bookFreightBtn')}</span>
          </button>
        </div>
      </div>

      {/* Dynamic Interactive Filter Cards (Clickable) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Pending Orders */}
        <button
          onClick={() => setActiveFilter(activeFilter === 'pending' ? 'all' : 'pending')}
          className={`p-4 rounded-2xl flex items-center space-x-3.5 shadow-md transition-all text-left cursor-pointer group ${
            activeFilter === 'pending'
              ? 'bg-slate-900 border-2 border-amber-500 ring-2 ring-amber-500/30 shadow-amber-500/10 scale-[1.02]'
              : 'bg-slate-900/80 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
          }`}
        >
          <div className={`p-3 rounded-xl transition ${activeFilter === 'pending' ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-amber-500/10 border border-amber-500/20 text-amber-400 group-hover:scale-105'}`}>
            <Clock className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-semibold text-slate-400 block truncate">
              {t('consumer.stats.pendingOrders')}
            </span>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl font-extrabold text-white font-mono">{pendingCount}</span>
              {activeFilter === 'pending' && <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider font-mono">Active Filter</span>}
            </div>
          </div>
        </button>

        {/* Card 2: On The Way */}
        <button
          onClick={() => setActiveFilter(activeFilter === 'in_transit' ? 'all' : 'in_transit')}
          className={`p-4 rounded-2xl flex items-center space-x-3.5 shadow-md transition-all text-left cursor-pointer group ${
            activeFilter === 'in_transit'
              ? 'bg-slate-900 border-2 border-cyan-500 ring-2 ring-cyan-500/30 shadow-cyan-500/10 scale-[1.02]'
              : 'bg-slate-900/80 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
          }`}
        >
          <div className={`p-3 rounded-xl transition ${activeFilter === 'in_transit' ? 'bg-cyan-500 text-slate-950 font-bold' : 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 group-hover:scale-105'}`}>
            <Truck className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-semibold text-slate-400 block truncate">
              {t('consumer.stats.onTheWay')}
            </span>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl font-extrabold text-white font-mono">{onTheWayCount}</span>
              {activeFilter === 'in_transit' && <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider font-mono">Active Filter</span>}
            </div>
          </div>
        </button>

        {/* Card 3: Delivered Orders */}
        <button
          onClick={() => setActiveFilter(activeFilter === 'delivered' ? 'all' : 'delivered')}
          className={`p-4 rounded-2xl flex items-center space-x-3.5 shadow-md transition-all text-left cursor-pointer group ${
            activeFilter === 'delivered'
              ? 'bg-slate-900 border-2 border-teal-500 ring-2 ring-teal-500/30 shadow-teal-500/10 scale-[1.02]'
              : 'bg-slate-900/80 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
          }`}
        >
          <div className={`p-3 rounded-xl transition ${activeFilter === 'delivered' ? 'bg-teal-500 text-slate-950 font-bold' : 'bg-teal-500/10 border border-teal-500/20 text-teal-400 group-hover:scale-105'}`}>
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-semibold text-slate-400 block truncate">
              {t('consumer.stats.delivered')}
            </span>
            <div className="flex items-baseline space-x-2">
              <span className="text-xl font-extrabold text-white font-mono">{deliveredCount}</span>
              {activeFilter === 'delivered' && <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider font-mono">Active Filter</span>}
            </div>
          </div>
        </button>

        {/* Card 4: MSME Freight Saved / All Orders */}
        <button
          onClick={() => setActiveFilter('all')}
          className={`p-4 rounded-2xl flex items-center space-x-3.5 shadow-md transition-all text-left cursor-pointer group ${
            activeFilter === 'all'
              ? 'bg-slate-900 border-2 border-emerald-500/60 ring-2 ring-emerald-500/20 shadow-emerald-500/10'
              : 'bg-slate-900/80 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90'
          }`}
        >
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 group-hover:scale-105 transition">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] font-semibold text-slate-400 block truncate">
              {t('consumer.stats.freightSaved')}
            </span>
            <span className="text-xl font-extrabold text-emerald-400 font-mono">
              {formatCurrency(totalSavings, currentLanguage)}
            </span>
          </div>
        </button>
      </div>

      {/* Main Grid: Consignments Table & Interactive Tracking Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Consignments List (Filtered dynamically by active card) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
              <Package className="w-5 h-5 text-emerald-400" />
              <span>
                {activeFilter === 'pending' && 'Pending Orders'}
                {activeFilter === 'in_transit' && 'On The Way Consignments'}
                {activeFilter === 'delivered' && 'Delivered Orders'}
                {activeFilter === 'all' && t('consumer.activeOrdersTitle')}
              </span>
            </h2>
            <div className="flex items-center space-x-2">
              {activeFilter !== 'all' && (
                <button
                  onClick={() => setActiveFilter('all')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
                >
                  Show All ({myDemands.length})
                </button>
              )}
              <span className="text-xs font-mono text-emerald-400 font-bold">
                {filteredDemands.length} {filteredDemands.length === 1 ? 'Order' : 'Orders'}
              </span>
            </div>
          </div>

          <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
            {filteredDemands.length === 0 ? (
              <div className="p-8 bg-slate-900/40 border border-slate-800 rounded-2xl text-center text-xs text-slate-400 space-y-3">
                <Package className="w-10 h-10 mx-auto text-slate-600" />
                <p className="font-semibold text-slate-300">
                  {activeFilter === 'pending' && 'No pending orders found.'}
                  {activeFilter === 'in_transit' && 'No orders currently on the way.'}
                  {activeFilter === 'delivered' && 'No delivered orders completed yet.'}
                  {activeFilter === 'all' && 'You have no consignments posted yet.'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {activeFilter !== 'all'
                    ? 'Click "Show All" or select another filter card above.'
                    : 'Book your first LTL shared cargo or FTL dedicated truck in seconds.'}
                </p>
                <div className="flex justify-center gap-2 pt-1">
                  {activeFilter !== 'all' && (
                    <button
                      onClick={() => setActiveFilter('all')}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs transition"
                    >
                      Show All Orders
                    </button>
                  )}
                  <button
                    onClick={openBookingModal}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition"
                  >
                    {t('consumer.bookFreightBtn')}
                  </button>
                </div>
              </div>
            ) : (
              filteredDemands.map((demand) => {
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
          <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-100 flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-emerald-400" />
                  <span>{t('consumer.billingTitle')}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Click any invoice line item to inspect full payment & tax breakdown</p>
              </div>
              <span className="text-[11px] text-emerald-400 font-semibold font-mono bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20">
                GSTIN: {currentUser?.gst_number || '10AAACM4928P1Z3'}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              {myDemands.map((d) => (
                <div
                  key={`inv-${d.id}`}
                  onClick={() => setSelectedInvoiceDemand(d)}
                  className="p-3.5 bg-slate-950/70 hover:bg-slate-950 border border-slate-800 hover:border-emerald-500/60 rounded-xl transition-all shadow-sm cursor-pointer group space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
                      <span className="font-mono font-bold text-slate-200 group-hover:text-emerald-400 transition">
                        INV-2026-{88000 + d.id}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">({d.cargo_type})</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-extrabold text-emerald-400 text-sm">
                        {formatCurrency(d.quoted_price || 984.31, currentLanguage)}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/50">
                    <div className="flex items-center space-x-1">
                      <span className="font-bold text-slate-300">{d.pickup_city}</span>
                      <ArrowRight className="w-3 h-3 text-slate-500 inline" />
                      <span className="font-bold text-slate-300">{d.drop_city}</span>
                      <span>({formatWeight(d.weight_tonnes, currentLanguage)})</span>
                    </div>

                    <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                      d.status === 'delivered'
                        ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                        : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    }`}>
                      {d.status === 'delivered' ? 'Paid / E-POD Verified' : 'In-Transit / Escrow Secured'}
                    </span>
                  </div>
                </div>
              ))}

              {myDemands.length === 0 && (
                <div className="text-center py-6 text-slate-500 text-xs">
                  No billing history available for this account.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full Payment & Invoice Breakdown Modal */}
      {selectedInvoiceDemand && (() => {
        const d = selectedInvoiceDemand;
        const breakdown = getInvoiceBreakdown(d);
        const invNum = `INV-2026-${88000 + d.id}`;
        const txnId = `TXN-880${d.id}-992147X`;

        return (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
            <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-400">
                    <Receipt className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block font-mono">
                      Tax Invoice & Payment Receipt
                    </span>
                    <h2 className="text-lg font-black text-white font-mono">{invNum}</h2>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedInvoiceDemand(null)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status & Escrow Badge */}
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-400 block">Transaction Reference</span>
                  <span className="font-mono font-bold text-slate-200">{txnId}</span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  d.status === 'delivered'
                    ? 'bg-teal-500/20 text-teal-300 border-teal-500/30'
                    : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                }`}>
                  {d.status === 'delivered' ? '✓ Paid & Settled (E-POD Verified)' : '🔒 In-Transit (Escrow Secured)'}
                </span>
              </div>

              {/* Billing Entities */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/80">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider mb-1">Billed To (Shipper)</span>
                  <div className="font-bold text-slate-200">{currentUser?.company_name || 'Maa Janaki Agro Mills Pvt Ltd'}</div>
                  <div className="text-[11px] text-slate-400">{currentUser?.name || 'Maa Janaki Agro Mills (Patna)'}</div>
                  <div className="text-[10px] font-mono text-emerald-400 mt-1">GSTIN: {currentUser?.gst_number || '10AAACM4928P1Z3'}</div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider mb-1">Service Provider</span>
                  <div className="font-bold text-slate-200">LastMileSaathi Enterprise</div>
                  <div className="text-[11px] text-slate-400">Pan-India Logistics OS Network</div>
                  <div className="text-[10px] font-mono text-slate-400 mt-1">GSTIN: 10AAACL9912E1Z8</div>
                </div>
              </div>

              {/* Trip & Cargo Summary */}
              <div className="space-y-2 text-xs">
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">Trip & Cargo Specifications</span>
                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-200">{d.pickup_city} ➔ {d.drop_city}</span>
                    <span className="text-cyan-400 font-mono">{d.booking_mode || 'LTL Shared Cargo'}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-400 border-t border-slate-800/60 pt-2">
                    <div>Cargo: <strong className="text-slate-200">{d.cargo_type}</strong></div>
                    <div>Weight: <strong className="text-slate-200">{formatWeight(d.weight_tonnes, currentLanguage)}</strong></div>
                    <div>Volume: <strong className="text-slate-200">{d.cubic_volume_m3 || 4.2} m³</strong></div>
                  </div>
                </div>
              </div>

              {/* Itemized Payment Breakdown Table */}
              <div className="space-y-2 text-xs">
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">Itemized Fare Breakdown</span>
                <div className="p-3.5 bg-slate-950/90 rounded-xl border border-slate-800 space-y-2 font-mono">
                  <div className="flex justify-between text-slate-400">
                    <span>Base Terminal & Handling Fee:</span>
                    <span className="text-slate-200">{formatCurrency(breakdown.baseFare, currentLanguage)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Corridor Transit Distance Cost:</span>
                    <span className="text-slate-200">{formatCurrency(breakdown.distanceCost, currentLanguage)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Volumetric Density Surcharge:</span>
                    <span className="text-slate-200">{formatCurrency(breakdown.volumetricSurcharge, currentLanguage)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Fuel & Operating Surcharge (10%):</span>
                    <span className="text-slate-200">{formatCurrency(breakdown.fuelSurcharge, currentLanguage)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>GST Transport Tax (5%):</span>
                    <span className="text-slate-200">{formatCurrency(breakdown.gstTax, currentLanguage)}</span>
                  </div>
                  {breakdown.msmeDiscount > 0 && (
                    <div className="flex justify-between text-emerald-400 font-semibold">
                      <span>MSME Backhaul Pooling Discount (-25%):</span>
                      <span>-{formatCurrency(breakdown.msmeDiscount, currentLanguage)}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-sm font-black text-white pt-2.5 border-t border-slate-800">
                    <span>Total Amount Paid:</span>
                    <span className="text-emerald-400 text-base">{formatCurrency(breakdown.totalPrice, currentLanguage)}</span>
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs flex items-center space-x-2 transition"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Download / Print Receipt</span>
                </button>

                <button
                  onClick={() => setSelectedInvoiceDemand(null)}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
