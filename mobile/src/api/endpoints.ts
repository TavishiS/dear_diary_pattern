import { api } from "./client";
import type { Entry, Habit, MoodDay, Overview, Streak, TokenResponse, User } from "./types";

export async function signup(email: string, username: string, password: string) {
  const { data } = await api.post<TokenResponse>("/auth/signup", { email, username, password });
  return data;
}

export async function login(username: string, password: string) {
  const form = new URLSearchParams();
  form.append("username", username);
  form.append("password", password);
  const { data } = await api.post<TokenResponse>("/auth/login", form.toString(), {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return data;
}

export async function fetchMe() {
  const { data } = await api.get<User>("/auth/me");
  return data;
}

export async function getTodayEntries() {
  const { data } = await api.get<Entry[]>("/entries/today");
  return data;
}

export async function createEntry(body: string, mood: number | null, title?: string) {
  const { data } = await api.post<Entry>("/entries", { body, mood, title });
  return data;
}

export async function getWritingStreak() {
  const { data } = await api.get<Streak>("/entries/streak");
  return data;
}

export async function listHabits() {
  const { data } = await api.get<Habit[]>("/habits");
  return data;
}

export async function checkinHabit(id: number) {
  const { data } = await api.post<Habit>(`/habits/${id}/checkin`);
  return data;
}

export async function uncheckinHabit(id: number) {
  const { data } = await api.delete<Habit>(`/habits/${id}/checkin`);
  return data;
}

export async function getMoodWeek() {
  const { data } = await api.get<MoodDay[]>("/stats/mood-week");
  return data;
}

export async function getOverview() {
  const { data } = await api.get<Overview>("/stats/overview");
  return data;
}
