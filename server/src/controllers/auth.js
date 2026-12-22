import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {env} from '../config/env.js';
import {User,Client,Instructor} from '../models/index.js';
import {assert} from '../utils/errors.js';
import {registerClient} from '../services/clients.js';
export async function login(req,res){
  const user=await User.findOne({email:req.body.email}).select('+passwordHash +tokenVersion');
  // Always perform a bcrypt comparison to reduce email enumeration by timing.
  const fallback='$2b$12$C6UzMDM.H6dfI/f/IKcEe.5YH4lIv3wqQDL/O9eApI3qAv59fd87K';
  const valid=await bcrypt.compare(req.body.password,user?.passwordHash||fallback);
  assert(user?.active&&valid,401,'Invalid email or password');
  const token=jwt.sign({ver:user.tokenVersion},env.JWT_SECRET,{algorithm:'HS256',issuer:'fittrack',subject:String(user._id),expiresIn:env.JWT_EXPIRES_IN});
  const profile=user.role==='client'?await Client.findOne({user:user._id}).select('_id'):user.role==='instructor'?await Instructor.findOne({user:user._id}).select('_id'):null;
  res.json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role,profileId:profile?._id??null}});
}
export async function register(req,res){
  assert(env.ALLOW_CLIENT_REGISTRATION==='true',403,'Public registration disabled');
  res.status(201).json(await registerClient(req.body));
}
export async function me(req,res){
  const profile=req.user.role==='client'?await Client.findOne({user:req.user._id}).select('_id'):req.user.role==='instructor'?await Instructor.findOne({user:req.user._id}).select('_id'):null;
  res.json({user:req.user,profileId:profile?._id??null});
}
export async function updateProfile(req,res){
  const user=await User.findByIdAndUpdate(req.user._id,{$set:req.body},{new:true,runValidators:true});
  res.json({user});
}
export async function changePassword(req,res){
  const user=await User.findById(req.user._id).select('+passwordHash +tokenVersion');
  assert(await bcrypt.compare(req.body.currentPassword,user.passwordHash),400,'Current password incorrect');
  user.passwordHash=await bcrypt.hash(req.body.newPassword,12);
  user.tokenVersion+=1;
  await user.save();
  res.json({message:'Password changed. Please log in again.'});
}
