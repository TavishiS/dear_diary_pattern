import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createEntry, getTodayEntries } from "../api/endpoints";
import type { Entry } from "../api/types";
import MoodPicker from "../components/MoodPicker";

const MOOD_EMOJI: Record<number, string> = { 1: "😞", 2: "🙁", 3: "😐", 4: "🙂", 5: "😄" };

export default function Today() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [composing, setComposing] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = () => getTodayEntries().then(setEntries).catch(() => setEntries([]));
  useEffect(() => {
    reload();
  }, []);

  const startNew = () => {
    setTitle("");
    setBody("");
    setMood(null);
    setError(null);
    setComposing(true);
  };

  const cancel = () => {
    setComposing(false);
    setError(null);
  };

  const save = async () => {
    if (!body.trim()) {
      setError("Write something first.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createEntry(body, mood, title || undefined);
      setComposing(false);
      setTitle("");
      setBody("");
      setMood(null);
      await reload();
    } catch (err: any) {
      const d = err?.response?.data?.detail;
      setError(typeof d === "string" ? d : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="stack">
      <div className="between">
        <div>
          <h1>Today</h1>
          <small>{today}</small>
        </div>
        {!composing && (
          <button onClick={startNew} aria-label="New entry">
            + New entry
          </button>
        )}
      </div>

      {composing && (
        <div className="card stack">
          <div>
            <label>How are you feeling?</label>
            <MoodPicker value={mood} onChange={setMood} />
          </div>
          <div>
            <label>Title (optional)</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. A quiet Sunday"
              autoFocus
            />
          </div>
          <div>
            <label>Dear diary…</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write whatever you want to remember."
            />
          </div>
          {error && <div className="error">{error}</div>}
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button className="secondary" onClick={cancel} disabled={saving}>
              Cancel
            </button>
            <button onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save entry"}
            </button>
          </div>
        </div>
      )}

      {entries === null ? (
        <div>Loading…</div>
      ) : entries.length === 0 && !composing ? (
        <div className="card">
          <p style={{ margin: 0 }}>No entries yet today. Tap “+ New entry” to write one.</p>
        </div>
      ) : (
        entries.map((e) => (
          <Link
            key={e.id}
            to={`/entry/${e.id}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div className="card">
              <div className="between">
                <strong>{e.title || formatTime(e.created_at)}</strong>
                <span>{e.mood != null ? MOOD_EMOJI[e.mood] : ""}</span>
              </div>
              <small>{formatTime(e.created_at)}</small>
              <p style={{ margin: "8px 0 0", color: "#3a322a", whiteSpace: "pre-wrap" }}>
                {e.body}
              </p>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
