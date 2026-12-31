
import { useEffect, useState } from "react";
import axios from "axios";

import Navbar from "../components/Navbar.jsx";
import FoodCard from "../components/FoodCard.jsx";
import CartDrawer from "../components/CartDrawer.jsx";
import WikiImage from "../components/WikiImage.jsx";
import CheckoutModal from "../components/CheckoutModal.jsx";
import ZaykaAI from "../components/ZaykaAI.jsx";
import "../ai.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const categories = [
  ["all", "All Items"],
  ["veg", "🟢 Vegetarian"],
  ["nonveg", "🔴 Non-Veg"],
  ["mains", "Main course"],
  ["south", "South Indian"],
  ["snacks", "Snacks"],
  ["dessert", "Desserts"],
  ["drinks", "Drinks"],
];

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("zaykaCart"));

    return Array.isArray(saved)
      ? saved.filter(
          (item) =>
            item &&
            typeof item.id === "string" &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0 &&
            item.quantity <= 20
        )
      : [];
  } catch {
    return [];
  }
}

export default function Home() {
  const [foods, setFoods] = useState([]);
  const [status, setStatus] = useState("loading");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const [cart, setCart] = useState(loadCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [toast, setToast] = useState("");

  // Fetch menu from MongoDB
  useEffect(() => {
    axios
      .get(`${API}/api/menu`)
      .then(({ data }) => {
        setFoods(
          [...data.data].sort((a, b) =>
            a.createdAt.localeCompare(b.createdAt)
          )
        );
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  // Save cart in localStorage
  useEffect(() => {
    try {
      localStorage.setItem("zaykaCart", JSON.stringify(cart));
    } catch {
      // Storage may be unavailable
    }
  }, [cart]);

  // Automatically hide toast
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(""), 4000);

    return () => clearTimeout(timer);
  }, [toast]);

  // Search and category filtering
  const text = search.toLowerCase().trim();

  const visible = foods.filter(
    (food) =>
      (food.name.toLowerCase().includes(text) ||
        food.description.toLowerCase().includes(text)) &&
      (category === "all" ||
        food.type === category ||
        food.category === category)
  );

  // Get current food details from MongoDB menu
  const items = cart.flatMap((entry) => {
    const food = foods.find((item) => item._id === entry.id);

    return food ? [{ ...food, quantity: entry.quantity }] : [];
  });

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Update cart quantities
  function changeQuantity(id, change) {
    setCart((old) => {
      const existing = old.find((item) => item.id === id);
      const quantity = (existing?.quantity || 0) + change;

      if (quantity <= 0) {
        return old.filter((item) => item.id !== id);
      }

      if (existing) {
        return old.map((item) =>
          item.id === id ? { ...item, quantity } : item
        );
      }

      return [...old, { id, quantity }];
    });
  }

  // Add food to cart
  function addToCart(food) {
    changeQuantity(food._id, 1);
    setToast(`${food.name} added to your cart!`);
  }

  // Temporary message for features not migrated yet
  function soon(name) {
    setToast(`${name} is not moved to React yet.`);
  }

  // Successful order placement
  function handleOrderSuccess(order) {
    setCart([]);
    setCheckoutOpen(false);
    setCartOpen(false);

    setToast(`Order placed successfully! Order ID: ${order._id}`);
  }

  return (
    <>
      <Navbar
        count={count}
        onCart={() => setCartOpen(true)}
        onSoon={soon}
      />

      <main>
        {/* Hero Section */}
        <section className="hero" id="home">
          <div className="hero-content">
            <h1>
              Good food.
              <br />
              <span>Great moods.</span>
            </h1>

            <p className="hero-description">
              From comforting classics to your favourite Indian flavours,
              discover food that makes every moment special.
            </p>

            <div className="hero-buttons">
              <a href="#menu" className="primary-button">
                See the menu
              </a>

              <a href="#about" className="secondary-button">
                About ZAYKA
              </a>
            </div>

            <div className="hero-note">
              From your cravings to your cart, find everything you love
              in one place.
            </div>
          </div>

          <div className="hero-image">
            <WikiImage wiki="Thali" alt="Indian thali" />
            <div className="image-label">Har bite mein khushi</div>
          </div>
        </section>

        {/* Menu Section */}
        <section className="menu-section" id="menu">
          <div className="section-heading">
            <h2>
              Something delicious <span>for everyone.</span>
            </h2>

            <p>Your favourite flavours, all in one place.</p>
          </div>

          <div className="search-container">
            <span>⌕</span>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search for your favourite food..."
              aria-label="Search food menu"
            />

            <button
              aria-label="Clear search"
              onClick={() => setSearch("")}
            >
              ✕
            </button>
          </div>

          <div className="category-list">
            {categories.map(([value, label]) => (
              <button
                key={value}
                className={
                  category === value
                    ? "category active"
                    : "category"
                }
                onClick={() => setCategory(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="food-grid">
            {visible.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
                onAdd={addToCart}
              />
            ))}
          </div>

          {(status !== "ready" ||
            (status === "ready" && visible.length === 0)) && (
            <p className="no-results" style={{ display: "block" }}>
              {status === "loading"
                ? "Loading the menu…"
                : status === "error"
                  ? "Could not load the menu. Is the server running on port 5000?"
                  : "Sorry! No dishes found. Try another search."}
            </p>
          )}
        </section>

        {/* About Section */}
        <section className="about-section" id="about">
          <div className="about-image">
            <WikiImage
              wiki="Indian_cuisine"
              alt="Indian dishes"
            />
          </div>

          <div className="about-content">
            <h2>
              Food tastes better when it brings people together.
            </h2>

            <p>
              At ZAYKA, we believe good food is more than just a meal.
              It is about memories, comfort, celebration and happiness.
              We bring together familiar favourites and exciting flavours
              to make every bite memorable.
            </p>

            <p className="hindi-line">
              Har bite mein khushi.
            </p>

            <a href="#menu" className="primary-button">
              Find your favourite
            </a>
          </div>
        </section>

        {/* Contact Section */}
        <section className="contact-section" id="contact">
          <h2>Have something to say?</h2>

          <p>
            We’d love to hear from you! Have a question, suggestion
            or feedback? Get in touch with us.
          </p>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <a href="#home" className="footer-logo">
          ZAYKA<span>.</span>
        </a>

        <p>Good food. Great moods. Har bite mein khushi.</p>

        <nav className="footer-links" aria-label="Footer">
          <a href="#home">Home</a>
          <a href="#menu">Menu</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

        <p className="copyright">
          © 2026 ZAYKA. All rights reserved.
        </p>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        items={items}
        total={total}
        onClose={() => setCartOpen(false)}
        onChange={changeQuantity}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* Checkout Modal */}
      {checkoutOpen && (
        <CheckoutModal
          items={items}
          onClose={() => setCheckoutOpen(false)}
          onSuccess={handleOrderSuccess}
        />
      )}

     {/* Toast Notification */}
<div
  className={toast ? "toast show" : "toast"}
  role="status"
>
  {toast}
</div>

<ZaykaAI onAddToCart={addToCart} cartOpen={cartOpen} />
</>
);
}
