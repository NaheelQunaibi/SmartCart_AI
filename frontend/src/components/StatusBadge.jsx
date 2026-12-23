const LABELS = { PENDING: 'Pending', SHIPPED: 'Shipped', DELIVERED: 'Delivered' };

export default function StatusBadge({ status }) {
  return <span className={`badge ${String(status).toLowerCase()}`}>{LABELS[status] || status}</span>;
}
