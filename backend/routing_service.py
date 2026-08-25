import math
import logging
from typing import List, Dict, Any, Tuple, Optional
import httpx

logger = logging.getLogger("RoutingService")

# In-memory LRU cache for route lookups
_ROUTE_CACHE: Dict[str, Dict[str, Any]] = {}

def calculate_haversine_distance(coord1: List[float], coord2: List[float]) -> float:
    """
    Spherical Great-Circle Haversine formula with highway winding curvature factor (1.15x).
    coord format: [lat, lng]
    """
    lat1, lon1 = coord1
    lat2, lon2 = coord2
    R = 6371.0  # Earth's radius in km

    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (
        math.sin(dlat / 2.0) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlon / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    direct_km = R * c
    return round(direct_km * 1.15, 2)

class RoutingService:
    """
    Production-grade routing engine integrating OSRM API with resilient
    spherical Haversine fallback and high-density polyline geometry generation.
    """
    def __init__(self, primary_url: str = "https://router.project-osrm.org"):
        self.mirrors = [
            primary_url.rstrip("/"),
            "https://routing.openstreetmap.de/routed-car"
        ]
        self.timeout = httpx.Timeout(6.0, connect=3.0)

    def get_route(
        self,
        origin_coords: List[float],
        dest_coords: List[float],
        waypoints: Optional[List[List[float]]] = None
    ) -> Dict[str, Any]:
        """
        Fetches driving route between origin, optional intermediate waypoints, and destination.
        Returns:
            - distance_km (float)
            - duration_mins (int)
            - geometry: list of [lat, lng] points along the road network
            - steps: turn-by-turn maneuvers
            - source: 'OSRM_API' or 'HAVERSINE_SYNTHESIS'
        """
        all_pts = [origin_coords] + (waypoints or []) + [dest_coords]
        cache_key = "_".join([f"{pt[0]:.4f},{pt[1]:.4f}" for pt in all_pts])

        if cache_key in _ROUTE_CACHE:
            return _ROUTE_CACHE[cache_key]

        # OSRM expects coordinates in lon,lat format
        coord_string = ";".join([f"{pt[1]},{pt[0]}" for pt in all_pts])

        # Try OSRM endpoints
        for base_url in self.mirrors:
            url = f"{base_url}/route/v1/driving/{coord_string}?overview=full&geometries=geojson&steps=true"
            try:
                with httpx.Client(timeout=self.timeout) as client:
                    res = client.get(url)
                    if res.status_code == 200:
                        data = res.json()
                        if data.get("code") == "Ok" and data.get("routes"):
                            route = data["routes"][0]
                            dist_km = round(route["distance"] / 1000.0, 2)
                            dur_mins = round(route["duration"] / 60.0)

                            # GeoJSON coordinates are [lng, lat] -> convert to [lat, lng]
                            raw_geom = route["geometry"]["coordinates"]
                            if len(raw_geom) >= 2:
                                geometry = [[pt[1], pt[0]] for pt in raw_geom]

                                steps_summary = []
                                for leg in route.get("legs", []):
                                    for step in leg.get("steps", []):
                                        if step.get("name") or step.get("maneuver", {}).get("instruction"):
                                            steps_summary.append({
                                                "instruction": step.get("maneuver", {}).get("type", "turn"),
                                                "name": step.get("name", "Highway Corridor"),
                                                "distance_km": round(step.get("distance", 0) / 1000.0, 2)
                                            })

                                result = {
                                    "distance_km": max(dist_km, 1.0),
                                    "duration_mins": max(dur_mins, 5),
                                    "geometry": geometry,
                                    "steps": steps_summary,
                                    "source": "OSRM_API"
                                }
                                _ROUTE_CACHE[cache_key] = result
                                return result
            except Exception as e:
                logger.warning(f"OSRM endpoint {base_url} failed: {e}")
                continue

        # Fallback: High-density realistic highway corridor polyline synthesis (35+ waypoints)
        total_dist = 0.0
        synthetic_geom = []
        for i in range(len(all_pts) - 1):
            p1 = all_pts[i]
            p2 = all_pts[i + 1]
            seg_dist = calculate_haversine_distance(p1, p2)
            total_dist += seg_dist

            # Create high density curve points simulating national highway bypasses
            num_subpoints = max(25, int(seg_dist / 4.0))
            for step in range(num_subpoints):
                frac = step / float(num_subpoints)
                inter_lat = p1[0] + (p2[0] - p1[0]) * frac
                inter_lng = p1[1] + (p2[1] - p1[1]) * frac

                # Multi-frequency highway curvature (major curve + local road weaving)
                curve_primary = math.sin(frac * math.pi) * 0.035
                curve_secondary = math.sin(frac * 4.0 * math.pi) * 0.008
                total_curve = curve_primary + curve_secondary

                # Normal vector to route direction
                d_lat = p2[0] - p1[0]
                d_lng = p2[1] - p1[1]
                norm_len = math.sqrt(d_lat * d_lat + d_lng * d_lng) or 1.0
                offset_lat = (-d_lng / norm_len) * total_curve
                offset_lng = (d_lat / norm_len) * total_curve

                synthetic_geom.append([round(inter_lat + offset_lat, 5), round(inter_lng + offset_lng, 5)])

        synthetic_geom.append(all_pts[-1])
        avg_speed_kmh = 48.0
        est_duration_mins = max(10, int((total_dist / avg_speed_kmh) * 60))

        result = {
            "distance_km": round(total_dist, 2),
            "duration_mins": est_duration_mins,
            "geometry": synthetic_geom,
            "steps": [{"instruction": "head", "name": "National Highway Corridor", "distance_km": round(total_dist, 2)}],
            "source": "HAVERSINE_SYNTHESIS"
        }
        _ROUTE_CACHE[cache_key] = result
        return result

    def get_distance_matrix(self, locations: List[List[float]]) -> List[List[int]]:
        """
        Calculates pairwise distance matrix (in hundredths of km or meters)
        for OR-Tools Routing solver.
        """
        n = len(locations)
        matrix = [[0] * n for _ in range(n)]

        for i in range(n):
            for j in range(n):
                if i != j:
                    dist = calculate_haversine_distance(locations[i], locations[j])
                    matrix[i][j] = int(dist * 100)  # in 10-meter units for integer solver
        return matrix

# Singleton instance
routing_engine = RoutingService()
