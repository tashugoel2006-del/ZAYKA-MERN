import { useLoad, State, date } from "./Shared.jsx";

const cards = [["foodItems", "Food items"], ["customers", "Customers"], ["totalOrders", "Total orders"],
  ["pendingOrders", "Pending"], ["deliveredOrders", "Delivered"]];

export default function Overview() {
  const stats = useLoad("/admin/stats");
  return (
    <>
      <h1>Overview</h1>
      <State {...stats}>
        <div className="adm-grid">
          {cards.map(([key, label]) => (
            <div className="adm-card adm-stat" key={key}><b>{stats.data?.[key]}</b>{label}</div>
          ))}
        </div>
        <h2>Recent orders</h2>
        {stats.data?.recentOrders?.length === 0 && <p className="adm-note">No orders yet.</p>}
        {stats.data?.recentOrders.map((order) => (
          <div className="adm-card adm-row" key={order._id}>
            <span>{order.customerName}</span><span>{date(order.createdAt)}</span>
            <span>{order.status}</span><strong>₹{order.total}</strong>
          </div>
        ))}
      </State>
    </>
  );
}