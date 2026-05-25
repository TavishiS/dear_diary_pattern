import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { getTodayEntries, getWritingStreak } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";
import type { Entry } from "../api/types";

const MOOD_EMOJI: Record<number, string> = { 1: "😞", 2: "🙁", 3: "😐", 4: "🙂", 5: "😄" };

export default function TodayScreen({ navigation }: any) {
  const { logout, user } = useAuth();
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [streak, setStreak] = useState<number | null>(null);

  const reload = useCallback(async () => {
    try {
      const [list, s] = await Promise.all([getTodayEntries(), getWritingStreak()]);
      setEntries(list);
      setStreak(s.current_streak);
    } catch {
      setEntries([]);
    }
  }, []);

  // Refetch every time this screen regains focus (after Compose saves and goes back).
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <View style={{ flex: 1, backgroundColor: "#f7f4ef" }}>
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={styles.header}>
          <View>
            <Text style={styles.h1}>Today</Text>
            <Text style={styles.sub}>{today}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            {streak !== null && (
              <View style={styles.streak}>
                <Text style={styles.streakText}>🔥 {streak}-day</Text>
              </View>
            )}
            <Pressable onPress={logout}>
              <Text style={styles.linkSmall}>Logout {user?.username}</Text>
            </Pressable>
          </View>
        </View>

        {entries === null ? (
          <ActivityIndicator style={{ marginTop: 24 }} />
        ) : entries.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No entries yet today</Text>
            <Text style={styles.emptySub}>Tap + to write your first note.</Text>
          </View>
        ) : (
          entries.map((e) => (
            <View key={e.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>
                  {e.title || formatTime(e.created_at)}
                </Text>
                {e.mood != null && <Text style={styles.moodEmoji}>{MOOD_EMOJI[e.mood]}</Text>}
              </View>
              <Text style={styles.cardTime}>{formatTime(e.created_at)}</Text>
              <Text style={styles.cardBody}>{e.body}</Text>
            </View>
          ))
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate("Compose")}
        accessibilityLabel="Add new entry"
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>
    </View>
  );
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 100, gap: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  h1: { fontSize: 28, fontWeight: "600", color: "#2b2622" },
  sub: { color: "#6a5b48" },
  streak: {
    backgroundColor: "#fff3df",
    borderColor: "#f0d9a2",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 6,
  },
  streakText: { fontSize: 13, color: "#6a4f2c" },
  linkSmall: { fontSize: 12, color: "#6a4f2c" },
  card: { backgroundColor: "#fff", padding: 14, borderRadius: 12 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardTitle: { fontSize: 16, fontWeight: "600", color: "#2b2622", flex: 1 },
  moodEmoji: { fontSize: 22, marginLeft: 8 },
  cardTime: { fontSize: 12, color: "#6a5b48", marginTop: 2 },
  cardBody: { fontSize: 15, color: "#3a322a", marginTop: 8, lineHeight: 21 },
  empty: { backgroundColor: "#fff", borderRadius: 12, padding: 24, alignItems: "center" },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: "#2b2622" },
  emptySub: { color: "#6a5b48", marginTop: 4 },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#6a4f2c",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: { color: "#fff", fontSize: 32, lineHeight: 34, fontWeight: "300" },
});
