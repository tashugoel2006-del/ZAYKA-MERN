# ZAYKA – The Joy of Good Food

A full-stack food ordering platform built with **MongoDB, Express.js, React and Node.js**.

<p align="center">
  <a href="https://zayka-mern.vercel.app/"><strong>Live Website</strong></a> ·
  <a href="https://zayka-api.onrender.com/api/health"><strong>API Health</strong></a> ·
  <a href="https://github.com/tashugoel2006-del/ZAYKA-MERN"><strong>GitHub Repository</strong></a>
</p>

---

## Contents

- [About ZAYKA](#about-zayka)
- [Application Preview](#application-preview)
- [What You Can Do with ZAYKA](#what-you-can-do-with-zayka)
- [ZAYKA AI](#zayka-ai)
- [Technology Stack](#technology-stack)
- [How the Application Works](#how-the-application-works)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Admin Account Setup](#admin-account-setup)
- [API Reference](#api-reference)
- [Database Design](#database-design)
- [Authentication and Security](#authentication-and-security)
- [Deployment](#deployment)
- [Testing and Verification](#testing-and-verification)
- [Future Improvements](#future-improvements)
- [Author](#author)
- [License](#license)

## About ZAYKA

**ZAYKA – The Joy of Good Food** is a full-stack food ordering application designed around two connected experiences: a simple food-discovery and ordering journey for customers, and a dedicated management dashboard for administrators.

Customers can explore an Indian-food menu, search for dishes, filter by food category or dietary type, add dishes to a cart and place an order. Registered customers can also revisit their orders and check their current status.

On the management side, an administrator can maintain the food catalogue, review customer information, monitor orders and update order progress. The application also includes **ZAYKA AI**, a Gemini-powered food companion that uses the currently available menu to suggest dishes.

The project uses a React client, an Express API and MongoDB persistence. The frontend and backend are deployed separately, with Vercel routing production API requests to the Render service.

### Project at a glance

| Area | Details |
|---|---|
| Application | ZAYKA – The Joy of Good Food |
| Architecture | MERN full-stack application |
| Frontend | React 19 and Vite |
| Backend | Node.js and Express 5 |
| Database | MongoDB Atlas with Mongoose |
| AI integration | Google Gemini through `@google/genai` |
| Frontend hosting | Vercel |
| Backend hosting | Render |

## Application Preview

The following screenshots are from the ZAYKA application.

### 1. Homepage

The landing page introduces the ZAYKA brand, highlights the food experience and provides navigation to the menu and AI assistant.

![ZAYKA homepage](docs/screenshots/01-homepage.png)

### 2. Food menu and discovery

Customers can search the menu and browse food using category and vegetarian/non-vegetarian filters. Menu cards display dish information and provide an add-to-cart action.

![ZAYKA food menu](docs/screenshots/02-food-menu.png)

### 3. ZAYKA AI – Food companion

The AI panel lets customers share preferences and ask food-related questions. Recommendations are grounded in dishes currently available in the database-backed menu.

![ZAYKA AI food companion](docs/screenshots/03-zayka-ai.png)

### 4. Admin dashboard

The dashboard presents key counts and recent orders, with navigation to food-menu management, customer records and order management.

![ZAYKA admin dashboard](docs/screenshots/04-admin-dashboard.png)

## What You Can Do with ZAYKA

### Customer experience

The customer-facing application brings the main food-ordering steps together:

- **Explore the menu:** View dishes that are currently marked as available.
- **Search for food:** Find dishes by entering a search term.
- **Filter the menu:** Browse by categories such as main course, South Indian, snacks, desserts and drinks, and filter vegetarian or non-vegetarian options.
- **Manage a cart:** Add dishes and adjust quantities before checkout.
- **Place an order:** Submit customer and delivery details with the selected items.
- **View order history:** Signed-in customers can open My Orders to see orders associated with their account.
- **Follow order progress:** Review the status assigned to an order by the administrator.

The backend also supports guest checkout. Orders placed without a signed-in account are stored without a linked user account; My Orders is available to authenticated customers.

### Administrator experience

The admin dashboard provides a separate area for managing the application:

- **Overview:** View counts for food items, customers, total orders, pending orders and delivered orders, along with recent orders.
- **Food menu:** Add new dishes, edit existing dishes, change availability and remove dishes.
- **Customer records:** Review customer details and order-count information.
- **Order management:** View orders, search by customer name or phone number, filter by status and update order progress.
- **Role-protected access:** Admin API routes require an authenticated user with the `admin` role.

The backend controls the order-status workflow. Orders progress through `Pending`, `Confirmed`, `Preparing`, `Out for Delivery` and `Delivered`. An order can also be cancelled. `Delivered` and `Cancelled` are final states, and non-cancelled status changes must move forward.

## ZAYKA AI

**ZAYKA AI** is a food companion integrated into the menu experience. It uses Google Gemini through the official `@google/genai` SDK, with the Gemini API key kept in the backend environment rather than exposed in the browser.

### How it works

1. The customer opens the ZAYKA AI panel and selects available preference chips or enters a food-related message.
2. The backend validates the message and filters the submitted preference values.
3. The backend retrieves currently available menu items from MongoDB.
4. The menu data and conversation context are sent to Gemini with instructions to recommend only dishes present in that menu.
5. The backend interprets the structured `PICKS` line in the model response and maps recommendations back to real menu records.
6. The API returns a conversational answer and up to four menu-backed picks, including quantities, for the client to present.

The AI instructions prohibit inventing menu dishes, prices, ingredients, allergens or popularity claims. Recommendations are limited to the available menu data supplied to the model.

**Model configured in the backend:** `gemini-3.5-flash-lite`.

> ZAYKA AI provides menu-discovery assistance. It does not access customer accounts, order history or administrator data.

## Technology Stack

| Layer | Technologies | Role |
|---|---|---|
| Frontend | React 19, Vite 8, React Router 7 | User interface, navigation and client-side application |
| UI utilities | Lucide React | Interface icons |
| HTTP client | Axios | API communication and cookie-enabled requests |
| Backend | Node.js, Express 5 | REST API and application logic |
| Database | MongoDB Atlas, Mongoose 9 | Persistent data and schema-based models |
| Authentication | JSON Web Token, bcryptjs, cookie-parser | Password hashing and cookie-based sessions |
| Validation | Zod | Strict validation of administrator menu and order-status updates |
| Security middleware | Helmet, CORS, express-rate-limit | Security headers, origin configuration and API rate limiting |
| AI | Google Gemini, `@google/genai` | Menu-aware food recommendations |
| Frontend hosting | Vercel | React application and production API rewrites |
| Backend hosting | Render | Express API service |

Versions above reflect the dependency declarations in the repository's package files; the lockfiles determine the exact installed dependency versions.

## How the Application Works

### High-level architecture

```mermaid
flowchart TD
    U[Customer or Administrator Browser]
    V[React + Vite Frontend on Vercel]
    R[Vercel API Rewrite]
    E[Express REST API on Render]
    DB[(MongoDB Atlas)]
    AI[Google Gemini API]

    U --> V
    V -->|Production requests to /api| R
    R --> E
    E -->|Mongoose queries| DB
    E -->|AI prompt and menu context| AI
    AI -->|Generated recommendations| E
    E -->|JSON response| R
    R --> V
    V --> U
```

### Request flow

- In local development, the Axios client sends API requests to `http://localhost:5000/api`.
- In production, the Axios client uses the relative `/api` path.
- Vercel rewrites `/api/*` requests to the Render backend.
- Express applies middleware, routes requests to the relevant controller or route handler, and interacts with MongoDB through Mongoose.
- The AI controller retrieves available menu records and communicates with Google Gemini from the backend.

## Project Structure

The repository is divided into a React frontend and an Express backend.

```text
ZAYKA-MERN/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── admin/             # Admin dashboard interface
│   │   ├── components/        # Reusable interface components
│   │   ├── context/           # Shared authentication state
│   │   ├── pages/             # Customer-facing pages
│   │   ├── api.js             # Shared Axios configuration
│   │   ├── App.jsx            # Application routes
│   │   └── main.jsx           # React entry point
│   ├── vercel.json            # Production API rewrites and SPA routing
│   └── package.json
│
├── server/
│   ├── config/                # Database connection
│   ├── controllers/           # Authentication, orders and AI logic
│   ├── middleware/            # Authentication and authorization
│   ├── models/                # User, MenuItem and Order schemas
│   ├── routes/                # Auth, menu, order, admin and AI routes
│   ├── createAdmin.js         # Promote a registered account to admin
│   ├── seedMenu.js            # Seed starter menu data
│   ├── server.js              # Express application entry point
│   └── package.json
│
├── .env.example               # Environment-variable template
└── .gitignore
```

## Getting Started

### Prerequisites

Install or arrange the following before running the application:

- Node.js and npm
- Git
- A MongoDB Atlas database (or another MongoDB connection string)
- A Google Gemini API key for ZAYKA AI

### 1. Clone the repository

```bash
git clone https://github.com/tashugoel2006-del/ZAYKA-MERN.git
cd ZAYKA-MERN
```

### 2. Configure the backend environment

Create `server/.env` using the variables described in [Environment Configuration](#environment-configuration).

Make sure the MongoDB connection string points to the database you intend to use.

### 3. Install backend dependencies

```bash
cd server
npm install
```

### 4. Seed the starter menu

Run this once when setting up a fresh database:

```bash
npm run seed:menu
```

The seed script inserts the starter menu data. Avoid repeatedly running it against a database that already contains the intended menu unless you have checked how the script handles existing records.

### 5. Start the backend

From the `server` directory:

```bash
npm run dev
```

The API runs locally at:

`http://localhost:5000`

### 6. Install and start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Vite serves the frontend locally at:

`http://localhost:5173`

### 7. Open ZAYKA

Visit `http://localhost:5173` in your browser.

The frontend uses the local backend URL during development. Ensure both development servers are running.

## Environment Configuration

The repository includes a root-level `.env.example` template. The backend loads its environment from the server process working directory, so create `server/.env` with the backend values.

Example `server/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```

| Variable | Purpose |
|---|---|
| `PORT` | Port used by the Express server |
| `NODE_ENV` | Controls environment-specific cookie settings |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `GEMINI_API_KEY` | Server-side Google Gemini API key |
| `CLIENT_URL` | Allowed frontend origin for credentialed CORS requests |

**Never commit real `.env` files or expose secrets in frontend code.** Keep the Gemini key and JWT secret on the backend. Use placeholder values in example files.

The current frontend Axios configuration selects the local API URL in development and `/api` in production; production routing is handled by `client/vercel.json`.

## Admin Account Setup

Public registration creates a customer account. To grant administrator access, use the backend's admin creation script.

1. Start the application and register an account using the email address that should become the administrator.
2. Open a terminal in the `server` directory.
3. Ensure `server/.env` points to the same MongoDB database used by the running application.
4. Run:

```bash
node createAdmin.js your-email@example.com
```

5. Sign in again with that account and open `/admin`.

The admin dashboard is intended for accounts with the `admin` role. The backend checks the authenticated user's role before allowing access to admin API routes.

## API Reference

All endpoints use the `/api` base path. For local development, the base URL is `http://localhost:5000/api`. In production, the frontend calls `/api` through the Vercel rewrite.

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `GET` | `/health` | API and database health status | Public |
| `POST` | `/auth/register` | Register a customer | Public |
| `POST` | `/auth/login` | Authenticate and set session cookie | Public |
| `POST` | `/auth/logout` | Clear the session cookie | Public |
| `GET` | `/auth/me` | Return the current authenticated user | Authenticated |
| `GET` | `/menu` | Retrieve available menu items | Public |
| `POST` | `/orders` | Place an order | Guest or authenticated |
| `GET` | `/orders/my-orders` | Retrieve the signed-in customer's orders | Authenticated |
| `POST` | `/ai/chat` | Get Gemini-powered menu recommendations | Public |
| `GET` | `/admin/stats` | Retrieve dashboard counts and recent orders | Admin |
| `GET` | `/admin/menu` | Retrieve all menu items, including unavailable items | Admin |
| `POST` | `/admin/menu` | Add a menu item | Admin |
| `PUT` | `/admin/menu/:id` | Update a menu item | Admin |
| `DELETE` | `/admin/menu/:id` | Delete a menu item | Admin |
| `GET` | `/admin/customers` | Retrieve customer records and order counts | Admin |
| `GET` | `/admin/orders` | List orders, with optional status/search filters | Admin |
| `PATCH` | `/admin/orders/:id/status` | Update an order status | Admin |

### Useful request details

- `GET /admin/orders` supports `status` and `search` query parameters.
- `POST /orders` accepts customer details and cart items. The backend retrieves current menu prices from MongoDB and calculates the order total on the server.
- `GET /orders/my-orders` returns orders associated with the authenticated user.
- `POST /ai/chat` accepts a message and may also receive preference and conversation-history data.

## Database Design

ZAYKA uses Mongoose models to define and interact with its MongoDB collections.

### User

Stores registered customer and administrator accounts.

| Field | Description |
|---|---|
| `name` | User's display name |
| `email` | Unique, normalized email address |
| `passwordHash` | Hashed password; excluded from normal query selection |
| `role` | `customer` or `admin` |

Mongoose timestamps are enabled.

### MenuItem

Stores the food catalogue used by the customer menu and ZAYKA AI.

| Field | Description |
|---|---|
| `name` | Dish name |
| `description` | Dish description |
| `price` | Dish price |
| `category` | `mains`, `south`, `snacks`, `dessert` or `drinks` |
| `type` | `veg` or `nonveg` |
| `imageUrl` | Optional HTTPS image URL |
| `wiki` | Optional additional text field |
| `available` | Whether the dish is available for ordering |

Mongoose timestamps are enabled.

### Order

Stores checkout and order-tracking information.

| Field | Description |
|---|---|
| `user` | Optional reference to a `User`; `null` for guest orders |
| `customerName` | Name supplied at checkout |
| `phone` | Customer contact number |
| `address` | Delivery address |
| `items` | Ordered items, with menu reference, name, price and quantity |
| `total` | Server-calculated order total |
| `status` | Current order status |

Each order item stores a copy of the dish name and price at order time. This preserves the purchased item details even if the menu entry is edited later. Mongoose timestamps are enabled.

### Main relationships

- A registered `User` can be associated with multiple `Order` documents.
- A guest order has `user: null`.
- Each order item references a `MenuItem` and stores its own name and price snapshot.

## Authentication and Security

The backend is responsible for authentication and role checks.

- **Password hashing:** Passwords are hashed with `bcryptjs` using a cost factor of 12.
- **JWT sessions:** A signed JSON Web Token is issued with a seven-day expiry.
- **HTTP-only cookie:** The token is stored in the `zayka_token` cookie, which is not readable by browser JavaScript.
- **Protected requests:** The authentication middleware verifies the token and loads the user from MongoDB.
- **Role-based authorization:** Admin routes require the authenticated account to have the `admin` role.
- **Input validation:** Zod strict schemas validate administrator menu writes and order-status updates. Order creation also performs backend checks on customer details, item IDs and quantities.
- **Trusted order pricing:** The server fetches menu prices from MongoDB and calculates the order total rather than trusting a total sent by the browser.
- **Security headers:** Helmet is enabled.
- **CORS:** Credentialed requests are restricted to the configured client origin.
- **Rate limiting:** The API is limited to 200 requests per 15-minute window.
- **Request size:** JSON request bodies are limited to 10 KB.
- **Secret management:** Database credentials, JWT secrets and the Gemini API key are supplied through backend environment variables.

### Cookie configuration

The login/register token cookie is configured as follows in the current backend:

| Environment | `httpOnly` | `Secure` | `SameSite` |
|---|---|---|---|
| Production | `true` | `true` | `None` |
| Development | `true` | `false` | `Lax` |

Review cookie-clearing options and CSRF protections before treating the authentication setup as production-hardened. The project should not be described as completely secure or as having undergone a formal security audit.

## Deployment

The deployed application uses separate frontend and backend services.

| Component | Platform | Configuration |
|---|---|---|
| Frontend | Vercel | Root directory: `client`; build: `npm run build`; output: `dist` |
| Backend | Render | Service: `zayka-api`; root directory: `server`; build: `npm install`; start: `npm start` |
| Database | MongoDB Atlas | Connected from the backend |
| AI service | Google Gemini | Called by the backend using `GEMINI_API_KEY` |

### Production request routing

The production Axios client uses `/api` as its base path. The Vercel rewrite in `client/vercel.json` forwards `/api/*` requests to:

`https://zayka-api.onrender.com/api/*`

The backend's `CLIENT_URL` should match the deployed frontend origin:

`https://zayka-mern.vercel.app`

Configure production secrets and connection strings in the respective Vercel and Render environment-variable settings. Do not put backend secrets in Vercel frontend variables.

### Live links

- [ZAYKA website](https://zayka-mern.vercel.app/)
- [Backend health check](https://zayka-api.onrender.com/api/health)
- [GitHub source code](https://github.com/tashugoel2006-del/ZAYKA-MERN)

## Testing and Verification

The repository's backend `test` script is currently a placeholder, so this README does not claim an automated unit or integration test suite.

The following manual checks can be used when verifying a deployment:

1. Open the [API health endpoint](https://zayka-api.onrender.com/api/health) and confirm the API reports a connected database.
2. Register a customer account, log in, refresh the page and log out.
3. Browse the menu, search and apply category or dietary filters.
4. Add dishes to the cart, change quantities and place an order.
5. Confirm that an authenticated customer's order appears in My Orders.
6. Test guest checkout separately.
7. Sign in with an administrator account and verify dashboard access.
8. Add, edit and remove a menu item from the admin dashboard.
9. Search and filter orders, then update an order status.
10. Confirm that a customer account cannot access protected admin operations.
11. Open ZAYKA AI and test recommendations against the available menu.

### Build and lint commands

Frontend production build:

```bash
cd client
npm run build
```

Frontend lint:

```bash
cd client
npm run lint
```

The commands above are available in the frontend package scripts. Run them locally before publishing code changes.

## Future Improvements

Potential next steps for the project include:

- Integrate a payment gateway and payment-status handling.
- Add automated unit, API integration and end-to-end tests.
- Strengthen authentication-route validation, login abuse protection and CSRF defenses.
- Add richer order analytics and reporting.
- Improve accessibility and keyboard navigation.
- Expand order notifications and customer communication.

## Author

**Tashu Goel**

- [GitHub Profile](https://github.com/tashugoel2006-del)
- [ZAYKA Repository](https://github.com/tashugoel2006-del/ZAYKA-MERN)

## License

No project-level open-source license has been specified in this repository. Unless a license is added, reuse and redistribution are not granted by an open-source license.
