from __future__ import annotations

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Entry, User
from app.schemas import EntryIn, EntryOut, EntryUpdate, StreakOut
from app.streaks import compute_streak


router = APIRouter(prefix="/entries", tags=["entries"])


@router.get("", response_model=list[EntryOut])
def list_entries(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Entry]:
    rows = db.execute(
        select(Entry)
        .where(Entry.user_id == current.id)
        .order_by(Entry.entry_date.desc())
        .limit(limit)
        .offset(offset)
    ).scalars().all()
    return list(rows)


@router.get("/streak", response_model=StreakOut)
def writing_streak(
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> StreakOut:
    rows = db.execute(
        select(Entry.entry_date).where(Entry.user_id == current.id)
    ).scalars().all()
    current_s, longest_s = compute_streak(list(rows))
    return StreakOut(current_streak=current_s, longest_streak=longest_s)


@router.get("/today", response_model=list[EntryOut])
def today_entries(
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Entry]:
    today = date.today()
    rows = db.execute(
        select(Entry)
        .where(Entry.user_id == current.id, Entry.entry_date == today)
        .order_by(Entry.created_at.desc())
    ).scalars().all()
    return list(rows)


@router.get("/{entry_id}", response_model=EntryOut)
def get_entry(
    entry_id: int,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Entry:
    entry = db.get(Entry, entry_id)
    if entry is None or entry.user_id != current.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Entry not found")
    return entry


@router.post("", response_model=EntryOut, status_code=status.HTTP_201_CREATED)
def create_entry(
    payload: EntryIn,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Entry:
    """Always creates a new entry. Multiple per day are allowed."""
    entry = Entry(
        user_id=current.id,
        title=payload.title,
        body=payload.body,
        mood=payload.mood,
        entry_date=payload.entry_date or date.today(),
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


@router.put("/{entry_id}", response_model=EntryOut)
def update_entry(
    entry_id: int,
    payload: EntryUpdate,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Entry:
    entry = db.get(Entry, entry_id)
    if entry is None or entry.user_id != current.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Entry not found")
    if payload.title is not None:
        entry.title = payload.title
    if payload.body is not None:
        entry.body = payload.body
    if payload.mood is not None:
        entry.mood = payload.mood
    db.commit()
    db.refresh(entry)
    return entry


@router.delete("/{entry_id}")
def delete_entry(
    entry_id: int,
    current: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    entry = db.get(Entry, entry_id)
    if entry is None or entry.user_id != current.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Entry not found")
    db.delete(entry)
    db.commit()
    return {"ok": True}
