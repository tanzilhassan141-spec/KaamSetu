
const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
// Protected route: requires a valid JWT
router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You accessed a protected route",
    user: req.user,
  });
});


const User = require('../models/user');
function publicProfile(u){return {id:u.id,name:u.name,email:u.email,phone:u.phone,role:u.role,customerProfile:u.customerProfile||{}};}
async function customer(req,res,next){try{const u=await User.findById(req.user.userId);if(!u||u.role!=='user'||u.blocked)return res.status(403).json({success:false,message:'Customer access required'});req.customer=u;next();}catch(e){res.status(500).json({success:false,message:'Unable to load account'});}}
router.get('/customer/profile',protect,customer,(req,res)=>res.json({success:true,user:publicProfile(req.customer)}));
router.patch('/customer/profile',protect,customer,async(req,res)=>{try{
 const {name,phone,address,city,state,pin,photo,latitude,longitude}=req.body;
 const fields={name:100,phone:30,address:300,city:100,state:100,pin:6,photo:80000};
 for(const [key,max] of Object.entries(fields)){const v=req.body[key];if(typeof v!=='string'||v.length>max)return res.status(400).json({success:false,message:'Invalid '+key});}
 if(!name.trim()||!phone.trim()||(pin&&!/^\d{6}$/.test(pin))||(photo&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo)))return res.status(400).json({success:false,message:'Invalid name, phone, PIN or photo'});
 if(!((latitude===null&&longitude===null)||(typeof latitude==='number'&&typeof longitude==='number'&&Number.isFinite(latitude)&&Number.isFinite(longitude)&&Math.abs(latitude)<=90&&Math.abs(longitude)<=180)))return res.status(400).json({success:false,message:'Invalid coordinates'});
 const u=req.customer;u.name=name.trim();u.phone=phone.trim();u.customerProfile={address:address.trim(),city:city.trim(),state:state.trim(),pin,photo,latitude,longitude};await u.save();res.json({success:true,user:publicProfile(u)});
 }catch(e){res.status(500).json({success:false,message:'Unable to save profile'});}});
module.exports = router;