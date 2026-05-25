import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { deleteEntry, getEntry, updateEntry } from "../api/endpoints";
import type { Entry } from "../api/types";
import MoodPicker from "../components/MoodPicker";

export default function EntryView() {
  const { id } = useParams<{ id: string }>();
  const nav = useNavigate();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    getEntry(Number(id))
      .then((e) => {
        setEntry(e);
        setTitle(e.title ?? "");
        setBody(e.body);
        setMood(e.mood);
      })
      .catch(() => setError("Entry not found"));
  }, [id]);

  const save = async () => {
    if (!entry) return;
    setBusy(true);
    try {
      const updated = await updateEntry(entry.id, { title, body, mood });
      setEntry(updated);
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!entry) return;
    if (!confirm("Delete this entry forever?")) return;
    await deleteEntry(entry.id);
    nav("/archive");
  };

  if (error) return <div className="error">{error}</div>;
  if (!entry) return <div>Loading…</div>;

  return (
    <div className="stack">
      <h1>{formatDate(entry.entry_date)}</h1>
      <div className="card stack">
        <div>
          <label>Mood</label>
          <MoodPicker value={mood} onChange={setMood} />
        </div>
        <div>
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label>Body</label>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <div className="between">
          <button className="ghost" onClick={remove}>Delete</button>
          <button disabled={busy} onClick={save}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </div>
    </div>
  );
}

function formatDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
