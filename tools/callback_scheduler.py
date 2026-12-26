"""Callback scheduling: next business-hour slot finder."""
from datetime import datetime, timedelta

OPEN_HOUR = 9
CLOSE_HOUR = 17

def _snap_to_open(moment):
    if moment.hour < OPEN_HOUR:
        return moment.replace(hour=OPEN_HOUR, minute=0, second=0, microsecond=0)
    if moment.hour >= CLOSE_HOUR:
        nxt = moment + timedelta(days=1)
        return nxt.replace(hour=OPEN_HOUR, minute=0, second=0, microsecond=0)
    return moment

def next_business_slot(after, duration_minutes=15):
    """Earliest slot start at/after `after` that fits inside Mon-Fri 9-5."""
    if duration_minutes <= 0:
        raise ValueError("duration must be positive")
    candidate = _snap_to_open(after)
    while True:
        while candidate.weekday() >= 5:
            candidate = (candidate + timedelta(days=1)).replace(hour=OPEN_HOUR, minute=0, second=0, microsecond=0)
        candidate = _snap_to_open(candidate)
        end = candidate + timedelta(minutes=duration_minutes)
        close = candidate.replace(hour=CLOSE_HOUR, minute=0, second=0, microsecond=0)
        if end <= close:
            return candidate
        candidate = (candidate + timedelta(days=1)).replace(hour=OPEN_HOUR, minute=0, second=0, microsecond=0)

def is_business_time(moment):
    return moment.weekday() < 5 and OPEN_HOUR <= moment.hour < CLOSE_HOUR
