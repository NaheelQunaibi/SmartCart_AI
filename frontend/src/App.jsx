import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import Chatbot from './pages/Chatbot';
import AdminProducts from './pages/admin/AdminProducts';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminOrders from './pages/admin/AdminOrders';
import AdminReports from './pages/admin/AdminReports';

const customer = (el) => <ProtectedRoute role="CUSTOMER">{el}</ProtectedRoute>;
const admin = (el) => <ProtectedRoute role="ADMIN">{el}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer */}
          <Route path="/cart" element={customer(<Cart />)} />
          <Route path="/checkout" element={customer(<Checkout />)} />
          <Route path="/orders" element={customer(<MyOrders />)} />
          <Route path="/chat" element={customer(<Chatbot />)} />

          {/* Admin */}
          <Route path="/admin/products" element={admin(<AdminProducts />)} />
          <Route path="/admin/products/new" element={admin(<AdminProductForm />)} />
          <Route path="/admin/products/:id/edit" element={admin(<AdminProductForm />)} />
          <Route path="/admin/orders" element={admin(<AdminOrders />)} />
          <Route path="/admin/reports" element={admin(<AdminReports />)} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
