import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { login } from "../api/endpoints";
import { formatError } from "../api/errors";
import { useAuth } from "../auth/AuthContext";

export default function LoginScreen({ navigation }: any) {
  const { setToken } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!username || !password) return;
    setBusy(true);
    setError(null);
    try {
      const r = await login(username, password);
      await setToken(r.access_token, r.user);
    } catch (err: any) {
      setError(formatError(err, "Login failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.wrap}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Dear Diary</Text>
        <Text style={styles.sub}>Welcome back.</Text>

        <Text style={styles.label}>Username or email</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <Pressable style={styles.button} onPress={submit} disabled={busy}>
          <Text style={styles.buttonText}>{busy ? "…" : "Log in"}</Text>
        </Pressable>

        <Pressable onPress={() => navigation.navigate("Signup")}>
          <Text style={styles.link}>No account? Sign up</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#f7f4ef" },
  card: { backgroundColor: "#fff", padding: 20, borderRadius: 12, gap: 12 },
  title: { fontSize: 28, fontWeight: "600", color: "#2b2622" },
  sub: { color: "#6a5b48", marginBottom: 8 },
  label: { fontSize: 13, color: "#6a5b48" },
  input: {
    borderWidth: 1,
    borderColor: "#d8cdb8",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#6a4f2c",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { color: "#fff", fontWeight: "500" },
  link: { color: "#6a4f2c", textAlign: "center", marginTop: 8 },
  error: { color: "#a83232", backgroundColor: "#fbe9e9", padding: 8, borderRadius: 6 },
});
