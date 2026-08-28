# PITCH SECTION 3: Live End-to-End System Walkthrough

| Metadata | Details |
|---|---|
| **Phase** | 3. Live System Demonstration & Interactive Workflows |
| **Target Timing** | 2:30 – 5:00 min (150 seconds) |
| **Visual to Show on Screen** | Live Web Application (`http://localhost:5173`) |
| **Stage Presenter Action** | Dynamic live execution, smooth switching between Shipper, Dispatcher, and Driver views |

---

## 🎯 Screen & Live App Instruction
> **Show:** Switch browser window directly to `http://localhost:5173`. Perform the 4-step live flow in sequence.

---

## 📱 4-Step Live Flow Execution Checklist

### Step A: Customer / Shipper Dashboard
1. Select Corridor: Delhi NCR ➔ Mumbai (or Patna ➔ Kolkata / Muzaffarpur ➔ Siliguri).
2. Choose Vehicle Class: Select LCV / Medium Truck.
3. Toggle Service: Switch to **Standard Pool** and observe the instant **25% backhaul discount**, itemized 5% GST, and road cess.
4. Accept statutory **Anti-Contraband Declaration & KYC** checkbox, then queue the shipment booking.

### Step B: Dispatcher Hub
1. Switch to Dispatcher Hub tab.
2. Click **'Run AI Backhaul & Pooling Engine'** — observe sub-2 second Google OR-Tools optimization.
3. Inspect the live interactive **Leaflet Map** showing route polylines and consolidated multi-stop pickups.
4. Open the **Live Telematics Modal** to review GPS coordinates, speed, ETA, and real-time status progression.

### Step C: Driver Console & Delivery Verification
1. Switch to Driver Console tab.
2. Review the turn-by-turn route, waypoints, and transparent stop-by-stop payout earnings.
3. Simulate pickup: Input **OTP 1** from shipper to verify physical consignment handover.
4. Simulate drop-off: Input **OTP 2** and sign on the interactive touch-screen **e-POD digital signature canvas**.

### Step D: Vernacular Inclusion
1. Click the top-right Language Selector.
2. Switch language to **Hindi** or any of the **22 Eighth-Schedule Indian languages** (or toggle Bilingual Subtitle Mode).

---

## 🎙️ Word-for-Word Spoken Pitch Script
```text
"Let us demonstrate our working implementation live. First, on the Customer Dashboard, an MSME shipper selects Delhi NCR to Mumbai, picks an LCV class, and selects Standard Pool. Notice our dynamic pricing engine immediately factors in a 25% backhaul discount along with itemized 5% GST and road cess. After accepting the statutory anti-contraband declaration, the demand is queued.

Switching to the Dispatcher Hub, our OR-Tools engine optimizes the network in under two seconds. The live Leaflet map plots the consolidated route, showing an active HCV absorbing this backhaul cargo. Clicking an order reveals live GPS coordinates, speed, and status progression.

Finally, on the Driver Dashboard, the driver sees exact drop-off payout earnings and turn-by-turn routing. To enforce complete chain of custody and prevent contraband, the driver must verify OTP 1 from the shipper at pickup, and complete the delivery using OTP 2 plus a digital touch-screen e-POD signature. For grassroots inclusion, the entire UI instantly switches across all 22 official Indian languages."
```

---

## ⏱️ Speaker Time-Check Cue
- **3:15s:** Finish Shipper booking and trigger OR-Tools optimization on Dispatcher map.
- **4:15s:** Demonstrate Driver Console with Dual-OTP and e-POD signature.
- **4:45s:** Show 22-language translation before switching back to slides.
