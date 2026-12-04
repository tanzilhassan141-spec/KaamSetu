const mongoose=require('mongoose');
const {randomUUID}=require('crypto');
const Booking=require('../models/Booking');
const User=require('../models/user');
const fail=(res,status,message)=>res.status(status).json({success:false,message});
const validId=id=>typeof id==='string'&&mongoose.Types.ObjectId.isValid(id);
const wrap=fn=>async(req,res)=>{try{await fn(req,res);}catch(error){console.error('Booking error:',error.message);return fail(res,500,'Unable to process request');}};
async function actor(req,res,role){
 const user=validId(req.user?.userId)?await User.findById(req.user.userId).select('_id role blocked'):null;
 if(!user){fail(res,401,'Please log in again');return null;}
 if(user.blocked){fail(res,403,'Account suspended');return null;}
 if(user.role!==role){fail(res,403,'Account role not authorized');return null;}
 return user;
}
const listProviders=wrap(async(req,res)=>{
 if(!await actor(req,res,'user'))return;
 const providers=await User.find({role:'provider',blocked:{$ne:true},'professionalProfile.available':true,'professionalProfile.service':{$type:'string'},'professionalProfile.price':{$gte:0}}).select('name professionalProfile verificationStatus').lean();
 res.json({success:true,providers});
});
const updateProfessionalProfile=wrap(async(req,res)=>{
 const user=await actor(req,res,'provider');if(!user)return;
 const {category,service,price,experience,location,available,name}=req.body;
 if(name!==undefined&&(typeof name!=='string'||!name.trim()||name.trim().length>100))return fail(res,400,'Enter a valid full name (1–100 characters)');
 if(![[category,80],[service,100],[location,100]].every(([v,n])=>typeof v==='string'&&v.trim()&&v.trim().length<=n)||typeof price!=='number'||!Number.isFinite(price)||price<0||price>100000||typeof experience!=='number'||!Number.isFinite(experience)||experience<0||experience>80||typeof available!=='boolean')return fail(res,400,'Invalid professional profile');
 const professionalProfile={category:category.trim(),service:service.trim(),price,experience,location:location.trim(),available};
 const updated=await User.findOneAndUpdate({_id:user._id,role:'provider',blocked:{$ne:true}},{$set:{professionalProfile,...(name!==undefined?{name:name.trim()}:{})}},{new:true,runValidators:true}).select('name email phone role professionalProfile');
 if(!updated)return fail(res,404,'Professional account not found');
 res.json({success:true,user:updated,professionalProfile:updated.professionalProfile});
});
const createBooking=wrap(async(req,res)=>{
 const user=await actor(req,res,'user');if(!user)return;
 const {providerId,description='',scheduledAt,address,paymentMethod}=req.body;
 if(!validId(providerId)||typeof address!=='string'||!address.trim()||address.trim().length>300||typeof description!=='string'||description.length>1000||typeof scheduledAt!=='string'||!['upi','card','wallet','cash'].includes(paymentMethod))return fail(res,400,'Invalid booking details');
 const date=new Date(scheduledAt);if(!Number.isFinite(date.getTime())||date<=new Date())return fail(res,400,'Booking date must be in the future');
 const provider=await User.findOne({_id:providerId,role:'provider',blocked:{$ne:true},'professionalProfile.available':true}).select('professionalProfile');
 const p=provider?.professionalProfile;
 if(!p?.service||!Number.isFinite(p.price)||p.price<0)return fail(res,404,'Available professional not found');
 const paid=paymentMethod!=='cash';
 const booking=await Booking.create({customer:user._id,provider:provider._id,service:p.service,estimatedPrice:p.price,description:description.trim(),address:address.trim(),scheduledAt:date,paymentMethod,paymentStatus:paid?'demo_paid':'pending',paymentMode:'demo',transactionId:paid?'KS-DEMO-'+randomUUID():null,paidAt:paid?new Date():null});
 await booking.populate('provider','name email phone');res.status(201).json({success:true,booking});
});
const getMyBookings=wrap(async(req,res)=>{const user=await actor(req,res,'user');if(!user)return;const bookings=await Booking.find({customer:user._id}).populate('provider','name email phone').sort({createdAt:-1});res.json({success:true,count:bookings.length,bookings});});
const getProviderRequests=wrap(async(req,res)=>{const user=await actor(req,res,'provider');if(!user)return;const filter={provider:user._id};const {status}=req.query;if(status){if(!['pending','accepted','rejected','in_progress','completed','cancelled'].includes(status))return fail(res,400,'Invalid status');filter.status=status;}const bookings=await Booking.find(filter).populate('customer','name email phone').sort({createdAt:-1});res.json({success:true,count:bookings.length,bookings});});
const updateBookingStatus=wrap(async(req,res)=>{const user=await actor(req,res,'provider');if(!user)return;const {bookingId}=req.params;const {status}=req.body;const previous={accepted:'pending',rejected:'pending',in_progress:'accepted',completed:'in_progress'};if(!validId(bookingId)||!Object.hasOwn(previous,status))return fail(res,400,'Invalid update');const set={status};if(['accepted','rejected'].includes(status))set.providerResponseAt=new Date();const booking=await Booking.findOneAndUpdate({_id:bookingId,provider:user._id,status:previous[status]},{$set:set},{new:true,runValidators:true});if(!booking)return fail(res,409,'Booking unavailable or invalid transition');if(status==='rejected')await Booking.updateOne({_id:booking._id,paymentStatus:'demo_paid'},{$set:{paymentStatus:'demo_void'}});const result=await Booking.findById(booking._id).populate('customer','name email phone');res.json({success:true,booking:result});});
const cancelBooking=wrap(async(req,res)=>{const user=await actor(req,res,'user');if(!user)return;if(!validId(req.params.bookingId))return fail(res,400,'Invalid booking ID');const booking=await Booking.findOneAndUpdate({_id:req.params.bookingId,customer:user._id,status:{$in:['pending','accepted']}},{$set:{status:'cancelled'}},{new:true});if(!booking)return fail(res,409,'Booking unavailable or cannot be cancelled');await Booking.updateOne({_id:booking._id,paymentStatus:'demo_paid'},{$set:{paymentStatus:'demo_void'}});res.json({success:true,booking:await Booking.findById(booking._id)});});
module.exports={listProviders,updateProfessionalProfile,createBooking,getMyBookings,getProviderRequests,updateBookingStatus,cancelBooking};
