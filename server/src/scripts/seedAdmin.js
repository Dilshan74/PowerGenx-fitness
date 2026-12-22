import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {z} from 'zod';
import {env} from '../config/env.js';
import {connectDB} from '../config/db.js';
import {User} from '../models/index.js';
import {password} from '../utils/schemas.js';
try{
  const email=z.string().email().parse(env.ADMIN_EMAIL).toLowerCase();
  const plain=password.refine(s=>!s.startsWith('REPLACE_'),'Change the placeholder password').parse(env.ADMIN_PASSWORD);
  await connectDB();
  await User.init();
  const existing=await User.findOne({email}).select('+tokenVersion');
  if(existing){
    if(existing.role!=='admin')throw new Error('Email belongs to a different role');
    existing.name=env.ADMIN_NAME;
    existing.passwordHash=await bcrypt.hash(plain,12);
    existing.active=true;
    existing.tokenVersion+=1;
    await existing.save();
    console.log('Admin account updated:',email);
  }else{
    await User.create({name:env.ADMIN_NAME,email,passwordHash:await bcrypt.hash(plain,12),role:'admin'});
    console.log('Admin account created:',email);
  }
}catch(e){console.error('Admin seed failed:',e.message);process.exitCode=1;}
finally{await mongoose.disconnect();}
