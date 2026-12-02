import { Link, useNavigate } from 'react-router-dom';
import { money } from '../api';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, setQty, remove, subtotal, shipping, tax, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="notice">
        <h2>Your cart is empty</h2>
        <Link to="/" className="btn">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="two-col">
      <div>
        <h2>Shopping cart</h2>
        {items.map((i) => (
          <div key={i.id} className="card cart-row">
            <span className="cart-icon">{i.icon}</span>
            <div className="grow">
              <strong>{i.name}</strong>
              <div className="muted">{money(i.price)} each</div>
            </div>
            <input type="number" min="1" max={i.stock} value={i.qty}
              onChange={(e) => setQty(i.id, Number(e.target.value) || 1)} />
            <strong>{money(i.price * i.qty)}</strong>
            <button className="btn small ghost" onClick={() => remove(i.id)}>Remove</button>
          </div>
        ))}
      </div>
      <aside className="card summary">
        <h3>Order summary</h3>
        <div className="line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="line"><span>Shipping</span><span>{shipping ? money(shipping) : 'FREE'}</span></div>
        <div className="line"><span>Tax (5%)</span><span>{money(tax)}</span></div>
        <div className="line total"><span>Total</span><span>{money(total)}</span></div>
        <button className="btn full" onClick={() => navigate('/checkout')}>Proceed to checkout</button>
        <p className="muted">Free shipping on orders of ₹500 and above.</p>
      </aside>
    </div>
  );
}
