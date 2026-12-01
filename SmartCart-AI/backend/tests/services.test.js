const {validateQuantity, cartTotal, initialOrderStatus, validateTransition, assertOrderAccess, getCartTotal} = require('../src/services');
test('BR-04 rejects empty cart', () => expect(() => cartTotal([])).toThrow('Empty cart'));
test('BR-05 accepts available stock', () => expect(() => validateQuantity(2,2)).not.toThrow());
test('BR-05 rejects excessive quantity', () => expect(() => validateQuantity(3,2)).toThrow('Insufficient stock'));
test.each([0,-1,1.5,NaN])('rejects invalid quantity %s', q => expect(() => validateQuantity(q,5)).toThrow('Invalid quantity'));
test('cart total uses exact cents', () => expect(cartTotal([{price:'0.10',quantity:3,stock_quantity:5},{price:'0.20',quantity:1,stock_quantity:1}])).toBe('0.50'));
test('rejects negative price', () => expect(() => cartTotal([{price:'-1',quantity:1,stock_quantity:2}])).toThrow('Invalid price'));
test('BR-06 initial order status', () => expect(initialOrderStatus()).toBe('Pending'));
test.each([['Pending','Shipped'],['Shipped','Delivered']])('BR-07 allows %s to %s', (a,b) => expect(() => validateTransition(a,b)).not.toThrow());
test.each([['Pending','Delivered'],['Delivered','Pending'],['Shipped','Pending']])('BR-07 rejects %s to %s', (a,b) => expect(() => validateTransition(a,b)).toThrow());
test('BR-09 customer can access own order', () => expect(() => assertOrderAccess({role:'CUSTOMER',user_id:1},{user_id:1})).not.toThrow());
test('BR-09 customer cannot access another order', () => expect(() => assertOrderAccess({role:'CUSTOMER',user_id:1},{user_id:2})).toThrow('Forbidden'));
test('admin can access orders', () => expect(() => assertOrderAccess({role:'ADMIN',user_id:1},{user_id:2})).not.toThrow());
test('mocked ORM cart total', async () => {
  const db = {cart:{findUnique:jest.fn().mockResolvedValue({items:[{quantity:2,product:{price:'12.50',stock_quantity:4,is_active:true}}]})}};
  await expect(getCartTotal(db,7)).resolves.toBe('25.00');
  expect(db.cart.findUnique).toHaveBeenCalledWith({where:{user_id:7},include:{items:{include:{product:true}}}});
});
test('mocked ORM missing cart', async () => {
  const db = {cart:{findUnique:jest.fn().mockResolvedValue(null)}};
  await expect(getCartTotal(db,7)).rejects.toThrow('Empty cart');
});
