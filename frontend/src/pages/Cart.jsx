import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as api from '../api';
import { errorMessage } from '../api/client';
import { Loader, ErrorBox, Empty } from '../components/States';
import { money } from '../utils/format';

export default function Cart() {
  const qc = useQueryClient();
  const cart = useQuery({ queryKey: ['cart'], queryFn: api.getCart });
  const refresh = () => qc.invalidateQueries({ queryKey: ['cart'] });

  const update = useMutation({
    mutationFn: ({ id, quantity }) => api.updateCartItem(id, quantity),
    onSuccess: refresh,
    onError: (err) => toast.error(errorMessage(err)), // quantity exceeds stock
  });
  const remove = useMutation({
    mutationFn: (id) => api.removeCartItem(id),
    onSuccess: () => { toast.success('Item removed'); refresh(); },
    onError: (err) => toast.error(errorMessage(err)),
  });

  if (cart.isLoading) return <Loader text="Loading your cart…" />;
  if (cart.isError) return <ErrorBox message={errorMessage(cart.error)} onRetry={cart.refetch} />;

  const items = cart.data?.items || [];
  const busy = update.isPending || remove.isPending;

  return (
    <section>
      <h1>Your cart</h1>
      {items.length === 0 ? (
        <Empty text={<>Your cart is empty. <Link to="/">Browse products</Link></>} />
      ) : (
        <>
          <div className="list">
            {items.map((it) => (
              <div className="list-row" key={it.cart_item_id}>
                <div className="grow">
                  <Link to={`/products/${it.product_id}`}>{it.name}</Link>
                  <p className="muted">{money(it.price)} each</p>
                </div>
                <div className="row">
                  <button className="btn secondary sm" aria-label="Decrease quantity" disabled={busy || it.quantity <= 1}
                    onClick={() => update.mutate({ id: it.cart_item_id, quantity: it.quantity - 1 })}>−</button>
                  <span className="qty-text" aria-live="polite">{it.quantity}</span>
                  <button className="btn secondary sm" aria-label="Increase quantity" disabled={busy}
                    onClick={() => update.mutate({ id: it.cart_item_id, quantity: it.quantity + 1 })}>+</button>
                </div>
                <strong className="amount">{money(it.line_total)}</strong>
                <button className="btn secondary sm" disabled={busy} onClick={() => remove.mutate(it.cart_item_id)}>Remove</button>
              </div>
            ))}
          </div>
          <p className="total">Total: {money(cart.data.total)}</p>
          <Link className="btn" to="/checkout">Place order</Link>
        </>
      )}
    </section>
  );
}
