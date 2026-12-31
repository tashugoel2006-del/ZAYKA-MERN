import { useState } from "react";
import { api, errorText, useLoad, State, STEPS, date } from "./Shared.jsx";

export default function Orders() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState({ text: "", ok: true });
  const orders = useLoad("/admin/orders", `?${new URLSearchParams({ status, search })}`);

  async function update(id, next) {
    if (next === "Cancelled" && !window.confirm("Cancel this order? This cannot be undone.")) return;
    setBusyId(id);
    try {
      await api.patch(`/admin/orders/${id}/status`, { status: next });
      setMessage({ text: "Status updated.", ok: true });
    } catch (error) {
      setMessage({ text: errorText(error), ok: false });
    }
    setBusyId("");
    orders.reload();
  }

  return (
    <>
      <h1>Orders</h1>
      <input type="search" placeholder="Name, phone or full order ID" aria-label="Search orders" value={search} onChange={(e) => setSearch(e.target.value)} />
      <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        {[...STEPS, "Cancelled"].map((s) => <option key={s}>{s}</option>)}
      </select>
      <button onClick={orders.reload}>Refresh</button>
      <p className={message.ok ? "adm-ok" : "adm-error"} role="status">{message.text}</p>
      <State {...orders} empty="No matching orders.">
        {orders.data?.map((order) => {
          // Only later steps (or Cancelled) are offered, matching the backend rule
          const finished = ["Delivered", "Cancelled"].includes(order.status);
          const next = finished ? [] : [...STEPS.slice(STEPS.indexOf(order.status) + 1), "Cancelled"];
          return (
            <article className="adm-card" key={order._id}>
              <div className="adm-row"><h3>{order.customerName} {!order.user && <small>(Guest)</small>}</h3><strong>₹{order.total}</strong></div>
              <p>Order {order._id}</p>
              <p>{date(order.createdAt)} · {order.phone}</p>
              <p>{order.address}</p>
              <ul>{order.items.map((i, n) => <li key={n}>{i.name} × {i.quantity} = ₹{i.price * i.quantity}</li>)}</ul>
              <select aria-label="Update status" value={order.status} disabled={finished || busyId === order._id}
                onChange={(e) => update(order._id, e.target.value)}>
                {[order.status, ...next].map((s) => <option key={s}>{s}</option>)}
              </select>
            </article>
          );
        })}
      </State>
    </>
  );
}