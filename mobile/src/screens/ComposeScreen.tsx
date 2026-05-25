import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { createEntry } from "../api/endpoints";
import { formatError } from "../api/errors";
import MoodPicker from "../components/MoodPicker";

export default function ComposeScreen({ navigation }: any) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!body.trim()) {
      Alert.alert("Empty", "Write something first.");
      return;
    }
    setBusy(true);
    try {
      await createEntry(body, mood, title || undefined);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert("Error", formatError(err, "Could not save"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: "#f7f4ef" }}
    >
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={styles.card}>
          <Text style={styles.label}>How are you feeling?</Text>
          <MoodPicker value={mood} onChange={setMood} />

          <Text style={styles.label}>Title (optional)</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="A quiet Sunday…"
          />

          <Text style={styles.label}>Dear diary…</Text>
          <TextInput
            style={[styles.input, { minHeight: 220, textAlignVertical: "top" }]}
            value={body}
            onChangeText={setBody}
            multiline
            placeholder="Write whatever you want to remember."
            autoFocus
          />

          <View style={styles.row}>
            <Pressable
              style={[styles.button, styles.secondary]}
              onPress={() => navigation.goBack()}
              disabled={busy}
            >
              <Text style={styles.secondaryText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.button, styles.primary]} onPress={save} disabled={busy}>
              <Text style={styles.primaryText}>{busy ? "Saving…" : "Save entry"}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16 },
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 12, gap: 12 },
  label: { fontSize: 13, color: "#6a5b48" },
  input: {
    borderWidth: 1,
    borderColor: "#d8cdb8",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#fff",
  },
  row: { flexDirection: "row", gap: 10, marginTop: 8 },
  button: { flex: 1, padding: 14, borderRadius: 8, alignItems: "center" },
  primary: { backgroundColor: "#6a4f2c" },
  primaryText: { color: "#fff", fontWeight: "500" },
  secondary: { backgroundColor: "#eee5d2" },
  secondaryText: { color: "#5a4530", fontWeight: "500" },
});
