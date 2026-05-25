import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getMoodWeek, getOverview } from "../api/endpoints";
import type { MoodDay, Overview } from "../api/types";

const MOOD_LABEL: Record<number, string> = {
  1: "😞 Awful",
  2: "🙁 Bad",
  3: "😐 Okay",
  4: "🙂 Good",
  5: "😄 Great",
};

export default function Stats() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [week, setWeek] = useState<MoodDay[] | null>(null);

  useEffect(() => {
    getOverview().then(setOverview).catch(() => {});
    getMoodWeek().then(setWeek).catch(() => {});
  }, []);

  const chartData =
    week?.map((d) => ({
      day: new Date(d.entry_date + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" }),
      mood: d.mood ?? 0,
      raw: d.mood,
    })) ?? [];

  const validMoods = (week ?? []).map((d) => d.mood).filter((m): m is number => m != null);
  const avg = validMoods.length
    ? (validMoods.reduce((a, b) => a + b, 0) / validMoods.length).toFixed(1)
    : null;

  return (
    <div className="stack">
      <h1>Stats</h1>

      <div className="row">
        <div className="tile">
          <div className="num">{overview?.writing_streak ?? "—"}</div>
          <div className="label">Current streak</div>
        </div>
        <div className="tile">
          <div className="num">{overview?.longest_writing_streak ?? "—"}</div>
          <div className="label">Longest streak</div>
        </div>
        <div className="tile">
          <div className="num">{overview?.total_entries ?? "—"}</div>
          <div className="label">Total entries</div>
        </div>
        <div className="tile">
          <div className="num">{overview?.active_habits ?? "—"}</div>
          <div className="label">Active habits</div>
        </div>
      </div>

      <div className="card">
        <div className="between">
          <h2>Mood — last 7 days</h2>
          {avg && <small>Avg: {avg} / 5</small>}
        </div>
        <div style={{ width: "100%", height: 260 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 16, right: 16, bottom: 4, left: -16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7dfd1" />
              <XAxis dataKey="day" stroke="#6a5b48" />
              <YAxis
                domain={[0, 5]}
                ticks={[1, 2, 3, 4, 5]}
                stroke="#6a5b48"
                tickFormatter={(v) => (v === 0 ? "" : String(v))}
              />
              <Tooltip
                formatter={(value: number) =>
                  value === 0 ? "no entry" : MOOD_LABEL[value] ?? value
                }
              />
              <Bar dataKey="mood" fill="#a8632c" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <small>Days without an entry show as 0.</small>
      </div>
    </div>
  );
}
