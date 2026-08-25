import datetime
import random
from database import SessionLocal, engine, Base
import models
from auth import hash_password
from pricing import calculate_shipper_quote

def run_seed():
    db = SessionLocal()
    try:
        print("[Seed] Initializing LastMileSaathi Enterprise Database Tables...")
        Base.metadata.drop_all(bind=engine)
        Base.metadata.create_all(bind=engine)

        demo_pwd_hash = hash_password("demo123")

        print("[Seed] Creating Pan-India Users (Consumers, Vehicle Owners, Dispatchers)...")
        # 1. Consumers (MSME Shippers)
        consumers = [
            models.User(
                name="Maa Janaki Agro Mills (Patna)",
                email="consumer.agro@example.com",
                phone="+91-9835012345",
                password_hash=demo_pwd_hash,
                role="CONSUMER",
                company_name="Maa Janaki Agro Mills Pvt Ltd",
                gst_number="10AAACM4928P1Z3",
                tax_id="AAACM4928P",
                address="Anisabad Industrial Area, Patna, Bihar 800002",
                avatar_url="https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?w=150",
                rating=4.9,
                verified_identity=True
            ),
            models.User(
                name="Mithila Handloom & Crafts Co.",
                email="consumer.crafts@example.com",
                phone="+91-9431098765",
                password_hash=demo_pwd_hash,
                role="CONSUMER",
                company_name="Mithila Artisan Cooperative",
                gst_number="10BAECM8832L1Z9",
                tax_id="BAECM8832L",
                address="Station Road, Darbhanga, Bihar 846004",
                avatar_url="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
                rating=4.8,
                verified_identity=True
            ),
            models.User(
                name="Champaran FMCG Distributors",
                email="consumer.fmcg@example.com",
                phone="+91-9771034567",
                password_hash=demo_pwd_hash,
                role="CONSUMER",
                company_name="Champaran FMCG Logistics LLP",
                gst_number="10CAACP5521M1Z1",
                tax_id="CAACP5521M",
                address="Bela Industrial Estate, Muzaffarpur, Bihar 842005",
                avatar_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
                rating=4.75,
                verified_identity=True
            ),
            models.User(
                name="Pune Auto Ancillaries Pvt Ltd",
                email="consumer.auto@example.com",
                phone="+91-9822019944",
                password_hash=demo_pwd_hash,
                role="CONSUMER",
                company_name="Pune Auto Ancillaries",
                gst_number="27AAACP8812K1Z5",
                tax_id="AAACP8812K",
                address="MIDC Bhosari, Pune, Maharashtra 411026",
                avatar_url="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
                rating=4.95,
                verified_identity=True
            )
        ]
        for c in consumers:
            db.add(c)
        db.commit()

        # 2. Vehicle Owners & Fleet Operators
        providers = [
            models.User(
                name="Ramesh Kumar (Patna Fleet)",
                email="provider.ramesh@example.com",
                phone="+91-9123456780",
                password_hash=demo_pwd_hash,
                role="VEHICLE_OWNER",
                company_name="Kumar Roadlines & Express",
                driving_license_no="BR-012018009412",
                tax_id="10DAACT9920Q1Z4",
                gst_number="10DAACT9920Q1Z4",
                avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
                rating=4.92,
                verified_identity=True
            ),
            models.User(
                name="Santosh Yadav (North Bihar Logistics)",
                email="provider.santosh@example.com",
                phone="+91-9876543210",
                password_hash=demo_pwd_hash,
                role="VEHICLE_OWNER",
                company_name="Yadav Freight Carriers",
                driving_license_no="BR-062019004819",
                tax_id="10EAACF7731K1Z8",
                gst_number="10EAACF7731K1Z8",
                avatar_url="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150",
                rating=4.85,
                verified_identity=True
            ),
            models.User(
                name="Vikramjit Singh (National Fleet)",
                email="provider.vikram@example.com",
                phone="+91-9814018899",
                password_hash=demo_pwd_hash,
                role="VEHICLE_OWNER",
                company_name="Lion Star Transporters",
                driving_license_no="PB-102016001289",
                tax_id="03AAACV9912L1Z2",
                gst_number="03AAACV9912L1Z2",
                avatar_url="https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150",
                rating=4.96,
                verified_identity=True
            ),
            models.User(
                name="Amitabh Verma (National Dispatch Controller)",
                email="dispatcher@lastmilesaathi.in",
                phone="+91-9988776655",
                password_hash=demo_pwd_hash,
                role="DISPATCHER",
                company_name="LastMileSaathi Dispatch Command",
                rating=5.0,
                verified_identity=True
            )
        ]
        for p in providers:
            db.add(p)
        db.commit()

        print("[Seed] Creating Registered Vehicle Fleets...")
        # 3. Vehicles
        vehicles = [
            models.Vehicle(
                owner_id=providers[0].id,
                plate_number="BR-01-GB-4592",
                vehicle_model="Tata Prima 10-Tonne MCV",
                vehicle_type="MCV (2.5T - 7.5T)",
                max_payload_kg=10000.0,
                max_volume_m3=32.0,
                length_m=6.5,
                width_m=2.4,
                height_m=2.2,
                photos_json=[
                    "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400",
                    "https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400"
                ],
                rc_doc_url="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=200",
                insurance_doc_url="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=200",
                status="IN_TRANSIT",
                current_lat=25.5941,
                current_lng=85.1376
            ),
            models.Vehicle(
                owner_id=providers[0].id,
                plate_number="BR-01-PA-3391",
                vehicle_model="Mahindra Bolero Maxi Truck Plus",
                vehicle_type="MINI_VAN",
                max_payload_kg=1500.0,
                max_volume_m3=8.5,
                length_m=3.2,
                width_m=1.7,
                height_m=1.6,
                photos_json=["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400"],
                status="AVAILABLE",
                current_lat=25.5941,
                current_lng=85.1376
            ),
            models.Vehicle(
                owner_id=providers[1].id,
                plate_number="BR-06-PA-8812",
                vehicle_model="Eicher Pro 2059 6-Wheeler",
                vehicle_type="LCV (0.5T - 2.5T)",
                max_payload_kg=3500.0,
                max_volume_m3=14.0,
                length_m=4.3,
                width_m=2.0,
                height_m=1.9,
                photos_json=["https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400"],
                status="AVAILABLE",
                current_lat=26.1209,
                current_lng=85.3647
            ),
            models.Vehicle(
                owner_id=providers[2].id,
                plate_number="PB-10-CZ-9901",
                vehicle_model="BharatBenz 2823R (16-Tonne Heavy)",
                vehicle_type="HCV (7.5T - 16T)",
                max_payload_kg=16000.0,
                max_volume_m3=45.0,
                length_m=8.5,
                width_m=2.5,
                height_m=2.4,
                photos_json=["https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400"],
                status="AVAILABLE",
                current_lat=28.7041,
                current_lng=77.1025
            )
        ]
        for v in vehicles:
            db.add(v)
        db.commit()

        print("[Seed] Creating Active Vehicle Trips...")
        # 4. Vehicle Trips
        trips = [
            models.VehicleTrip(
                driver_id=providers[0].id,
                vehicle_id=vehicles[0].id,
                vehicle_number="BR-01-GB-4592",
                vehicle_model="Tata Prima 10-Tonne MCV",
                vehicle_segment="MCV (2.5T - 7.5T)",
                service_mode="STANDARD_POOLING",
                rc_status="ACTIVE & VERIFIED",
                origin_city="Patna",
                destination_city="Madhubani",
                origin_coords=[25.5941, 85.1376],
                dest_coords=[26.3541, 86.0719],
                total_capacity_tonnes=10.0,
                current_load_tonnes=6.0,
                available_capacity_tonnes=4.0,
                total_volume_m3=32.0,
                current_volume_m3=18.0,
                available_volume_m3=14.0,
                detour_threshold_pct=15.0,
                base_fare_per_km=32.0,
                departure_time=datetime.datetime.utcnow() + datetime.timedelta(hours=1),
                live_gps={"lat": 25.5941, "lng": 85.1376, "heading": 45, "speed": 45.0},
                status="active"
            ),
            models.VehicleTrip(
                driver_id=providers[1].id,
                vehicle_id=vehicles[2].id,
                vehicle_number="BR-06-PA-8812",
                vehicle_model="Eicher Pro 2059 6-Wheeler",
                vehicle_segment="LCV (0.5T - 2.5T)",
                service_mode="STANDARD_POOLING",
                rc_status="ACTIVE & VERIFIED",
                origin_city="Muzaffarpur",
                destination_city="Samastipur",
                origin_coords=[26.1209, 85.3647],
                dest_coords=[25.8630, 85.7810],
                total_capacity_tonnes=3.5,
                current_load_tonnes=1.2,
                available_capacity_tonnes=2.3,
                total_volume_m3=14.0,
                current_volume_m3=5.0,
                available_volume_m3=9.0,
                detour_threshold_pct=15.0,
                base_fare_per_km=26.0,
                departure_time=datetime.datetime.utcnow() + datetime.timedelta(hours=3),
                live_gps={"lat": 26.1209, "lng": 85.3647, "heading": 110, "speed": 0.0},
                status="active"
            ),
            models.VehicleTrip(
                driver_id=providers[2].id,
                vehicle_id=vehicles[3].id,
                vehicle_number="PB-10-CZ-9901",
                vehicle_model="BharatBenz 2823R (16-Tonne)",
                vehicle_segment="HCV (7.5T - 16T)",
                service_mode="EXPRESS_DIRECT",
                rc_status="ACTIVE & VERIFIED",
                origin_city="Delhi NCR",
                destination_city="Ahmedabad",
                origin_coords=[28.7041, 77.1025],
                dest_coords=[23.0225, 72.5714],
                total_capacity_tonnes=16.0,
                current_load_tonnes=10.0,
                available_capacity_tonnes=6.0,
                total_volume_m3=45.0,
                current_volume_m3=28.0,
                available_volume_m3=17.0,
                detour_threshold_pct=5.0,
                base_fare_per_km=48.0,
                departure_time=datetime.datetime.utcnow() + datetime.timedelta(hours=4),
                live_gps={"lat": 28.7041, "lng": 77.1025, "heading": 210, "speed": 55.0},
                status="active"
            )
        ]
        for t in trips:
            db.add(t)
        db.commit()

        print("[Seed] Creating 3D Consignment Demands with Volumetric Calculations...")
        # 5. Demands
        demands_data = [
            {
                "shipper_id": consumers[0].id,
                "pickup_city": "Patna",
                "drop_city": "Darbhanga",
                "pickup_coords": [25.5941, 85.1376],
                "drop_coords": [26.1542, 85.8918],
                "weight_tonnes": 2.0,
                "length_m": 2.0,
                "width_m": 1.5,
                "height_m": 1.4,
                "cargo_segment": "LCV (0.5T - 2.5T)",
                "cargo_type": "Agro Produce / Packaged Makhana",
                "urgency": "standard",
                "booking_mode": "LTL"
            },
            {
                "shipper_id": consumers[1].id,
                "pickup_city": "Darbhanga",
                "drop_city": "Madhubani",
                "pickup_coords": [26.1542, 85.8918],
                "drop_coords": [26.3541, 86.0719],
                "weight_tonnes": 1.0,
                "length_m": 1.6,
                "width_m": 1.0,
                "height_m": 1.2,
                "cargo_segment": "LCV (0.5T - 2.5T)",
                "cargo_type": "Mithila Handloom & Handicrafts",
                "urgency": "express",
                "booking_mode": "LTL"
            },
            {
                "shipper_id": consumers[2].id,
                "pickup_city": "Muzaffarpur",
                "drop_city": "Samastipur",
                "pickup_coords": [26.1209, 85.3647],
                "drop_coords": [25.8630, 85.7810],
                "weight_tonnes": 0.8,
                "length_m": 1.2,
                "width_m": 0.8,
                "height_m": 1.0,
                "cargo_segment": "LCV (0.5T - 2.5T)",
                "cargo_type": "FMCG Packaged Goods",
                "urgency": "standard",
                "booking_mode": "LTL"
            },
            {
                "shipper_id": consumers[3].id,
                "pickup_city": "Pune",
                "drop_city": "Mumbai",
                "pickup_coords": [18.5204, 73.8567],
                "drop_coords": [19.0760, 72.8777],
                "weight_tonnes": 1.5,
                "length_m": 1.8,
                "width_m": 1.2,
                "height_m": 1.0,
                "cargo_segment": "LCV (0.5T - 2.5T)",
                "cargo_type": "Auto Ancillary Spare Parts",
                "urgency": "express",
                "booking_mode": "FTL"
            }
        ]

        created_demands = []
        for d in demands_data:
            vol = round(d["length_m"] * d["width_m"] * d["height_m"], 3)
            quote = calculate_shipper_quote(
                pickup_coords=d["pickup_coords"],
                drop_coords=d["drop_coords"],
                weight_tonnes=d["weight_tonnes"],
                length_m=d["length_m"],
                width_m=d["width_m"],
                height_m=d["height_m"],
                volume_m3=vol,
                booking_mode=d["booking_mode"],
                urgency=d["urgency"]
            )

            demand_obj = models.LTLDemand(
                shipper_id=d["shipper_id"],
                pickup_city=d["pickup_city"],
                drop_city=d["drop_city"],
                pickup_coords=d["pickup_coords"],
                drop_coords=d["drop_coords"],
                weight_tonnes=d["weight_tonnes"],
                length_m=d["length_m"],
                width_m=d["width_m"],
                height_m=d["height_m"],
                cubic_volume_m3=vol,
                cubic_volume_cuft=round(vol * 35.3147, 1),
                chargeable_weight_tonnes=quote["chargeable_weight_tonnes"],
                booking_mode=d["booking_mode"],
                cargo_segment=d["cargo_segment"],
                cargo_type=d["cargo_type"],
                urgency=d["urgency"],
                service_mode_required="EXPRESS_DIRECT" if d["urgency"] == "express" else "STANDARD_POOLING",
                max_budget=quote["raw_solo_price"],
                quoted_price=quote["final_pooled_price"],
                price_breakdown=quote,
                status="matched" if d["shipper_id"] in [consumers[0].id, consumers[1].id] else "pending"
            )
            db.add(demand_obj)
            db.commit()
            db.refresh(demand_obj)
            created_demands.append(demand_obj)

            # Generate Dual-OTP & e-POD
            epod = models.DeliveryEPOD(
                demand_id=demand_obj.id,
                pickup_otp=f"{random.randint(100000, 999999)}",
                pickup_verified=True if demand_obj.id == 1 else False,
                delivery_otp="784920" if demand_obj.id == 1 else f"{random.randint(100000, 999999)}",
                delivery_verified=False,
                receiver_name=f"{demand_obj.drop_city} Central Warehouse Manager",
                signature_svg=None
            )
            db.add(epod)

            # Generate E-Way Bill
            ewb = models.EWayBillMock(
                demand_id=demand_obj.id,
                eway_bill_no=f"EWB-24{random.randint(10000000, 99999999)}",
                part_a_data={
                    "consignor_gstin": consumers[d["shipper_id"] - 1].gst_number,
                    "consignor_name": consumers[d["shipper_id"] - 1].name,
                    "consignee_name": f"{demand_obj.drop_city} Central Distribution Center",
                    "item_desc": demand_obj.cargo_type,
                    "hsn_code": "0709",
                    "weight_tonnes": demand_obj.weight_tonnes,
                    "invoice_val_inr": round(demand_obj.weight_tonnes * 45000, 2),
                    "from_place": demand_obj.pickup_city,
                    "to_place": demand_obj.drop_city
                },
                part_b_vehicle_no="BR-01-GB-4592" if demand_obj.id in [1, 2] else None,
                transport_doc_no="LR-88219" if demand_obj.id in [1, 2] else None,
                valid_until=datetime.datetime.utcnow() + datetime.timedelta(days=3),
                status="ASSIGNED" if demand_obj.id in [1, 2] else "GENERATED"
            )
            db.add(ewb)
        db.commit()

        print("[Seed] Creating Consolidated Trip Optimization Matrix...")
        # 6. Consolidated Trip (Trip #1)
        ct = models.ConsolidatedTrip(
            trip_id=trips[0].id,
            service_mode="STANDARD_POOLING",
            demand_ids=[created_demands[0].id, created_demands[1].id],
            optimized_waypoints=[
                {
                    "sequence": 1,
                    "stop_name": "Patna Central Depot (Start)",
                    "location_coords": [25.5941, 85.1376],
                    "action": "START",
                    "demand_id": None,
                    "tonnes_delta": 0.0,
                    "cumulative_load_tonnes": 6.0,
                    "volume_delta_m3": 0.0,
                    "cumulative_volume_m3": 18.0,
                    "distance_from_prev_km": 0.0,
                    "eta_mins": 0
                },
                {
                    "sequence": 2,
                    "stop_name": "Pickup: Maa Janaki Agro Mills (Patna)",
                    "location_coords": [25.5941, 85.1376],
                    "action": "PICKUP",
                    "demand_id": created_demands[0].id,
                    "tonnes_delta": 2.0,
                    "cumulative_load_tonnes": 8.0,
                    "volume_delta_m3": 4.2,
                    "cumulative_volume_m3": 22.2,
                    "distance_from_prev_km": 0.0,
                    "eta_mins": 0
                },
                {
                    "sequence": 3,
                    "stop_name": "Pickup: Mithila Handloom Hub (Darbhanga)",
                    "location_coords": [26.1542, 85.8918],
                    "action": "PICKUP",
                    "demand_id": created_demands[1].id,
                    "tonnes_delta": 1.0,
                    "cumulative_load_tonnes": 9.0,
                    "volume_delta_m3": 1.92,
                    "cumulative_volume_m3": 24.12,
                    "distance_from_prev_km": 119.31,
                    "eta_mins": 159
                },
                {
                    "sequence": 4,
                    "stop_name": "Drop: Darbhanga Central Mandi (D#1)",
                    "location_coords": [26.1542, 85.8918],
                    "action": "DROP",
                    "demand_id": created_demands[0].id,
                    "tonnes_delta": -2.0,
                    "cumulative_load_tonnes": 7.0,
                    "volume_delta_m3": -4.2,
                    "cumulative_volume_m3": 19.92,
                    "distance_from_prev_km": 0.0,
                    "eta_mins": 159
                },
                {
                    "sequence": 5,
                    "stop_name": "Drop: Madhubani Trade Center (D#2)",
                    "location_coords": [26.3541, 86.0719],
                    "action": "DROP",
                    "demand_id": created_demands[1].id,
                    "tonnes_delta": -1.0,
                    "cumulative_load_tonnes": 6.0,
                    "volume_delta_m3": -1.92,
                    "cumulative_volume_m3": 18.0,
                    "distance_from_prev_km": 34.88,
                    "eta_mins": 205
                },
                {
                    "sequence": 6,
                    "stop_name": "Madhubani Terminal Depot (End)",
                    "location_coords": [26.3541, 86.0719],
                    "action": "END",
                    "demand_id": None,
                    "tonnes_delta": 0.0,
                    "cumulative_load_tonnes": 6.0,
                    "volume_delta_m3": 0.0,
                    "cumulative_volume_m3": 18.0,
                    "distance_from_prev_km": 0.0,
                    "eta_mins": 205
                }
            ],
            dynamic_pricing_breakdown={
                "driver_baseline_revenue": 4915.52,
                "driver_min_guaranteed_floor": 5898.62,
                "driver_final_payout": 5906.88,
                "driver_gain_over_baseline_pct": 20.2,
                "driver_extra_earnings_inr": 991.36,
                "total_shipper_revenue": 1321.81,
                "total_msme_savings_inr": 440.6,
                "platform_fee_inr": 330.45,
                "empty_km_saved": 153.61,
                "co2_cut_kg": 104.45,
                "detour_km": 0.58,
                "shipper_breakdowns": [
                    {
                        "demand_id": 1,
                        "shipper_name": "Maa Janaki Agro Mills (Patna)",
                        "pickup_city": "Patna",
                        "drop_city": "Darbhanga",
                        "weight_tonnes": 2.0,
                        "chargeable_weight_tonnes": 2.0,
                        "raw_solo_price": 1312.41,
                        "final_pooled_price": 984.31,
                        "savings_inr": 328.1,
                        "savings_pct": 25.0
                    },
                    {
                        "demand_id": 2,
                        "shipper_name": "Mithila Handloom & Crafts Co.",
                        "pickup_city": "Darbhanga",
                        "drop_city": "Madhubani",
                        "weight_tonnes": 1.0,
                        "chargeable_weight_tonnes": 1.0,
                        "raw_solo_price": 450.0,
                        "final_pooled_price": 337.5,
                        "savings_inr": 112.5,
                        "savings_pct": 25.0
                    }
                ]
            },
            empty_km_saved=153.61,
            co2_cut_kg=104.45,
            total_trip_km=154.19,
            baseline_direct_km=153.61,
            detour_pct=0.38,
            status="optimized"
        )
        db.add(ct)
        db.commit()

        print("[Seed] Creating Customer Support & Dispute Resolution Tickets...")
        # 7. Support Tickets & Threaded Messages
        ticket1 = models.SupportTicket(
            ticket_number="TKT-489201",
            user_id=consumers[0].id,
            demand_id=created_demands[0].id,
            category="DELAYED_SHIPMENT",
            priority="HIGH",
            status="IN_REVIEW",
            subject="Patna to Darbhanga agro consignment slight ETA delay inquiry",
            description="Our customer at Darbhanga Mandi requested real-time status update as the truck was scheduled to arrive by 4 PM.",
            evidence_photos=["https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400"]
        )
        db.add(ticket1)
        db.commit()
        db.refresh(ticket1)

        msg1 = models.TicketMessage(
            ticket_id=ticket1.id,
            sender_id=consumers[0].id,
            sender_role="CONSUMER",
            sender_name="Maa Janaki Agro Mills (Patna)",
            message="Please confirm if truck BR-01-GB-4592 is encountering any highway congestion on NH-27."
        )
        msg2 = models.TicketMessage(
            ticket_id=ticket1.id,
            sender_id=providers[3].id,
            sender_role="SUPPORT_AGENT",
            sender_name="Saathi Support Desk (Amitabh Verma)",
            message="Hello! Telematics indicates truck is progressing at 48 km/h and has cleared Hajipur toll. Revised arrival ETA is 4:25 PM."
        )
        db.add(msg1)
        db.add(msg2)

        ticket2 = models.SupportTicket(
            ticket_number="TKT-312948",
            user_id=consumers[1].id,
            demand_id=created_demands[1].id,
            category="PRICING_ISSUE",
            priority="MEDIUM",
            status="RESOLVED",
            subject="Invoice pooling discount clarification for handicraft shipment",
            description="Inquired regarding how the 25% MSME backhaul pooling discount was reflected in the final E-Way bill invoice."
        )
        db.add(ticket2)
        db.commit()
        db.refresh(ticket2)

        msg3 = models.TicketMessage(
            ticket_id=ticket2.id,
            sender_id=consumers[1].id,
            sender_role="CONSUMER",
            sender_name="Mithila Handloom & Crafts Co.",
            message="Kindly provide breakdown of GST and fuel surcharge against the base pooled rate."
        )
        msg4 = models.TicketMessage(
            ticket_id=ticket2.id,
            sender_id=providers[3].id,
            sender_role="SUPPORT_AGENT",
            sender_name="Saathi Support Desk",
            message="Breakdown updated in invoice portal. Total savings of ₹112.50 (25%) applied successfully."
        )
        db.add(msg3)
        db.add(msg4)
        db.commit()

        print("[Seed] Enterprise database successfully initialized with demo dataset!")
    except Exception as e:
        print(f"[Seed Error] {e}")
        db.rollback()
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    run_seed()
