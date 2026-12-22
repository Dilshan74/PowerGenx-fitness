import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {z} from 'zod';
import {env} from '../config/env.js';
import {connectDB} from '../config/db.js';
import {User,Client,Instructor,BMIRecord,FitnessGoal,InstructorAssignment,Feedback,Notification,FitnessPlan} from '../models/index.js';
import {password} from '../utils/schemas.js';

const confirmation='DELETE_ALL_ACCOUNTS_AND_FITNESS_DATA';
if(process.env.RESET_APP_DATA_CONFIRM!==confirmation){
  throw new Error('Set RESET_APP_DATA_CONFIRM='+confirmation+' to confirm this destructive reset.');
}

try{
  const email=z.string().email().parse(env.ADMIN_EMAIL).toLowerCase();
  const plain=password.parse(env.ADMIN_PASSWORD);
  await connectDB();
  await User.init();
  await mongoose.connection.transaction(async session=>{
    for(const model of [Feedback,Notification,FitnessPlan,BMIRecord,FitnessGoal,InstructorAssignment,Client,Instructor,User]){
      await model.deleteMany({}, {session});
    }
    await User.create([{name:env.ADMIN_NAME,email,passwordHash:await bcrypt.hash(plain,12),role:'admin'}],{session});
  });
  console.log('Account-linked fitness data cleared; configured admin account created. Templates were preserved.');
}catch(e){
  console.error('Account reset failed:',e.message);
  process.exitCode=1;
}finally{
  await mongoose.disconnect();
}