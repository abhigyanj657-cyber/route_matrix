from typing import Dict, Any, List, Optional
from optimizer import calculate_distance_km

DEFAULT_BASE_RATE_PER_TONNE_KM = 5.50  # INR per tonne-km
EXPRESS_URGENCY_MULTIPLIER = 1.25
STANDARD_URGENCY_MULTIPLIER = 1.00
DEFAULT_POOLING_DISCOUNT_RATIO = 0.25  # 25% discount for shippers sharing backhaul/spare capacity
DRIVER_REVENUE_FLOOR_FACTOR = 1.20    # Driver guaranteed >= 120% of baseline solo run
CO2_KG_PER_DIESEL_KM = 0.68            # Standard Indian CV diesel emission factor (kg CO2 / km)
VOLUMETRIC_FACTOR_KG_PER_M3 = 250.0   # 1 m3 = 250 kg in road freight standards

FTL_RATES_BY_SEGMENT = {
    "MINI_VAN": {"base_fare": 2200.0, "per_km_rate": 24.0, "max_payload_tonnes": 1.5},
    "LCV (0.5T - 2.5T)": {"base_fare": 3200.0, "per_km_rate": 28.0, "max_payload_tonnes": 2.5},
    "BOX_TRUCK": {"base_fare": 4800.0, "per_km_rate": 34.0, "max_payload_tonnes": 7.5},
    "MCV (2.5T - 7.5T)": {"base_fare": 4800.0, "per_km_rate": 34.0, "max_payload_tonnes": 7.5},
    "FLATBED": {"base_fare": 7500.0, "per_km_rate": 48.0, "max_payload_tonnes": 16.0},
    "HCV (7.5T - 16T)": {"base_fare": 7500.0, "per_km_rate": 48.0, "max_payload_tonnes": 16.0},
    "SEMI_TRAILER": {"base_fare": 12000.0, "per_km_rate": 65.0, "max_payload_tonnes": 30.0}
}

def calculate_chargeable_weight(
    actual_weight_tonnes: float,
    length_m: float = 1.2,
    width_m: float = 0.8,
    height_m: float = 1.0,
    volume_m3: Optional[float] = None
) -> Dict[str, Any]:
    """
    Computes volumetric weight and determines whether chargeable weight is governed by volume or actual weight.
    Chargeable Weight = max(Actual Weight, Volume * 250 kg/m3)
    """
    calculated_volume = volume_m3 if volume_m3 is not None and volume_m3 > 0 else round(length_m * width_m * height_m, 3)
    volumetric_weight_kg = calculated_volume * VOLUMETRIC_FACTOR_KG_PER_M3
    volumetric_weight_tonnes = round(volumetric_weight_kg / 1000.0, 3)
    chargeable_tonnes = max(actual_weight_tonnes, volumetric_weight_tonnes)
    is_volumetric = volumetric_weight_tonnes > actual_weight_tonnes

    return {
        "actual_weight_tonnes": round(actual_weight_tonnes, 3),
        "volume_m3": calculated_volume,
        "volume_cuft": round(calculated_volume * 35.3147, 1),
        "volumetric_weight_tonnes": volumetric_weight_tonnes,
        "chargeable_weight_tonnes": round(chargeable_tonnes, 3),
        "is_volumetric_governed": is_volumetric
    }

