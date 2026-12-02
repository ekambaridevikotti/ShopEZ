import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, money } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { discountPct } from '../components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { add } = useCart();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api(`/products/${id}`).then(setP).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!p) return <p className="muted">Loading…</p>;

  const off = discountPct(p);

  const submitReview = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api(`/products/${id}/reviews`, { method: 'POST', body: { rating, comment } });
      setComment('');
      setP(await api(`/products/${id}`));
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div className="detail">
      <div className="card detail-main">
        <div className="big-icon">{p.icon}</div>
        <div>
          <h2>{p.name}</h2>
          <div className="muted">{p.category} · Sold by {p.seller?.name || 'ShopEZ seller'}</div>
          <div className="muted">★ {p.rating || '–'} ({p.numReviews} reviews)</div>
          <div className="price big">
            {money(p.price)} {off > 0 && <><s>{money(p.originalPrice)}</s> <span className="badge inline">{off}% OFF</span></>}
          </div>
          <p>{p.description}</p>
          <p className={p.stock > 0 ? 'ok' : 'error'}>
            {p.stock > 0 ? `In stock (${p.stock} available)` : 'Out of stock'}
          </p>
          {p.stock > 0 && (
            <div className="row">
              <input type="number" min="1" max={p.stock} value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(p.stock, Number(e.target.value) || 1)))} />
              <button className="btn" onClick={() => add(p, qty)}>Add to cart</button>
              <Link to="/cart" className="btn ghost">Go to cart</Link>
            </div>
          )}
        </div>
      </div>

      <h3>Customer reviews</h3>
      {p.reviews.length === 0 && <p className="muted">No reviews yet.</p>}
      {p.reviews.map((r) => (
        <div key={r._id} className="card review">
          <strong>{r.name}</strong> <span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
          <p>{r.comment}</p>
        </div>
      ))}

      {user ? (
        <form className="card form" onSubmit={submitReview}>
          <h4>Write a review</h4>
          <label>Rating
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
            </select>
          </label>
          <label>Comment
            <textarea required value={comment} onChange={(e) => setComment(e.target.value)} />
          </label>
          {msg && <p className="error">{msg}</p>}
          <button className="btn">Submit review</button>
        </form>
      ) : (
        <p className="muted"><Link to="/login" state={{ from: `/product/${id}` }}>Log in</Link> to write a review.</p>
      )}
    </div>
  );
}
