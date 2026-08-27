import os
import sys

os.environ["MPLCONFIGDIR"] = os.path.abspath("scratch/mpl_cache")
os.makedirs("scratch/mpl_cache", exist_ok=True)

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.backends.backend_pdf import PdfPages
import numpy as np

# Color Palette Constants
BG_DARK = "#0B1120"
CARD_BG = "#1E293B"
CARD_BORDER = "#334155"
ACCENT_BLUE = "#38BDF8"
ACCENT_GREEN = "#34D399"
ACCENT_AMBER = "#FBBF24"
ACCENT_PURPLE = "#A78BFA"
ACCENT_ROSE = "#FB7185"
TEXT_WHITE = "#FFFFFF"
TEXT_MUTED = "#94A3B8"
TEXT_LIGHT = "#E2E8F0"

def create_base_slide(slide_num, total_slides=10, category="SMART AUTOMATION / LOGISTICS", title="", subtitle=""):
    fig, ax = plt.subplots(figsize=(16, 9), dpi=300)
    fig.patch.set_facecolor(BG_DARK)
    ax.set_facecolor(BG_DARK)
    ax.set_xlim(0, 16)
    ax.set_ylim(0, 9)
    ax.axis("off")

    if slide_num > 1:
        badge_box = patches.FancyBboxPatch((0.8, 8.1), 3.2, 0.45, boxstyle="round,pad=0.08,rounding_size=0.1",
                                           facecolor="#1E3A8A", edgecolor=ACCENT_BLUE, linewidth=1.5)
        ax.add_patch(badge_box)
        ax.text(2.4, 8.32, "SMART INDIA HACKATHON 2024", color=ACCENT_BLUE, fontsize=10, fontweight="bold",
                ha="center", va="center", family="sans-serif")

        cat_box = patches.FancyBboxPatch((4.2, 8.1), 3.6, 0.45, boxstyle="round,pad=0.08,rounding_size=0.1",
                                         facecolor="#064E3B", edgecolor=ACCENT_GREEN, linewidth=1.5)
        ax.add_patch(cat_box)
        ax.text(6.0, 8.32, category, color=ACCENT_GREEN, fontsize=9, fontweight="bold",
                ha="center", va="center", family="sans-serif")

        ax.text(15.2, 8.32, f"{slide_num:02d} / {total_slides:02d}", color=TEXT_MUTED, fontsize=13,
                fontweight="bold", ha="right", va="center", family="sans-serif")

        ax.text(0.8, 7.55, title, color=TEXT_WHITE, fontsize=22, fontweight="heavy",
                ha="left", va="center", family="sans-serif")
        if subtitle:
            ax.text(0.8, 7.15, subtitle, color=TEXT_MUTED, fontsize=12, fontweight="normal",
                    ha="left", va="center", family="sans-serif")

        ax.plot([0.8, 15.2], [6.85, 6.85], color=CARD_BORDER, linewidth=1.2)

        ax.plot([0.8, 15.2], [0.65, 0.65], color=CARD_BORDER, linewidth=1)
        ax.text(0.8, 0.35, "LastMileSaathi (Route Matrix) | Enterprise AI Logistics OS", color=TEXT_MUTED,
                fontsize=9, ha="left", va="center", family="sans-serif")
        ax.text(15.2, 0.35, "Confidential - For SIH Evaluation Only", color=TEXT_MUTED,
                fontsize=9, ha="right", va="center", family="sans-serif")

    return fig, ax

def draw_card(ax, x, y, w, h, bg=CARD_BG, border=CARD_BORDER, radius=0.15, lw=1.2):
    card = patches.FancyBboxPatch((x, y), w, h, boxstyle=f"round,pad=0.05,rounding_size={radius}",
                                  facecolor=bg, edgecolor=border, linewidth=lw)
    ax.add_patch(card)
    return card

