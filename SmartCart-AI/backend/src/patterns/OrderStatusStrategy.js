// Strategy Pattern: each order transition is validated by a dedicated strategy.
class PendingToShipped { supports(from,to){return from==='PENDING'&&to==='SHIPPED';} validate(){return true;} }
class ShippedToDelivered { supports(from,to){return from==='SHIPPED'&&to==='DELIVERED';} validate(){return true;} }
class SameStatus { supports(from,to){return from===to;} validate(){return true;} }
class OrderStatusStrategy {
  constructor(){this.strategies=[new PendingToShipped(),new ShippedToDelivered(),new SameStatus()];}
  validate(from,to){const strategy=this.strategies.find(s=>s.supports(from,to));if(!strategy)throw Object.assign(new Error(`Invalid order status transition: ${from} -> ${to}`),{statusCode:400});return strategy.validate();}
}
module.exports=new OrderStatusStrategy();
