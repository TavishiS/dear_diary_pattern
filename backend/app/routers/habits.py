from __future__ import annotations

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Habit, HabitCheckin, User
from app.schemas import HabitIn, HabitOut
from app.streaks import compute_streak


router = APIRouter(prefix="/habits", tags=["habits"])


def _serialize_habit(habit: Habit, db: Session) -> HabitOut:
    checkin_dates = db.execute(
        select(HabitCheckin.checkin_date).where(HabitCheckin.habit_id == habit.id)
    ).scalars().all()
    current_s, longest_s = compute_streak(list(checkin_dates))
    return HabitOut(
        id=habit.id,
        name=habit.name,
        emoji=habit.emoji,
        created_at=habit.created_at,
        checked_today=date.today() in checkin_dates,
        current_streak=current_s,
        longest_streak=longest_s,
    )


@router.get("", response_model=list[HabitOut])
def list_habits(
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[HabitOut]:
    rows = db.execute(
        select(Habit)
        .where(Habit.user_id == current.id, Habit.archived_at.is_(None))
        .order_by(Habit.created_at.asc())
    ).scalars().all()
    return [_serialize_habit(h, db) for h in rows]


@router.post("", response_model=HabitOut, status_code=status.HTTP_201_CREATED)
def create_habit(
    payload: HabitIn,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> HabitOut:
    habit = Habit(user_id=current.id, name=payload.name, emoji=payload.emoji)
    db.add(habit)
    db.commit()
    db.refresh(habit)
    return _serialize_habit(habit, db)


@router.put("/{habit_id}", response_model=HabitOut)
def update_habit(
    habit_id: int,
    payload: HabitIn,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> HabitOut:
    habit = db.get(Habit, habit_id)
    if habit is None or habit.user_id != current.id or habit.archived_at is not None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Habit not found")
    habit.name = payload.name
    habit.emoji = payload.emoji
    db.commit()
    db.refresh(habit)
    return _serialize_habit(habit, db)


@router.delete("/{habit_id}")
def archive_habit(
    habit_id: int,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from datetime import datetime, timezone

    habit = db.get(Habit, habit_id)
    if habit is None or habit.user_id != current.id or habit.archived_at is not None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Habit not found")
    habit.archived_at = datetime.now(timezone.utc)
    db.commit()
    return {"ok": True}


@router.post("/{habit_id}/checkin", response_model=HabitOut)
def checkin_habit(
    habit_id: int,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> HabitOut:
    habit = db.get(Habit, habit_id)
    if habit is None or habit.user_id != current.id or habit.archived_at is not None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Habit not found")

    today = date.today()
    existing = db.execute(
        select(HabitCheckin).where(
            HabitCheckin.habit_id == habit.id, HabitCheckin.checkin_date == today
        )
    ).scalar_one_or_none()
    if existing is None:
        db.add(HabitCheckin(habit_id=habit.id, checkin_date=today))
        db.commit()
    return _serialize_habit(habit, db)


@router.delete("/{habit_id}/checkin", response_model=HabitOut)
def uncheckin_habit(
    habit_id: int,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> HabitOut:
    habit = db.get(Habit, habit_id)
    if habit is None or habit.user_id != current.id or habit.archived_at is not None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Habit not found")

    today = date.today()
    existing = db.execute(
        select(HabitCheckin).where(
            HabitCheckin.habit_id == habit.id, HabitCheckin.checkin_date == today
        )
    ).scalar_one_or_none()
    if existing is not None:
        db.delete(existing)
        db.commit()
    return _serialize_habit(habit, db)
