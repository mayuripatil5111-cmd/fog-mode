
# Demo fog delay simulation and connection risk calculation

MIN_SAFE_BUFFER = 15
MEDIUM_BUFFER = 30


def simulate_fog_delay(fog_level):

    fog_delays = {
        "clear": 0,
        "light": 10,
        "moderate": 20,
        "dense": 35
    }

    fog_level = fog_level.lower().strip()

    if fog_level not in fog_delays:
        raise ValueError("Invalid fog level")

    return fog_delays[fog_level]


def check_connection(buffer, delay):

    remaining_buffer = buffer - delay

    if remaining_buffer < MIN_SAFE_BUFFER:
        risk = "HIGH"

    elif remaining_buffer <= MEDIUM_BUFFER:
        risk = "MEDIUM"

    else:
        risk = "LOW"

    return {
        "simulated_delay": delay,
        "remaining_buffer": remaining_buffer,
        "risk_level": risk
    }
