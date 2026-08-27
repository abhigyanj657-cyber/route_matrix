import React, { useState, useEffect } from 'react';
import { useSaathiStore } from '../store/useSaathiStore';
import { useLanguageStore } from '../store/languageStore';
import { formatCurrency, formatWeight, formatVolume } from '../i18n';
import * as api from '../api';
import { X, Box, Truck, Zap, Info, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CityAutocomplete } from './CityAutocomplete';

export const BookingModal: React.FC = () => {
  const { isBookingModalOpen, closeBookingModal, addNewDemand, currentUser } = useSaathiStore();
  const { t, currentLanguage } = useLanguageStore();

  const [bookingMode, setBookingMode] = useState<'LTL' | 'FTL'>('LTL');
  const [pickupCity, setPickupCity] = useState('Patna');
  const [dropCity, setDropCity] = useState('Darbhanga');
  const [pickupCoords, setPickupCoords] = useState<[number, number]>([25.5941, 85.1376]);
  const [dropCoords, setDropCoords] = useState<[number, number]>([26.1542, 85.8918]);

  const [cargoType, setCargoType] = useState('Agro Produce / Packaged Makhana');
  const [cargoSegment, setCargoSegment] = useState('LCV (0.5T - 2.5T)');
  const [urgency, setUrgency] = useState<'standard' | 'express'>('standard');

  const [weightKg, setWeightKg] = useState(2000);
  const [lengthM, setLengthM] = useState(2.0);
  const [widthM, setWidthM] = useState(1.5);
  const [heightM, setHeightM] = useState(1.4);

  const [quote, setQuote] = useState<any>(null);
  const [isQuoting, setIsQuoting] = useState(false);

  // Calculate live volume & volumetric weight
  const volumeM3 = Number((lengthM * widthM * heightM).toFixed(3));
  const volumetricWeightKg = Number((volumeM3 * 250).toFixed(1));
  const actualWeightTonnes = Number((weightKg / 1000).toFixed(3));
  const chargeableWeightTonnes = Number((Math.max(weightKg, volumetricWeightKg) / 1000).toFixed(3));
  const isVolumetricGoverned = volumetricWeightKg > weightKg;

  useEffect(() => {
    if (!isBookingModalOpen) return;
    const fetchQuote = async () => {
      setIsQuoting(true);
      try {
        const q = await api.getPricingQuote({
          pickup_city: pickupCity,
          drop_city: dropCity,
          weight_tonnes: actualWeightTonnes,
          length_m: lengthM,
          width_m: widthM,
          height_m: heightM,
          booking_mode: bookingMode,
          cargo_segment: cargoSegment,
          urgency: urgency
        });
        setQuote(q);
      } catch (e) {
        console.error('Quote error', e);
      } finally {
        setIsQuoting(false);
      }
    };
    fetchQuote();
  }, [pickupCity, dropCity, actualWeightTonnes, lengthM, widthM, heightM, bookingMode, cargoSegment, urgency, isBookingModalOpen]);

  if (!isBookingModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addNewDemand({
      shipper_id: currentUser?.id || 1,
      pickup_city: pickupCity,
      drop_city: dropCity,
      pickup_coords: pickupCoords,
      drop_coords: dropCoords,
      weight_tonnes: actualWeightTonnes,
      length_m: lengthM,
      width_m: widthM,
      height_m: heightM,
      cubic_volume_m3: volumeM3,
      booking_mode: bookingMode,
      cargo_segment: cargoSegment,
      cargo_type: cargoType,
      urgency: urgency
    });
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <Box className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">{t('booking.title')}</h2>
              <p className="text-xs text-slate-400">{t('booking.subtitle')}</p>
            </div>
          </div>
          <button
            onClick={closeBookingModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* LTL vs FTL Mode Selection Bar */}
        <div className="p-4 bg-slate-950/40 border-b border-slate-800">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setBookingMode('LTL')}
              className={`p-3.5 rounded-xl border text-left transition flex items-start space-x-3 ${bookingMode === 'LTL' ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 shadow-md' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
            >
              <Box className={`w-5 h-5 mt-0.5 ${bookingMode === 'LTL' ? 'text-emerald-400' : 'text-slate-500'}`} />
              <div>
                <div className="font-bold text-sm text-slate-100">{t('booking.modeLTL')}</div>
                <div className="text-[11px] text-slate-400">{t('booking.modeLTLDesc')}</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setBookingMode('FTL')}
              className={`p-3.5 rounded-xl border text-left transition flex items-start space-x-3 ${bookingMode === 'FTL' ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300 shadow-md' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'}`}
            >
              <Truck className={`w-5 h-5 mt-0.5 ${bookingMode === 'FTL' ? 'text-cyan-400' : 'text-slate-500'}`} />
              <div>
                <div className="font-bold text-sm text-slate-100">{t('booking.modeFTL')}</div>
                <div className="text-[11px] text-slate-400">{t('booking.modeFTLDesc')}</div>
              </div>
            </button>
          </div>
        </div>

        {/* Main Booking Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[65vh]">
          {/* Origin & Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <CityAutocomplete
                label={t('booking.originCity')}
                value={pickupCity}
                onChange={(name, coords) => {
                  setPickupCity(name);
                  if (coords) setPickupCoords(coords);
                }}
                placeholder="Search pickup city..."
              />
            </div>
            <div>
              <CityAutocomplete
                label={t('booking.destCity')}
                value={dropCity}
                onChange={(name, coords) => {
                  setDropCity(name);
                  if (coords) setDropCoords(coords);
                }}
                placeholder="Search delivery city..."
              />
            </div>
          </div>

          {/* Commodity & Vehicle Segment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">{t('booking.cargoType')}</label>
              <input
                type="text"
                required
                value={cargoType}
                onChange={(e) => setCargoType(e.target.value)}
                placeholder="e.g. Agri Makhana, Textiles, FMCG"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">{t('booking.cargoSegment')}</label>
              <select
                value={cargoSegment}
                onChange={(e) => setCargoSegment(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                <option value="Mini LTL (50kg - 500kg)">Mini LTL (50kg - 500kg)</option>
                <option value="LCV (0.5T - 2.5T)">LCV (0.5T - 2.5T)</option>
                <option value="MCV (2.5T - 7.5T)">MCV (2.5T - 7.5T)</option>
                <option value="HCV (7.5T - 16T)">HCV (7.5T - 16T)</option>
              </select>
            </div>
          </div>

          {/* 3D Dimensions & Weight Calculator Box */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Box className="w-4 h-4 text-emerald-400" /> {t('booking.dimensionsTitle')}
              </span>
              <span className="text-[11px] text-slate-400">Road Standard: 1 m³ = 250 kg</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">{t('booking.length')}</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={lengthM}
                  onChange={(e) => setLengthM(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">{t('booking.width')}</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={widthM}
                  onChange={(e) => setWidthM(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">{t('booking.height')}</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={heightM}
                  onChange={(e) => setHeightM(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">{t('booking.actualWeight')} (kg)</label>
                <input
                  type="number"
                  step="50"
                  min="50"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                />
              </div>
            </div>

            {/* Calculated Metrics */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-xs">
              <div className="p-2 bg-slate-900/80 rounded-lg">
                <span className="text-[10px] text-slate-400 block">{t('booking.volumeResult')}</span>
                <span className="font-mono font-bold text-slate-200">{formatVolume(volumeM3, currentLanguage)}</span>
              </div>
              <div className="p-2 bg-slate-900/80 rounded-lg">
                <span className="text-[10px] text-slate-400 block">{t('booking.volumetricWeight')}</span>
                <span className="font-mono font-bold text-slate-200">{volumetricWeightKg} kg</span>
              </div>
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                <span className="text-[10px] text-emerald-400 font-semibold block">{t('booking.chargeableWeight')}</span>
                <span className="font-mono font-bold text-emerald-300">{formatWeight(chargeableWeightTonnes, currentLanguage)}</span>
              </div>
            </div>

            {isVolumetricGoverned && (
              <div className="text-[11px] text-amber-300/90 flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 p-2 rounded-lg">
                <Info className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                <span>{t('booking.volumetricNotice')}</span>
              </div>
            )}
          </div>

          {/* Urgency SLA Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">{t('booking.urgency')}</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setUrgency('standard')}
                className={`py-2 px-3 rounded-xl border text-xs font-medium transition flex items-center justify-between ${urgency === 'standard' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
              >
                <span>{t('booking.urgencyStandard')}</span>
                {urgency === 'standard' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </button>
              <button
                type="button"
                onClick={() => setUrgency('express')}
                className={`py-2 px-3 rounded-xl border text-xs font-medium transition flex items-center justify-between ${urgency === 'express' ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
              >
                <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-amber-400" /> {t('booking.urgencyExpress')}</span>
                {urgency === 'express' && <CheckCircle2 className="w-4 h-4 text-amber-400" />}
              </button>
            </div>
          </div>

          {/* Itemized Price Breakdown */}
          {quote && (
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
              <div className="text-xs font-bold text-slate-200 border-b border-slate-800 pb-1.5 flex items-center justify-between">
                <span>{t('booking.priceBreakdown')}</span>
                <span className="text-[11px] text-slate-400">{quote.direct_distance_km} km highway distance</span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('booking.baseFare')}:</span>
                  <span className="font-mono">{formatCurrency(quote.base_fare || 150, currentLanguage)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('booking.distanceCost')}:</span>
                  <span className="font-mono">{formatCurrency(quote.distance_cost || 0, currentLanguage)}</span>
                </div>
                {quote.weight_surcharge > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">{t('booking.volumetricSurcharge')}:</span>
                    <span className="font-mono">{formatCurrency(quote.weight_surcharge, currentLanguage)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('booking.fuelSurcharge')}:</span>
                  <span className="font-mono">{formatCurrency(quote.fuel_surcharge || 0, currentLanguage)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('booking.gstTax')}:</span>
                  <span className="font-mono">{formatCurrency(quote.tax_gst_5pct || 0, currentLanguage)}</span>
                </div>
                {bookingMode === 'LTL' && quote.shipper_savings_inr > 0 && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>{t('booking.poolingDiscount')}:</span>
                    <span className="font-mono">-{formatCurrency(quote.shipper_savings_inr, currentLanguage)}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">{t('booking.totalPayable')}</span>
                  <span className="text-xl font-extrabold text-emerald-400 font-mono">
                    {formatCurrency(quote.final_pooled_price, currentLanguage)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">{t('booking.co2Cut')}</span>
                  <span className="text-xs font-mono text-cyan-300 font-bold">{quote.estimated_co2_kg} kg CO₂</span>
                </div>
              </div>
            </div>
          )}

          {/* Submit Action */}
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold rounded-xl shadow-lg shadow-emerald-500/20 text-sm transition flex items-center justify-center gap-2"
          >
            <span>{t('booking.bookNowBtn')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
