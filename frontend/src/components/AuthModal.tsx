import React, { useState } from 'react';
import { useSaathiStore } from '../store/useSaathiStore';
import { useLanguageStore } from '../store/languageStore';
import * as api from '../api';
import { X, ShieldCheck, Truck, UserCheck, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, setCurrentUser, showToast, users } = useSaathiStore();
  const { t } = useLanguageStore();

  const [mode, setMode] = useState<'LOGIN' | 'REGISTER_CONSUMER' | 'REGISTER_PROVIDER'>('LOGIN');
  const [loginInput, setLoginInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('demo123');

  // Consumer Registration state
  const [consumerForm, setConsumerForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: 'demo123',
    company_name: '',
    gst_number: '',
    default_pickup_address: '',
    default_billing_address: ''
  });

  // Provider Registration state
  const [providerForm, setProviderForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: 'demo123',
    company_name: '',
    driving_license_no: '',
    tax_id: '',
    gst_number: '',
    vehicles: [
      {
        plate_number: '',
        vehicle_model: 'Tata Prima 10-Tonne MCV',
        vehicle_type: 'MCV (2.5T - 7.5T)',
        max_payload_kg: 10000,
        max_volume_m3: 32,
        length_m: 6.5,
        width_m: 2.4,
        height_m: 2.2
      }
    ]
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleQuickDemoLogin = (role: 'consumer' | 'provider' | 'dispatcher') => {
    let target = users[0];
    if (role === 'consumer') {
      target = users.find(u => (u.role || '').toUpperCase().includes('CONSUMER') || u.role === 'shipper') || users[0];
    } else if (role === 'provider') {
      target = users.find(u => (u.role || '').toUpperCase().includes('VEHICLE_OWNER') || u.role === 'driver') || users[4] || users[0];
    } else if (role === 'dispatcher') {
      target = users.find(u => (u.role || '').toUpperCase().includes('DISPATCHER')) || users[users.length - 1] || users[0];
    }
    setCurrentUser(target);
    showToast(`Authenticated as ${target.name} (${target.role})`, 'success');
    closeAuthModal();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await api.loginUser({ login: loginInput || '+91-9835012345', password: passwordInput });
      setCurrentUser(res.user);
      showToast(`Welcome back, ${res.user.name}!`, 'success');
      closeAuthModal();
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConsumerRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await api.registerConsumer(consumerForm);
      setCurrentUser(res.user);
      showToast(`Consumer account registered successfully!`, 'success');
      closeAuthModal();
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProviderRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await api.registerVehicleOwner(providerForm);
      setCurrentUser(res.user);
      showToast(`Vehicle owner fleet registered successfully!`, 'success');
      closeAuthModal();
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addVehicleRow = () => {
    setProviderForm({
      ...providerForm,
      vehicles: [
        ...providerForm.vehicles,
        {
          plate_number: '',
          vehicle_model: 'Eicher Pro 6-Wheeler',
          vehicle_type: 'LCV (0.5T - 2.5T)',
          max_payload_kg: 3500,
          max_volume_m3: 14,
          length_m: 4.3,
          width_m: 2.0,
          height_m: 1.9
        }
      ]
    });
  };

  const removeVehicleRow = (index: number) => {
    if (providerForm.vehicles.length <= 1) return;
    const updated = [...providerForm.vehicles];
    updated.splice(index, 1);
    setProviderForm({ ...providerForm, vehicles: updated });
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">
                {mode === 'LOGIN' && t('auth.loginTitle')}
                {mode === 'REGISTER_CONSUMER' && t('auth.consumerRegTitle')}
                {mode === 'REGISTER_PROVIDER' && t('auth.providerRegTitle')}
              </h2>
              <p className="text-xs text-slate-400">
                {mode === 'LOGIN' && t('auth.loginSubtitle')}
                {mode === 'REGISTER_CONSUMER' && t('auth.consumerRegSubtitle')}
                {mode === 'REGISTER_PROVIDER' && t('auth.providerRegSubtitle')}
              </p>
            </div>
          </div>
          <button
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-3 border-b border-slate-800 text-xs font-semibold">
          <button
            onClick={() => { setMode('LOGIN'); setErrorMsg(null); }}
            className={`py-3 text-center transition ${mode === 'LOGIN' ? 'bg-emerald-500/10 text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'}`}
          >
            {t('nav.login')}
          </button>
          <button
            onClick={() => { setMode('REGISTER_CONSUMER'); setErrorMsg(null); }}
            className={`py-3 text-center transition ${mode === 'REGISTER_CONSUMER' ? 'bg-emerald-500/10 text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'}`}
          >
            {t('auth.registerAsConsumer')}
          </button>
          <button
            onClick={() => { setMode('REGISTER_PROVIDER'); setErrorMsg(null); }}
            className={`py-3 text-center transition ${mode === 'REGISTER_PROVIDER' ? 'bg-emerald-500/10 text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'}`}
          >
            {t('auth.registerAsProvider')}
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 flex-1 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick Demo Switcher */}
          <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              {t('auth.quickDemoAccounts')} (Click to test role isolation)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  const u = users.find(x => x.id === 1) || users[0];
                  setCurrentUser(u);
                  showToast(`Logged in as Consumer: ${u.name}`, 'success');
                  closeAuthModal();
                }}
                className="p-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 rounded-lg flex flex-col items-start transition"
              >
                <span className="text-[10px] font-bold text-emerald-400">Consumer #1</span>
                <span className="text-[11px] text-slate-300 truncate w-full">Maa Janaki Agro (Patna)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const u = users.find(x => x.id === 2) || users[0];
                  setCurrentUser(u);
                  showToast(`Logged in as Consumer: ${u.name}`, 'success');
                  closeAuthModal();
                }}
                className="p-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 rounded-lg flex flex-col items-start transition"
              >
                <span className="text-[10px] font-bold text-emerald-400">Consumer #2</span>
                <span className="text-[11px] text-slate-300 truncate w-full">Mithila Handloom</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const u = users.find(x => x.id === 3) || users[0];
                  setCurrentUser(u);
                  showToast(`Logged in as Consumer: ${u.name}`, 'success');
                  closeAuthModal();
                }}
                className="p-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 rounded-lg flex flex-col items-start transition"
              >
                <span className="text-[10px] font-bold text-emerald-400">Consumer #3</span>
                <span className="text-[11px] text-slate-300 truncate w-full">Champaran FMCG</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const u = users.find(x => x.id === 4) || users[0];
                  setCurrentUser(u);
                  showToast(`Logged in as Consumer: ${u.name}`, 'success');
                  closeAuthModal();
                }}
                className="p-2 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 rounded-lg flex flex-col items-start transition"
              >
                <span className="text-[10px] font-bold text-emerald-400">Consumer #4</span>
                <span className="text-[11px] text-slate-300 truncate w-full">Pune Auto Ancillaries</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-800/60">
              <button
                type="button"
                onClick={() => {
                  const u = users.find(x => (x.role || '').includes('VEHICLE_OWNER') || x.id === 5) || users[4];
                  setCurrentUser(u);
                  showToast(`Logged in as Fleet Owner: ${u.name}`, 'success');
                  closeAuthModal();
                }}
                className="p-2 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 rounded-lg flex items-center space-x-2 transition"
              >
                <Truck className="w-3.5 h-3.5 text-cyan-400" />
                <span className="truncate">Fleet Owner (Ramesh Kumar)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const u = users.find(x => (x.role || '').includes('DISPATCHER')) || users[users.length - 1];
                  setCurrentUser(u);
                  showToast(`Logged in as Dispatcher: ${u.name}`, 'success');
                  closeAuthModal();
                }}
                className="p-2 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 rounded-lg flex items-center space-x-2 transition"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                <span className="truncate">National Controller</span>
              </button>
            </div>
          </div>

          {/* LOGIN FORM */}
          {mode === 'LOGIN' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('auth.phoneOrEmail')}
                </label>
                <input
                  type="text"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="+91-9835012345 or consumer.agro@example.com"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('auth.password')}
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="demo123"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 text-sm transition disabled:opacity-50"
              >
                {isSubmitting ? t('common.loading') : t('auth.loginButton')}
              </button>
            </form>
          )}

          {/* CONSUMER REGISTRATION FORM */}
          {mode === 'REGISTER_CONSUMER' && (
            <form onSubmit={handleConsumerRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.fullName')}</label>
                  <input
                    type="text"
                    required
                    value={consumerForm.name}
                    onChange={(e) => setConsumerForm({ ...consumerForm, name: e.target.value })}
                    placeholder="Anil Sharma"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.companyName')}</label>
                  <input
                    type="text"
                    required
                    value={consumerForm.company_name}
                    onChange={(e) => setConsumerForm({ ...consumerForm, company_name: e.target.value })}
                    placeholder="Sharma Agro Mills LLP"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.phone')}</label>
                  <input
                    type="text"
                    required
                    value={consumerForm.phone}
                    onChange={(e) => setConsumerForm({ ...consumerForm, phone: e.target.value })}
                    placeholder="+91-9876543299"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.email')}</label>
                  <input
                    type="email"
                    value={consumerForm.email}
                    onChange={(e) => setConsumerForm({ ...consumerForm, email: e.target.value })}
                    placeholder="anil@sharmaagro.com"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.gstin')}</label>
                  <input
                    type="text"
                    value={consumerForm.gst_number}
                    onChange={(e) => setConsumerForm({ ...consumerForm, gst_number: e.target.value })}
                    placeholder="10AABCS9912K1Z8"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.pickupAddress')}</label>
                  <input
                    type="text"
                    value={consumerForm.default_pickup_address}
                    onChange={(e) => setConsumerForm({ ...consumerForm, default_pickup_address: e.target.value })}
                    placeholder="Plot 12, Industrial Estate, Patna"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 text-sm transition disabled:opacity-50"
              >
                {isSubmitting ? t('common.loading') : t('auth.registerAsConsumer')}
              </button>
            </form>
          )}

          {/* VEHICLE OWNER REGISTRATION FORM */}
          {mode === 'REGISTER_PROVIDER' && (
            <form onSubmit={handleProviderRegisterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.fullName')}</label>
                  <input
                    type="text"
                    required
                    value={providerForm.name}
                    onChange={(e) => setProviderForm({ ...providerForm, name: e.target.value })}
                    placeholder="Ranjit Singh"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.companyName')}</label>
                  <input
                    type="text"
                    value={providerForm.company_name}
                    onChange={(e) => setProviderForm({ ...providerForm, company_name: e.target.value })}
                    placeholder="Singh Highway Express"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.phone')}</label>
                  <input
                    type="text"
                    required
                    value={providerForm.phone}
                    onChange={(e) => setProviderForm({ ...providerForm, phone: e.target.value })}
                    placeholder="+91-9811223344"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">{t('auth.drivingLicense')}</label>
                  <input
                    type="text"
                    required
                    value={providerForm.driving_license_no}
                    onChange={(e) => setProviderForm({ ...providerForm, driving_license_no: e.target.value })}
                    placeholder="BR-012020008419"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Multi-vehicle array */}
              <div className="border border-slate-800 rounded-xl p-3 bg-slate-950/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <Truck className="w-4 h-4" /> {t('auth.fleetDetails')}
                  </span>
                  <button
                    type="button"
                    onClick={addVehicleRow}
                    className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-medium flex items-center gap-1 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> {t('auth.addVehicle')}
                  </button>
                </div>

                {providerForm.vehicles.map((veh, idx) => (
                  <div key={idx} className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-300">Vehicle #{idx + 1}</span>
                      {providerForm.vehicles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVehicleRow(idx)}
                          className="text-rose-400 hover:text-rose-300 text-xs p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Plate: BR-01-XX-1234"
                        value={veh.plate_number}
                        onChange={(e) => {
                          const updated = [...providerForm.vehicles];
                          updated[idx].plate_number = e.target.value;
                          setProviderForm({ ...providerForm, vehicles: updated });
                        }}
                        className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                      />
                      <select
                        value={veh.vehicle_type}
                        onChange={(e) => {
                          const updated = [...providerForm.vehicles];
                          updated[idx].vehicle_type = e.target.value;
                          setProviderForm({ ...providerForm, vehicles: updated });
                        }}
                        className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100"
                      >
                        <option value="MINI_VAN">Mini Van (1.5T / 8.5m³)</option>
                        <option value="LCV (0.5T - 2.5T)">LCV 6-Wheeler (3.5T / 14m³)</option>
                        <option value="MCV (2.5T - 7.5T)">MCV 10-Tonne (10T / 32m³)</option>
                        <option value="HCV (7.5T - 16T)">HCV Multi-Axle (16T / 45m³)</option>
                        <option value="FLATBED">Flatbed Heavy Carrier</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Max kg (e.g. 10000)"
                        value={veh.max_payload_kg}
                        onChange={(e) => {
                          const updated = [...providerForm.vehicles];
                          updated[idx].max_payload_kg = Number(e.target.value);
                          setProviderForm({ ...providerForm, vehicles: updated });
                        }}
                        className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 text-sm transition disabled:opacity-50"
              >
                {isSubmitting ? t('common.loading') : t('auth.registerAsProvider')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
