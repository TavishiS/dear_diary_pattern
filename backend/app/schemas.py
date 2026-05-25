from __future__ import annotations

from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# ---- Auth ----

class SignupIn(BaseModel):
    email: EmailStr
    username: str = Field(min_length=2, max_length=64)
    password: str = Field(min_length=6, max_length=128)


class LoginIn(BaseModel):
    username: str
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    username: str
    created_at: datetime


# ---- Entries ----

class EntryIn(BaseModel):
    title: Optional[str] = None
    body: str
    mood: Optional[int] = Field(default=None, ge=1, le=5)
    entry_date: Optional[date] = None  # defaults to today on the server


class EntryUpdate(BaseModel):
    title: Optional[str] = None
    body: Optional[str] = None
    mood: Optional[int] = Field(default=None, ge=1, le=5)


class EntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: Optional[str]
    body: str
    mood: Optional[int]
    entry_date: date
    created_at: datetime
    updated_at: datetime


class StreakOut(BaseModel):
    current_streak: int
    longest_streak: int


# ---- Habits ----

class HabitIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    emoji: Optional[str] = Field(default=None, max_length=8)


class HabitOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    emoji: Optional[str]
    created_at: datetime
    checked_today: bool
    current_streak: int
    longest_streak: int


# ---- Stats ----

class MoodDayOut(BaseModel):
    entry_date: date
    mood: Optional[int]


class OverviewOut(BaseModel):
    writing_streak: int
    longest_writing_streak: int
    total_entries: int
    active_habits: int


TokenOut.model_rebuild()
