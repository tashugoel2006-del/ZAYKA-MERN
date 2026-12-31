
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Users,
  ClipboardList,
  ArrowLeft,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

import Overview from "./Overview.jsx";
import FoodManager from "./FoodManager.jsx";
import Customers from "./Customers.jsx";
import Orders from "./Orders.jsx";
import "./admin.css";

const tabs = [
  ["overview", "Overview", LayoutDashboard, Overview],
  ["food", "Food menu", UtensilsCrossed, FoodManager],
  ["customers", "Customers", Users, Customers],
  ["orders", "Orders", ClipboardList, Orders],
];

export default function AdminDashboard() {
  const auth = useAuth();
  const [tab, setTab] = useState("overview");

  if (auth.loading) {
    return <p className="adm-note">Checking your login…</p>;
  }

  if (!auth.user) {
    return <Navigate to="/login" replace />;
  }

  if (auth.user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  const Page = tabs.find(([key]) => key === tab)?.[3] || Overview;

  return (
    <div className="adm">
      <aside className="adm-side">
        <strong className="adm-brand">
          ZAYKA<span>.</span>
        </strong>

        {tabs.map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            className={tab === key ? "on" : ""}
            onClick={() => setTab(key)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}

        <Link to="/">
          <ArrowLeft size={18} />
          Back to site
        </Link>
      </aside>

      <main className="adm-main">
        <Page />
      </main>
    </div>
  );
}
