import WikiImage from "./WikiImage.jsx";

export default function CartDrawer({ open, items, total, onClose, onChange, onCheckout }) {
  return (
    <>
      <div className={open ? "cart-overlay show" : "cart-overlay"} onClick={onClose} />
      <aside className={open ? "cart-drawer open" : "cart-drawer"}>
        <div className="cart-header">
          <h2>Your Cart</h2>
          <button aria-label="Close cart" onClick={onClose}>✕</button>
        </div>

        <div className="cart-items">
          {items.length === 0 && <p className="empty-cart">Your cart is empty. Add something delicious!</p>}
          {items.map((item) => (
            <div className="cart-item" key={item._id}>
              <WikiImage src={item.imageUrl} wiki={item.wiki} alt={item.name} />
              <div className="cart-item-info">
                <h4>{item.name}</h4>
                <p>₹{item.price} each</p>
                <div className="quantity-controls">
                  <button aria-label={"Decrease " + item.name} onClick={() => onChange(item._id, -1)}>−</button>
                  <span>{item.quantity}</span>
                  <button aria-label={"Increase " + item.name} onClick={() => onChange(item._id, 1)}>+</button>
                </div>
              </div>
              <button className="remove-button" onClick={() => onChange(item._id, -item.quantity)}>Remove</button>
            </div>
          ))}
        </div>

        <div className="cart-footer">
          <div className="total-row"><span>Total Amount</span><strong>₹{total}</strong></div>
          <button className="checkout-button" disabled={items.length === 0} onClick={onCheckout}>
  Proceed to checkout
</button>
          <p className="demo-note">No online payment is required at this stage.</p>
        </div>
      </aside>
    </>
  );
}
