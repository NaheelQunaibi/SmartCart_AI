import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const out = () => { logout(); navigate('/login'); };
  return (
    <header className="navbar">
      <Link to="/" className="brand">SmartCart AI</Link>
      <nav>
        {!user && (<><Link to="/">Products</Link><Link to="/login">Log in</Link></>)}
        {user && !isAdmin && (<><Link to="/">Products</Link><Link to="/cart">Cart</Link><Link to="/orders">My orders</Link><Link to="/chat">Assistant</Link></>)}
        {isAdmin && (<><Link to="/admin/products">Manage products</Link><Link to="/admin/orders">Manage orders</Link><Link to="/admin/reports">Reports</Link></>)}
        {user && <button className="link-btn" onClick={out}>Log out</button>}
      </nav>
    </header>
  );
}
