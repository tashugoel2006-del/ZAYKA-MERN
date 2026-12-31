// Checks the admin API while the server is running: node testAdmin.mjs
import { createInterface } from "node:readline/promises";

const API = "http://localhost:5000/api";
const ask = createInterface({ input: process.stdin, output: process.stdout });
const email = await ask.question("Email: ");
const password = await ask.question("Password (visible while typing): ");
ask.close();

let cookie = "";
async function call(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json().catch(() => ({})), res };
}
const check = (label, got, want) => console.log(got === want ? "PASS" : "FAIL", label, `(got ${got}, expected ${want})`);

check("logged out is refused", (await call("GET", "/admin/stats")).status, 401);
const login = await call("POST", "/auth/login", { email, password });
check("login", login.status, 200);
cookie = login.res.headers.getSetCookie()[0]?.split(";")[0] || "";

if (login.body.user?.role !== "admin") {
  check("customer is refused", (await call("GET", "/admin/stats")).status, 403);
} else {
  for (const path of ["stats", "menu", "customers", "orders"]) {
    check("GET " + path, (await call("GET", "/admin/" + path)).status, 200);
  }
  const food = { name: "Test Dish", description: "Temporary", price: 50, category: "snacks", type: "veg", imageUrl: "", available: false };
  check("bad price is refused", (await call("POST", "/admin/menu", { ...food, price: -1 })).status, 400);
  const made = await call("POST", "/admin/menu", food);
  check("add food", made.status, 201);
  const id = made.body.data?._id;
  if (id) {
    check("edit food", (await call("PUT", "/admin/menu/" + id, { ...food, price: 60 })).status, 200);
    check("delete food", (await call("DELETE", "/admin/menu/" + id)).status, 200);
  }
}