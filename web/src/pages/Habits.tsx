import { useEffect, useState } from "react";
import {
  checkinHabit,
  createHabit,
  deleteHabit,
  listHabits,
  uncheckinHabit,
} from "../api/endpoints";
import type { Habit } from "../api/types";

export default function Habits() {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const [newName, setNewName] = useState("");
  const [newEmoji, setNewEmoji] = useState("");
  const [busy, setBusy] = useState(false);

  const reload = () => listHabits().then(setHabits).catch(() => setHabits([]));
  useEffect(() => {
    reload();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setBusy(true);
    try {
      await createHabit(newName, newEmoji || null);
      setNewName("");
      setNewEmoji("");
      await reload();
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (h: Habit) => {
    const updated = h.checked_today ? await uncheckinHabit(h.id) : await checkinHabit(h.id);
    setHabits((prev) => prev?.map((x) => (x.id === updated.id ? updated : x)) ?? null);
  };

  const remove = async (h: Habit) => {
    if (!confirm(`Archive "${h.name}"?`)) return;
    await deleteHabit(h.id);
    await reload();
  };

  if (habits === null) return <div>Loading…</div>;

  return (
    <div className="stack">
      <h1>Habits</h1>
      <small>Tap to check off today. Streaks count consecutive days.</small>

      <div className="card">
        {habits.length === 0 ? (
          <small>No habits yet. Add one below.</small>
        ) : (
          habits.map((h) => (
            <div key={h.id} className="habit-row">
              <button
                className={`checkbox ${h.checked_today ? "done" : ""}`}
                onClick={() => toggle(h)}
                aria-label={h.checked_today ? "Uncheck" : "Check"}
              >
                {h.checked_today ? "✓" : ""}
              </button>
              <div className="name">
                <div>
                  {h.emoji && <span style={{ marginRight: 6 }}>{h.emoji}</span>}
                  {h.name}
                </div>
                <div className="streak">
                  🔥 {h.current_streak} · best {h.longest_streak}
                </div>
              </div>
              <button className="ghost" onClick={() => remove(h)}>Archive</button>
            </div>
          ))
        )}
      </div>

      <form className="card stack" onSubmit={add}>
        <h2>Add a habit</h2>
        <div className="row">
          <input
            placeholder="Emoji (optional)"
            value={newEmoji}
            onChange={(e) => setNewEmoji(e.target.value)}
            style={{ maxWidth: 100 }}
          />
          <input
            placeholder="Habit name (e.g. Drink water)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button disabled={busy} type="submit">Add</button>
        </div>
      </form>
    </div>
  );
}
