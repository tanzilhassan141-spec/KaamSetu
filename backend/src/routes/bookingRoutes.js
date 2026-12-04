const express=require('express');
const protect=require('../middleware/authMiddleware');
const c=require('../controllers/bookingController');
const router=express.Router();
const User=require('../models/user');
router.get('/providers',protect,async(req,res)=>{
 try{
  const actor=await User.findById(req.user.userId).select('role blocked');
  if(!actor||actor.role!=='user'||actor.blocked)return res.status(403).json({success:false,message:'Customer account required'});
  const providers=await User.find({role:'provider',blocked:{$ne:true},'professionalProfile.available':true,'professionalProfile.service':{$type:'string'},'professionalProfile.price':{$gte:0}}).select('name professionalProfile verificationStatus professionalPhoto').lean();
  res.json({success:true,providers});
 }catch{res.status(500).json({success:false,message:'Unable to load professionals'});}
});
router.patch('/provider/photo',protect,async(req,res)=>{
 try{
  const photo=req.body?.photo;
  if(typeof photo!=='string'||photo.length>80000||(photo!==''&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo)))return res.status(400).json({success:false,message:'Invalid photo or photo too large'});
  if(photo){const bytes=Buffer.from(photo.split(',')[1],'base64');if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)return res.status(400).json({success:false,message:'Invalid JPEG photo'});}
  const user=await User.findOneAndUpdate({_id:req.user.userId,role:'provider',blocked:{$ne:true}},{$set:{professionalPhoto:photo}},{new:true,runValidators:true}).select('name email phone role professionalProfile professionalPhoto verificationStatus');
  if(!user)return res.status(403).json({success:false,message:'Professional account required'});
  res.json({success:true,user});
 }catch{res.status(500).json({success:false,message:'Unable to save photo'});}
});
router.get('/provider/profile',protect,async(req,res)=>{try{const user=await require('../models/user').findById(req.user.userId).select('name email phone role professionalProfile professionalPhoto verificationStatus blocked');if(!user||user.role!=='provider'||user.blocked)return res.status(403).json({success:false,message:'Professional account required'});res.json({success:true,user,professionalProfile:user.professionalProfile});}catch{res.status(500).json({success:false,message:'Unable to load profile'});}});
router.patch('/provider/profile',protect,c.updateProfessionalProfile);
router.post('/',protect,c.createBooking);
router.get('/mine',protect,c.getMyBookings);
router.get('/provider/requests',protect,c.getProviderRequests);
router.patch('/:bookingId/status',protect,c.updateBookingStatus);
router.patch('/:bookingId/cancel',protect,c.cancelBooking);
module.exports=router;
