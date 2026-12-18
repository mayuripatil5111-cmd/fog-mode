
from datetime import datetime, timedelta


def calculate_rake_delay(incoming_arrival, scheduled_departure, turnaround):

    arrival = datetime.fromisoformat(incoming_arrival)

    scheduled = datetime.fromisoformat(scheduled_departure)

    ready_time = arrival + timedelta(minutes=turnaround)

    estimated_departure = max(scheduled, ready_time)

    delay = int(
        (estimated_departure - scheduled).total_seconds() / 60
    )

    return {
        "scheduled_departure": scheduled.isoformat(),
        "estimated_departure": estimated_departure.isoformat(),
        "turnaround_minutes": turnaround,
        "outgoing_delay": delay
    }
