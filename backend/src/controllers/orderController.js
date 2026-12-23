const service=require('../services/OrderService');const db=require('../config/db');
exports.checkout=async(req,res)=>{const order=await service.checkout(req.user.user_id,req.body.shipmentAddress);res.status(201).json({success:true,data:order});};
exports.mine=async(req,res)=>{const orders=await service.listForCustomer(req.user.user_id);res.json({success:true,data:orders});};
exports.getMine=async(req,res)=>{const order=await service.getForCustomer(req.user.user_id,Number(req.params.id));if(!order)return res.status(404).json({success:false,message:'Order not found.'});res.json({success:true,data:order});};
exports.adminList=async(req,res)=>{const {rows}=await db.query('SELECT o.*,u.email AS customer_email FROM orders o JOIN users u ON u.user_id=o.user_id ORDER BY o.order_date DESC');res.json({success:true,data:rows});};
exports.adminUpdate=async(req,res)=>{const order=await service.updateStatus(Number(req.params.id),req.body.status);res.json({success:true,data:order});};
exports.reports=async(req,res)=>{const {rows}=await db.query(`SELECT COUNT(*)::int AS total_orders,COALESCE(SUM(total_amount) FILTER(WHERE status='DELIVERED'),0)::numeric(12,2) AS delivered_revenue,COUNT(*) FILTER(WHERE status='PENDING')::int AS pending_orders,COUNT(*) FILTER(WHERE status='SHIPPED')::int AS shipped_orders FROM orders`);res.json({success:true,data:rows[0]});};
