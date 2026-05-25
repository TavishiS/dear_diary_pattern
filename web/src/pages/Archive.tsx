import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listEntries } from "../api/endpoints";
import type { Entry } from "../api/types";

const MOOD_EMOJI: Record<number, string> = { 1: "😞", 2: "🙁", 3: "😐", 4: "🙂", 5: "😄" };

export default function Archive() {
  const [entries, setEntries] = useState<Entry[] | null>(null);

  useEffect(() => {
    listEntries(100, 0).then(setEntries).catch(() => setEntries([]));
  }, []);

  if (entries === null) return <div>Loading…</div>;

  if (entries.length === 0) {
    return (
      <div className="stack">
        <h1>Archive</h1>
        <div className="card">No entries yet. Write today's first.</div>
      </div>
    );
  }

  return (
    <div className="stack">
      <h1>Archive</h1>
      {entries.map((e) => (
        <Link key={e.id} to={`/entry/${e.id}`} style={{ textDecoration: "none", color: "inherit" }}>
          <div className="card">
            <div className="between">
              <strong>{e.title || formatDate(e.entry_date)}</strong>
              <span>{e.mood != null ? MOOD_EMOJI[e.mood] : ""}</span>
            </div>
            <small>{formatDate(e.entry_date)}</small>
            <p style={{ margin: "8px 0 0", color: "#5a4530" }}>
              {e.body.slice(0, 180)}
              {e.body.length > 180 ? "…" : ""}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function formatDate(d: string) {
  const dt = new Date(d + "T00:00:00");
  return dt.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}
