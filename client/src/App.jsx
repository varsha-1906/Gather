import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

function AppRoutes() {
  const { user, loading, loadError } = useAuth();

  if (loading) {
    return <main className="loading-screen"><div className="loading-mark">g.</div><span>Getting your chats ready…</span></main>;
  }
  if (loadError) {
    return (
      <main className="loading-screen">
        <p>{loadError}</p>
        <button className="auth-submit" onClick={() => window.location.reload()} type="button">Try again</button>
      </main>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
      <Route path="/" element={user ? <Home /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to={user ? "/" : "/login"} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
