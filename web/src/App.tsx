import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./auth/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Today from "./pages/Today";
import Archive from "./pages/Archive";
import EntryView from "./pages/EntryView";
import Habits from "./pages/Habits";
import Stats from "./pages/Stats";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Today />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/entry/:id" element={<EntryView />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/stats" element={<Stats />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
