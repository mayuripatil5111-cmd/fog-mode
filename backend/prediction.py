
# Demo connection risk calculation

MIN_SAFE_BUFFER = 15
MEDIUM_BUFFER = 30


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
