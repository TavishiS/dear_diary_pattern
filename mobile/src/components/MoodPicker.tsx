import { Pressable, StyleSheet, Text, View } from "react-native";

const MOODS = [
  { v: 1, e: "😞" },
  { v: 2, e: "🙁" },
  { v: 3, e: "😐" },
  { v: 4, e: "🙂" },
  { v: 5, e: "😄" },
];

export default function MoodPicker({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number) => void;
}) {
  return (
    <View style={styles.row}>
      {MOODS.map((m) => (
        <Pressable
          key={m.v}
          onPress={() => onChange(m.v)}
          style={[styles.btn, value === m.v && styles.selected]}
        >
          <Text style={styles.emoji}>{m.e}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8 },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d8cdb8",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  selected: { backgroundColor: "#fff3df", borderColor: "#a8632c" },
  emoji: { fontSize: 24 },
});
