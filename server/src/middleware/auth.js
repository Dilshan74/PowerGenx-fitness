import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { ApiError } from '../utils/errors.js';
import mongoose from 'mongoose';

export async function authenticate(req,res,next){
  const match=req.headers.authorization?.match(/^Bearer (\S+)$/i);
  if(!match) throw new ApiError(401,'Bearer token required');
  let decoded;
  try { decoded=jwt.verify(match[1],env.JWT_SECRET,{algorithms:['HS256'],issuer:'fittrack'}); }
  catch { throw new ApiError(401,'Invalid or expired token'); }
  if(!mongoose.isValidObjectId(decoded.sub))throw new ApiError(401,'Invalid token subject');
  const user=await User.findById(decoded.sub).select('+tokenVersion');
  if(!user?.active)throw new ApiError(401,'Account is inactive or missing');
  if(decoded.ver!==user.tokenVersion)throw new ApiError(401,'Session expired; log in again');
  user.tokenVersion=undefined;
  req.user=user;
  next();
}
export const allow=(...roles)=>(req,res,next)=>{
  if(!roles.includes(req.user.role))throw new ApiError(403,'Access denied');
  next();
};
