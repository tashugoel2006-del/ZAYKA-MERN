import { useState } from "react";
import { api, errorText, useLoad, State } from "./Shared.jsx";

const blank = { name: "", description: "", price: "", category: "mains", type: "veg", imageUrl: "", available: true };
const categories = { mains: "Main course", south: "South Indian", snacks: "Snacks", dessert: "Desserts", drinks: "Drinks" };

export default function FoodManager() {
  const menu = useLoad("/admin/menu");
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState({ text: "", ok: true });

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const clear = () => { setForm(blank); setEditing(null); };

  async function run(task, success) {
    setBusy(true);
    setMessage({ text: "", ok: true });
    try {
      await task();
      setMessage({ text: success, ok: true });
      menu.reload();
      return true;
    } catch (error) {
      setMessage({ text: errorText(error), ok: false });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    const food = { ...form, price: Number(form.price), imageUrl: form.imageUrl.trim() };
    const saved = await run(() => (editing ? api.put(`/admin/menu/${editing}`, food) : api.post("/admin/menu", food)), "Food item saved.");
    if (saved) clear();
  }

  function edit(item) {
    // Send only the fields the API accepts
    setForm(Object.fromEntries(Object.keys(blank).map((key) => [key, item[key] ?? blank[key]])));
    setEditing(item._id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function remove(item) {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    run(() => api.delete(`/admin/menu/${item._id}`), "Food item deleted.").then((ok) => ok && editing === item._id && clear());
  }

  return (
    <>
      <h1>Food menu</h1>
      <p className={message.ok ? "adm-ok" : "adm-error"} role="status">{message.text}</p>
      <form className="adm-card adm-form" onSubmit={submit}>
        <label>Name<input value={form.name} onChange={set("name")} required minLength={2} maxLength={60} /></label>
        <label>Price (₹)<input type="number" step="any" min="1" max="10000" value={form.price} onChange={set("price")} required /></label>
        <label>Category<select value={form.category} onChange={set("category")}>
          {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <label>Type<select value={form.type} onChange={set("type")}>
          <option value="veg">Vegetarian</option><option value="nonveg">Non-veg</option>
        </select></label>
        <label className="adm-wide">Image URL (optional, https://)<input type="url" value={form.imageUrl} onChange={set("imageUrl")} maxLength={500} /></label>
        <label className="adm-wide">Description<textarea value={form.description} onChange={set("description")} required maxLength={300} /></label>
        <label className="adm-check"><input type="checkbox" checked={form.available}
          onChange={(e) => setForm({ ...form, available: e.target.checked })} /> Available</label>
        <div className="adm-wide">
          <button className="adm-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Update item" : "Add item"}</button>
          {editing && <button type="button" onClick={clear}>Cancel</button>}
        </div>
      </form>

      <input type="search" placeholder="Search food" aria-label="Search food" value={search} onChange={(e) => setSearch(e.target.value)} />
      <State {...menu} empty="No food items yet.">
        <div className="adm-grid">
          {menu.data?.filter((f) => f.name.toLowerCase().includes(search.toLowerCase())).map((item) => (
            <article className="adm-card" key={item._id}>
              {item.imageUrl && <img src={item.imageUrl} alt={item.name} />}
              <h3>{item.name}</h3>
              <p>₹{item.price} · {categories[item.category]} · {item.type === "veg" ? "Veg" : "Non-veg"}</p>
              <p>{item.available ? "Available" : "Unavailable"}</p>
              <button onClick={() => edit(item)}>Edit</button>
              <button disabled={busy} onClick={() => remove(item)}>Delete</button>
            </article>
          ))}
        </div>
      </State>
    </>
  );
}