import { Link } from 'react-router-dom';
import { money } from '../api';
import { useCart } from '../context/CartContext';

export const discountPct = (p) =>
  p.originalPrice && p.originalPrice > p.price
    ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
    : 0;

export default function ProductCard({ product: p }) {
  const { add } = useCart();
  const off = discountPct(p);
  return (
    <div className="card product">
      {off > 0 && <span className="badge">{off}% OFF</span>}
      <Link to={`/product/${p._id}`} className="icon">{p.icon}</Link>
      <Link to={`/product/${p._id}`} className="pname">{p.name}</Link>
      <div className="muted">{p.category} · ★ {p.rating || '–'} ({p.numReviews})</div>
      <div className="price">
        {money(p.price)}
        {off > 0 && <s>{money(p.originalPrice)}</s>}
      </div>
      <button className="btn" disabled={p.stock < 1} onClick={() => add(p)}>
        {p.stock < 1 ? 'Out of stock' : 'Add to cart'}
      </button>
    </div>
  );
}
