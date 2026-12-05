const repo=require('../repositories/ProductRepository');
exports.list=async(req,res)=>{const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(100,Math.max(1,Number(req.query.limit)||20));const data=await repo.list({search:req.query.search,categoryId:req.query.categoryId?Number(req.query.categoryId):undefined,limit,offset:(page-1)*limit});res.json({success:true,data,pagination:{page,limit}});};
exports.get=async(req,res)=>{const item=await repo.findById(Number(req.params.id));if(!item||!item.is_active)return res.status(404).json({success:false,message:'Product not found.'});res.json({success:true,data:item});};
exports.create=async(req,res)=>{const item=await repo.create(req.body);res.status(201).json({success:true,data:item});};
exports.update=async(req,res)=>{const item=await repo.update(Number(req.params.id),req.body);if(!item)return res.status(404).json({success:false,message:'Product not found.'});res.json({success:true,data:item});};
exports.remove=async(req,res)=>{const item=await repo.delete(Number(req.params.id));if(!item)return res.status(404).json({success:false,message:'Product not found.'});res.json({success:true,message:'Product deleted.'});};
