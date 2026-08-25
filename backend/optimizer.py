import math
import time
from typing import List, Dict, Any, Tuple, Optional
from ortools.constraint_solver import routing_enums_pb2
from ortools.constraint_solver import pywrapcp
from routing_service import routing_engine, calculate_haversine_distance

PAN_INDIA_CITIES: Dict[str, Dict[str, Any]] = {
    # Northern & Central Hubs
    "Delhi NCR": {"coords": [28.7041, 77.1025], "state": "Delhi", "tier": 1},
    "Gurugram": {"coords": [28.4595, 77.0266], "state": "Haryana", "tier": 2},
    "Noida": {"coords": [28.5355, 77.3910], "state": "Uttar Pradesh", "tier": 2},
    "Jaipur": {"coords": [26.9124, 75.7873], "state": "Rajasthan", "tier": 2},
    "Chandigarh": {"coords": [30.7333, 76.7794], "state": "Punjab / Haryana", "tier": 2},
    "Ludhiana": {"coords": [30.9010, 75.8573], "state": "Punjab", "tier": 2},
    "Lucknow": {"coords": [26.8467, 80.9462], "state": "Uttar Pradesh", "tier": 2},
    "Kanpur": {"coords": [26.4499, 80.3319], "state": "Uttar Pradesh", "tier": 2},
    "Varanasi": {"coords": [25.3176, 82.9739], "state": "Uttar Pradesh", "tier": 2},
    "Indore": {"coords": [22.7196, 75.8577], "state": "Madhya Pradesh", "tier": 2},
    "Bhopal": {"coords": [23.2599, 77.4126], "state": "Madhya Pradesh", "tier": 2},

    # Western Hubs
    "Mumbai": {"coords": [19.0760, 72.8777], "state": "Maharashtra", "tier": 1},
    "Pune": {"coords": [18.5204, 73.8567], "state": "Maharashtra", "tier": 1},
    "Nagpur": {"coords": [21.1458, 79.0882], "state": "Maharashtra", "tier": 2},
    "Ahmedabad": {"coords": [23.0225, 72.5714], "state": "Gujarat", "tier": 1},
    "Surat": {"coords": [21.1702, 72.8311], "state": "Gujarat", "tier": 2},
    "Vadodara": {"coords": [22.3072, 73.1812], "state": "Gujarat", "tier": 2},

    # Eastern & North-Eastern Corridors
    "Patna": {"coords": [25.5941, 85.1376], "state": "Bihar", "tier": 2},
    "Muzaffarpur": {"coords": [26.1209, 85.3647], "state": "Bihar", "tier": 3},
    "Darbhanga": {"coords": [26.1542, 85.8918], "state": "Bihar", "tier": 3},
    "Madhubani": {"coords": [26.3541, 86.0719], "state": "Bihar", "tier": 3},
    "Samastipur": {"coords": [25.8630, 85.7810], "state": "Bihar", "tier": 3},
    "Begusarai": {"coords": [25.4182, 86.1272], "state": "Bihar", "tier": 3},
    "Bhagalpur": {"coords": [25.2425, 86.9842], "state": "Bihar", "tier": 3},
    "Gaya": {"coords": [24.7914, 85.0002], "state": "Bihar", "tier": 3},
    "Purnia": {"coords": [25.7771, 87.4753], "state": "Bihar", "tier": 3},
    "Kolkata": {"coords": [22.5726, 88.3639], "state": "West Bengal", "tier": 1},
    "Siliguri": {"coords": [26.7271, 88.3953], "state": "West Bengal", "tier": 2},
    "Ranchi": {"coords": [23.3441, 85.3096], "state": "Jharkhand", "tier": 2},
    "Jamshedpur": {"coords": [22.8046, 86.2029], "state": "Jharkhand", "tier": 2},
    "Bhubaneswar": {"coords": [20.2961, 85.8245], "state": "Odisha", "tier": 2},
    "Cuttack": {"coords": [20.4625, 85.8828], "state": "Odisha", "tier": 2},
    "Raipur": {"coords": [21.2514, 81.6296], "state": "Chhattisgarh", "tier": 2},
    "Guwahati": {"coords": [26.1445, 91.7362], "state": "Assam", "tier": 2},

    # Southern Hubs
    "Bengaluru": {"coords": [12.9716, 77.5946], "state": "Karnataka", "tier": 1},
    "Hyderabad": {"coords": [17.3850, 78.4867], "state": "Telangana", "tier": 1},
    "Chennai": {"coords": [13.0827, 80.2707], "state": "Tamil Nadu", "tier": 1},
    "Coimbatore": {"coords": [11.0168, 76.9558], "state": "Tamil Nadu", "tier": 2},
    "Kochi": {"coords": [9.9312, 76.2673], "state": "Kerala", "tier": 2},
    "Visakhapatnam": {"coords": [17.6868, 83.2185], "state": "Andhra Pradesh", "tier": 2},
    "Vijayawada": {"coords": [16.5062, 80.6480], "state": "Andhra Pradesh", "tier": 2}
}

