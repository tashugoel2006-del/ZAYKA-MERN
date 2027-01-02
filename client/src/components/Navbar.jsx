
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar({ count, onCart, onSoon }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  const links = [
    ["#home", "Home"],
    ["#menu", "Our Menu"],
    ["#about", "About Us"],
    ["#contact", "Contact"],
  ];

  async function handleLogout() {
    try {
      await logout();
      setOpen(false);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <header className="navbar">
      <a href="#home" className="logo">
        ZAYKA<span>.</span>
        <small>THE JOY OF GOOD FOOD</small>
      </a>

      <nav className={open ? "nav-links show" : "nav-links"}>
        {links.map(([href, text]) => (
          <a
            key={href}
            href={href}
            onClick={() => setOpen(false)}
          >
            {text}
          </a>
        ))}

        {user && user.role !== "admin" && (
          <Link to="/my-orders" onClick={() => setOpen(false)}>
            My Orders
          </Link>
        )}

        {user?.role === "admin" && (
          <Link
            to="/admin"
            className="admin-nav-link"
            onClick={() => setOpen(false)}
          >
            Admin Dashboard
          </Link>
        )}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="login-button">{user.name}</span>

            <button className="login-button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="login-button">
            Login
          </Link>
        )}

        <button className="cart-button" onClick={onCart}>
          Cart <span>{count}</span>
        </button>

        <button
          className="menu-toggle"
          aria-label="Open navigation menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>
      </div>
    </header>
  );
}
