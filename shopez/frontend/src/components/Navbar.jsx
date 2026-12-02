import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <Link to="/" className="brand">Shop<span>EZ</span></Link>
      <nav>
        <NavLink to="/">Shop</NavLink>
        {user?.role === 'seller' && (
          <>
            <NavLink to="/seller">Seller Dashboard</NavLink>
            <NavLink to="/seller/products">My Products</NavLink>
          </>
        )}
        <NavLink to="/cart">Cart ({count})</NavLink>
        {user ? (
          <>
            <span className="who">Hi, {user.name.split(' ')[0]} ({user.role})</span>
            <button className="btn small ghost" onClick={() => { logout(); navigate('/'); }}>Log out</button>
          </>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
      </nav>
    </header>
  );
}