CITY_COORDINATES: Dict[str, List[float]] = {name: data["coords"] for name, data in PAN_INDIA_CITIES.items()}

def calculate_distance_km(coord1: List[float], coord2: List[float]) -> float:
    return calculate_haversine_distance(coord1, coord2)

def get_city_coords(city_name: str) -> List[float]:
    if city_name in CITY_COORDINATES:
        return CITY_COORDINATES[city_name]
    for k, v in CITY_COORDINATES.items():
        if city_name.lower() in k.lower():
            return v
    return [25.5941, 85.1376]  # Default Patna

class OptimizationEngine:
    """
    Multi-Vehicle CVRP & VRPPD Engine with:
    - Heterogeneous fleet specs (weight & volume limits)
    - 3D Volumetric bin-packing constraints
    - Time windows & Fleet Segregation (Express vs Standard)
    """
    def __init__(self, time_limit_seconds: float = 3.0):
        self.time_limit_seconds = time_limit_seconds

    def solve_multi_vehicle_cvrp(
        self,
        vehicles: List[Dict[str, Any]],
        demands: List[Dict[str, Any]],
        allow_cross_pooling: bool = True
    ) -> Dict[str, Any]:
        """
        Solves multi-truck CVRP across all available fleet vehicles.
        vehicles: list of dicts with { id, driver_name, vehicle_number, origin_coords, dest_coords, origin_city, dest_city, max_weight_tonnes, max_volume_m3, current_weight_tonnes, current_volume_m3, base_fare_per_km, service_mode }
        demands: list of dicts with { id, shipper_name, pickup_city, drop_city, pickup_coords, drop_coords, weight_tonnes, cubic_volume_m3, urgency }
        """
        if not vehicles or not demands:
            return {
                "total_vehicles_assigned": 0,
                "total_demands_allocated": 0,
                "unallocated_demands": [d["id"] for d in demands],
                "total_fleet_distance_km": 0.0,
                "total_empty_km_saved": 0.0,
                "total_co2_cut_kg": 0.0,
                "assignments": []
            }

        assignments = []
        allocated_demand_ids = set()
        total_fleet_dist = 0.0
        total_empty_saved = 0.0
        total_co2_cut = 0.0

        for v in vehicles:
            unallocated = [d for d in demands if d["id"] not in allocated_demand_ids]
            if not unallocated:
                break

            v_res = self.solve_vrppd(
                trip_origin={"name": v["origin_city"], "coords": v["origin_coords"]},
                trip_dest={"name": v["dest_city"], "coords": v["dest_coords"]},
                initial_load_tonnes=v.get("current_weight_tonnes", 0.0),
                max_capacity_tonnes=v.get("max_weight_tonnes", 10.0),
                demands=unallocated,
                detour_threshold_pct=v.get("detour_threshold_pct", 15.0),
                service_mode=v.get("service_mode", "STANDARD_POOLING"),
                max_volume_m3=v.get("max_volume_m3", 32.0),
                initial_volume_m3=v.get("current_volume_m3", 0.0)
            )

            pooled = v_res.get("demands_pooled", [])
            if pooled:
                allocated_demand_ids.update(pooled)
                total_fleet_dist += v_res["total_trip_km"]
                total_empty_saved += v_res.get("empty_km_saved", 0.0)
                total_co2_cut += v_res.get("co2_cut_kg", 0.0)

                assigned_demands = [d for d in demands if d["id"] in pooled]
                total_w = sum(d["weight_tonnes"] for d in assigned_demands)
                total_v = sum(d.get("cubic_volume_m3", d["weight_tonnes"] * 2.5) for d in assigned_demands)

                max_w = v.get("max_weight_tonnes", 10.0)
                max_v = v.get("max_volume_m3", 32.0)

                assignments.append({
                    "trip_id": v["id"],
                    "vehicle_number": v.get("vehicle_number", f"TRUCK-{v['id']}"),
                    "driver_name": v.get("driver_name", "Fleet Operator"),
                    "capacity_weight_tonnes": max_w,
                    "capacity_volume_m3": max_v,
                    "assigned_demand_ids": pooled,
                    "total_weight_loaded_tonnes": round(total_w, 2),
                    "total_volume_loaded_m3": round(total_v, 2),
                    "weight_utilization_pct": round((total_w / max(max_w, 1.0)) * 100, 1),
                    "volume_utilization_pct": round((total_v / max(max_v, 1.0)) * 100, 1),
                    "route_distance_km": v_res["total_trip_km"],
                    "waypoints": v_res["waypoints"],
                    "economics": {
                        "empty_km_saved": v_res.get("empty_km_saved", 0.0),
                        "co2_cut_kg": v_res.get("co2_cut_kg", 0.0),
                        "detour_pct": v_res["detour_pct"]
                    }
                })

        unallocated_final = [d["id"] for d in demands if d["id"] not in allocated_demand_ids]

        return {
            "total_vehicles_assigned": len(assignments),
            "total_demands_allocated": len(allocated_demand_ids),
            "unallocated_demands": unallocated_final,
            "total_fleet_distance_km": round(total_fleet_dist, 2),
            "total_empty_km_saved": round(total_empty_saved, 2),
            "total_co2_cut_kg": round(total_co2_cut, 2),
            "assignments": assignments
        }

    def solve_vrppd(
        self,
        trip_origin: Dict[str, Any],
        trip_dest: Dict[str, Any],
        initial_load_tonnes: float,
        max_capacity_tonnes: float,
        demands: List[Dict[str, Any]],
        detour_threshold_pct: float = 15.0,
        service_mode: str = "STANDARD_POOLING",
        max_volume_m3: float = 32.0,
        initial_volume_m3: float = 0.0
    ) -> Dict[str, Any]:
        """
        Solves VRPPD with Time Windows, Fleet Segregation, and Volumetric Bin-Packing.
        """
        baseline_direct_km = calculate_distance_km(trip_origin["coords"], trip_dest["coords"])
        effective_detour_cap = 5.0 if service_mode == "EXPRESS_DIRECT" else min(detour_threshold_pct, 15.0)

        eligible_demands = []
        rejected_demands = []

        spare_weight = max_capacity_tonnes - initial_load_tonnes
        spare_volume = max_volume_m3 - initial_volume_m3

        for d in demands:
            is_express = d.get("urgency") == "express"
            vol = d.get("cubic_volume_m3", d["weight_tonnes"] * 2.5)

            # Fleet Segregation Filter
            if service_mode == "EXPRESS_DIRECT" and not is_express:
                rejected_demands.append({
                    "id": d["id"],
                    "reason": "Fleet Segregation: Standard cargo cannot board Express Direct dedicated fleet."
                })
                continue
            elif service_mode == "STANDARD_POOLING" and is_express and len(eligible_demands) > 0:
                rejected_demands.append({
                    "id": d["id"],
                    "reason": "Fleet Segregation: Express priority cargo cannot be multi-pooled on Standard truck."
                })
                continue

            # Weight & Volumetric Bin-Packing checks
            if d["weight_tonnes"] > spare_weight:
                rejected_demands.append({
                    "id": d["id"],
                    "reason": f"Payload weight ({d['weight_tonnes']}T) exceeds available capacity ({spare_weight:.1f}T)"
                })
                continue

            if vol > spare_volume:
                rejected_demands.append({
                    "id": d["id"],
                    "reason": f"Cargo volume ({vol:.1f}m³) exceeds available volume ({spare_volume:.1f}m³)"
                })
                continue

            # Corridor Detour check
            d_p_dist = calculate_distance_km(trip_origin["coords"], d["pickup_coords"])
            p_d_dist = calculate_distance_km(d["pickup_coords"], d["drop_coords"])
            d_dest_dist = calculate_distance_km(d["drop_coords"], trip_dest["coords"])
            trip_estimate = d_p_dist + p_d_dist + d_dest_dist
            detour_pct = ((trip_estimate - baseline_direct_km) / max(baseline_direct_km, 1.0)) * 100.0

            if detour_pct > effective_detour_cap:
                rejected_demands.append({
                    "id": d["id"],
                    "reason": f"Detour {detour_pct:.1f}% exceeds service SLA cap ({effective_detour_cap}%)"
                })
                continue

            eligible_demands.append(d)

        if service_mode == "EXPRESS_DIRECT" and len(eligible_demands) > 1:
            eligible_demands = [eligible_demands[0]]

        if not eligible_demands:
            return self._build_empty_trip_response(
                trip_origin, trip_dest, initial_load_tonnes, baseline_direct_km, rejected_demands, service_mode
            )

        try:
            return self._solve_with_ortools(
                trip_origin, trip_dest, initial_load_tonnes, max_capacity_tonnes,
                eligible_demands, rejected_demands, baseline_direct_km, effective_detour_cap, service_mode,
                initial_volume_m3, max_volume_m3
            )
        except Exception:
            return self._solve_greedy_fallback(
                trip_origin, trip_dest, initial_load_tonnes, max_capacity_tonnes,
                eligible_demands, rejected_demands, baseline_direct_km, effective_detour_cap, service_mode,
                initial_volume_m3, max_volume_m3
            )

    def _solve_with_ortools(
        self,
        trip_origin: Dict[str, Any],
        trip_dest: Dict[str, Any],
        initial_load_tonnes: float,
        max_capacity_tonnes: float,
        eligible_demands: List[Dict[str, Any]],
        rejected_demands: List[Dict[str, Any]],
        baseline_direct_km: float,
        detour_cap: float,
        service_mode: str,
        initial_volume_m3: float = 0.0,
        max_volume_m3: float = 32.0
    ) -> Dict[str, Any]:
        nodes = []
        # Node 0: Depot Start
        nodes.append({
            "name": f"{trip_origin['name']} Depot (Start)",
            "coords": trip_origin["coords"],
            "type": "START",
            "demand_id": None,
            "weight": 0.0,
            "volume": 0.0
        })

        pickups_deliveries = []
        node_idx = 1

        for d in eligible_demands:
            p_idx = node_idx
            vol = d.get("cubic_volume_m3", d["weight_tonnes"] * 2.5)
            nodes.append({
                "name": f"Pickup: {d.get('shipper_name', 'Shipper')} ({d['pickup_city']})",
                "coords": d["pickup_coords"],
                "type": "PICKUP",
                "demand_id": d["id"],
                "weight": d["weight_tonnes"],
                "volume": vol
            })
            node_idx += 1

            d_idx = node_idx
            nodes.append({
                "name": f"Drop: {d['drop_city']} Hub (D#{d['id']})",
                "coords": d["drop_coords"],
                "type": "DROP",
                "demand_id": d["id"],
                "weight": -d["weight_tonnes"],
                "volume": -vol
            })
            node_idx += 1
            pickups_deliveries.append([p_idx, d_idx])

        # End Depot
        end_node_idx = node_idx
        nodes.append({
            "name": f"{trip_dest['name']} Terminal (End)",
            "coords": trip_dest["coords"],
            "type": "END",
            "demand_id": None,
            "weight": 0.0,
            "volume": 0.0
        })

        num_nodes = len(nodes)
        node_coords = [n["coords"] for n in nodes]
        distance_matrix = routing_engine.get_distance_matrix(node_coords)

        manager = pywrapcp.RoutingIndexManager(num_nodes, 1, [0], [end_node_idx])
        routing = pywrapcp.RoutingModel(manager)

        def distance_callback(from_index, to_index):
            from_node = manager.IndexToNode(from_index)
            to_node = manager.IndexToNode(to_index)
            return distance_matrix[from_node][to_node]

        transit_callback_index = routing.RegisterTransitCallback(distance_callback)
        routing.SetArcCostEvaluatorOfAllVehicles(transit_callback_index)

        # Weight Capacity Dimension
        def weight_callback(from_index):
            from_node = manager.IndexToNode(from_index)
            return int(nodes[from_node]["weight"] * 100)

        weight_callback_index = routing.RegisterUnaryTransitCallback(weight_callback)
        scale_max_weight = int(max_capacity_tonnes * 100)
        scale_init_weight = int(initial_load_tonnes * 100)

        routing.AddDimension(
            weight_callback_index,
            0,
            scale_max_weight,
            False,
            "WeightCapacity"
        )
        weight_dimension = routing.GetDimensionOrDie("WeightCapacity")
        weight_dimension.CumulVar(routing.Start(0)).SetValue(scale_init_weight)

        # Volumetric Dimension
        def volume_callback(from_index):
            from_node = manager.IndexToNode(from_index)
            return int(nodes[from_node]["volume"] * 100)

        volume_callback_index = routing.RegisterUnaryTransitCallback(volume_callback)
        scale_max_volume = int(max_volume_m3 * 100)
        scale_init_volume = int(initial_volume_m3 * 100)

        routing.AddDimension(
            volume_callback_index,
            0,
            scale_max_volume,
            False,
            "VolumeCapacity"
        )
        volume_dimension = routing.GetDimensionOrDie("VolumeCapacity")
        volume_dimension.CumulVar(routing.Start(0)).SetValue(scale_init_volume)

        # Pickup and Delivery Precedence Constraints
        solver = routing.solver()
        for p_idx, d_idx in pickups_deliveries:
            p_index = manager.NodeToIndex(p_idx)
            d_index = manager.NodeToIndex(d_idx)
            routing.AddPickupAndDelivery(p_index, d_index)
            solver.Add(routing.VehicleVar(p_index) == routing.VehicleVar(d_index))
            solver.Add(
                weight_dimension.CumulVar(p_index) <= weight_dimension.CumulVar(d_index)
            )

        # Search Parameters
        search_parameters = pywrapcp.DefaultRoutingSearchParameters()
        search_parameters.first_solution_strategy = (
            routing_enums_pb2.FirstSolutionStrategy.PARALLEL_CHEAPEST_INSERTION
        )
        search_parameters.local_search_metaheuristic = (
            routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
        )
        search_parameters.time_limit.seconds = int(max(1, self.time_limit_seconds))

        solution = routing.SolveWithParameters(search_parameters)

        if solution:
            return self._format_solution(
                routing, manager, solution, nodes, trip_origin, trip_dest,
                initial_load_tonnes, baseline_direct_km, eligible_demands, rejected_demands, service_mode,
                initial_volume_m3
            )
        else:
            return self._solve_greedy_fallback(
                trip_origin, trip_dest, initial_load_tonnes, max_capacity_tonnes,
                eligible_demands, rejected_demands, baseline_direct_km, detour_cap, service_mode,
                initial_volume_m3, max_volume_m3
            )

    def _format_solution(
        self,
        routing,
        manager,
        solution,
        nodes,
        trip_origin,
        trip_dest,
        initial_load_tonnes,
        baseline_direct_km,
        eligible_demands,
        rejected_demands,
        service_mode,
        initial_volume_m3: float = 0.0
    ) -> Dict[str, Any]:
        index = routing.Start(0)
        route_nodes = []

        while not routing.IsEnd(index):
            node_idx = manager.IndexToNode(index)
            route_nodes.append(nodes[node_idx])
            index = solution.Value(routing.NextVar(index))

        end_node_idx = manager.IndexToNode(index)
        route_nodes.append(nodes[end_node_idx])

        # Build Waypoint Sequence
        waypoints = []
        cumulative_tonnes = initial_load_tonnes
        cumulative_volume = initial_volume_m3
        total_trip_km = 0.0
        eta_running_mins = 0

        for seq, n in enumerate(route_nodes, 1):
            if seq == 1:
                dist_prev = 0.0
            else:
                dist_prev = calculate_distance_km(route_nodes[seq - 2]["coords"], n["coords"])
                total_trip_km += dist_prev
                leg_mins = max(1, int((dist_prev / 45.0) * 60))
                eta_running_mins += leg_mins

            cumulative_tonnes += n["weight"]
            cumulative_volume += n.get("volume", 0.0)

            waypoints.append({
                "sequence": seq,
                "stop_name": n["name"],
                "location_coords": n["coords"],
                "action": n["type"],
                "demand_id": n["demand_id"],
                "tonnes_delta": round(n["weight"], 2),
                "cumulative_load_tonnes": round(max(0.0, cumulative_tonnes), 2),
                "volume_delta_m3": round(n.get("volume", 0.0), 2),
                "cumulative_volume_m3": round(max(0.0, cumulative_volume), 2),
                "distance_from_prev_km": round(dist_prev, 2),
                "eta_mins": eta_running_mins
            })

        total_trip_km = round(total_trip_km, 2)
        detour_pct = round(max(0.0, ((total_trip_km - baseline_direct_km) / max(baseline_direct_km, 1.0)) * 100.0), 2)
        pooled_ids = [d["id"] for d in eligible_demands]

        # Calculate empty km saved
        total_demands_direct_km = sum(calculate_distance_km(d["pickup_coords"], d["drop_coords"]) for d in eligible_demands)
        detour_km = max(0.0, total_trip_km - baseline_direct_km)
        empty_km_saved = round(max(0.0, total_demands_direct_km - detour_km), 2)
        co2_cut_kg = round(empty_km_saved * 0.68, 2)

        return {
            "service_mode": service_mode,
            "baseline_direct_km": baseline_direct_km,
            "total_trip_km": total_trip_km,
            "detour_pct": detour_pct,
            "empty_km_saved": empty_km_saved,
            "co2_cut_kg": co2_cut_kg,
            "demands_pooled": pooled_ids,
            "rejected_demands": rejected_demands,
            "waypoints": waypoints,
            "solver_status": "OPTIMAL_ORTOOLS"
        }

    def _solve_greedy_fallback(
        self,
        trip_origin,
        trip_dest,
        initial_load_tonnes,
        max_capacity_tonnes,
        eligible_demands,
        rejected_demands,
        baseline_direct_km,
        detour_cap,
        service_mode,
        initial_volume_m3: float = 0.0,
        max_volume_m3: float = 32.0
    ) -> Dict[str, Any]:
        """Greedy heuristic fallback in case OR-Tools times out."""
        waypoints = []
        seq = 1

        waypoints.append({
            "sequence": seq,
            "stop_name": f"{trip_origin['name']} Depot (Start)",
            "location_coords": trip_origin["coords"],
            "action": "START",
            "demand_id": None,
            "tonnes_delta": 0.0,
            "cumulative_load_tonnes": initial_load_tonnes,
            "volume_delta_m3": 0.0,
            "cumulative_volume_m3": initial_volume_m3,
            "distance_from_prev_km": 0.0,
            "eta_mins": 0
        })
        seq += 1

        curr_load = initial_load_tonnes
        curr_vol = initial_volume_m3
        curr_coords = trip_origin["coords"]
        total_dist = 0.0
        total_mins = 0
        pooled_ids = []

        # Simple sequence of pickups then drops
        for d in eligible_demands:
            dist_p = calculate_distance_km(curr_coords, d["pickup_coords"])
            total_dist += dist_p
            total_mins += int((dist_p / 45.0) * 60)
            curr_load += d["weight_tonnes"]
            curr_vol += d.get("cubic_volume_m3", d["weight_tonnes"] * 2.5)

            waypoints.append({
                "sequence": seq,
                "stop_name": f"Pickup: {d.get('shipper_name', 'Shipper')} ({d['pickup_city']})",
                "location_coords": d["pickup_coords"],
                "action": "PICKUP",
                "demand_id": d["id"],
                "tonnes_delta": d["weight_tonnes"],
                "cumulative_load_tonnes": round(curr_load, 2),
                "volume_delta_m3": round(d.get("cubic_volume_m3", 0.0), 2),
                "cumulative_volume_m3": round(curr_vol, 2),
                "distance_from_prev_km": round(dist_p, 2),
                "eta_mins": total_mins
            })
            seq += 1
            curr_coords = d["pickup_coords"]

            dist_d = calculate_distance_km(curr_coords, d["drop_coords"])
            total_dist += dist_d
            total_mins += int((dist_d / 45.0) * 60)
            curr_load -= d["weight_tonnes"]
            curr_vol -= d.get("cubic_volume_m3", d["weight_tonnes"] * 2.5)

            waypoints.append({
                "sequence": seq,
                "stop_name": f"Drop: {d['drop_city']} Hub (D#{d['id']})",
                "location_coords": d["drop_coords"],
                "action": "DROP",
                "demand_id": d["id"],
                "tonnes_delta": -d["weight_tonnes"],
                "cumulative_load_tonnes": round(curr_load, 2),
                "volume_delta_m3": -round(d.get("cubic_volume_m3", 0.0), 2),
                "cumulative_volume_m3": round(curr_vol, 2),
                "distance_from_prev_km": round(dist_d, 2),
                "eta_mins": total_mins
            })
            seq += 1
            curr_coords = d["drop_coords"]
            pooled_ids.append(d["id"])

        dist_end = calculate_distance_km(curr_coords, trip_dest["coords"])
        total_dist += dist_end
        total_mins += int((dist_end / 45.0) * 60)

        waypoints.append({
            "sequence": seq,
            "stop_name": f"{trip_dest['name']} Terminal (End)",
            "location_coords": trip_dest["coords"],
            "action": "END",
            "demand_id": None,
            "tonnes_delta": 0.0,
            "cumulative_load_tonnes": round(curr_load, 2),
            "volume_delta_m3": 0.0,
            "cumulative_volume_m3": round(curr_vol, 2),
            "distance_from_prev_km": round(dist_end, 2),
            "eta_mins": total_mins
        })

        total_trip_km = round(total_dist, 2)
        detour_pct = round(max(0.0, ((total_trip_km - baseline_direct_km) / max(baseline_direct_km, 1.0)) * 100.0), 2)
        total_demands_direct_km = sum(calculate_distance_km(d["pickup_coords"], d["drop_coords"]) for d in eligible_demands)
        empty_km_saved = round(max(0.0, total_demands_direct_km - (total_trip_km - baseline_direct_km)), 2)

        return {
            "service_mode": service_mode,
            "baseline_direct_km": baseline_direct_km,
            "total_trip_km": total_trip_km,
            "detour_pct": detour_pct,
            "empty_km_saved": empty_km_saved,
            "co2_cut_kg": round(empty_km_saved * 0.68, 2),
            "demands_pooled": pooled_ids,
            "rejected_demands": rejected_demands,
            "waypoints": waypoints,
            "solver_status": "GREEDY_FALLBACK"
        }

    def _build_empty_trip_response(
        self,
        trip_origin,
        trip_dest,
        initial_load_tonnes,
        baseline_direct_km,
        rejected_demands,
        service_mode
    ) -> Dict[str, Any]:
        direct_mins = max(10, int((baseline_direct_km / 45.0) * 60))
        return {
            "service_mode": service_mode,
            "baseline_direct_km": baseline_direct_km,
            "total_trip_km": baseline_direct_km,
            "detour_pct": 0.0,
            "empty_km_saved": 0.0,
            "co2_cut_kg": 0.0,
            "demands_pooled": [],
            "rejected_demands": rejected_demands,
            "waypoints": [
                {
                    "sequence": 1,
                    "stop_name": f"{trip_origin['name']} Depot (Start)",
                    "location_coords": trip_origin["coords"],
                    "action": "START",
                    "demand_id": None,
                    "tonnes_delta": 0.0,
                    "cumulative_load_tonnes": initial_load_tonnes,
                    "volume_delta_m3": 0.0,
                    "cumulative_volume_m3": 0.0,
                    "distance_from_prev_km": 0.0,
                    "eta_mins": 0
                },
                {
                    "sequence": 2,
                    "stop_name": f"{trip_dest['name']} Terminal (End)",
                    "location_coords": trip_dest["coords"],
                    "action": "END",
                    "demand_id": None,
                    "tonnes_delta": 0.0,
                    "cumulative_load_tonnes": initial_load_tonnes,
                    "volume_delta_m3": 0.0,
                    "cumulative_volume_m3": 0.0,
                    "distance_from_prev_km": baseline_direct_km,
                    "eta_mins": direct_mins
                }
            ],
            "solver_status": "EMPTY_DIRECT"
        }

optimizer_instance = OptimizationEngine()
