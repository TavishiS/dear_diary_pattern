import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { setToken } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await login(username, password);
      setToken(r.access_token, r.user);
      nav("/");
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center">
      <div className="card stack">
        <h1>Dear Diary</h1>
        <small>Welcome back.</small>
        <form className="stack" onSubmit={submit}>
          <div>
            <label>Username or email</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
          <div>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button disabled={busy} type="submit">{busy ? "…" : "Log in"}</button>
        </form>
        <small>
          No account? <Link to="/signup">Sign up</Link>
        </small>
      </div>
    </div>
  );
}
