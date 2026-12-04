const mongoose = require('mongoose');
const express = require('express');
const protect = require('../middleware/authMiddleware');
const User = require('../models/user');
const Booking = require('../models/Booking');
const router = express.Router();
router.use(protect, async (req,res,next)=>{
 try { const actor=await User.findById(req.user.userId).select('role name'); if(!actor || actor.role!=='admin') return res.status(403).json({success:false,message:'Administrator access required'}); req.admin=actor; next(); }
 catch { res.status(500).json({success:false,message:'Unable to verify administrator'}); }
});
router.get('/overview',async(req,res)=>{
 try {
 const [customers,providers,bookings,customerCount,providerCount,bookingCount,totals,statuses]=await Promise.all([
 User.find({role:'user'}).select('name email phone createdAt').sort({createdAt:-1}).limit(200).lean(),
 User.find({role:'provider'}).select('name email phone professionalProfile verificationStatus blocked createdAt').sort({createdAt:-1}).limit(200).lean(),
 Booking.find().select('customer provider service scheduledAt estimatedPrice status paymentStatus paymentMethod transactionId createdAt').populate('customer','name').populate('provider','name').sort({createdAt:-1}).limit(200).lean(),
 User.countDocuments({role:'user'}),User.countDocuments({role:'provider'}),Booking.countDocuments(),
 Booking.aggregate([{$match:{paymentStatus:'demo_paid'}},{$group:{_id:null,total:{$sum:'$estimatedPrice'}}}]),
 Booking.aggregate([{$group:{_id:'$status',count:{$sum:1}}}])]);
 res.set('Cache-Control','no-store');res.json({success:true,admin:{name:req.admin.name},customers,providers,bookings,counts:{customers:customerCount,providers:providerCount,bookings:bookingCount,demoPaid:totals[0]?.total||0},statuses});
 }catch(error){console.error('Admin overview:',error.message);res.status(500).json({success:false,message:'Unable to load administration data'});}
});
router.patch('/providers/:id',async(req,res)=>{
 try {
 if(!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({success:false,message:'Invalid ID'});
 const {verificationStatus,blocked}=req.body; const set={};
 if(verificationStatus!==undefined){if(!['pending','approved','rejected'].includes(verificationStatus))return res.status(400).json({success:false,message:'Invalid verification status'});set.verificationStatus=verificationStatus;}
 if(blocked!==undefined){if(typeof blocked!=='boolean')return res.status(400).json({success:false,message:'Invalid block status'});set.blocked=blocked;}
 if(!Object.keys(set).length)return res.status(400).json({success:false,message:'No changes'});
 const provider=await User.findOneAndUpdate({_id:req.params.id,role:'provider'},{$set:set},{new:true,runValidators:true}).select('name verificationStatus blocked');
 if(!provider)return res.status(404).json({success:false,message:'Professional not found'});
 res.json({success:true,provider});
 }catch(e){res.status(500).json({success:false,message:'Unable to update professional'});}
});
router.get('/providers/:id/bookings',async(req,res)=>{
 try{if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({success:false,message:'Invalid ID'});
 if(!await User.exists({_id:req.params.id,role:'provider'}))return res.status(404).json({success:false,message:'Professional not found'});
 const bookings=await Booking.find({provider:req.params.id}).select('service status estimatedPrice scheduledAt customer').populate('customer','name').sort({createdAt:-1}).limit(200).lean();res.json({success:true,bookings});
 }catch(e){res.status(500).json({success:false,message:'Unable to load history'});}
});
module.exports=router;
