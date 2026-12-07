import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as api from '../../api';
import { errorMessage } from '../../api/client';
import { Loader, ErrorBox, Empty } from '../../components/States';
import StatusBadge from '../../components/StatusBadge';
import { money, formatDate, NEXT_STATUS } from '../../utils/format';

export default function AdminOrders() {
  const qc = useQueryClient();
  const orders = useQuery({ queryKey: ['admin-orders'], queryFn: api.adminGetOrders });

  const update = useMutation({
    mutationFn: ({ id, status }) => api.adminUpdateOrderStatus(id, status),
    onSuccess: (order) => {
      toast.success(`Order #${order.order_id} is now ${order.status.toLowerCase()}`);
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  return (
    <section>
      <h1>Manage orders</h1>
      {orders.isLoading && <Loader text="Loading orders…" />}
      {orders.isError && <ErrorBox message={errorMessage(orders.error)} onRetry={orders.refetch} />}
      {orders.data?.length === 0 && <Empty text="No orders yet." />}

      <div className="list">
        {orders.data?.map((o) => {
          const next = NEXT_STATUS[o.status];
          return (
            <div className="list-row" key={o.order_id}>
              <span className="grow">#{o.order_id} <span className="muted">· {o.customer_email} · {formatDate(o.order_date)}</span></span>
              <span className="amount">{money(o.total_amount)}</span>
              <StatusBadge status={o.status} />
              {next ? (
                <button className="btn secondary sm" disabled={update.isPending} onClick={() => update.mutate({ id: o.order_id, status: next })}>
                  Mark as {next.toLowerCase()}
                </button>
              ) : <span className="muted sm-text">Completed</span>}
            </div>
          );
        })}
      </div>
      <p className="hint">Allowed order: Pending → Shipped → Delivered. Marking an order as shipped creates a shipment record.</p>
    </section>
  );
}
