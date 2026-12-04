const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
 name:{type:String,required:true,trim:true},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true},
 password:{type:String,required:true,minlength:6},
 phone:{type:String,required:true,trim:true},
 role: {
  type: String,
  enum: ["user", "provider", "admin"],
  default: "user",
},
 verificationStatus:{type:String,enum:["pending","approved","rejected"],default:"pending"},
 blocked:{type:Boolean,default:false},
 customerProfile:{
 address:{type:String,default:"",maxlength:300}, city:{type:String,default:"",maxlength:100}, state:{type:String,default:"",maxlength:100}, pin:{type:String,default:"",maxlength:6}, photo:{type:String,default:"",maxlength:80000}, latitude:Number, longitude:Number
 },
 professionalPhoto:{type:String,default:"",maxlength:80000},
 professionalProfile:{
 category:{type:String,trim:true,maxlength:80},
 service:{type:String,trim:true,maxlength:100},
 price:{type:Number,min:0,max:100000},
 experience:{type:Number,min:0,max:80},
 location:{type:String,trim:true,maxlength:100},
 available:{type:Boolean,default:false}
 }
},{timestamps:true});
module.exports=mongoose.model('User',userSchema);
