export const money = (v) => `$${Number(v || 0).toFixed(2)}`;
export const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : '');
// Order lifecycle (BR-07): Pending -> Shipped -> Delivered
export const NEXT_STATUS = { PENDING: 'SHIPPED', SHIPPED: 'DELIVERED' };
