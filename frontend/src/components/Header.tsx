import React, { useState } from 'react';
import { useSaathiStore } from '../store/useSaathiStore';
import { useLanguageStore, SUPPORTED_LANGUAGES } from '../store/languageStore';
import {
  Truck,
  Globe,
  RotateCw,
  User,
  ShieldCheck,
  Package,
  MessageSquare,
  ChevronDown,
  Lock,
  Building2
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activeRole,
    setActiveRole,
    currentUser,
    openAuthModal,
    openSupportModal,
    resetScenario,
    isLoading
  } = useSaathiStore();

  const { currentLanguage, setLanguage, t } = useLanguageStore();
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const uRole = (currentUser?.role || '').toUpperCase();
  const isConsumer = uRole.includes('CONSUMER') || uRole === 'SHIPPER';
  const isProvider = uRole.includes('VEHICLE_OWNER') || uRole === 'DRIVER';
  const isDispatcher = uRole.includes('DISPATCHER');

  return (
    <header className="sticky top-0 z-[100] border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo & Tagline */}
        <div className="flex items-center space-x-3 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Truck className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center space-x-2">
              <span className="font-black text-base text-white tracking-tight">LastMileSaathi</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                v3.0 ENTERPRISE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate max-w-xs">{t('common.appTagline')}</p>
          </div>
        </div>

        {/* Role Navigation Switcher with Role Guard Badges */}
        <div className="flex items-center bg-slate-900/90 p-1 rounded-2xl border border-slate-800 shadow-inner space-x-1">
          {/* Consumer Tab */}
          <button
            onClick={() => setActiveRole('consumer')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${activeRole === 'consumer' ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 shadow-md' : isProvider ? 'text-slate-500 hover:text-slate-400 cursor-not-allowed opacity-60' : 'text-slate-400 hover:text-slate-200'}`}
            title={isProvider ? 'Locked: You are logged in as a Fleet Owner' : 'Consumer Portal'}
          >
            <Package className="w-3.5 h-3.5" />
            <span>{t('nav.consumer')}</span>
            {isProvider && <Lock className="w-3 h-3 text-slate-500 ml-0.5" />}
          </button>

          {/* Provider Tab */}
          <button
            onClick={() => setActiveRole('provider')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${activeRole === 'provider' ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md' : isConsumer ? 'text-slate-500 hover:text-slate-400 cursor-not-allowed opacity-60' : 'text-slate-400 hover:text-slate-200'}`}
            title={isConsumer ? 'Locked: You are logged in as a Consumer' : 'Fleet & Driver Hub'}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>{t('nav.provider')}</span>
            {isConsumer && <Lock className="w-3 h-3 text-slate-500 ml-0.5" />}
          </button>

          {/* Dispatcher Tab */}
          <button
            onClick={() => setActiveRole('dispatcher')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${activeRole === 'dispatcher' ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 shadow-md' : (isConsumer || isProvider) ? 'text-slate-500 hover:text-slate-400 cursor-not-allowed opacity-60' : 'text-slate-400 hover:text-slate-200'}`}
            title={(isConsumer || isProvider) ? 'Locked: Requires Dispatcher privileges' : 'National Dispatch Console'}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t('nav.dispatcher')}</span>
            {(isConsumer || isProvider) && <Lock className="w-3 h-3 text-slate-500 ml-0.5" />}
          </button>
        </div>

        {/* Right Tools: Support, Language, User, Reset */}
        <div className="flex items-center space-x-2.5 shrink-0">
          {/* Support Ticket Desk */}
          <button
            onClick={() => openSupportModal()}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-300 hover:text-cyan-400 transition relative"
            title={t('nav.support')}
          >
            <MessageSquare className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-2 ring-slate-950"></span>
          </button>

          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="px-2.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-slate-200 flex items-center space-x-1.5 transition"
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

          {/* User Account / Role Switcher Button */}
          <button
            onClick={openAuthModal}
            className={`px-3 py-2 border rounded-xl text-xs font-bold flex items-center space-x-2 transition ${isConsumer ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20' : isProvider ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20' : 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'}`}
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${isConsumer ? 'bg-emerald-500 text-slate-950' : isProvider ? 'bg-cyan-500 text-slate-950' : 'bg-amber-500 text-slate-950'}`}>
              {currentUser?.name ? currentUser.name.charAt(0) : 'U'}
            </div>
            <div className="hidden lg:flex flex-col items-start text-left leading-tight">
              <span className="max-w-[120px] truncate font-bold text-slate-100">{currentUser?.name || t('nav.login')}</span>
              <span className="text-[9px] font-mono opacity-80">{currentUser?.role || 'Guest'}</span>
            </div>
          </button>

          {/* Reseed DB Button */}
          <button
            onClick={resetScenario}
            disabled={isLoading}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400 hover:text-slate-200 transition"
            title="Reset Pan-India Demo Data"
          >
            <RotateCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  );
};
