import React, { useState, useEffect } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Mic, 
  Clock, 
  Tv, 
  ListChecks, 
  MessageSquare, 
  HelpCircle, 
  ChevronRight, 
  ChevronLeft, 
  ChevronDown, 
  Sparkles, 
  ShieldCheck, 
  TrendingUp, 
  Cpu, 
  BookOpen, 
  Laptop
} from 'lucide-react';

interface PitchSection {
  id: string;
  tabLabel: string;
  title: string;
  timeRange: string;
  progressPercent: number;
  screenVisual: {
    type: 'ppt' | 'app' | 'hybrid';
    label: string;
    details: string;
  };
  keyPoints: string[];
  spokenScript: string;
  timeCheckCue: string;
}

const PITCH_SECTIONS: PitchSection[] = [
  {
    id: 'hook',
    tabLabel: '1. Hook & Problem',
    title: 'The Hook & National Logistics Problem',
    timeRange: '0:00 – 1:00 min',
    progressPercent: 16,
    screenVisual: {
      type: 'ppt',
      label: 'Display PPT Slide 1 & Slide 2',
      details: 'Show Title Slide (10s), then Slide 2 with 40% empty backhaul infographic and ₹1.8L Cr deadhead drain.'
    },
    keyPoints: [
      '40% Empty Backhauls: 4 out of 10 commercial trucks return empty on return trips across Indian highways.',
      '₹1.8 Lakh Crore Drain: Massive economic wastage inflating national logistics costs to ~13% of GDP.',
      'MSME Spot-Rate Exploitation: Small businesses pay 30-40% spot freight premiums due to lack of return-trip visibility.',
      'LastMileSaathi Mission: AI-powered freight pooling and dynamic backhaul optimization network.'
    ],
    spokenScript: `"Respected judges, in India's logistics landscape, nearly 40% of commercial vehicles return completely empty on backhaul routes. At the same time, millions of MSMEs struggle with exorbitant spot freight rates because they only have small, partial Less-Than-Truckload (LTL) cargo. This deadhead running drains over ₹1.8 lakh crore annually and inflates our national logistics cost to nearly 13% of GDP. We present LastMileSaathi — an AI-powered freight pooling and backhaul optimization network designed to eliminate empty return trips and give small businesses institutional-grade freight rates."`,
    timeCheckCue: '0:30s: Highlight ₹1.8L Cr drain & MSME struggles | 0:50s: Announce LastMileSaathi.'
  },
  {
    id: 'solution',
    tabLabel: '2. Solution & Architecture',
    title: 'Solution & Mathematical Optimization Architecture',
    timeRange: '1:00 – 2:30 min',
    progressPercent: 38,
    screenVisual: {
      type: 'ppt',
      label: 'Display PPT Slide 2 & Slide 3',
      details: 'Show Solution Architecture Diagram & Google OR-Tools VRPPD-TW Mathematical Pipeline.'
    },
    keyPoints: [
      'Google OR-Tools VRPPD-TW: Vehicle Routing Problem with Pickups, Deliveries, and Time Windows.',
      'Sub-1.5s Solver Latency: Heuristic and Guided Local Search algorithms for instantaneous multi-stop routing.',
      '15% Maximum Detour Limit: Strict mathematical constraint safeguarding primary cargo delivery timelines.',
      'Dynamic Fair-Share Pricing: 25% pooled backhaul discount with itemized GST & road cess transparency.',
      'Automated GST E-Way Bill Part-B: Dynamic vehicle and transshipment hub registration for statutory compliance.'
    ],
    spokenScript: `"Our architecture addresses this via a multi-tenant platform powered by Google OR-Tools. We solve the Vehicle Routing Problem with Pickups, Deliveries, and Time Windows (VRPPD-TW). Unlike naive matching, our algorithm inserts partial consignments along an active truck’s return trajectory under strict mathematical constraints: the detour ratio cannot exceed 15%, truck capacity is strictly honored, and promised SLA time-windows are guaranteed. We separate operations into Direct Express dedicated fleets and Standard Multi-Stop Backhaul pools, backed by an automated GST Part-B e-Way generation engine."`,
    timeCheckCue: '1:30s: Explain 15% detour limit and capacity constraints | 2:15s: Mention GST Part-B automation.'
  },
  {
    id: 'live_demo',
    tabLabel: '3. Live System Demo',
    title: 'Live End-to-End System Demonstration',
    timeRange: '2:30 – 5:00 min',
    progressPercent: 75,
    screenVisual: {
      type: 'app',
      label: 'Switch to Live Web App (http://localhost:5173)',
      details: 'Show interactive Customer Booking, Dispatcher OR-Tools Solver, Driver Dual-OTP e-POD, and 22-Language Vernacular Switch.'
    },
    keyPoints: [
      'Step A - Customer Dashboard: Delhi NCR ➔ Mumbai corridor booking, LCV class, Standard Pool 25% discount, statutory Anti-Contraband KYC.',
      'Step B - Dispatcher Hub: 1-Click OR-Tools solver execution (<2s), Leaflet interactive map polyline, live telemetry modal.',
      'Step C - Driver Dashboard: Turn-by-turn route, stop payout earnings, OTP 1 pickup verification, OTP 2 + e-POD digital signature delivery.',
      'Step D - Vernacular Inclusion: Instant switch across all 22 official Indian languages and Bilingual Subtitle mode.'
    ],
    spokenScript: `"Let us demonstrate our working implementation live. First, on the Customer Dashboard, an MSME shipper selects Delhi NCR to Mumbai, picks an LCV class, and selects Standard Pool. Notice our dynamic pricing engine immediately factors in a 25% backhaul discount along with itemized 5% GST and road cess. After accepting the statutory anti-contraband declaration, the demand is queued.

Switching to the Dispatcher Hub, our OR-Tools engine optimizes the network in under two seconds. The live Leaflet map plots the consolidated route, showing an active HCV absorbing this backhaul cargo. Clicking an order reveals live GPS coordinates, speed, and status progression.

Finally, on the Driver Dashboard, the driver sees exact drop-off payout earnings and turn-by-turn routing. To enforce complete chain of custody and prevent contraband, the driver must verify OTP 1 from the shipper at pickup, and complete the delivery using OTP 2 plus a digital touch-screen e-POD signature. For grassroots inclusion, the entire UI instantly switches across all 22 official Indian languages."`,
    timeCheckCue: '3:15s: Complete booking & run solver on map | 4:15s: Demonstrate OTP & e-POD signature | 4:45s: Show 22 Languages.'
  },
  {
    id: 'impact',
    tabLabel: '4. Feasibility & Impact',
    title: 'Unit Economics, Environmental Impact & Feasibility',
    timeRange: '5:00 – 6:00 min',
    progressPercent: 90,
    screenVisual: {
      type: 'ppt',
      label: 'Display PPT Slide 4 & Slide 5',
      details: 'Show Impact KPI Cards (153.6 km deadhead saved, 25% savings, 104.5 kg CO2 cut) and Zero-Hardware Deployment Roadmap.'
    },
    keyPoints: [
      '153.6 km Deadhead Saved: Average unladen return trip mileage eliminated per corridor trip.',
      '25% Cost Reduction: Direct freight expenditure savings for MSMEs on backhaul pooling.',
      '104.5 kg CO₂ Cut: Carbon emission reduction per consolidated freight run.',
      '120% Driver Revenue Floor: Minimum income uplift ensuring driver willingness for multi-stop drops.',
      'Zero Proprietary Hardware: Works seamlessly on standard Android smartphones and web browsers.'
    ],
    spokenScript: `"Our simulation proves concrete unit economics: a single consolidated corridor run saves over 153 empty kilometers, reduces MSME transport spend by 25%, cuts 104 kilograms of carbon dioxide emissions, and guarantees a 120% revenue floor for truck operators to incentivize multi-stop pickups. Because our platform is lightweight and requires no proprietary hardware, it is ready for deployment across national freight clusters."`,
    timeCheckCue: '5:30s: Detail CO2 reduction and driver 120% revenue floor | 5:50s: Highlight zero hardware requirement.'
  },
  {
    id: 'references',
    tabLabel: '5. Policy & References',
    title: 'Policy Alignment & Statutory Citations',
    timeRange: 'Reference Slide',
    progressPercent: 95,
    screenVisual: {
      type: 'ppt',
      label: 'Display PPT Reference Slide (Slide 6)',
      details: 'Show National Logistics Policy (NLP), PM GatiShakti, GST E-Way Bill Rule 138, and Google OR-Tools citations.'
    },
    keyPoints: [
      'National Logistics Policy (NLP 2022): Target to reduce logistics cost to <8% of GDP by 2030.',
      'PM GatiShakti: Synchronized multi-modal logistics corridor efficiency.',
      'GST E-Way Bill Rule 138: Dynamic Part-B vehicle and transshipment assignment compliance.',
      'Operations Research Citations: Desaulniers et al. (VRPPD) and Google OR-Tools Guided Local Search.'
    ],
    spokenScript: `"Our design strictly aligns with the National Logistics Policy and PM GatiShakti multi-modal objectives. By standardizing GST e-Way Part-B transshipment automation and adhering to operations research literature on time-constrained VRPPD, LastMileSaathi transforms fragmented transport unorganized sectors into structured, accountable backhaul corridors."`,
    timeCheckCue: 'Use if judges ask about regulatory compliance or government policy alignment.'
  },
  {
    id: 'qa_defense',
    tabLabel: '6. Judge Q&A Defense',
    title: 'High-Probability Judge Q&A Defense Master Guide',
    timeRange: '6:00+ min (Post-Pitch Defense)',
    progressPercent: 100,
    screenVisual: {
      type: 'hybrid',
      label: 'Keep Live Web App Open',
      details: 'Demonstrate live map routes, telemetry modal, or pricing calculations dynamically while answering judge inquiries.'
    },
    keyPoints: [
      'Driver Delays: 15% maximum detour ratio and VRP time-window penalty functions reject infringing orders.',
      'Contraband / Security: GSTIN verification, legal declarations, and Dual-OTP handshake protocol.',
      'Pan-India Scaling: KD-Tree spatial clustering solving 500+ nodes in under 1.8s without GPU requirements.',
      'Driver Incentives: 120% guaranteed revenue floor turns ₹0 deadheads into profitable return trips.',
      'GST Rule 138: Automated multi-client Part-B consolidated E-Way bill batching.'
    ],
    spokenScript: `"Respected judges, we have engineered LastMileSaathi specifically to solve real-world highway constraints — from algorithmic detour limits and Dual-OTP chain of custody to full GST Part-B compliance and 22-language grassroots inclusion."`,
    timeCheckCue: 'Select any question card below for instant model answers and technical deep-dives.'
  }
];

