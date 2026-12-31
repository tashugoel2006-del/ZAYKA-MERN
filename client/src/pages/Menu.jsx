
import { useEffect, useState } from "react";
import api from "../api";

function Menu() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Items");

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await api.get("/menu");
        setMenuItems(response.data.data);
      } catch (err) {
        console.error("Menu loading error:", err);
        setError("Unable to load the menu. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  const categories = [
    "All Items",
    "Vegetarian",
    "Non-Veg",
    "Main course",
    "South Indian",
    "Snacks",
    "Desserts",
    "Drinks",
  ];

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      activeCategory === "All Items" ||
      (activeCategory === "Vegetarian" && item.type === "veg") ||
      (activeCategory === "Non-Veg" && item.type === "nonveg") ||
      (activeCategory === "Main course" && item.category === "mains") ||
      (activeCategory === "South Indian" && item.category === "south") ||
      (activeCategory === "Snacks" && item.category === "snacks") ||
      (activeCategory === "Desserts" && item.category === "dessert") ||
      (activeCategory === "Drinks" && item.category === "drinks");

    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <header className="navbar">
        <a href="#home" className="logo">ZAYKA</a>

        <nav>
          <a href="#home">Home</a>
          <a href="#menu">Our Menu</a>
          <a href="#about">About Us</a>
          <a href="#contact">Contact</a>
          <a href="#menu">My Orders</a>
        </nav>

        <a href="#menu" className="primary-button">Order Now</a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="hero-note">WELCOME TO ZAYKA</p>
            <h1>Good food.<br />Great moods.</h1>
            <p className="hero-description">
              Discover delicious food made with love.
              Your favourite flavours are just a click away.
            </p>
            <a href="#menu" className="primary-button">
              Explore Menu
            </a>
          </div>
        </section>

        <section className="menu-section" id="menu">
          <div className="section-heading">
            <p>FRESHLY PREPARED FOR YOU</p>
            <h2>Our Menu</h2>
            <p>Find something delicious for every craving.</p>
          </div>

          <input
            type="search"
            className="menu-search"
            placeholder="Search your favourite food..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="category-list">
            {categories.map((category) => (
              <button
                key={category}
                className={activeCategory === category ? "active" : ""}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {loading && <p>Loading ZAYKA menu...</p>}
          {error && <p>{error}</p>}

          {!loading && !error && (
            <div className="food-grid">
              {filteredItems.length === 0 ? (
                <p>No food items found.</p>
              ) : (
                filteredItems.map((item) => (
                  <article className="food-card" key={item._id}>
                    {item.imageUrl && (
                      <img src={item.imageUrl} alt={item.name} />
                    )}
                    <div className="food-card-content">
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                      <p className="food-price">₹{item.price}</p>
                      <p>
                        {item.type === "veg" ? "🟢 Vegetarian" : "🔴 Non-Veg"}
                      </p>
                      <button className="primary-button" type="button">
                        Add to Cart
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
        </section>

        <section className="about-section" id="about">
          <h2>About ZAYKA</h2>
          <p>
            At ZAYKA, we believe good food brings people together.
            Every dish is made to bring joy to your table.
          </p>
        </section>

        <section className="contact-section" id="contact">
          <h2>Get in Touch</h2>
          <p>Have a question? We'd love to hear from you.</p>
        </section>
      </main>

      <footer className="footer">
        <h2>ZAYKA</h2>
        <p>The Joy of Good Food.</p>
        <p>© {new Date().getFullYear()} ZAYKA. All rights reserved.</p>
      </footer>
    </>
  );
}

export default Menu;
