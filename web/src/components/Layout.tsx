import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { getWritingStreak } from "../api/endpoints";
import { useAuth } from "../auth/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const [streak, setStreak] = useState<number | null>(null);

  useEffect(() => {
    getWritingStreak()
      .then((s) => setStreak(s.current_streak))
      .catch(() => setStreak(null));
  }, []);

  return (
    <>
      <nav className="nav">
        <NavLink to="/" end>Today</NavLink>
        <NavLink to="/archive">Archive</NavLink>
        <NavLink to="/habits">Habits</NavLink>
        <NavLink to="/stats">Stats</NavLink>
        <span className="spacer" />
        {streak !== null && <span className="streak">🔥 {streak}-day streak</span>}
        <small>{user?.username}</small>
        <button className="ghost" onClick={logout}>Logout</button>
      </nav>
      <div className="container">
        <Outlet />
      </div>
    </>
  );
}