interface QAItem {
  question: string;
  shortAnswer: string;
  deepDive: string;
}

const QA_DEFENSE_ITEMS: QAItem[] = [
  {
    question: 'Q1: How do you handle driver delays during multi-customer drops?',
    shortAnswer: 'We enforce an automated 15% maximum detour ratio and VRP time-window penalty functions. If a pickup risks violating an express shipment\'s SLA, the engine rejects the insertion and routes to dedicated express fleet.',
    deepDive: 'Our Google OR-Tools solver penalizes route duration expansions that exceed hard time-windows. Real-time GPS telematics recalculates dynamic ETA. If traffic or dwell time exceeds 15 minutes, automated dispatch re-assigns downstream legs.'
  },
  {
    question: 'Q2: How do you prevent illegal or contraband cargo during shared pooling?',
    shortAnswer: 'Mandatory GSTIN/Aadhaar identity binding, digital legal declarations, and our Dual-OTP handshake protocol (OTP 1 at pickup, OTP 2 at drop) ensure physical chain-of-custody verification.',
    deepDive: 'Shippers must sign an anti-contraband statutory declaration under the Carriage by Road Act, 2007. Pickup OTP 1 ensures only authorized shippers transfer goods to the driver. Drop OTP 2 combined with an electronic Proof of Delivery (e-POD) digital signature locks the legal chain-of-custody timestamp.'
  },
  {
    question: 'Q3: How does this scale beyond local corridors to Pan-India?',
    shortAnswer: 'Our backend uses KD-Tree spatial indexing with greedy heuristic fallbacks, solving 500+ nodes in under 1.8 seconds on standard cloud instances without GPU overhead.',
    deepDive: 'Corridor-based spatial clustering partitions national demand into manageable geographical convex hulls. The solver processes independent corridor sub-graphs concurrently, maintaining sub-second API response times without expensive infrastructure.'
  },
  {
    question: 'Q4: Why would a truck driver agree to make multiple stops instead of a direct trip?',
    shortAnswer: 'We guarantee a 120% minimum revenue floor above standard one-way freight rates. Instead of returning empty earning ₹0 on fuel-costly deadhead miles, the driver earns substantial incremental profit on already amortized return trips.',
    deepDive: 'Standard spot rates pay nothing for return deadheads. Our platform calculates pooled driver earnings that consistently yield 20% to 35% higher net margins per round trip after factoring in slight detour fuel costs.'
  },
  {
    question: 'Q5: How does the system handle GST and e-Way Bill compliance for consolidated multi-client cargo?',
    shortAnswer: 'Under Rule 138 of CGST, whenever multi-client LTL consignments are consolidated into a single truck, Part-B of the E-Way Bill must be updated with the vehicle registration. LastMileSaathi automates consolidated E-Way Bill batching directly via NIC API standards.',
    deepDive: 'Each pooled consignment retains its individual Part-A commodity invoice, while our backend aggregates and assigns the transshipment vehicle registration number in real-time, eliminating physical RTO checkpoint penalties.'
  }
];

