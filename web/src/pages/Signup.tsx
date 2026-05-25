import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";

export default function Signup() {
  const { setToken } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await signup(email, username, password);
      setToken(r.access_token, r.user);
      nav("/");
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Signup failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center">
      <div className="card stack">
        <h1>Sign up</h1>
        <small>Start a new diary.</small>
        <form className="stack" onSubmit={submit}>
          <div>
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label>Username</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={2} />
          </div>
          <div>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button disabled={busy} type="submit">{busy ? "…" : "Create account"}</button>
        </form>
        <small>
          Already have one? <Link to="/login">Log in</Link>
        </small>
      </div>
    </div>
  );
}
