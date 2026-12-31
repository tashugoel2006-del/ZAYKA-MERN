import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function MyOrders() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading) return;

    if (!user) {
      navigate("/login");
      return;
    }

    async function fetchOrders() {
      try {
        const response = await api.get("/orders/my-orders");
        setOrders(response.data.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load your orders."
        );
      } finally {
        setFetching(false);
      }
    }

    fetchOrders();
  }, [user, loading, navigate]);

  if (loading || fetching) {
    return <div className="orders-page">Loading your orders...</div>;
  }

  return (
    <main className="orders-page">
      <Link to="/" className="logo">
        ZAYKA<span>.</span>
        <small>THE JOY OF GOOD FOOD</small>
      </Link>

      <h1>My Orders</h1>
      <p>Track your delicious orders with ZAYKA.</p>

      {error && <p className="message">{error}</p>}

      {!error && orders.length === 0 && (
        <div className="empty-orders">
          <h2>No orders yet!</h2>
          <p>Your placed orders will appear here.</p>
          <Link to="/" className="checkout-button">
            Explore Menu
          </Link>
        </div>
      )}

      {orders.map((order) => (
        <article className="order-card" key={order._id}>
          <div className="order-card-header">
            <strong>Order #{order._id.slice(-8).toUpperCase()}</strong>
            <span className={`order-status ${order.status.toLowerCase().replaceAll(" ", "-")}`}>
              {order.status}
            </span>
          </div>

          <p>
            Placed on: {new Date(order.createdAt).toLocaleString("en-IN")}
          </p>

          <div className="order-items">
            {order.items.map((item, index) => (
              <div key={`${order._id}-${index}`}>
                <span>{item.name} × {item.quantity}</span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <h3>Total: ₹{order.total}</h3>
        </article>
      ))}
    </main>
  );
}