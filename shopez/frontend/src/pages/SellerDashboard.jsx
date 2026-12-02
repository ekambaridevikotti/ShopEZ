import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { api, money } from '../api';

const STATUSES = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];

export default function SellerDashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const load = () =>
    Promise.all([api('/orders/analytics'), api('/orders/seller')])
      .then(([a, o]) => { setStats(a); setOrders(o); })
      .catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  const changeStatus = async (id, status) => {
    try {
      await api(`/orders/${id}/status`, { method: 'PUT', body: { status } });
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="muted">Loading dashboard…</p>;

  const cards = [
    ['Total revenue', money(stats.totalRevenue)],
    ['Avg. order value', money(stats.averageOrderValue)],
    ['Delivered', stats.delivered],
    ['Pending', stats.pending],
  ];

  return (
    <div>
      <h2>Seller dashboard</h2>
      <div className="stats">
        {cards.map(([label, value]) => (
          <div className="card stat" key={label}><div className="muted">{label}</div><div className="stat-val">{value}</div></div>
        ))}
      </div>

      <div className="charts">
        <div className="card">
          <h4>Revenue over time</h4>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats.revenueByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => money(v)} />
              <Line type="monotone" dataKey="revenue" stroke="#1d3557" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h4>Top products by revenue</h4>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats.topProducts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => money(v)} />
              <Bar dataKey="revenue" fill="#e9a820" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <h3>Order management</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Amount</th><th>Status</th></tr>
          </thead>
          <tbody>
            {orders.length === 0 && <tr><td colSpan="6" className="muted">No orders yet.</td></tr>}
            {orders.map((o) => (
              <tr key={o._id}>
                <td>{o.orderNumber}</td>
                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td>{o.buyer?.name || o.shipping.fullName}<div className="muted">{o.shipping.city}</div></td>
                <td>{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</td>
                <td>{money(o.sellerTotal)}</td>
                <td>
                  <select className={`status ${o.status}`} value={o.status} onChange={(e) => changeStatus(o._id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
