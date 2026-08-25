import sys
import os
import time
import random
import unittest
from fastapi.testclient import TestClient

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from main import app
from optimizer import (
    OptimizationEngine,
    CITY_COORDINATES,
    calculate_distance_km,
    optimizer_instance
)
from pricing import (
    calculate_shipper_quote,
    calculate_chargeable_weight,
    calculate_consolidated_trip_economics,
    DEFAULT_BASE_RATE_PER_TONNE_KM,
    DRIVER_REVENUE_FLOOR_FACTOR,
    DEFAULT_POOLING_DISCOUNT_RATIO
)
from routing_service import routing_engine, calculate_haversine_distance
from seed import run_seed

class TestLastMileSaathiEnterprise(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        print("\n=======================================================")
        print(" [TEST SETUP] Initializing Database for Enterprise Test Suite...")
        print("=======================================================")
        run_seed()
        cls.client = TestClient(app)
        cls.optimizer = OptimizationEngine(time_limit_seconds=2.0)

    # -------------------------------------------------------------
    # 1. Volumetric Chargeable Weight & Pricing Engine Test
    # -------------------------------------------------------------
    def test_volumetric_chargeable_weight(self):
        """Verify that cargo with high volume / low density is governed by volumetric weight."""
        # 100 kg package with 2.0m x 1.5m x 1.0m = 3.0 m3 volume -> Volumetric weight = 3.0 * 250 = 750 kg (0.75 T)
        res = calculate_chargeable_weight(actual_weight_tonnes=0.1, length_m=2.0, width_m=1.5, height_m=1.0)
        self.assertTrue(res["is_volumetric_governed"])
        self.assertEqual(res["chargeable_weight_tonnes"], 0.75)
        self.assertEqual(res["volume_m3"], 3.0)

        # Dense cargo: 5.0 tonnes in 1.0 m3 -> Actual weight governs
        res_dense = calculate_chargeable_weight(actual_weight_tonnes=5.0, length_m=1.0, width_m=1.0, height_m=1.0)
        self.assertFalse(res_dense["is_volumetric_governed"])
        self.assertEqual(res_dense["chargeable_weight_tonnes"], 5.0)

    def test_ltl_vs_ftl_pricing_quote(self):
        """Verify LTL pooling discounts vs FTL dedicated pricing."""
        p_coords = CITY_COORDINATES["Patna"]
        d_coords = CITY_COORDINATES["Darbhanga"]

        # LTL quote with 25% pooling discount
        ltl_quote = calculate_shipper_quote(
            pickup_coords=p_coords,
            drop_coords=d_coords,
            weight_tonnes=2.0,
            booking_mode="LTL"
        )
        self.assertEqual(ltl_quote["booking_mode"], "LTL")
        self.assertEqual(ltl_quote["pooling_discount_pct"], 25.0)
        self.assertGreater(ltl_quote["raw_solo_price"], ltl_quote["final_pooled_price"])

        # FTL dedicated quote
        ftl_quote = calculate_shipper_quote(
            pickup_coords=p_coords,
            drop_coords=d_coords,
            weight_tonnes=2.0,
            booking_mode="FTL",
            cargo_segment="LCV (0.5T - 2.5T)"
        )
        self.assertEqual(ftl_quote["booking_mode"], "FTL")
        self.assertEqual(ftl_quote["pooling_discount_pct"], 0.0)

    # -------------------------------------------------------------
    # 2. Multi-Vehicle CVRP & Fleet Optimization Solver Test
    # -------------------------------------------------------------
    def test_multi_vehicle_cvrp_solver(self):
        """Verify multi-truck CVRP solver allocates multiple shipments across fleet."""
        vehicles = [
            {
                "id": 1,
                "driver_name": "Ramesh Kumar",
                "vehicle_number": "BR-01-GB-4592",
                "origin_city": "Patna",
                "dest_city": "Madhubani",
                "origin_coords": CITY_COORDINATES["Patna"],
                "dest_coords": CITY_COORDINATES["Madhubani"],
                "max_weight_tonnes": 10.0,
                "max_volume_m3": 32.0,
                "current_weight_tonnes": 6.0,
                "current_volume_m3": 18.0,
                "detour_threshold_pct": 15.0,
                "base_fare_per_km": 32.0,
                "service_mode": "STANDARD_POOLING"
            },
            {
                "id": 2,
                "driver_name": "Santosh Yadav",
                "vehicle_number": "BR-06-PA-8812",
                "origin_city": "Muzaffarpur",
                "dest_city": "Samastipur",
                "origin_coords": CITY_COORDINATES["Muzaffarpur"],
                "dest_coords": CITY_COORDINATES["Samastipur"],
                "max_weight_tonnes": 3.5,
                "max_volume_m3": 14.0,
                "current_weight_tonnes": 1.0,
                "current_volume_m3": 4.0,
                "detour_threshold_pct": 15.0,
                "base_fare_per_km": 26.0,
                "service_mode": "STANDARD_POOLING"
            }
        ]

        demands = [
            {
                "id": 1,
                "shipper_name": "Agro Mills",
                "pickup_city": "Patna",
                "drop_city": "Darbhanga",
                "pickup_coords": CITY_COORDINATES["Patna"],
                "drop_coords": CITY_COORDINATES["Darbhanga"],
                "weight_tonnes": 2.0,
                "cubic_volume_m3": 4.2,
                "urgency": "standard"
            },
            {
                "id": 2,
                "shipper_name": "Muzaffarpur Spares",
                "pickup_city": "Muzaffarpur",
                "drop_city": "Samastipur",
                "pickup_coords": CITY_COORDINATES["Muzaffarpur"],
                "drop_coords": CITY_COORDINATES["Samastipur"],
                "weight_tonnes": 0.8,
                "cubic_volume_m3": 1.5,
                "urgency": "standard"
            }
        ]

        res = optimizer_instance.solve_multi_vehicle_cvrp(vehicles, demands)
        self.assertGreaterEqual(res["total_vehicles_assigned"], 1)
        self.assertGreaterEqual(res["total_demands_allocated"], 1)

    # -------------------------------------------------------------
    # 3. Role-Based Authentication & Registration API Tests
    # -------------------------------------------------------------
    def test_consumer_registration_and_login(self):
        """Test Consumer registration and JWT login flow."""
        phone = f"+91-9900{random.randint(100000, 999999)}"
        email = f"test.consumer{random.randint(100, 999)}@test.com"

        reg_res = self.client.post("/api/auth/register/consumer", json={
            "name": "Test Consumer Corp",
            "phone": phone,
            "email": email,
            "password": "securepassword123",
            "company_name": "Test Consumer Corp LLP",
            "gst_number": "10TEST1234F1Z1"
        })
        self.assertEqual(reg_res.status_code, 200)
        reg_data = reg_res.json()
        self.assertIn("access_token", reg_data)
        self.assertEqual(reg_data["user"]["role"], "CONSUMER")

        # Test login with credentials
        login_res = self.client.post("/api/auth/login", json={
            "login": phone,
            "password": "securepassword123"
        })
        self.assertEqual(login_res.status_code, 200)
        self.assertIn("access_token", login_res.json())

    def test_vehicle_owner_multi_vehicle_registration(self):
        """Test Vehicle Owner registration with multi-vehicle fleet array."""
        phone = f"+91-9911{random.randint(100000, 999999)}"
        reg_res = self.client.post("/api/auth/register/vehicle-owner", json={
            "name": "Sardar Logistics",
            "phone": phone,
            "password": "password123",
            "company_name": "Sardar Roadlines",
            "driving_license_no": "DL-102022008412",
            "vehicles": [
                {
                    "plate_number": f"PB-10-XY-{random.randint(1000, 9999)}",
                    "vehicle_model": "Tata Signa 2823",
                    "vehicle_type": "HCV (7.5T - 16T)",
                    "max_payload_kg": 16000,
                    "max_volume_m3": 45,
                    "length_m": 8.5,
                    "width_m": 2.5,
                    "height_m": 2.4
                }
            ]
        })
        self.assertEqual(reg_res.status_code, 200)
        data = reg_res.json()
        self.assertEqual(data["user"]["role"], "VEHICLE_OWNER")

    # -------------------------------------------------------------
    # 4. Support & Dispute Resolution Module Tests
    # -------------------------------------------------------------
    def test_support_ticket_lifecycle(self):
        """Test creating a dispute ticket, sending chat messages, and status updates."""
        # 1. Create ticket
        tkt_res = self.client.post("/api/support/tickets", json={
            "user_id": 1,
            "demand_id": 1,
            "category": "DELAYED_SHIPMENT",
            "priority": "HIGH",
            "subject": "Delay inquiry for Makhana shipment",
            "description": "Consignment has not arrived at Darbhanga hub on time.",
            "evidence_photos": ["https://example.com/photo1.jpg"]
        })
        self.assertEqual(tkt_res.status_code, 200)
        tkt = tkt_res.json()
        self.assertIn("ticket_number", tkt)
        self.assertEqual(tkt["status"], "OPEN")
        ticket_id = tkt["id"]

        # 2. Post reply in ticket thread
        msg_res = self.client.post(f"/api/support/tickets/{ticket_id}/messages", json={
            "message": "We have checked with the driver; traffic at bridge was cleared."
        })
        self.assertEqual(msg_res.status_code, 200)
        self.assertEqual(msg_res.json()["ticket_id"], ticket_id)

        # 3. Update status
        status_res = self.client.patch(f"/api/support/tickets/{ticket_id}/status", json={
            "status": "RESOLVED"
        })
        self.assertEqual(status_res.status_code, 200)
        self.assertEqual(status_res.json()["status"], "RESOLVED")

    # -------------------------------------------------------------
    # 5. Production Routing Engine Test
    # -------------------------------------------------------------
    def test_routing_engine(self):
        """Verify OSRM routing and fallback calculations."""
        route = routing_engine.get_route(
            origin_coords=CITY_COORDINATES["Patna"],
            dest_coords=CITY_COORDINATES["Madhubani"]
        )
        self.assertGreater(route["distance_km"], 100.0)
        self.assertGreater(route["duration_mins"], 60)
        self.assertGreater(len(route["geometry"]), 2)

if __name__ == "__main__":
    unittest.main()