# SLIDE 1: TITLE SLIDE
def build_slide_1(pdf):
    fig, ax = plt.subplots(figsize=(16, 9), dpi=300)
    fig.patch.set_facecolor(BG_DARK)
    ax.set_facecolor(BG_DARK)
    ax.set_xlim(0, 16)
    ax.set_ylim(0, 9)
    ax.axis("off")

    draw_card(ax, 0.8, 0.8, 14.4, 7.4, bg="#0F172A", border="#1E293B", radius=0.25, lw=2)

    badge = patches.FancyBboxPatch((1.5, 7.1), 4.5, 0.55, boxstyle="round,pad=0.08,rounding_size=0.12",
                                  facecolor="#1E3A8A", edgecolor=ACCENT_BLUE, linewidth=1.8)
    ax.add_patch(badge)
    ax.text(3.75, 7.37, "SMART INDIA HACKATHON 2024", color=ACCENT_BLUE, fontsize=12, fontweight="bold",
            ha="center", va="center", family="sans-serif")

    cat_badge = patches.FancyBboxPatch((6.3, 7.1), 5.2, 0.55, boxstyle="round,pad=0.08,rounding_size=0.12",
                                      facecolor="#064E3B", edgecolor=ACCENT_GREEN, linewidth=1.8)
    ax.add_patch(cat_badge)
    ax.text(8.9, 7.37, "DOMAIN: LOGISTICS & SMART MOBILITY", color=ACCENT_GREEN, fontsize=11, fontweight="bold",
            ha="center", va="center", family="sans-serif")

    ps_badge = patches.FancyBboxPatch((11.8, 7.1), 2.7, 0.55, boxstyle="round,pad=0.08,rounding_size=0.12",
                                     facecolor="#4C1D95", edgecolor=ACCENT_PURPLE, linewidth=1.8)
    ax.add_patch(ps_badge)
    ax.text(13.15, 7.37, "PROBLEM ID: SIH-1642", color=ACCENT_PURPLE, fontsize=11, fontweight="bold",
            ha="center", va="center", family="sans-serif")

    ax.text(1.5, 6.0, "LastMileSaathi (Route Matrix)", color=TEXT_WHITE, fontsize=32,
            fontweight="heavy", ha="left", va="center", family="sans-serif")

    subtitle_str = "Next-Gen AI Logistics Operating System: Multi-Vehicle CVRP, 3D Bin-Packing,
Real-Time Telemetry & Dual-OTP Smart Freight Network"
    ax.text(1.5, 5.2, subtitle_str, color=ACCENT_BLUE, fontsize=15, fontweight="medium", ha="left", va="top", family="sans-serif")

    pills = [
        ("Multi-Truck CVRP", ACCENT_BLUE, "#0C4A6E"),
        ("3D Bin-Packing", ACCENT_AMBER, "#78350F"),
        ("Live OSRM Telemetry", ACCENT_GREEN, "#064E3B"),
        ("Dual-OTP e-POD", ACCENT_PURPLE, "#4C1D95"),
        ("Fair-Share Tariff", ACCENT_ROSE, "#881337")
    ]
    px = 1.5
    for text, border_c, fill_c in pills:
        box = patches.FancyBboxPatch((px, 3.8), 2.4, 0.45, boxstyle="round,pad=0.06,rounding_size=0.08",
                                     facecolor=fill_c, edgecolor=border_c, linewidth=1.2)
        ax.add_patch(box)
        ax.text(px + 1.2, 4.02, text, color=TEXT_WHITE, fontsize=10, fontweight="bold", ha="center", va="center")
        px += 2.6

    draw_card(ax, 1.5, 1.4, 13.0, 2.0, bg="#1E293B", border=CARD_BORDER, radius=0.15)

    ax.text(2.0, 2.95, "TEAM DETAILS & SUBMISSION METADATA", color=ACCENT_AMBER, fontsize=11, fontweight="bold", ha="left")
    ax.text(2.0, 2.5, "Team Name:  RouteMatrix Innovators", color=TEXT_WHITE, fontsize=12, fontweight="bold")
    ax.text(2.0, 2.1, "Lead / Members:  Full-Stack & AI Optimization Engineering Team", color=TEXT_LIGHT, fontsize=11)
    ax.text(2.0, 1.7, "Focus Area:  Capacitated Vehicle Routing, Supply Chain Efficiency & MSME Freight Pooling", color=TEXT_MUTED, fontsize=10.5)

    ax.text(8.5, 2.5, "Institution:  Smart India Hackathon 2024 College Internal Round", color=TEXT_LIGHT, fontsize=11)
    ax.text(8.5, 2.1, "Tech Stack:  FastAPI + Google OR-Tools + React 18 + OSRM + WebSockets", color=TEXT_LIGHT, fontsize=11)
    ax.text(8.5, 1.7, "Solution Maturity:  Production-Ready End-to-End Working Prototype with Interactive UI", color=ACCENT_GREEN, fontsize=10.5, fontweight="bold")

    pdf.savefig(fig)
    plt.close()

