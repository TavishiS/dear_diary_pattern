from __future__ import annotations

from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Entry, Habit, User
from app.schemas import MoodDayOut, OverviewOut
from app.streaks import compute_streak


router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/mood-week", response_model=list[MoodDayOut])
def mood_week(
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[MoodDayOut]:
    today = date.today()
    start = today - timedelta(days=6)
    # Average mood across multiple entries on the same day (round to nearest int).
    rows = db.execute(
        select(Entry.entry_date, func.avg(Entry.mood).label("avg_mood"))
        .where(
            Entry.user_id == current.id,
            Entry.entry_date >= start,
            Entry.entry_date <= today,
            Entry.mood.is_not(None),
        )
        .group_by(Entry.entry_date)
    ).all()
    by_date = {r.entry_date: round(float(r.avg_mood)) for r in rows}

    out: list[MoodDayOut] = []
    for i in range(7):
        d = start + timedelta(days=i)
        out.append(MoodDayOut(entry_date=d, mood=by_date.get(d)))
    return out


@router.get("/overview", response_model=OverviewOut)
def overview(
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OverviewOut:
    entry_dates = db.execute(
        select(Entry.entry_date).where(Entry.user_id == current.id)
    ).scalars().all()
    current_s, longest_s = compute_streak(list(entry_dates))

    total_entries = db.execute(
        select(func.count(Entry.id)).where(Entry.user_id == current.id)
    ).scalar_one()

    active_habits = db.execute(
        select(func.count(Habit.id)).where(
            Habit.user_id == current.id, Habit.archived_at.is_(None)
        )
    ).scalar_one()

    return OverviewOut(
        writing_streak=current_s,
        longest_writing_streak=longest_s,
        total_entries=total_entries,
        active_habits=active_habits,
    )
