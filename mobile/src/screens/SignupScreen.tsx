import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { signup } from "../api/endpoints";
import { formatError } from "../api/errors";
import { useAuth } from "../auth/AuthContext";

export default function SignupScreen({ navigation }: any) {
  const { setToken } = useAuth();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await signup(email, username, password);
      await setToken(r.access_token, r.user);
    } catch (err: any) {
      setError(formatError(err, "Signup failed"));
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
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.sub}>Start a new diary.</Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            autoCorrect={false}
          />

          <Text style={styles.label}>Username</Text>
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
            <Text style={styles.buttonText}>{busy ? "…" : "Sign up"}</Text>
          </Pressable>

          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.link}>Back to login</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: "center", padding: 20 },
  card: { backgroundColor: "#fff", padding: 20, borderRadius: 12, gap: 12 },
  title: { fontSize: 24, fontWeight: "600", color: "#2b2622" },
  sub: { color: "#6a5b48", marginBottom: 4 },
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
