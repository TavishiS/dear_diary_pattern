from __future__ import annotations

from datetime import date, timedelta


def compute_streak(dates: list[date]) -> tuple[int, int]:
    """Return (current_streak, longest_streak).

    current_streak counts back from today; allows one day of grace
    (yesterday counts) so the streak survives until end-of-day.
    """
    if not dates:
        return 0, 0

    unique_sorted = sorted(set(dates), reverse=True)
    today = date.today()
    yesterday = today - timedelta(days=1)

    current = 0
    if unique_sorted[0] in (today, yesterday):
        current = 1
        for i in range(1, len(unique_sorted)):
            if unique_sorted[i - 1] - unique_sorted[i] == timedelta(days=1):
                current += 1
            else:
                break

    longest = 1
    run = 1
    for i in range(1, len(unique_sorted)):
        if unique_sorted[i - 1] - unique_sorted[i] == timedelta(days=1):
            run += 1
            longest = max(longest, run)
        else:
            run = 1

    return current, longest
