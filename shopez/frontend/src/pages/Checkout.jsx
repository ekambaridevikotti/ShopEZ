import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, shipping, tax, total, clear } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: user?.name || '', phone: '', address: '', city: '', postalCode: '',
    cardNumber: '', expiry: '', cvc: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) return <Navigate to="/login" state={{ from: '/checkout' }} replace />;
  if (items.length === 0) return <Navigate to="/cart" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.fullName.trim().length < 2) e.fullName = 'Enter your full name';
    if (!/^\d{10}$/.test(form.phone)) e.phone = 'Enter a 10-digit phone number';
    if (form.address.trim().length < 5) e.address = 'Enter your address';
    if (!form.city.trim()) e.city = 'Enter your city';
    if (!/^\d{6}$/.test(form.postalCode)) e.postalCode = 'Enter a 6-digit PIN code';
    if (!/^\d{16}$/.test(form.cardNumber.replace(/\s/g, ''))) e.cardNumber = 'Enter a 16-digit card number';
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry)) e.expiry = 'Use MM/YY';
    if (!/^\d{3}$/.test(form.cvc)) e.cvc = '3 digits';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setServerError('');
    try {
      const { fullName, phone, address, city, postalCode } = form;
      const order = await api('/orders', {
        method: 'POST',
        body: {
          items: items.map((i) => ({ productId: i.id, qty: i.qty })),
          shipping: { fullName, phone, address, city, postalCode },
          paymentMethod: 'Card (demo)',
        },
      });
      clear();
      navigate(`/order/${order._id}`, { state: { order } });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (k, label, props = {}) => (
    <label>{label}
      <input value={form[k]} onChange={set(k)} {...props} />
      {errors[k] && <span className="error">{errors[k]}</span>}
    </label>
  );

  return (
    <div className="two-col">
      <form className="card form" onSubmit={submit} noValidate>
        <h2>Checkout</h2>
        <h4>Shipping details</h4>
        {field('fullName', 'Full name')}
        {field('phone', 'Phone', { inputMode: 'numeric', maxLength: 10 })}
        {field('address', 'Address')}
        {field('city', 'City')}
        {field('postalCode', 'PIN code', { inputMode: 'numeric', maxLength: 6 })}
        <h4>Payment (demo only - nothing is charged or stored)</h4>
        {field('cardNumber', 'Card number', { placeholder: '4242 4242 4242 4242' })}
        <div className="row">
          {field('expiry', 'Expiry', { placeholder: '12/30' })}
          {field('cvc', 'CVC', { placeholder: '123', maxLength: 3 })}
        </div>
        {serverError && <p className="error">{serverError}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Placing order…' : `Place order · ${money(total)}`}</button>
      </form>
      <aside className="card summary">
        <h3>Your items</h3>
        {items.map((i) => (
          <div className="line" key={i.id}><span>{i.icon} {i.name} × {i.qty}</span><span>{money(i.price * i.qty)}</span></div>
        ))}
        <hr />
        <div className="line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="line"><span>Shipping</span><span>{shipping ? money(shipping) : 'FREE'}</span></div>
        <div className="line"><span>Tax</span><span>{money(tax)}</span></div>
        <div className="line total"><span>Total</span><span>{money(total)}</span></div>
        <p className="muted">Final prices are recalculated securely on the server.</p>
      </aside>
    </div>
  );
}
