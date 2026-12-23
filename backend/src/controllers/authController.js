const service=require('../services/AuthService');
exports.register=async(req,res)=>{const user=await service.register(req.body);res.status(201).json({success:true,data:{user}});};
exports.login=async(req,res)=>{const result=await service.login(req.body.email,req.body.password);res.json({success:true,data:result});};
exports.me=async(req,res)=>res.json({success:true,data:{user:req.user}});
