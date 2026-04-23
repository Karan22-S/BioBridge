import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const loadNotifications = async () => {
      if (!user) return;
      const { data } = await api.get("/notifications");
      setNotifications(data);
    };
    loadNotifications();
  }, [user]);

  const onLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-green-700">
          BioBridge
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link to="/marketplace" className="rounded px-2 py-1 transition hover:bg-green-50 hover:text-green-700">
            Marketplace
          </Link>
          {user && <Link to="/dashboard" className="rounded px-2 py-1 transition hover:bg-green-50">Dashboard</Link>}
          {user && <Link to="/orders" className="rounded px-2 py-1 transition hover:bg-green-50">Orders</Link>}
          {user && (
            <span className="rounded-full bg-[#E8F5E9] px-3 py-1 text-xs font-medium text-green-700">
              Notifications: {notifications.filter((item) => !item.isRead).length}
            </span>
          )}
          {!user ? (
            <Link to="/auth" className="rounded-full bg-green-700 px-4 py-1.5 text-white transition hover:bg-green-800">
              Login
            </Link>
          ) : (
            <button type="button" onClick={onLogout} className="rounded-full bg-slate-100 px-4 py-1.5 transition hover:bg-slate-200">
              Logout
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
