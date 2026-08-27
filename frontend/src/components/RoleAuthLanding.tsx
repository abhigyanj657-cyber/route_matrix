import React, { useState } from 'react';
import { useSaathiStore } from '../store/useSaathiStore';
import { useLanguageStore, SUPPORTED_LANGUAGES } from '../store/languageStore';
import * as api from '../api';
import {
  Package,
  Truck,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Globe,
  ChevronDown,
  Building2,
  UserCheck,
  Sparkles,
  Lock,
  Zap
} from 'lucide-react';

export const RoleAuthLanding: React.FC = () => {
  const { users, setCurrentUser, showToast } = useSaathiStore();
  const { currentLanguage, setLanguage, t } = useLanguageStore();

  const [activeTab, setActiveTab] = useState<'SELECT' | 'LOGIN' | 'REGISTER_SHIPPER' | 'REGISTER_FLEET'>('SELECT');
  const [selectedRoleContext, setSelectedRoleContext] = useState<'CONSUMER' | 'VEHICLE_OWNER' | 'DISPATCHER'>('CONSUMER');

  const [loginInput, setLoginInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('demo123');

  // Shipper Form State
  const [shipperForm, setShipperForm] = useState({
    name: '',
    phone: '',
    email: '',
    company_name: '',
    gst_number: '',
    default_pickup_address: '',
    password: 'demo123'
  });

  // Fleet Form State
  const [fleetForm, setFleetForm] = useState({
    name: '',
    phone: '',
    email: '',
    company_name: '',
    driving_license_no: '',
    plate_number: '',
    vehicle_type: 'MCV (2.5T - 7.5T)',
    vehicle_model: 'Tata Prima 10-Tonne MCV',
    password: 'demo123'
  });


  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  // Quick Demo Login Helper
  const handleQuickDemo = (role: 'consumer' | 'provider' | 'dispatcher') => {
    let target = users[0];
    if (role === 'consumer') {
      target = users.find(u => (u.role || '').toUpperCase().includes('CONSUMER') || u.role === 'shipper') || users[0];
    } else if (role === 'provider') {
      target = users.find(u => (u.role || '').toUpperCase().includes('VEHICLE_OWNER') || u.role === 'driver') || users[4] || users[0];
    } else if (role === 'dispatcher') {
      target = users.find(u => (u.role || '').toUpperCase().includes('DISPATCHER')) || users[users.length - 1] || users[0];
    }
    setCurrentUser(target);
    showToast(`Logged in as ${target.name} (${target.company_name || target.role})`, 'success');
  };

  // Submit Login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await api.loginUser({
        login: loginInput || (selectedRoleContext === 'CONSUMER' ? '+91-9835012345' : selectedRoleContext === 'VEHICLE_OWNER' ? '+91-9123456780' : '+91-9988776655'),
        password: passwordInput
      });
      setCurrentUser(res.user);
      showToast(`Welcome back, ${res.user.name}!`, 'success');
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please check credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Shipper Register
  const handleShipperRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await api.registerConsumer(shipperForm);
      setCurrentUser(res.user);
      showToast(`MSME Shipper Account Created Successfully!`, 'success');
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Fleet Register
  const handleFleetRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const payload = {
        name: fleetForm.name,
        phone: fleetForm.phone,
        email: fleetForm.email,
        company_name: fleetForm.company_name,
        driving_license_no: fleetForm.driving_license_no || 'BR-012024009911',
        password: fleetForm.password,
        vehicles: [
          {
            plate_number: fleetForm.plate_number || 'BR-01-GB-9988',
            vehicle_model: fleetForm.vehicle_model,
            vehicle_type: fleetForm.vehicle_type,
            max_payload_kg: 10000,
            max_volume_m3: 32,
            length_m: 6.5,
            width_m: 2.4,
            height_m: 2.2
          }
        ]
      };
      const res = await api.registerVehicleOwner(payload);
      setCurrentUser(res.user);
      showToast(`Fleet Operator Account Registered Successfully!`, 'success');
    } catch (err: any) {
      setErrorMsg(err.message || 'Fleet registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };



  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-slate-900">
      {/* Landing Top Header */}
      <header className="sticky top-0 z-[100] border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Truck className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-base text-white tracking-tight">LastMileSaathi</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  v3.0 ENTERPRISE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">AI Freight Consolidation & Logistics Platform</p>
            </div>
          </div>

          {/* Right Language Selector */}
          <div className="relative">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-slate-200 flex items-center space-x-1.5 transition"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span className="uppercase">{currentLanguage}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-44 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden py-1 z-50 animate-in fade-in zoom-in-95">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs font-medium flex items-center justify-between transition ${currentLanguage === lang.code ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                  >
                    <span>{lang.name}</span>
                    <span className="text-[11px] text-slate-500">{lang.nativeName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Landing Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col justify-center">
        {/* Hero Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Multi-Vehicle CVRP & Real-Time Telemetry OS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Welcome to <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">LastMileSaathi</span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto">
            Select your role below to Register, Login, or enter your dedicated dashboard.
          </p>
        </div>

        {/* Error Alert if any */}
        {errorMsg && (
          <div className="max-w-2xl mx-auto w-full mb-6 p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-xs text-rose-300 flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* ROLE SELECTION CARDS GRID */}
        {activeTab === 'SELECT' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto w-full">
            {/* CARD 1: MSME SHIPPER */}
            <div className="bg-slate-900/90 border border-emerald-500/30 rounded-3xl p-6 flex flex-col justify-between hover:border-emerald-400/60 transition shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition"></div>
              
              <div className="space-y-4 relative">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Package className="w-6 h-6" />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    MSME Shipper
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">Cargo Owner</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Book pooled LTL/FTL cargo shipments, calculate 3D volumetric pricing, and track live deliveries.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Instant Volumetric LTL Pricing Engine</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Real-Time GPS Tracking & Handshake OTP</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Up to 35% Route Pooling Cost Savings</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 pt-6 mt-6 border-t border-slate-800/80 relative">
                <button
                  onClick={() => handleQuickDemo('consumer')}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-2xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/20 transition"
                >
                  <Zap className="w-4 h-4" />
                  <span>Enter as MSME Shipper (Demo)</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { setSelectedRoleContext('CONSUMER'); setActiveTab('LOGIN'); setErrorMsg(null); }}
                    className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs text-center transition"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => { setSelectedRoleContext('CONSUMER'); setActiveTab('REGISTER_SHIPPER'); setErrorMsg(null); }}
                    className="py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold rounded-xl text-xs text-center transition"
                  >
                    Register
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 2: FLEET OPERATOR */}
            <div className="bg-slate-900/90 border border-cyan-500/30 rounded-3xl p-6 flex flex-col justify-between hover:border-cyan-400/60 transition shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition"></div>

              <div className="space-y-4 relative">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                  <Truck className="w-6 h-6" />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    Fleet Operator
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-medium">Transporter</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Manage multi-truck fleets, publish empty return journeys, and dispatch drivers across logistics corridors.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>Return Journey Backhaul Optimization</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>Driver Roster & Telemetry Monitoring</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>Instant Digital e-POD Payouts</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 pt-6 mt-6 border-t border-slate-800/80 relative">
                <button
                  onClick={() => handleQuickDemo('provider')}
                  className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-2xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-cyan-500/20 transition"
                >
                  <Zap className="w-4 h-4" />
                  <span>Enter as Fleet Operator (Demo)</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { setSelectedRoleContext('VEHICLE_OWNER'); setActiveTab('LOGIN'); setErrorMsg(null); }}
                    className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs text-center transition"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => { setSelectedRoleContext('VEHICLE_OWNER'); setActiveTab('REGISTER_FLEET'); setErrorMsg(null); }}
                    className="py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-semibold rounded-xl text-xs text-center transition"
                  >
                    Register
                  </button>
                </div>
              </div>
            </div>

            {/* CARD 3: ADMIN / DISPATCHER */}
            <div className="bg-slate-900/90 border border-amber-500/30 rounded-3xl p-6 flex flex-col justify-between hover:border-amber-400/60 transition shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition"></div>

              <div className="space-y-4 relative">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <ShieldCheck className="w-6 h-6" />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    Admin / Dispatcher
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-medium">Control Tower</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    National logistics control tower, multi-vehicle OR-Tools CVRP solver, and customer support desk.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Global Multi-Vehicle CVRP Optimizer</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Live GPS Corridor Surveillance</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Dispute Resolution & Support Desk</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2.5 pt-6 mt-6 border-t border-slate-800/80 relative">
                <button
                  onClick={() => handleQuickDemo('dispatcher')}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold rounded-2xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-amber-500/20 transition"
                >
                  <Zap className="w-4 h-4" />
                  <span>Enter as Admin Controller (Demo)</span>
                </button>

                <button
                  onClick={() => { setSelectedRoleContext('DISPATCHER'); setActiveTab('LOGIN'); setErrorMsg(null); }}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs text-center transition"
                >
                  Admin Login
                </button>

              </div>
            </div>
          </div>
        )}

        {/* INLINE AUTH FORM BOX FOR LOGIN / REGISTER */}
        {activeTab !== 'SELECT' && (
          <div className="max-w-xl mx-auto w-full bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            {/* Header / Back */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  {selectedRoleContext === 'CONSUMER' ? 'MSME Shipper' : selectedRoleContext === 'VEHICLE_OWNER' ? 'Fleet Operator' : 'Admin Controller'}
                </span>
                <h2 className="text-xl font-bold text-white">
                  {activeTab === 'LOGIN' && 'Sign In to Your Account'}
                  {activeTab === 'REGISTER_SHIPPER' && 'Register MSME Shipper'}
                  {activeTab === 'REGISTER_FLEET' && 'Register Fleet Operator'}
                </h2>
              </div>

              <button
                onClick={() => { setActiveTab('SELECT'); setErrorMsg(null); }}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition"
              >
                ← Back to Roles
              </button>
            </div>

            {/* LOGIN FORM */}
            {activeTab === 'LOGIN' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Mobile Number or Email
                  </label>
                  <input
                    type="text"
                    required
                    value={loginInput}
                    onChange={(e) => setLoginInput(e.target.value)}
                    placeholder={
                      selectedRoleContext === 'CONSUMER' ? '+91-9835012345 or consumer.agro@example.com' :
                      selectedRoleContext === 'VEHICLE_OWNER' ? '+91-9123456780 or provider.ramesh@example.com' :
                      '+91-9988776655 or dispatcher@lastmilesaathi.in'
                    }
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="demo123"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Default demo password: <code className="text-slate-300">demo123</code></p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 text-sm transition disabled:opacity-50"
                >
                  {isSubmitting ? 'Authenticating...' : 'Sign In & Enter Dashboard'}
                </button>
              </form>
            )}

            {/* REGISTER SHIPPER FORM */}
            {activeTab === 'REGISTER_SHIPPER' && (
              <form onSubmit={handleShipperRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={shipperForm.name}
                      onChange={(e) => setShipperForm({ ...shipperForm, name: e.target.value })}
                      placeholder="Anil Sharma"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Company / Enterprise Name</label>
                    <input
                      type="text"
                      required
                      value={shipperForm.company_name}
                      onChange={(e) => setShipperForm({ ...shipperForm, company_name: e.target.value })}
                      placeholder="Sharma Agro Mills"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile Number</label>
                    <input
                      type="text"
                      required
                      value={shipperForm.phone}
                      onChange={(e) => setShipperForm({ ...shipperForm, phone: e.target.value })}
                      placeholder="+91-9876543299"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={shipperForm.email}
                      onChange={(e) => setShipperForm({ ...shipperForm, email: e.target.value })}
                      placeholder="anil@sharmaagro.com"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">GSTIN Number (Optional)</label>
                    <input
                      type="text"
                      value={shipperForm.gst_number}
                      onChange={(e) => setShipperForm({ ...shipperForm, gst_number: e.target.value })}
                      placeholder="10AABCS9912K1Z8"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Default Pickup City / Address</label>
                    <input
                      type="text"
                      value={shipperForm.default_pickup_address}
                      onChange={(e) => setShipperForm({ ...shipperForm, default_pickup_address: e.target.value })}
                      placeholder="Patna Industrial Hub"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20 text-sm transition disabled:opacity-50"
                >
                  {isSubmitting ? 'Registering Shipper...' : 'Create MSME Account & Open Dashboard'}
                </button>
              </form>
            )}

            {/* REGISTER FLEET OPERATOR FORM */}
            {activeTab === 'REGISTER_FLEET' && (
              <form onSubmit={handleFleetRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fleetForm.name}
                      onChange={(e) => setFleetForm({ ...fleetForm, name: e.target.value })}
                      placeholder="Ranjit Singh"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Fleet / Transport Company</label>
                    <input
                      type="text"
                      required
                      value={fleetForm.company_name}
                      onChange={(e) => setFleetForm({ ...fleetForm, company_name: e.target.value })}
                      placeholder="Singh Highway Express"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Mobile Number</label>
                    <input
                      type="text"
                      required
                      value={fleetForm.phone}
                      onChange={(e) => setFleetForm({ ...fleetForm, phone: e.target.value })}
                      placeholder="+91-9811223344"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Driving License No.</label>
                    <input
                      type="text"
                      required
                      value={fleetForm.driving_license_no}
                      onChange={(e) => setFleetForm({ ...fleetForm, driving_license_no: e.target.value })}
                      placeholder="BR-012020008419"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" /> Initial Truck Registration
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Plate Number (BR-01-GB-1234)"
                      value={fleetForm.plate_number}
                      onChange={(e) => setFleetForm({ ...fleetForm, plate_number: e.target.value })}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Vehicle Model (e.g. Tata Prima 10T)"
                      value={fleetForm.vehicle_model}
                      onChange={(e) => setFleetForm({ ...fleetForm, vehicle_model: e.target.value })}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-cyan-500/20 text-sm transition disabled:opacity-50"
                >
                  {isSubmitting ? 'Registering Fleet...' : 'Register Fleet & Open Transporter Hub'}
                </button>
              </form>
            )}


          </div>
        )}
      </main>

      {/* Landing Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-300">LastMileSaathi Enterprise</span>
            <span>• Bihar & Eastern India Logistics Grid</span>
          </div>
          <div>Powered by Google OR-Tools & OSRM Engine</div>
        </div>
      </footer>
    </div>
  );
};
