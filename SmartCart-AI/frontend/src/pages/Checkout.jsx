import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as api from '../api';
import { errorMessage } from '../api/client';
import { Loader, ErrorBox, Empty } from '../components/States';
import { money } from '../utils/format';

export default function Checkout() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  const cart = useQuery({ queryKey: ['cart'], queryFn: api.getCart });

  const place = useMutation({
    mutationFn: () => api.placeOrder(address.trim()),
    onSuccess: (order) => {
      toast.success(`Order #${order.order_id} placed`);
      qc.invalidateQueries({ queryKey: ['cart'] });
      qc.invalidateQueries({ queryKey: ['orders'] });
      navigate('/orders');
    },
    onError: (err) => setError(errorMessage(err)), // e.g. 409 insufficient stock, 400 empty cart
  });

  if (cart.isLoading) return <Loader text="Loading your cart…" />;
  if (cart.isError) return <ErrorBox message={errorMessage(cart.error)} onRetry={cart.refetch} />;

  const items = cart.data?.items || [];
  if (items.length === 0) return <Empty text={<>Your cart is empty. <Link to="/">Browse products</Link></>} />;

  const submit = (e) => {
    e.preventDefault();
    if (!address.trim()) return setError('Enter a shipping address.');
    setError('');
    place.mutate();
  };

  return (
    <section>
      <h1>Checkout</h1>
      <div className="two-col">
        <form className="card" onSubmit={submit}>
          <h2>Delivery details</h2>
          <label>Shipping address
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, city" />
          </label>
          {error && <p className="field-error" role="alert">{error}</p>}
          <button className="btn" disabled={place.isPending}>{place.isPending ? 'Placing order…' : 'Place order'}</button>
        </form>

        <div className="card">
          <h2>Order summary</h2>
          {items.map((it) => (
            <div className="summary-row" key={it.cart_item_id}>
              <span>{it.name} × {it.quantity}</span><span>{money(it.line_total)}</span>
            </div>
          ))}
          <div className="summary-row total-row"><strong>Total</strong><strong>{money(cart.data.total)}</strong></div>
        </div>
      </div>
    </section>
  );
}
