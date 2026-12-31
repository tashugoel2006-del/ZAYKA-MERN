
import { useState } from "react";
import api from "../api.js";    

export default function CheckoutModal({ items, onClose, onSuccess }) {
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!/^[6-9][0-9]{9}$/.test(form.phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/orders", {
        customerName: form.customerName,
        phone: form.phone,
        address: form.address,
        items: items.map((item) => ({
          menuItem: item._id,
          quantity: item.quantity,
        })),
      });

      onSuccess(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="checkout-overlay">
      <div className="checkout-modal">
        <div className="checkout-header">
          <h2>Complete Your Order</h2>
          <button type="button" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Your Name</label>
          <input
            name="customerName"
            value={form.customerName}
            onChange={handleChange}
            minLength={2}
            maxLength={50}
            required
            placeholder="Enter your full name"
          />

          <label>Mobile Number</label>
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            maxLength={10}
            required
            placeholder="10-digit mobile number"
          />

          <label>Delivery Address</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            minLength={15}
            maxLength={500}
            required
            placeholder="Enter your complete delivery address"
          />

          <div className="checkout-total">
            <span>Order Total</span>
            <strong>₹{total}</strong>
          </div>

          {error && <p className="checkout-error">{error}</p>}

          <button
            type="submit"
            className="checkout-button"
            disabled={loading || items.length === 0}
          >
            {loading ? "Placing Order..." : "Place Order"}
          </button>

          <p className="demo-note">
            No online payment required. Pay as per the restaurant's arrangement.
          </p>
        </form>
      </div>
    </div>
  );
}