interface PitchAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PitchAssistantModal: React.FC<PitchAssistantModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<string>('hook');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedQa, setExpandedQa] = useState<number | null>(null);

  const activeSection = PITCH_SECTIONS.find(s => s.id === activeTab) || PITCH_SECTIONS[0];
  const activeIndex = PITCH_SECTIONS.findIndex(s => s.id === activeTab);

  // Keyboard shortcut: Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId(null);
    }, 2200);
  };

  const handleNext = () => {
    if (activeIndex < PITCH_SECTIONS.length - 1) {
      setActiveTab(PITCH_SECTIONS[activeIndex + 1].id);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveTab(PITCH_SECTIONS[activeIndex - 1].id);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-5xl bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  SIH Pitch & Demo Presentation Assistant
                </h2>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Live Pitch Mode
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Word-for-word scripts, screen visual cues, timing targets & judge Q&A defense
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="hidden sm:inline-block text-[11px] text-slate-400 bg-slate-800/80 px-2 py-1 rounded-md border border-slate-700">
              Shortcut: <kbd className="text-emerald-400 font-mono">Shift + P</kbd>
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center overflow-x-auto px-4 py-2 bg-slate-950/40 border-b border-slate-800/80 gap-1.5 scrollbar-thin">
          {PITCH_SECTIONS.map((section, idx) => {
            const isActive = section.id === activeTab;
            return (
              <button
                key={section.id}
                onClick={() => setActiveTab(section.id)}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  {idx + 1}
                </span>
                <span>{section.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Pitch Timeline Progress Bar */}
        <div className="w-full bg-slate-800/50 h-1.5 relative overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 transition-all duration-300"
            style={{ width: `${activeSection.progressPercent}%` }}
          />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Section Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-800/50 border border-slate-700/60 rounded-xl p-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Phase {activeIndex + 1} of {PITCH_SECTIONS.length}
                </span>
                <h3 className="text-base font-bold text-white">{activeSection.title}</h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">{activeSection.timeCheckCue}</p>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <div className="flex items-center space-x-1.5 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-700/80 text-xs font-semibold text-amber-300">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>{activeSection.timeRange}</span>
              </div>
            </div>
          </div>

          {/* Grid Layout: Visual Cue & Key Points vs Spoken Script */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Visual & Key Points (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              {/* Visual On-Screen Guide */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <div className="flex items-center space-x-1.5 text-cyan-400">
                    {activeSection.screenVisual.type === 'app' ? (
                      <Laptop className="w-4 h-4" />
                    ) : (
                      <Tv className="w-4 h-4" />
                    )}
                    <span>What to Show on Screen</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
                    {activeSection.screenVisual.type.toUpperCase()}
                  </span>
                </div>
                <div className="text-xs font-bold text-white bg-slate-900 px-3 py-2 rounded-lg border border-slate-800">
                  {activeSection.screenVisual.label}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {activeSection.screenVisual.details}
                </p>
              </div>

              {/* Key Talking Points */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-400">
                  <ListChecks className="w-4 h-4" />
                  <span>Key Points & Constraints</span>
                </div>
                <ul className="space-y-2 text-xs text-slate-300">
                  {activeSection.keyPoints.map((pt, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <span className="text-emerald-400 font-bold mt-0.5">•</span>
                      <span className="leading-snug">{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Column: Word-for-Word Script (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="bg-gradient-to-b from-slate-950/90 to-slate-900/90 border border-emerald-500/30 rounded-xl p-4.5 sm:p-5 flex flex-col justify-between shadow-lg shadow-emerald-950/20">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400">
                      <MessageSquare className="w-4 h-4" />
                      <span>Exact Word-for-Word Spoken Script</span>
                    </div>

                    {/* 1-Click Copy Speech Button */}
                    <button
                      onClick={() => copyToClipboard(activeSection.spokenScript.replace(/^"|"$/g, ''), activeSection.id)}
                      className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                        copiedId === activeSection.id
                          ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
                          : 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600 hover:text-white'
                      }`}
                      title="Copy speech to clipboard"
                    >
                      {copiedId === activeSection.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied! ✓</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Speech</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Script Text Box */}
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-xs sm:text-sm text-slate-100 leading-relaxed font-sans select-all">
                    {activeSection.spokenScript}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Speak at ~130–140 words per minute</span>
                  <span className="text-emerald-400/80 font-medium">SIH 2024–2026 Presentation Ready</span>
                </div>
              </div>

              {/* Special Section 6 Accordion: Judge Q&A Defense */}
              {activeSection.id === 'qa_defense' && (
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5 text-xs font-bold text-cyan-400">
                      <HelpCircle className="w-4 h-4" />
                      <span>Master Judge Q&A Defense Cards</span>
                    </div>
                    <span className="text-[10px] text-slate-400">Click to expand deep-dive</span>
                  </div>

                  <div className="space-y-2">
                    {QA_DEFENSE_ITEMS.map((item, idx) => {
                      const isExpanded = expandedQa === idx;
                      return (
                        <div 
                          key={idx}
                          className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/60"
                        >
                          <button
                            onClick={() => setExpandedQa(isExpanded ? null : idx)}
                            className="w-full text-left p-3 flex items-center justify-between text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800/40 transition"
                          >
                            <span className="font-bold text-cyan-300">{item.question}</span>
                            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180 text-cyan-400' : ''}`} />
                          </button>

                          {isExpanded && (
                            <div className="p-3 bg-slate-950 border-t border-slate-800 text-xs space-y-2.5">
                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
                                  Crisp 15-Second Answer:
                                </div>
                                <p className="text-slate-200 italic bg-slate-900/80 p-2.5 rounded border border-slate-800">
                                  "{item.shortAnswer}"
                                </p>
                              </div>

                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                  Technical Deep-Dive:
                                </div>
                                <p className="text-slate-400 leading-relaxed">
                                  {item.deepDive}
                                </p>
                              </div>

                              <button
                                onClick={() => copyToClipboard(item.shortAnswer, `qa-${idx}`)}
                                className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 mt-1"
                              >
                                {copiedId === `qa-${idx}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                {copiedId === `qa-${idx}` ? 'Copied Q&A answer!' : 'Copy Answer'}
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer: Prev/Next & Quick Navigation */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <button
            onClick={handlePrev}
            disabled={activeIndex === 0}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Section</span>
          </button>

          <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-400">
            <span>Section {activeIndex + 1} of {PITCH_SECTIONS.length}</span>
            <span>•</span>
            <span className="text-slate-300 font-medium">{activeSection.tabLabel}</span>
          </div>

          <button
            onClick={handleNext}
            disabled={activeIndex === PITCH_SECTIONS.length - 1}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-30 disabled:pointer-events-none transition shadow-sm shadow-emerald-950/50"
          >
            <span>Next Section</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