def calculate_shipper_quote(
    pickup_coords: List[float],
    drop_coords: List[float],
    weight_tonnes: float,
    length_m: float = 1.2,
    width_m: float = 0.8,
    height_m: float = 1.0,
    volume_m3: Optional[float] = None,
    booking_mode: str = "LTL",  # 'LTL' (Shared Cargo) vs 'FTL' (Dedicated Fleet)
    cargo_segment: str = "LCV (0.5T - 2.5T)",
    urgency: str = "standard",
    base_rate_per_tonne_km: float = DEFAULT_BASE_RATE_PER_TONNE_KM,
    pooling_discount_ratio: float = DEFAULT_POOLING_DISCOUNT_RATIO
) -> Dict[str, Any]:
    """
    Computes smart pricing with chargeable volumetric weight vs FTL dedicated pricing and transparent itemized breakdown.
    """
    direct_dist_km = calculate_distance_km(pickup_coords, drop_coords)
    vol_data = calculate_chargeable_weight(weight_tonnes, length_m, width_m, height_m, volume_m3)
    chargeable_w = vol_data["chargeable_weight_tonnes"]
    urgency_mult = EXPRESS_URGENCY_MULTIPLIER if urgency.lower() == "express" else STANDARD_URGENCY_MULTIPLIER

    if booking_mode.upper() == "FTL":
        # Full Truckload dedicated reservation
        segment_info = FTL_RATES_BY_SEGMENT.get(cargo_segment, FTL_RATES_BY_SEGMENT["LCV (0.5T - 2.5T)"])
        base_fare = segment_info["base_fare"]
        distance_cost = round(direct_dist_km * segment_info["per_km_rate"] * urgency_mult, 2)
        weight_surcharge = 0.0
        fuel_surcharge = round((base_fare + distance_cost) * 0.10, 2)
        subtotal = base_fare + distance_cost + fuel_surcharge
        gst_tax = round(subtotal * 0.05, 2)
        final_price = round(subtotal + gst_tax, 2)

        return {
            "direct_distance_km": direct_dist_km,
            "base_rate_per_km": segment_info["per_km_rate"],
            "weight_tonnes": weight_tonnes,
            "volume_m3": vol_data["volume_m3"],
            "chargeable_weight_tonnes": chargeable_w,
            "is_volumetric_governed": vol_data["is_volumetric_governed"],
            "booking_mode": "FTL",
            "urgency_multiplier": urgency_mult,
            "pooling_discount_pct": 0.0,
            "base_fare": base_fare,
            "distance_cost": distance_cost,
            "weight_surcharge": weight_surcharge,
            "fuel_surcharge": fuel_surcharge,
            "tax_gst_5pct": gst_tax,
            "raw_solo_price": final_price,
            "final_pooled_price": final_price,
            "shipper_savings_inr": 0.0,
            "estimated_co2_kg": round(direct_dist_km * CO2_KG_PER_DIESEL_KM, 2),
            "service_mode": "DEDICATED_FTL",
            "guaranteed_delivery_eta": "12-18 Hours (Direct Express)"
        }

    # LTL Shared Cargo Mode
    base_fare = 150.0
    raw_distance_cost = round(direct_dist_km * base_rate_per_tonne_km * chargeable_w * urgency_mult, 2)
    raw_distance_cost = max(raw_distance_cost, 450.0 * chargeable_w)

    volumetric_surcharge = 0.0
    if vol_data["is_volumetric_governed"]:
        volumetric_surcharge = round(raw_distance_cost * 0.15, 2)

    fuel_surcharge = round((base_fare + raw_distance_cost + volumetric_surcharge) * 0.08, 2)
    solo_subtotal = base_fare + raw_distance_cost + volumetric_surcharge + fuel_surcharge
    solo_gst = round(solo_subtotal * 0.05, 2)
    raw_solo_price = round(solo_subtotal + solo_gst, 2)

    # Pooling discount applies to standard pooling LTL
    discount_amount = round(raw_solo_price * pooling_discount_ratio, 2)
    final_pooled_price = round(raw_solo_price - discount_amount, 2)
    shipper_savings = discount_amount

    return {
        "direct_distance_km": direct_dist_km,
        "base_rate_per_km": base_rate_per_tonne_km,
        "weight_tonnes": weight_tonnes,
        "volume_m3": vol_data["volume_m3"],
        "chargeable_weight_tonnes": chargeable_w,
        "is_volumetric_governed": vol_data["is_volumetric_governed"],
        "booking_mode": "LTL",
        "urgency_multiplier": urgency_mult,
        "pooling_discount_pct": round(pooling_discount_ratio * 100, 1),
        "base_fare": base_fare,
        "distance_cost": raw_distance_cost,
        "weight_surcharge": volumetric_surcharge,
        "fuel_surcharge": fuel_surcharge,
        "tax_gst_5pct": solo_gst,
        "raw_solo_price": raw_solo_price,
        "final_pooled_price": final_pooled_price,
        "shipper_savings_inr": shipper_savings,
        "estimated_co2_kg": round(direct_dist_km * CO2_KG_PER_DIESEL_KM * 0.75, 2),
        "service_mode": "STANDARD_POOLING",
        "guaranteed_delivery_eta": "24-36 Hours (Network Pooled)"
    }

