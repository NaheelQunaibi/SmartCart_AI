import client from './client';

// Each function returns the "data" part of { success, data }.
const unwrap = (p) => p.then((r) => r.data.data);

export const login = (body) => unwrap(client.post('/login', body));          // -> { user, token }
export const register = (body) => unwrap(client.post('/register', body));

export const getProducts = (params) => unwrap(client.get('/products', { params }));
export const getProduct = (id) => unwrap(client.get(`/products/${id}`));
export const getCategories = () => unwrap(client.get('/categories'));
export const addReview = (productId, body) => unwrap(client.post(`/products/${productId}/reviews`, body)); // { rating, comment }

export const getCart = () => unwrap(client.get('/cart'));
export const addToCart = (productId, quantity = 1) => unwrap(client.post('/cart/items', { productId, quantity }));
export const updateCartItem = (id, quantity) => unwrap(client.patch(`/cart/items/${id}`, { quantity }));
export const removeCartItem = (id) => client.delete(`/cart/items/${id}`);

export const placeOrder = (shipmentAddress) => unwrap(client.post('/orders', { shipmentAddress }));
export const getMyOrders = () => unwrap(client.get('/orders'));
export const getOrder = (id) => unwrap(client.get(`/orders/${id}`));

export const getRecommendations = () => unwrap(client.get('/recommendations'));
export const askChatbot = (message) => unwrap(client.post('/chat', { message }));

// Admin
export const adminCreateProduct = (body) => unwrap(client.post('/admin/products', body));
export const adminUpdateProduct = (id, body) => unwrap(client.put(`/admin/products/${id}`, body));
export const adminDeleteProduct = (id) => client.delete(`/admin/products/${id}`);
export const adminGetOrders = () => unwrap(client.get('/admin/orders'));
export const adminUpdateOrderStatus = (id, status) => unwrap(client.patch(`/admin/orders/${id}/status`, { status }));
export const adminGetReports = () => unwrap(client.get('/admin/reports'));
