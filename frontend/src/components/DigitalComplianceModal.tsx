import React, { useState, useEffect } from 'react';
import { useSaathiStore } from '../store/useSaathiStore';
import { useLanguageStore } from '../store/languageStore';
import * as api from '../api';
import { DeliveryEPOD, EWayBill } from '../types';
import {
  FileText,
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  Truck,
  ArrowRight,
  Download,
  X,
  Lock,
  UserCheck
} from 'lucide-react';

export const DigitalComplianceModal: React.FC = () => {
  const {
    isEpodModalOpen,
    closeEpodModal,
    selectedDemandForEpod,
    pendingDemands,
    showToast,
    selectedTrip,
    loadInitialData
  } = useSaathiStore();
  const { t } = useLanguageStore();

  const [selectedDemandId, setSelectedDemandId] = useState<number>(1);
  const [epod, setEpod] = useState<DeliveryEPOD | null>(null);
  const [ewayBill, setEwayBill] = useState<EWayBill | null>(null);
  const [deliveryOtpInput, setDeliveryOtpInput] = useState('');
  const [receiverName, setReceiverName] = useState('Consignee Receiving Manager');
  const [vehicleNoInput, setVehicleNoInput] = useState(selectedTrip?.vehicle_number || 'BR-01-GB-4592');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isAssigningVehicle, setIsAssigningVehicle] = useState(false);

  useEffect(() => {
    if (selectedDemandForEpod) {
      setSelectedDemandId(selectedDemandForEpod.id);
    } else if (pendingDemands.length > 0) {
      setSelectedDemandId(pendingDemands[0].id);
    }
  }, [selectedDemandForEpod, pendingDemands]);

  const selectedDemand = pendingDemands.find(d => d.id === selectedDemandId) || selectedDemandForEpod || pendingDemands[0];

  useEffect(() => {
    if (selectedDemand) {
      loadData(selectedDemand.id);
    }
  }, [selectedDemandId, selectedDemand]);

  const loadData = async (demandId: number) => {
    try {
      const [ep, ewb] = await Promise.all([
        api.fetchEPOD(demandId),
        api.fetchEWayBill(demandId)
      ]);
      setEpod(ep);
      setEwayBill(ewb);
      if (ep?.delivery_otp) {
        setDeliveryOtpInput(ep.delivery_otp);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleVerifyDeliveryOTP = async () => {
    if (!selectedDemand || !deliveryOtpInput) return;
    setIsVerifying(true);
    try {
      const res = await api.verifyDeliveryOTP({
        demand_id: selectedDemand.id,
        delivery_otp: deliveryOtpInput.trim(),
        signature_svg: '<svg width="160" height="45"><path d="M 10 32 Q 35 8 70 24 T 140 18" stroke="#10b981" stroke-width="2.5" fill="none"/></svg>',
        receiver_name: receiverName,
        photo_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400'
      });
      showToast(res.message, 'success');
      await loadData(selectedDemand.id);
      await loadInitialData();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleAssignVehicle = async () => {
    if (!selectedDemand) return;
    setIsAssigningVehicle(true);
    try {
      const updated = await api.generateEWayBillPartB({
        demand_id: selectedDemand.id,
        vehicle_number: vehicleNoInput,
      });
      setEwayBill(updated);
      showToast(`E-Way Bill Part-B updated with Vehicle ${vehicleNoInput}!`, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsAssigningVehicle(false);
    }
  };

  if (!isEpodModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-6 max-h-[85vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">{t('epod.title')} & GST Compliance</h2>
              <p className="text-xs text-slate-400">Dual-OTP Handshake, Digital Signatures & Part-B E-Way Bill</p>
            </div>
          </div>
          <button
            onClick={closeEpodModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Consignment Selector Bar */}
        <div className="px-6 py-3 bg-slate-950/50 border-b border-slate-800 flex items-center space-x-3 shrink-0 overflow-x-auto">
          <span className="text-xs font-semibold text-slate-400 shrink-0">Select Consignment:</span>
          {pendingDemands.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDemandId(d.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${d.id === selectedDemandId ? 'bg-emerald-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            >
              #{d.id}: {d.pickup_city} ➔ {d.drop_city}
            </button>
          ))}
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {selectedDemand && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Dual-OTP Electronic Proof of Delivery (e-POD) Card */}
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-3xl space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2">
                    <KeyRound className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-sm font-bold text-slate-100">Dual-OTP Handshake Verification</h3>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${epod?.delivery_verified ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'}`}>
                    {epod?.delivery_verified ? 'DELIVERED & VERIFIED' : 'IN-TRANSIT'}
                  </span>
                </div>

                {/* Pickup OTP State */}
                <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">1. Pickup Verification Handshake:</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">OTP Code: {epod?.pickup_otp || '419820'}</div>
                </div>

                {/* Delivery OTP & Signature */}
                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-slate-200">2. Delivery Verification Handshake</div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">{t('epod.receiverName')}</label>
                    <input
                      type="text"
                      value={receiverName}
                      onChange={(e) => setReceiverName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Enter Delivery OTP (SMS):</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={deliveryOtpInput}
                      onChange={(e) => setDeliveryOtpInput(e.target.value)}
                      placeholder="e.g. 784920"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-center text-lg font-mono font-bold text-emerald-400 tracking-widest"
                    />
                  </div>

                  {/* SVG Signature Preview */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">{t('epod.signature')}</span>
                    <div className="h-16 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center p-2">
                      <svg width="150" height="40" className="opacity-90">
                        <path d="M 10 32 Q 35 8 70 24 T 140 18" stroke="#10b981" strokeWidth="2.5" fill="none" />
                      </svg>
                    </div>
                  </div>

                  <button
                    onClick={handleVerifyDeliveryOTP}
                    disabled={isVerifying || epod?.delivery_verified}
                    className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl text-xs transition disabled:opacity-50"
                  >
                    {epod?.delivery_verified ? 'Delivery Handshake Completed' : isVerifying ? t('common.loading') : 'Verify Delivery & Release Driver Payout'}
                  </button>
                </div>
              </div>

              {/* GST E-Way Bill Mock Card */}
              <div className="p-5 bg-slate-950 border border-slate-800 rounded-3xl space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-sm font-bold text-slate-100">E-Way Bill Compliance (GST Part-B)</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {ewayBill?.status || 'GENERATED'}
                  </span>
                </div>

                {/* EWB Summary */}
                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">E-Way Bill No:</span>
                    <span className="font-mono font-bold text-cyan-300">{ewayBill?.eway_bill_no || 'EWB-248910294812'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Consignor GSTIN:</span>
                    <span className="font-mono text-slate-200">{ewayBill?.part_a_data.consignor_gstin || '10AAACM4928P1Z3'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">HSN Code / Commodity:</span>
                    <span className="text-slate-200">{ewayBill?.part_a_data.hsn_code || '0709'} ({selectedDemand.cargo_type})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Assigned Vehicle:</span>
                    <span className="font-mono font-bold text-emerald-400">{ewayBill?.part_b_vehicle_no || vehicleNoInput}</span>
                  </div>
                </div>

                {/* Assign Vehicle Form */}
                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-slate-200">Update GST Part-B Transport Vehicle</div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Commercial Truck Number:</label>
                    <input
                      type="text"
                      value={vehicleNoInput}
                      onChange={(e) => setVehicleNoInput(e.target.value)}
                      placeholder="e.g. BR-01-GB-4592"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-100"
                    />
                  </div>

                  <button
                    onClick={handleAssignVehicle}
                    disabled={isAssigningVehicle}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition disabled:opacity-50"
                  >
                    {isAssigningVehicle ? t('common.loading') : 'Update E-Way Bill Part-B'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
