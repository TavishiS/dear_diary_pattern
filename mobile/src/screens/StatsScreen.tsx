import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { getMoodWeek, getOverview } from "../api/endpoints";
import type { MoodDay, Overview } from "../api/types";

const MOOD_EMOJI: Record<number, string> = { 1: "😞", 2: "🙁", 3: "😐", 4: "🙂", 5: "😄" };

export default function StatsScreen() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [week, setWeek] = useState<MoodDay[] | null>(null);

  useEffect(() => {
    getOverview().then(setOverview).catch(() => {});
    getMoodWeek().then(setWeek).catch(() => {});
  }, []);

  const validMoods = (week ?? []).map((d) => d.mood).filter((m): m is number => m != null);
  const avg = validMoods.length
    ? (validMoods.reduce((a, b) => a + b, 0) / validMoods.length).toFixed(1)
    : null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: "#f7f4ef" }} contentContainerStyle={styles.wrap}>
      <Text style={styles.h1}>Stats</Text>

      <View style={styles.tiles}>
        <Tile num={overview?.writing_streak} label="Current streak" />
        <Tile num={overview?.longest_writing_streak} label="Longest streak" />
      </View>
      <View style={styles.tiles}>
        <Tile num={overview?.total_entries} label="Total entries" />
        <Tile num={overview?.active_habits} label="Active habits" />
      </View>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.h2}>Mood — last 7 days</Text>
          {avg && <Text style={styles.small}>Avg {avg} / 5</Text>}
        </View>

        <View style={styles.chart}>
          {(week ?? []).map((d, i) => {
            const h = (d.mood ?? 0) * 30 + 4; // 4 to 154 px
            const dayLabel = new Date(d.entry_date + "T00:00:00").toLocaleDateString(undefined, {
              weekday: "short",
            });
            return (
              <View key={i} style={styles.col}>
                <Text style={styles.barEmoji}>{d.mood ? MOOD_EMOJI[d.mood] : ""}</Text>
                <View style={[styles.bar, { height: h }]} />
                <Text style={styles.dayLabel}>{dayLabel}</Text>
              </View>
            );
          })}
        </View>
        <Text style={styles.small}>Days without an entry show as empty.</Text>
      </View>
    </ScrollView>
  );
}

function Tile({ num, label }: { num: number | undefined | null; label: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileNum}>{num ?? "—"}</Text>
      <Text style={styles.tileLabel}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 12 },
  h1: { fontSize: 24, fontWeight: "600", color: "#2b2622" },
  h2: { fontSize: 18, fontWeight: "500", color: "#2b2622" },
  tiles: { flexDirection: "row", gap: 10 },
  tile: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  tileNum: { fontSize: 26, fontWeight: "600", color: "#2b2622" },
  tileLabel: { fontSize: 10, color: "#6a5b48", letterSpacing: 0.5, marginTop: 4 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 14, gap: 10 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  small: { color: "#6a5b48", fontSize: 12 },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 200,
    paddingTop: 10,
  },
  col: { flex: 1, alignItems: "center", gap: 4 },
  barEmoji: { fontSize: 14, marginBottom: 2, height: 18 },
  bar: { width: 22, backgroundColor: "#a8632c", borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  dayLabel: { fontSize: 11, color: "#6a5b48" },
});
