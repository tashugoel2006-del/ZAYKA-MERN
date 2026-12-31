import WikiImage from "./WikiImage.jsx";

export default function FoodCard({ food, onAdd }) {
  return (
    <div className="food-card">
      <WikiImage src={food.imageUrl} wiki={food.wiki} alt={food.name} />
      <div className="food-details">
        <div className="food-top">
          <h3>{food.name}</h3>
          <span className={"food-type " + food.type}>{food.type === "veg" ? "● VEG" : "● NON-VEG"}</span>
        </div>
        <p>{food.description}</p>
        <div className="food-bottom">
          <span className="food-price">₹{food.price}</span>
          <button className="add-button" onClick={() => onAdd(food)}>+ Add</button>
        </div>
      </div>
    </div>
  );
}
