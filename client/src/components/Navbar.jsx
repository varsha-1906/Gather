import { LogOut, MessageCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <a className="topbar-brand" href="/" aria-label="Gather home">
        <span className="brand-mark"><MessageCircle size={19} fill="currentColor" /></span>
        <span>gather<span className="brand-period">.</span></span>
      </a>
      <div className="topbar-user">
        <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
        <div className="topbar-user-info"><strong>{user.name}</strong><span>@{user.username}</span></div>
        <button className="logout-button" onClick={logout} type="button"><LogOut size={16} /><span>Sign out</span></button>
      </div>
    </header>
  );
}
