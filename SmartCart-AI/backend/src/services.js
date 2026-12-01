function validateQuantity(quantity, stock) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error('Invalid quantity');
  if (!Number.isSafeInteger(stock) || stock < quantity) throw new Error('Insufficient stock');
}
function cents(price) {
  const value = String(price);
  if (!/^\d+(\.\d{1,2})?$/.test(value)) throw new Error('Invalid price');
  const [whole, fraction = ''] = value.split('.');
  const result = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(result)) throw new Error('Price too large');
  return result;
}
function cartTotal(items) {
  if (!Array.isArray(items) || !items.length) throw new Error('Empty cart');
  let total = 0;
  for (const item of items) {
    validateQuantity(item.quantity, item.stock_quantity);
    total += cents(item.price) * item.quantity;
    if (!Number.isSafeInteger(total) || total > 999999999999) throw new Error('Total too large');
  }
  return (total / 100).toFixed(2);
}
function initialOrderStatus() { return 'Pending'; }
function validateTransition(current, next) {
  if (!((current === 'Pending' && next === 'Shipped') || (current === 'Shipped' && next === 'Delivered'))) throw new Error('Invalid order transition');
}
function assertOrderAccess(user, order) {
  if (!user || !order || !(user.role === 'ADMIN' || (user.role === 'CUSTOMER' && user.user_id === order.user_id))) throw new Error('Forbidden');
}
async function getCartTotal(db, userId) {
  const cart = await db.cart.findUnique({ where: { user_id: userId }, include: { items: { include: { product: true } } } });
  return cartTotal((cart?.items || []).map(({quantity, product}) => {
    if (!product.is_active) throw new Error('Inactive product');
    return { quantity, price: product.price, stock_quantity: product.stock_quantity };
  }));
}
module.exports = { validateQuantity, cartTotal, initialOrderStatus, validateTransition, assertOrderAccess, getCartTotal };
