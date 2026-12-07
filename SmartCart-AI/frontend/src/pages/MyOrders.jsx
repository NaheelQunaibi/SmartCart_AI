import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import * as api from '../api';
import { errorMessage } from '../api/client';
import { Loader, ErrorBox, Empty } from '../components/States';
import StatusBadge from '../components/StatusBadge';
import { money, formatDate } from '../utils/format';

function OrderRow({ order }) {
  const [open, setOpen] = useState(false);
  const detail = useQuery({ queryKey: ['order', order.order_id], queryFn: () => api.getOrder(order.order_id), enabled: open });

  return (
    <div className="list-block">
      <button className="list-row clickable" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="grow">Order #{order.order_id} <span className="muted">· {formatDate(order.order_date)}</span></span>
        <span className="amount">{money(order.total_amount)}</span>
        <StatusBadge status={order.status} />
      </button>
      {open && (
        <div className="order-detail">
          <p className="muted">Ship to: {order.shipment_address}</p>
          {detail.isLoading && <Loader text="Loading order…" />}
          {detail.isError && <ErrorBox message={errorMessage(detail.error)} onRetry={detail.refetch} />}
          {detail.data?.items?.map((it, i) => (
            <div className="summary-row" key={i}>
              <span><Link to={`/products/${it.product_id}`}>Product #{it.product_id}</Link> × {it.quantity}</span>
              <span>{money(it.unit_price * it.quantity)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyOrders() {
  const orders = useQuery({ queryKey: ['orders'], queryFn: api.getMyOrders });

  return (
    <section>
      <h1>My orders</h1>
      {orders.isLoading && <Loader text="Loading your orders…" />}
      {orders.isError && <ErrorBox message={errorMessage(orders.error)} onRetry={orders.refetch} />}
      {orders.data?.length === 0 && <Empty text={<>You have no orders yet. <Link to="/">Start shopping</Link></>} />}
      <div className="list">
        {orders.data?.map((o) => <OrderRow key={o.order_id} order={o} />)}
      </div>
    </section>
  );
}
