import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api, money } from '../api';

export default function OrderConfirmation() {
  const { id } = useParams();
  const { state } = useLocation();
  const [order, setOrder] = useState(state?.order || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!order) api(`/orders/${id}`).then(setOrder).catch((e) => setError(e.message));
  }, [id, order]);

  if (error) return <p className="error">{error}</p>;
  if (!order) return <p className="muted">Loading…</p>;

  return (
    <div className="card confirm">
      <div className="tick">✓</div>
      <h2>Order confirmed!</h2>
      <p>Thank you, {order.shipping.fullName}. Your order number is</p>
      <div className="order-no">{order.orderNumber}</div>
      <p className="muted">Status: {order.status} · Paid with {order.paymentMethod}</p>
      <div className="summary">
        {order.items.map((i) => (
          <div className="line" key={i._id}><span>{i.icon} {i.name} × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>
        ))}
        <hr />
        <div className="line"><span>Shipping</span><span>{order.shippingPrice ? money(order.shippingPrice) : 'FREE'}</span></div>
        <div className="line"><span>Tax</span><span>{money(order.taxPrice)}</span></div>
        <div className="line total"><span>Total</span><span>{money(order.total)}</span></div>
      </div>
      <p className="muted">
        Delivering to {order.shipping.address}, {order.shipping.city} - {order.shipping.postalCode}
      </p>
      <Link to="/" className="btn">Continue shopping</Link>
    </div>
  );
}
