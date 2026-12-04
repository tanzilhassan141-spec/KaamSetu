const mongoose=require('mongoose');
const bookingSchema=new mongoose.Schema({
 customer:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 provider:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,index:true},
 service:{type:String,required:true,trim:true,maxlength:100},
 description:{type:String,trim:true,maxlength:1000,default:''},
 scheduledAt:{type:Date,required:true},
 address:{type:String,required:true,trim:true,maxlength:300},
 estimatedPrice:{type:Number,required:true,min:0},
 status:{type:String,enum:['pending','accepted','rejected','in_progress','completed','cancelled'],default:'pending',index:true},
 providerResponseAt:{type:Date,default:null},
 paymentMethod:{type:String,enum:['upi','card','wallet','cash']},
 paymentStatus:{type:String,enum:['demo_paid','pending','demo_void'],default:'pending'},
 paymentMode:{type:String,enum:['demo'],default:'demo'},
 transactionId:{type:String,default:null},
 paidAt:{type:Date,default:null}
},{timestamps:true});
bookingSchema.index({customer:1,createdAt:-1});
bookingSchema.index({provider:1,status:1,createdAt:-1});
module.exports=mongoose.model('Booking',bookingSchema);