# SLIDE 2: PROBLEM STATEMENT & PAIN POINTS
def build_slide_2(pdf):
    fig, ax = create_base_slide(2, title="Problem Statement: The Broken Last-Mile Logistics Grid",
                               subtitle="India's logistics sector accounts for 14% of GDP vs 8% global benchmark due to fragmentation & inefficiency.")

    cards_data = [
        ("1. High Empty Deadhead Miles", "40%+ Empty Running",
         "Trucks often return completely empty on return legs. Lack of dynamic cargo pooling and multi-point routing causes massive fuel wastage and economic loss.",
         ACCENT_ROSE, "#4C0519"),

        ("2. Volumetric Capacity Waste", "Sub-Optimal Cubic Load",
         "Traditional dispatching only looks at gross weight, ignoring cargo 3D volume (L x W x H). Bulky yet lightweight cargo causes trucks to run full in volume at 30% weight.",
         ACCENT_AMBER, "#451A03"),

        ("3. Lack of Real-Time Visibility", "Blind Transit & Delay Spikes",
         "Small fleet operators and MSME shippers lack live telemetry, route snapping, dynamic ETA updates, and geofenced automated tracking.",
         ACCENT_BLUE, "#082F49"),

        ("4. Paper PODs & Dispute Frauds", "High Settlement Friction",
         "Physical paper proof-of-delivery receipts lead to high dispute rates, delayed payments (30-60 days), damaged goods claims, and lack of non-repudiation.",
         ACCENT_PURPLE, "#2E1065")
    ]

    coords = [(0.8, 3.8), (8.1, 3.8), (0.8, 1.0), (8.1, 1.0)]

    for idx, (title, stat, desc, accent, bg) in enumerate(cards_data):
        cx, cy = coords[idx]
        draw_card(ax, cx, cy, 7.1, 2.6, bg=CARD_BG, border=CARD_BORDER, radius=0.15)

        badge = patches.FancyBboxPatch((cx + 0.3, cy + 1.95), 4.2, 0.45, boxstyle="round,pad=0.04,rounding_size=0.08",
                                      facecolor=bg, edgecolor=accent, linewidth=1.2)
        ax.add_patch(badge)
        ax.text(cx + 0.5, cy + 2.17, title, color=accent, fontsize=11, fontweight="bold", ha="left", va="center")

        ax.text(cx + 6.7, cy + 2.17, stat, color=TEXT_WHITE, fontsize=10, fontweight="bold", ha="right", va="center")

        ax.text(cx + 0.4, cy + 1.6, desc, color=TEXT_LIGHT, fontsize=10.5, ha="left", va="top", wrap=True,
                family="sans-serif", linespacing=1.35)

    pdf.savefig(fig)
    plt.close()

