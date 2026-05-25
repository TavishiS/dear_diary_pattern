import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { checkinHabit, listHabits, uncheckinHabit } from "../api/endpoints";
import type { Habit } from "../api/types";

export default function HabitsScreen() {
  const [habits, setHabits] = useState<Habit[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const reload = useCallback(async () => {
    setRefreshing(true);
    try {
      const list = await listHabits();
      setHabits(list);
    } catch {
      setHabits([]);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const toggle = async (h: Habit) => {
    const updated = h.checked_today ? await uncheckinHabit(h.id) : await checkinHabit(h.id);
    setHabits((prev) => prev?.map((x) => (x.id === updated.id ? updated : x)) ?? null);
  };

  if (habits === null) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#f7f4ef" }}
      contentContainerStyle={styles.wrap}
    >
      <Text style={styles.h1}>Habits</Text>
      <Text style={styles.sub}>Tap to check off today. Create habits on the web.</Text>

      <View style={styles.card}>
        {habits.length === 0 ? (
          <Text style={{ color: "#6a5b48", padding: 8 }}>
            No habits yet. Add one from the web app.
          </Text>
        ) : (
          habits.map((h, i) => (
            <Pressable
              key={h.id}
              onPress={() => toggle(h)}
              style={[styles.row, i < habits.length - 1 && styles.divider]}
            >
              <View style={[styles.checkbox, h.checked_today && styles.checkboxDone]}>
                {h.checked_today && <Text style={{ color: "#fff", fontWeight: "700" }}>✓</Text>}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.habitName}>
                  {h.emoji ? `${h.emoji} ` : ""}
                  {h.name}
                </Text>
                <Text style={styles.habitMeta}>
                  🔥 {h.current_streak} · best {h.longest_streak}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </View>

      <Pressable onPress={reload} style={styles.refresh}>
        <Text style={styles.refreshText}>{refreshing ? "Refreshing…" : "Refresh"}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 12 },
  h1: { fontSize: 24, fontWeight: "600", color: "#2b2622" },
  sub: { color: "#6a5b48", marginBottom: 4 },
  card: { backgroundColor: "#fff", padding: 4, borderRadius: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  divider: { borderBottomWidth: 1, borderBottomColor: "#f0e8d6" },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#b89c75",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  checkboxDone: { backgroundColor: "#6a4f2c", borderColor: "#6a4f2c" },
  habitName: { fontSize: 16, color: "#2b2622" },
  habitMeta: { fontSize: 13, color: "#6a5b48", marginTop: 2 },
  refresh: { padding: 12, alignItems: "center" },
  refreshText: { color: "#6a4f2c" },
});
