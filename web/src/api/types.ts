export type User = {
  id: number;
  email: string;
  username: string;
  created_at: string;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
  user: User;
};

export type Entry = {
  id: number;
  title: string | null;
  body: string;
  mood: number | null;
  entry_date: string; // YYYY-MM-DD
  created_at: string;
  updated_at: string;
};

export type Streak = {
  current_streak: number;
  longest_streak: number;
};

export type Habit = {
  id: number;
  name: string;
  emoji: string | null;
  created_at: string;
  checked_today: boolean;
  current_streak: number;
  longest_streak: number;
};

export type MoodDay = {
  entry_date: string;
  mood: number | null;
};

export type Overview = {
  writing_streak: number;
  longest_writing_streak: number;
  total_entries: number;
  active_habits: number;
};