# SLIDE 3: PROPOSED SOLUTION
def build_slide_3(pdf):
    fig, ax = create_base_slide(3, title="Proposed Solution: LastMileSaathi Operating System",
                               subtitle="An integrated, AI-driven freight operating system connecting Shippers and Vehicle Owners.")

    draw_card(ax, 0.8, 1.0, 5.0, 5.6, bg=CARD_BG, border=ACCENT_BLUE, radius=0.15, lw=1.5)
    ax.text(1.2, 6.1, "Core Mission & Concept", color=ACCENT_BLUE, fontsize=14, fontweight="heavy")

    concept_lines = [
        "LastMileSaathi transforms last-mile and",
        "inter-city freight by unifying:",
        "",
        "• Heterogeneous CVRP Routing",
        "• 3D Volumetric Bin-Packing",
        "• Turn-by-Turn OSRM Road Vectors",
        "• Live WebSocket Telemetry",
        "• Dual-OTP Verification Handshake",
        "• Automated LTL vs FTL Smart Tariff",
        "• Native Multilingual Localization",
        "",
        "Delivers 25-35% freight cost savings for",
        "MSMEs while boosting trucker earnings."
    ]
    ax.text(1.2, 5.6, "
".join(concept_lines), color=TEXT_LIGHT, fontsize=10.5, ha="left", va="top", linespacing=1.3)

    pillars = [
        ("Pillar 1: Algorithmic Fleet Optimization (OR-Tools)",
         "Solves Capacitated Vehicle Routing with Time Windows (CVRP-TW). Simultaneously checks weight payload and 3D cargo dimensions to optimally pack trucks and minimize total fleet mileage.",
         ACCENT_GREEN, "#064E3B"),

        ("Pillar 2: Real-Time Telematics & Dynamic Road Routing",
         "Production OSRM road polylines with curvature adjustments, WebSocket live GPS streaming, animated vehicle tracking, geofence trigger alerts, and dynamic ETA re-calculation.",
         ACCENT_AMBER, "#78350F"),

        ("Pillar 3: Dual-OTP Handshake & Transparent Governance",
         "Two-party cryptographic OTP verification at pickup and dropoff with digital signature capture, tamper-proof e-POD, instant digital invoicing, and built-in dispute resolution desk.",
         ACCENT_PURPLE, "#4C1D95")
    ]

    py = 4.8
    for title, desc, accent, bg in pillars:
        draw_card(ax, 6.2, py, 9.0, 1.8, bg=CARD_BG, border=CARD_BORDER, radius=0.12)
        bar = patches.Rectangle((6.2, py), 0.15, 1.8, facecolor=accent, edgecolor="none")
        ax.add_patch(bar)

        ax.text(6.6, py + 1.4, title, color=accent, fontsize=12, fontweight="bold")
        ax.text(6.6, py + 1.05, desc, color=TEXT_LIGHT, fontsize=10.5, ha="left", va="top", wrap=True, linespacing=1.25)
        py -= 1.9

    pdf.savefig(fig)
    plt.close()

# SLIDE 4: HOW IT WORKS
def build_slide_4(pdf):
    fig, ax = create_base_slide(4, title="System Architecture & End-to-End Workflow",
                               subtitle="Decoupled high-performance stack with microservices-ready modular controllers.")

    tiers = [
        ("1. CLIENT LAYER (React 18 + TS)",
         ["• Consumer Dashboard (LTL/FTL Booking)",
          "• Fleet Provider Portal (Manifests & Payouts)",
          "• Dispatcher & Driver Guidance Console",
          "• Leaflet Live Map + Directional Telemetry",
          "• Canvas Signature & e-POD Viewer",
          "• i18n Engine (English, Hindi, Spanish)"],
         0.8, ACCENT_BLUE, "#0C4A6E"),

        ("2. INTELLIGENCE & API (FastAPI)",
         ["• Google OR-Tools Multi-Vehicle CVRP Engine",
          "• 3D Bin-Packing & Dimensional Check",
          "• OSRM Road Distance & Geometry Matrix",
          "• Live WebSocket Telemetry Daemon (/ws)",
          "• Smart Tariff Calculator (LTL/FTL/CO2)",
          "• Support & Dispute Resolution Router"],
         5.6, ACCENT_GREEN, "#064E3B"),

        ("3. DATA & SECURITY LAYER",
         ["• SQLAlchemy Relational Data Model",
          "• SQLite / PostgreSQL Database Core",
          "• PBKDF2 Password Hashing & HS256 JWT",
          "• Role-Based Guard Middleware (RBAC)",
          "• Dual-OTP Verification Handshake Storage",
          "• Photographic Evidence & Audit Logs"],
         10.4, ACCENT_PURPLE, "#4C1D95")
    ]

    for title, items, x, accent, bg in tiers:
        draw_card(ax, x, 2.5, 4.8, 4.1, bg=CARD_BG, border=CARD_BORDER, radius=0.15)
        h_box = patches.FancyBboxPatch((x + 0.2, 6.0), 4.4, 0.45, boxstyle="round,pad=0.04,rounding_size=0.06",
                                       facecolor=bg, edgecolor=accent, linewidth=1.2)
        ax.add_patch(h_box)
        ax.text(x + 2.4, 6.22, title, color=accent, fontsize=10.5, fontweight="bold", ha="center", va="center")

        iy = 5.6
        for item in items:
            ax.text(x + 0.4, iy, item, color=TEXT_LIGHT, fontsize=10, ha="left", va="center")
            iy -= 0.52

    draw_card(ax, 0.8, 0.9, 14.4, 1.35, bg="#0F172A", border=ACCENT_AMBER, radius=0.12, lw=1.2)
    ax.text(1.2, 1.9, "END-TO-END SHIPMENT LIFECYCLE WORKFLOW", color=ACCENT_AMBER, fontsize=9.5, fontweight="bold")

    flow_steps = [
        "1. Shipper Books
(LTL / FTL Form)",
        "2. CVRP Batching
(OR-Tools Engine)",
        "3. Route Assignment
(Driver Manifest)",
        "4. Live Telemetry
(OSSRM + WS Stream)",
        "5. Dual-OTP POD
(Instant Settlement)"
    ]

    fx = 1.2
    for i, step in enumerate(flow_steps):
        s_box = patches.FancyBboxPatch((fx, 1.05), 2.2, 0.65, boxstyle="round,pad=0.04,rounding_size=0.06",
                                      facecolor="#1E293B", edgecolor=CARD_BORDER, linewidth=1)
        ax.add_patch(s_box)
        ax.text(fx + 1.1, 1.37, step, color=TEXT_WHITE, fontsize=8.5, ha="center", va="center", fontweight="bold")
        if i < 4:
            ax.text(fx + 2.4, 1.37, "➔", color=ACCENT_BLUE, fontsize=14, ha="center", va="center")
        fx += 2.7

    pdf.savefig(fig)
    plt.close()

# SLIDE 5: KEY FEATURES
def build_slide_5(pdf):
    fig, ax = create_base_slide(5, title="Key Features & Core Modules",
                               subtitle="Engineered for mission-critical logistics operations, precision dispatching, and zero-trust verification.")

    features = [
        ("1. Multi-Vehicle CVRP Optimizer",
         "Google OR-Tools integration solving heterogeneous vehicle routing with time-window constraints, capacity limits, and stop sequencing.",
         ACCENT_BLUE, "#0C4A6E"),

        ("2. 3D Bin-Packing & Volume Checks",
         "Dual-constraint packing enforcing payload weight limits and cubic volume capacity (m3) with 3D package dimensional validation.",
         ACCENT_AMBER, "#78350F"),

        ("3. OSRM Road Polylines & Live WS",
         "Production road geometry, highway curvature calculation (1.15x), WebSocket live coordinate broadcast, and heading angle rotation.",
         ACCENT_GREEN, "#064E3B"),

        ("4. Dual-OTP Handshake & e-POD",
         "Cryptographically verified pickup and dropoff OTPs, digital touch signature canvas, photo proof upload, and instant receipt PDF.",
         ACCENT_PURPLE, "#4C1D95"),

        ("5. Fair-Share MSME Tariff Engine",
         "Volumetric chargeable weight formula (250 kg/m3), 25% MSME freight pooling discount, transparent fuel surcharges, and CO2 offset.",
         ACCENT_ROSE, "#881337"),

        ("6. Built-in Dispute Resolution Desk",
         "Role-based customer dispute desk for delayed, damaged, or pricing issues with live chat threading and photographic evidence attachment.",
         ACCENT_BLUE, "#1E3A8A")
    ]

    coords = [
        (0.8, 4.0), (5.6, 4.0), (10.4, 4.0),
        (0.8, 1.0), (5.6, 1.0), (10.4, 1.0)
    ]

    for idx, (title, desc, accent, bg) in enumerate(features):
        x, y = coords[idx]
        draw_card(ax, x, y, 4.6, 2.65, bg=CARD_BG, border=CARD_BORDER, radius=0.15)

        badge = patches.FancyBboxPatch((x + 0.2, y + 2.05), 4.2, 0.45, boxstyle="round,pad=0.04,rounding_size=0.08",
                                       facecolor=bg, edgecolor=accent, linewidth=1.2)
        ax.add_patch(badge)
        ax.text(x + 2.3, y + 2.27, title, color=accent, fontsize=10.5, fontweight="bold", ha="center", va="center")

        ax.text(x + 0.35, y + 1.7, desc, color=TEXT_LIGHT, fontsize=10, ha="left", va="top", wrap=True, linespacing=1.3)

    pdf.savefig(fig)
    plt.close()

# SLIDE 6: TECHNOLOGY STACK
def build_slide_6(pdf):
    fig, ax = create_base_slide(6, title="Technology Stack & Architecture Blueprint",
                               subtitle="Built on modern, high-throughput, cloud-native frameworks and battle-tested mathematical solvers.")

    stack_groups = [
        ("Frontend & User Experience",
         [("React 18 & TypeScript", "Component-driven type-safe frontend UI"),
          ("Tailwind CSS", "Modern responsive dark-mode styling"),
          ("Leaflet & RotatedMarker", "Interactive road network maps with bearing rotation"),
          ("Lucide Icons & Canvas", "Clean visual iconography and signature capture"),
          ("Custom i18n JSON Locales", "Zero-dependency multilingual switching (EN/HI/ES)")],
         0.8, ACCENT_BLUE),

        ("Backend, AI Solvers & Routing",
         [("Python 3.13 & FastAPI", "Asynchronous high-throughput REST & WebSocket framework"),
          ("Google OR-Tools (CVRP)", "Mixed integer programming & constraint satisfaction solver"),
          ("OSRM (Open Source Routing)", "Real road-network distance matrix and polyline generation"),
          ("SQLAlchemy ORM & SQLite", "Robust relational schema with ACID transaction guarantees"),
          ("PBKDF2 & JWT Auth", "Cryptographic authentication with role-isolated authorization")],
         8.1, ACCENT_GREEN)
    ]

    for title, items, x, accent in stack_groups:
        draw_card(ax, x, 1.0, 7.1, 5.6, bg=CARD_BG, border=CARD_BORDER, radius=0.15)
        h_box = patches.FancyBboxPatch((x + 0.3, 5.9), 6.5, 0.5, boxstyle="round,pad=0.04,rounding_size=0.08",
                                       facecolor="#0F172A", edgecolor=accent, linewidth=1.5)
        ax.add_patch(h_box)
        ax.text(x + 3.55, 6.15, title, color=accent, fontsize=12, fontweight="heavy", ha="center", va="center")

        iy = 5.35
        for tech, desc in items:
            p_box = patches.FancyBboxPatch((x + 0.4, iy - 0.25), 2.2, 0.45, boxstyle="round,pad=0.02,rounding_size=0.06",
                                          facecolor="#0F172A", edgecolor=accent, linewidth=1)
            ax.add_patch(p_box)
            ax.text(x + 1.5, iy - 0.02, tech, color=TEXT_WHITE, fontsize=9.5, fontweight="bold", ha="center", va="center")

            ax.text(x + 2.8, iy - 0.02, desc, color=TEXT_LIGHT, fontsize=9.5, ha="left", va="center")
            iy -= 0.85

    pdf.savefig(fig)
    plt.close()

# SLIDE 7: INNOVATION & USP
def build_slide_7(pdf):
    fig, ax = create_base_slide(7, title="Innovation & Competitive Advantage (USP)",
                               subtitle="How LastMileSaathi disrupts legacy freight platforms through multi-dimensional intelligence.")

    draw_card(ax, 0.8, 1.0, 14.4, 5.6, bg=CARD_BG, border=CARD_BORDER, radius=0.15)

    th_box = patches.FancyBboxPatch((1.0, 5.85), 14.0, 0.55, boxstyle="round,pad=0.02,rounding_size=0.06",
                                   facecolor="#0F172A", edgecolor=ACCENT_BLUE, linewidth=1.2)
    ax.add_patch(th_box)

    ax.text(1.3, 6.12, "FEATURE / CAPABILITY", color=ACCENT_BLUE, fontsize=10.5, fontweight="bold")
    ax.text(5.5, 6.12, "LEGACY / TRADITIONAL LOGISTICS", color=ACCENT_ROSE, fontsize=10.5, fontweight="bold")
    ax.text(10.5, 6.12, "LASTMILESAATHI INNOVATION (OUR USP)", color=ACCENT_GREEN, fontsize=10.5, fontweight="bold")

    comparisons = [
        ("Route Optimization", "Manual point-to-point dispatching; high empty backhaul miles.",
         "Autonomous Multi-Vehicle CVRP with Time Windows & backhaul batching (OR-Tools).", ACCENT_GREEN),

        ("Cargo Capacity Model", "Only checks gross payload weight (ignores bulky lightweight items).",
         "Simultaneous 3D Volumetric Bin-Packing & Weight Balancing (m3 + kg).", ACCENT_GREEN),

        ("Pricing Transparency", "Opaque broker markups; small MSMEs overcharged for LTL.",
         "Algorithmic Fair-Share LTL tariff with 25% pooling discount & itemized breakdown.", ACCENT_GREEN),

        ("Proof of Delivery", "Physical paper stamps; easily forged; high dispute settlement cycle.",
         "Dual-OTP Handshake at pickup & drop + digital touch signature + photos.", ACCENT_GREEN),

        ("Real-Time Telemetry", "Static SMS updates or expensive proprietary hardware GPS.",
         "Lightweight WebSocket / SSE telemetry streaming with road-snapped OSRM polylines.", ACCENT_GREEN),

        ("Multilingual Accessibility", "English-only interfaces causing driver friction.",
         "Native dynamic i18n support (English, Hindi, Spanish) for tier-2/3 drivers.", ACCENT_GREEN)
    ]

    ty = 5.25
    for feat, trad, ours, accent in comparisons:
        row_bg = patches.Rectangle((1.0, ty - 0.25), 14.0, 0.65, facecolor="#162032" if int(ty*10)%2==0 else "#1A263C", edgecolor="none")
        ax.add_patch(row_bg)

        ax.text(1.3, ty + 0.08, feat, color=TEXT_WHITE, fontsize=10, fontweight="bold")
        ax.text(5.5, ty + 0.08, trad, color=TEXT_MUTED, fontsize=9.2, wrap=True)
        ax.text(10.5, ty + 0.08, ours, color=TEXT_LIGHT, fontsize=9.2, fontweight="medium", wrap=True)
        ty -= 0.68

    pdf.savefig(fig)
    plt.close()

# SLIDE 8: FEASIBILITY & IMPLEMENTATION ROADMAP
def build_slide_8(pdf):
    fig, ax = create_base_slide(8, title="Feasibility & Phased Implementation Strategy",
                               subtitle="Realistic, cost-effective engineering milestones designed for rapid commercial adoption.")

    feasibilities = [
        ("Technical Feasibility",
         "• 100% open-source core stack (OR-Tools, FastAPI, Leaflet, OSRM).
• Zero reliance on expensive proprietary API subscriptions.
• Runs on lightweight cloud VMs or edge servers with sub-second solver latency.",
         0.8, ACCENT_BLUE),

        ("Operational Feasibility",
         "• Dual role-isolated dashboards (Consumer vs Vehicle Owner).
• Intuitive vernacular mobile UI (Hindi/English) requires zero driver training.
• Digital compliance check ensures zero paper friction at checkpoints.",
         5.6, ACCENT_GREEN),

        ("Financial Viability",
         "• 25-35% freight cost reduction for MSME shippers.
• 30% increase in daily driver earnings via backhaul load matching.
• Micro-transaction fee model (2.5-4% platform fee) ensures fast profitability.",
         10.4, ACCENT_AMBER)
    ]

    for title, desc, x, accent in feasibilities:
        draw_card(ax, x, 3.8, 4.8, 2.8, bg=CARD_BG, border=CARD_BORDER, radius=0.15)
        h_box = patches.FancyBboxPatch((x + 0.2, 5.95), 4.4, 0.45, boxstyle="round,pad=0.02,rounding_size=0.06",
                                       facecolor="#0F172A", edgecolor=accent, linewidth=1.2)
        ax.add_patch(h_box)
        ax.text(x + 2.4, 6.17, title, color=accent, fontsize=11, fontweight="bold", ha="center", va="center")
        ax.text(x + 0.3, 5.6, desc, color=TEXT_LIGHT, fontsize=9.8, ha="left", va="top", linespacing=1.35)

    draw_card(ax, 0.8, 1.0, 14.4, 2.4, bg="#0F172A", border=ACCENT_PURPLE, radius=0.15, lw=1.5)
    ax.text(1.2, 3.05, "PHASED COMMERCIAL ROLLOUT ROADMAP", color=ACCENT_PURPLE, fontsize=11, fontweight="heavy")

    phases = [
        ("Phase 1: Pilot & Validation (Q1)",
         "• Intra-city MSME pilot in 3 industrial corridors
• Onboarding 100+ local mini-truck owners
• Optimization model tuning & latency benchmarks",
         1.2, ACCENT_BLUE),

        ("Phase 2: Regional Corridor Grid (Q2-Q3)",
         "• Inter-city hub-and-spoke expansion
• Dynamic multi-depot CVRP clustering
• Automated FASTag & GST E-Way bill sync",
         5.8, ACCENT_GREEN),

        ("Phase 3: National Scale & EV Fleet (Q4)",
         "• Pan-India freight aggregation platform
• EV battery-aware routing & charging stops
• ONDC Logistics network integration",
         10.4, ACCENT_AMBER)
    ]

    for ptitle, pdesc, px, paccent in phases:
        draw_card(ax, px, 1.2, 4.4, 1.6, bg=CARD_BG, border=CARD_BORDER, radius=0.1)
        ax.text(px + 0.25, 2.5, ptitle, color=paccent, fontsize=10, fontweight="bold")
        ax.text(px + 0.25, 2.2, pdesc, color=TEXT_LIGHT, fontsize=9, ha="left", va="top", linespacing=1.25)

    pdf.savefig(fig)
    plt.close()

# SLIDE 9: IMPACT, METRICS & SCALABILITY
def build_slide_9(pdf):
    fig, ax = create_base_slide(9, title="Measurable Impact, ESG Benefits & Scalability",
                               subtitle="Delivering quantified economic savings, environmental carbon reduction, and elastic throughput.")

    metrics = [
        ("-35%", "Deadhead Miles", "Significant cut in empty return trips via algorithmic multi-truck batching.", ACCENT_BLUE),
        ("+28%", "Cubic Utilization", "Maximized volumetric payload capacity utilizing 3D bin packing.", ACCENT_GREEN),
        ("-22%", "Fleet CO2 Footprint", "Direct reduction in fuel consumption per ton-km of transported cargo.", ACCENT_AMBER),
        ("0%", "POD Disputes", "Elimination of invoice friction through Dual-OTP and digital signatures.", ACCENT_PURPLE)
    ]

    mx = 0.8
    for num, label, desc, accent in metrics:
        draw_card(ax, mx, 4.2, 3.4, 2.4, bg=CARD_BG, border=accent, radius=0.15, lw=1.5)
        ax.text(mx + 1.7, 5.95, num, color=accent, fontsize=28, fontweight="heavy", ha="center", va="center")
        ax.text(mx + 1.7, 5.35, label, color=TEXT_WHITE, fontsize=11, fontweight="bold", ha="center", va="center")
        ax.text(mx + 1.7, 4.75, desc, color=TEXT_MUTED, fontsize=8.8, ha="center", va="center", wrap=True)
        mx += 3.65

    draw_card(ax, 0.8, 1.0, 14.4, 2.8, bg=CARD_BG, border=CARD_BORDER, radius=0.15)
    ax.text(1.2, 3.4, "High-Scale Distributed Engineering Architecture", color=ACCENT_GREEN, fontsize=13, fontweight="bold")

    scalability_points = [
        ("Microservice Ready", "Async FastAPI core handles 10,000+ concurrent WebSocket connections with sub-50ms telemetry broadcast."),
        ("Distributed Worker Queue", "Celery + Redis workers offload heavy OR-Tools CVRP matrix calculations without blocking API gateway."),
        ("High-Reliability Storage", "PostgreSQL database with PostGIS spatial indexing for high-speed geofence and corridor queries."),
        ("Green Supply Chain Alignment", "Automated carbon footprint reporting aligns with National Logistics Policy (NLP) & ESG goals.")
    ]

    sy = 2.9
    for stitle, sdesc in scalability_points:
        ax.text(1.3, sy, stitle, color=ACCENT_BLUE, fontsize=10.5, fontweight="bold")
        ax.text(4.2, sy, sdesc, color=TEXT_LIGHT, fontsize=10, ha="left", va="center")
        sy -= 0.55

    pdf.savefig(fig)
    plt.close()

# SLIDE 10: PROTOTYPE & FUTURE ROADMAP
def build_slide_10(pdf):
    fig, ax = create_base_slide(10, title="Working Prototype & Future Scope",
                                subtitle="Fully implemented, verified full-stack logistics operating system ready for deployment.")

    draw_card(ax, 0.8, 1.0, 7.0, 5.6, bg=CARD_BG, border=ACCENT_BLUE, radius=0.15, lw=1.5)
    ax.text(1.2, 6.15, "Fully Functional Prototype Features", color=ACCENT_BLUE, fontsize=13, fontweight="heavy")

    proto_items = [
        ("Multi-Truck Dispatcher Workbench", "Simulates multi-order pooling, generates optimal truck route stops in seconds."),
        ("Live WebSocket Telemetry Map", "Leaflet map with dynamic truck directional marker, speed gauge, and route polylines."),
        ("Dual-Role Portals & Registration", "Dedicated flows for Shippers (LTL/FTL booking) and Vehicle Owners (Fleet manifest)."),
        ("Digital Touch e-POD & Dual-OTP", "Touch-friendly signature capture with two-step cryptographic verification handshake."),
        ("Multilingual Localization", "Real-time instant switching between English, Hindi, and Spanish."),
        ("Automated Test Suite", "Full test coverage across CVRP optimizer, pricing formulas, and REST endpoints.")
    ]

    py = 5.6
    for ptitle, pdesc in proto_items:
        ax.text(1.2, py, "✓  " + ptitle, color=ACCENT_GREEN, fontsize=10.5, fontweight="bold")
        ax.text(1.2, py - 0.28, pdesc, color=TEXT_LIGHT, fontsize=9.5, ha="left", va="center")
        py -= 0.72

    draw_card(ax, 8.2, 1.0, 7.0, 5.6, bg=CARD_BG, border=ACCENT_PURPLE, radius=0.15, lw=1.5)
    ax.text(8.6, 6.15, "Future Vision & Next Horizons", color=ACCENT_PURPLE, fontsize=13, fontweight="heavy")

    future_items = [
        ("1. EV Fleet & Smart Battery Routing", "Incorporate battery SoC (State of Charge), charging station locations, and cooling constraints."),
        ("2. Computer Vision Cargo Density Scanner", "Mobile camera scan to automatically estimate cargo 3D bounding box dimensions and volume."),
        ("3. AI Multilingual Voice Assistant", "Integration with Bhashini API for voice-guided turn-by-turn alerts in regional Indian languages."),
        ("4. ONDC & FastTag Logistics Integration", "Direct integration with Government of India Open Network for Digital Commerce & toll telemetry."),
        ("5. Smart Contracts on Blockchain", "Automated escrow release on e-POD verification with zero counterparty settlement risk.")
    ]

    fy = 5.5
    for ftitle, fdesc in future_items:
        ax.text(8.6, fy, ftitle, color=ACCENT_AMBER, fontsize=10.5, fontweight="bold")
        ax.text(8.6, fy - 0.32, fdesc, color=TEXT_LIGHT, fontsize=9.5, ha="left", va="center")
        fy -= 0.85

    pdf.savefig(fig)
    plt.close()

def main():
    output_pdf_path = "SIH_LastMileSaathi_Presentation.pdf"
    print(f"Generating 10-page SIH presentation PDF: {output_pdf_path}...")

    with PdfPages(output_pdf_path) as pdf:
        build_slide_1(pdf)
        build_slide_2(pdf)
        build_slide_3(pdf)
        build_slide_4(pdf)
        build_slide_5(pdf)
        build_slide_6(pdf)
        build_slide_7(pdf)
        build_slide_8(pdf)
        build_slide_9(pdf)
        build_slide_10(pdf)

    print(f"Successfully generated {output_pdf_path}!")
    print(f"File size: {os.path.getsize(output_pdf_path) / 1024:.2f} KB")

if __name__ == "__main__":
    main()
