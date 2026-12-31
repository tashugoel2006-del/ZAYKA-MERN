import { useState } from "react";
import { useLoad, State, date } from "./Shared.jsx";

export default function Customers() {
  const customers = useLoad("/admin/customers");
  const [search, setSearch] = useState("");
  const text = search.toLowerCase();

  return (
    <>
      <h1>Customers</h1>
      <input type="search" placeholder="Search name or email" aria-label="Search customers" value={search} onChange={(e) => setSearch(e.target.value)} />
      <State {...customers} empty="No registered customers yet.">
        <div className="adm-grid">
          {customers.data?.filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(text)).map((c) => (
            <article className="adm-card" key={c._id}>
              <h3>{c.name}</h3>
              <p>{c.email}</p>
              <p>Registered: {date(c.createdAt)}</p>
              <p>Orders: {c.orderCount}</p>
              <p>Last order: {date(c.lastOrderAt)}</p>
            </article>
          ))}
        </div>
      </State>
    </>
  );
}