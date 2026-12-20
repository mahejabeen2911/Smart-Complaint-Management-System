"""Time helpers for UTC storage and India Standard Time date filters."""

from datetime import date, datetime, time, timedelta, timezone


IST = timezone(timedelta(hours=5, minutes=30))


def utc_isoformat(value):
    """Serialize a database UTC datetime with an explicit UTC offset."""
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    else:
        value = value.astimezone(timezone.utc)
    return value.isoformat(timespec="seconds").replace("+00:00", "Z")


def ist_day_utc_bounds(selected_date: date):
    """Return naive UTC bounds for a local IST calendar day."""
    start_ist = datetime.combine(selected_date, time.min, tzinfo=IST)
    end_ist = start_ist + timedelta(days=1)
    return (
        start_ist.astimezone(timezone.utc).replace(tzinfo=None),
        end_ist.astimezone(timezone.utc).replace(tzinfo=None),
    )
