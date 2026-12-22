import { env } from '../config/env.js';
export function notFound(req,res){res.status(404).json({error:'Route not found'});}
export function errorHandler(err,req,res,next){
  if(res.headersSent)return next(err);
  let status=err.status||500,message=err.message;
  if(err.name==='ZodError')return res.status(400).json({error:'Validation failed',details:err.issues.map(i=>({field:i.path.join('.'),message:i.message}))});
  if(err.code===11000){status=409;message='A unique record already exists';}
  if(err.name==='CastError'||err.name==='ValidationError'){status=400;message='Invalid data or identifier';}
  if(status>=500){
    if(env.NODE_ENV!=='test')console.error(err.name,err.code??'',err.message);
    message='Internal server error';
  }
  res.status(status).json({error:message});
}
