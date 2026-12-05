const repo=require('../repositories/CartRepository');
exports.get=async(req,res)=>{const cart=await repo.getByUser(req.user.user_id);res.json({success:true,data:cart});};
exports.add=async(req,res)=>{const item=await repo.add(req.user.user_id,Number(req.body.productId),Number(req.body.quantity));res.status(201).json({success:true,data:item});};
exports.update=async(req,res)=>{const item=await repo.update(req.user.user_id,Number(req.params.id),Number(req.body.quantity));res.json({success:true,data:item});};
exports.remove=async(req,res)=>{const item=await repo.remove(req.user.user_id,Number(req.params.id));if(!item)return res.status(404).json({success:false,message:'Cart item not found.'});res.json({success:true,message:'Item removed.'});};
