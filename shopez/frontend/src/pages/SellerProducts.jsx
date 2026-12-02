import { useEffect, useState } from 'react';
import { api, money } from '../api';

const CATEGORIES = ['Electronics', 'Fashion', 'Home', 'Sports', 'Books'];
const EMPTY = { name: '', category: 'Electronics', price: '', originalPrice: '', stock: '', icon: '📦', description: '' };

export default function SellerProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api('/products/seller/mine').then(setProducts).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setMsg('');
    try {
      if (editingId) {
        await api(`/products/${editingId}`, { method: 'PUT', body: form });
        setMsg('Product updated.');
      } else {
        await api('/products', { method: 'POST', body: form });
        setMsg('Product added.');
      }
      setForm(EMPTY); setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const edit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name, category: p.category, price: p.price, originalPrice: p.originalPrice || '',
      stock: p.stock, icon: p.icon, description: p.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await api(`/products/${p._id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>My products</h2>
      <form className="card form" onSubmit={submit}>
        <h4>{editingId ? 'Edit product' : 'Add a new product'}</h4>
        <div className="grid2">
          <label>Name<input required value={form.name} onChange={set('name')} /></label>
          <label>Category
            <select value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Price (₹)<input type="number" min="0" required value={form.price} onChange={set('price')} /></label>
          <label>Original price (₹, for discount)<input type="number" min="0" value={form.originalPrice} onChange={set('originalPrice')} /></label>
          <label>Stock<input type="number" min="0" required value={form.stock} onChange={set('stock')} /></label>
          <label>Icon (emoji)<input maxLength={4} value={form.icon} onChange={set('icon')} /></label>
        </div>
        <label>Description<textarea value={form.description} onChange={set('description')} /></label>
        {error && <p className="error">{error}</p>}
        {msg && <p className="ok">{msg}</p>}
        <div className="row">
          <button className="btn">{editingId ? 'Save changes' : 'Add product'}</button>
          {editingId && <button type="button" className="btn ghost" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Cancel</button>}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {products.length === 0 && <tr><td colSpan="6" className="muted">You haven't added any products yet.</td></tr>}
            {products.map((p) => (
              <tr key={p._id}>
                <td>{p.icon}</td><td>{p.name}</td><td>{p.category}</td>
                <td>{money(p.price)}{p.originalPrice > p.price && <s className="muted"> {money(p.originalPrice)}</s>}</td>
                <td>{p.stock}</td>
                <td className="row">
                  <button className="btn small" onClick={() => edit(p)}>Edit</button>
                  <button className="btn small danger" onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