def calculate_consolidated_trip_economics(
    baseline_direct_km: float,
    actual_trip_km: float,
    base_fare_per_km: float,
    pooled_demands_data: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """
    Calculates consolidated trip fair-share economics:
    1. Driver guaranteed revenue floor >= 120% of baseline solo run.
    2. Shipper breakdown with pooling discount and chargeable weight.
    3. Platform commission and driver backhaul incentive bonus.
    4. Empty km saved and net CO2 cuts.
    """
    driver_baseline_revenue = round(baseline_direct_km * base_fare_per_km, 2)
    driver_min_guaranteed_floor = round(driver_baseline_revenue * DRIVER_REVENUE_FLOOR_FACTOR, 2)

    total_shipper_revenue = 0.0
    total_solo_alternative_cost = 0.0
    shipper_breakdowns = []
    total_demand_direct_km = 0.0

    for d in pooled_demands_data:
        quote = calculate_shipper_quote(
            pickup_coords=d["pickup_coords"],
            drop_coords=d["drop_coords"],
            weight_tonnes=d["weight_tonnes"],
            length_m=d.get("length_m", 1.2),
            width_m=d.get("width_m", 0.8),
            height_m=d.get("height_m", 1.0),
            volume_m3=d.get("cubic_volume_m3"),
            booking_mode=d.get("booking_mode", "LTL"),
            urgency=d.get("urgency", "standard")
        )
        total_shipper_revenue += quote["final_pooled_price"]
        total_solo_alternative_cost += quote["raw_solo_price"]
        total_demand_direct_km += quote["direct_distance_km"]

        shipper_name = d.get("shipper_name") or f"Shipper #{d.get('shipper_id', d.get('id', 1))}"

        shipper_breakdowns.append({
            "demand_id": d["id"],
            "shipper_name": shipper_name,
            "pickup_city": d["pickup_city"],
            "drop_city": d["drop_city"],
            "weight_tonnes": d["weight_tonnes"],
            "chargeable_weight_tonnes": quote["chargeable_weight_tonnes"],
            "raw_solo_price": quote["raw_solo_price"],
            "final_pooled_price": quote["final_pooled_price"],
            "savings_inr": quote["shipper_savings_inr"],
            "savings_pct": quote["pooling_discount_pct"]
        })

    # Driver Share
    incremental_driver_share = round(total_shipper_revenue * 0.75, 2)
    driver_calculated_payout = round(driver_baseline_revenue + incremental_driver_share, 2)
    driver_final_payout = max(driver_calculated_payout, driver_min_guaranteed_floor)

    driver_gain_over_baseline_pct = round(
        ((driver_final_payout - driver_baseline_revenue) / max(driver_baseline_revenue, 1.0)) * 100.0, 1
    )

    platform_margin = round(
        (driver_baseline_revenue + total_shipper_revenue) - driver_final_payout, 2
    )

    detour_km = max(0.0, actual_trip_km - baseline_direct_km)
    empty_km_saved = round(max(0.0, total_demand_direct_km - detour_km), 2)
    co2_cut_kg = round(empty_km_saved * CO2_KG_PER_DIESEL_KM, 2)

    return {
        "driver_baseline_revenue": driver_baseline_revenue,
        "driver_min_guaranteed_floor": driver_min_guaranteed_floor,
        "driver_final_payout": driver_final_payout,
        "driver_gain_over_baseline_pct": driver_gain_over_baseline_pct,
        "driver_extra_earnings_inr": round(driver_final_payout - driver_baseline_revenue, 2),
        "total_shipper_revenue": round(total_shipper_revenue, 2),
        "total_msme_savings_inr": round(total_solo_alternative_cost - total_shipper_revenue, 2),
        "platform_fee_inr": max(0.0, platform_margin),
        "empty_km_saved": empty_km_saved,
        "co2_cut_kg": co2_cut_kg,
        "detour_km": round(detour_km, 2),
        "shipper_breakdowns": shipper_breakdowns
    }
